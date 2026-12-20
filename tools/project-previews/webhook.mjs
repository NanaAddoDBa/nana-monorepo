const api = "https://api.github.com"
const repository = "NanaAddoDBa/nana-monorepo"
const repositoryId = 1200694536
const encoder = new TextEncoder()
const encode = (value) => encoder.encode(value)
const base64url = (bytes) =>
	btoa(String.fromCharCode(...new Uint8Array(bytes)))
		.replaceAll("+", "-")
		.replaceAll("/", "_")
		.replaceAll("=", "")
const json = (value) => base64url(encode(JSON.stringify(value)))
const headers = {
	Accept: "application/vnd.github+json",
	"User-Agent": "portfolio-deployment-notifications",
}
const respond = (status) => new Response(null, { status })

async function signed(bytes, header, secret) {
	if (!/^sha256=[a-f0-9]{64}$/.test(header)) return false
	const key = await crypto.subtle.importKey(
		"raw",
		encode(secret),
		{ name: "HMAC", hash: "SHA-256" },
		false,
		["verify"],
	)
	const signature = Uint8Array.from(header.slice(7).match(/../g), (part) =>
		parseInt(part, 16),
	)
	return crypto.subtle.verify("HMAC", key, signature, bytes)
}

export function accepts(payload, rule, now = Date.now()) {
	const { deployment: d, deployment_status: s } = payload
	if (
		payload.action !== "created" ||
		s?.state !== "success" ||
		d?.task !== "deploy"
	)
		return false
	if (
		d.environment !== rule.environment ||
		s.environment !== rule.environment
	)
		return false
	if (
		(s.environment_url || "").replace(/\/$/, "") !==
		rule.url.replace(/\/$/, "")
	)
		return false
	if (
		!/^[a-f0-9]{40}$/.test(d.sha) ||
		!(d.ref === rule.ref || (rule.ref === "sha" && d.ref === d.sha))
	)
		return false
	const age = now - Date.parse(s.created_at)
	return age >= -60000 && age < 600000 && Number.isSafeInteger(s.id)
}

async function tokenForPortfolio(env, request) {
	const now = Math.floor(Date.now() / 1000)
	const message =
		json({ alg: "RS256", typ: "JWT" }) +
		"." +
		json({ iat: now - 60, exp: now + 300, iss: env.CLIENT_ID })
	const key = await crypto.subtle.importKey(
		"pkcs8",
		Uint8Array.from(atob(env.KEY), (c) => c.charCodeAt(0)),
		{ name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
		false,
		["sign"],
	)
	const signature = await crypto.subtle.sign(
		"RSASSA-PKCS1-v1_5",
		key,
		encode(message),
	)
	const jwt = message + "." + base64url(signature)
	const auth = { ...headers, Authorization: "Bearer " + jwt }
	const result = await request(
		api + "/repos/" + repository + "/installation",
		{ headers: auth },
	)
	if (!result.ok) throw new Error("Installation unavailable")
	const installation = await result.json()
	if (
		installation.account?.id !== 247242443 ||
		installation.repository_selection !== "selected" ||
		!Number.isSafeInteger(installation.id)
	)
		throw new Error("Incorrect installation")
	const response = await request(
		api + "/app/installations/" + installation.id + "/access_tokens",
		{
			method: "POST",
			headers: { ...auth, "Content-Type": "application/json" },
			body: JSON.stringify({
				repository_ids: [repositoryId],
				permissions: { actions: "write" },
			}),
		},
	)
	if (!response.ok) throw new Error("Authorization unavailable")
	return (await response.json()).token
}

export async function dispatch(project, env, request = fetch) {
	const token = await tokenForPortfolio(env, request)
	const result = await request(
		api +
			"/repos/" +
			repository +
			"/actions/workflows/portfolio-previews.yml/dispatches",
		{
			method: "POST",
			headers: {
				...headers,
				Authorization: "Bearer " + token,
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				ref: "main",
				inputs: { projects: project },
			}),
		},
	)
	if (!result.ok) throw new Error("Could not request refresh")
}

export async function receive(request, env, cache, notify = dispatch) {
	const url = new URL(request.url)
	if (request.method !== "POST" || url.pathname !== "/github")
		return respond(404)
	const event = request.headers.get("X-GitHub-Event")
	if (!["ping", "deployment_status"].includes(event)) return respond(400)
	if (
		!request.headers.get("content-type")?.includes("application/json") ||
		Number(request.headers.get("content-length")) > 262144
	)
		return respond(413)
	const bytes = await request.arrayBuffer()
	if (bytes.byteLength > 262144) return respond(413)
	let payload
	try {
		payload = JSON.parse(new TextDecoder().decode(bytes))
	} catch {
		return respond(400)
	}
	const id = payload?.repository?.id
	const rules = JSON.parse(env.ROUTES)
	const rule = Number.isSafeInteger(id) ? rules[id] : null
	if (
		!rule ||
		!(await signed(
			bytes,
			request.headers.get("X-Hub-Signature-256"),
			rule.secret,
		))
	)
		return respond(401)
	if (event === "ping") return respond(204)
	if (!accepts(payload, rule)) return respond(204)
	const key = new Request(
		url.origin + "/events/" + id + "/" + payload.deployment_status.id,
	)
	if (await cache.match(key)) return respond(204)
	await notify(rule.project, env)
	await cache.put(
		key,
		new Response("accepted", {
			headers: { "Cache-Control": "public,max-age=660" },
		}),
	)
	return respond(202)
}

// Publish one complete gallery after the asset branch accepts the commit.
// The credential for this endpoint is separate from all repository signing keys.
export async function gallery(request, env) {
	if (request.method === "GET") {
		const data = await env.GALLERY.get("current", { cacheTtl: 30 })
		if (!data) return respond(404)
		return new Response(data, {
			headers: {
				"Content-Type": "application/json",
				"Cache-Control": "no-store",
			},
		})
	}
	if (request.method !== "POST") return respond(405)
	if (!env.PUBLISH_KEY || !request.headers.has("X-Gallery-Signature"))
		return respond(401)
	if (Number(request.headers.get("content-length")) > 32768)
		return respond(413)
	const data = await request.arrayBuffer()
	if (data.byteLength > 32768) return respond(413)
	if (
		!(await signed(
			data,
			request.headers.get("X-Gallery-Signature"),
			env.PUBLISH_KEY,
		))
	)
		return respond(401)
	const text = new TextDecoder().decode(data)
	const { commit, cards, time } = JSON.parse(text)
	if (
		!/^[a-f0-9]{40}$/.test(commit) ||
		!Number.isSafeInteger(time) ||
		Math.abs(time - Date.now()) > 60000 ||
		!cards ||
		typeof cards !== "object" ||
		Array.isArray(cards) ||
		!Object.keys(cards).length
	)
		return respond(400)
	await env.GALLERY.put("current", text, { expirationTtl: 172800 })
	return respond(204)
}

export default {
	async fetch(request, env) {
		try {
			if (new URL(request.url).pathname === "/gallery")
				return await gallery(request, env)
			return await receive(request, env, caches.default)
		} catch {
			return respond(502)
		}
	},
}

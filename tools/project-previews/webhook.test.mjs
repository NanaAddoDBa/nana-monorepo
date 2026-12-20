import assert from "node:assert/strict"
import { test } from "node:test"
import { createHmac, randomBytes, generateKeyPairSync } from "node:crypto"
import { receive, dispatch, gallery } from "./webhook.mjs"

const rule = {
	project: "aventra",
	secret: randomBytes(32).toString("hex"),
	ref: "gh-pages",
	environment: "github-pages",
	url: "https://example.com/demo/",
}
const payload = {
	action: "created",
	repository: { id: 123 },
	deployment: {
		environment: rule.environment,
		ref: rule.ref,
		sha: "a".repeat(40),
		task: "deploy",
	},
	deployment_status: {
		id: 456,
		state: "success",
		created_at: new Date().toISOString(),
		environment: rule.environment,
		environment_url: rule.url,
	},
}
const env = { ROUTES: JSON.stringify({ 123: rule }) }

test("gallery announcements require a fresh signature and return the exact published revision", async () => {
	const kv = new Map()
	const bindings = {
		PUBLISH_KEY: rule.secret,
		GALLERY: {
			get: (key) => kv.get(key),
			put: (key, text) => kv.set(key, text),
		},
	}
	const url = "https://example.org/gallery"
	const publish = async (time, secret) => {
		const body = JSON.stringify({
			time,
			commit: "b".repeat(40),
			cards: { aventra: {} },
		})
		const signature = createHmac("sha256", secret)
			.update(body)
			.digest("hex")
		const req = new Request(url, {
			method: "POST",
			body,
			headers: { "X-Gallery-Signature": "sha256=" + signature },
		})
		return (await gallery(req, bindings)).status
	}
	assert.equal(await publish(Date.now(), "bad"), 401)
	assert.equal(await publish(0, rule.secret), 400)
	assert.equal((await gallery(new Request(url), bindings)).status, 404)
	assert.equal(await publish(Date.now(), rule.secret), 204)
	assert.equal(
		(await (await gallery(new Request(url), bindings)).json()).commit,
		"b".repeat(40),
	)
})
function send(
	data,
	notify,
	cache = new Map(),
	event = "deployment_status",
	secret = rule.secret,
) {
	const body = JSON.stringify(data)
	const signature = createHmac("sha256", secret).update(body).digest("hex")
	const req = new Request("https://example.org/github", {
		method: "POST",
		body,
		headers: {
			"Content-Type": "application/json",
			"X-GitHub-Event": event,
			"X-Hub-Signature-256": "sha256=" + signature,
		},
	})
	return receive(
		req,
		env,
		{
			match: (key) => cache.get(key.url),
			put: (key, value) => cache.set(key.url, value),
		},
		notify,
	)
}

test("only signed successful production events dispatch and retries are deduplicated", async () => {
	const projects = []
	const notify = (project) => projects.push(project)
	const cache = new Map()
	assert.equal((await send(payload, notify, cache, "ping")).status, 204)
	assert.equal(
		(await send(payload, notify, cache, "deployment_status", "invalid"))
			.status,
		401,
	)
	assert.equal(
		(await send({ ...payload, repository: { id: 124 } }, notify)).status,
		401,
	)
	for (const change of [
		{ state: "failure" },
		{ state: "in_progress" },
		{ environment: "preview" },
		{ environment_url: "https://example.com/other/" },
		{ created_at: "2000-01-01" },
	]) {
		assert.equal(
			(
				await send(
					{
						...payload,
						deployment_status: {
							...payload.deployment_status,
							...change,
						},
					},
					notify,
				)
			).status,
			204,
		)
	}
	assert.equal(
		(
			await send(
				{
					...payload,
					deployment: { ...payload.deployment, ref: "test" },
				},
				notify,
			)
		).status,
		204,
	)
	assert.equal((await send(payload, notify, cache)).status, 202)
	assert.equal((await send(payload, notify, cache)).status, 204)
	assert.deepEqual(projects, ["aventra"])
})

test("a failed dispatch can be retried", async () => {
	const cache = new Map()
	await assert.rejects(
		send(
			payload,
			() => {
				throw new Error("unavailable")
			},
			cache,
		),
	)
	assert.equal((await send(payload, () => {}, cache)).status, 202)
})

test("the installation token can only start a workflow on the portfolio repository", async () => {
	const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 })
	const config = {
		CLIENT_ID: "test",
		KEY: privateKey
			.export({ format: "der", type: "pkcs8" })
			.toString("base64"),
	}
	const calls = []
	const request = async (url, options) => {
		calls.push([url, options.body && JSON.parse(options.body)])
		if (url.endsWith("/installation"))
			return Response.json({
				account: { id: 247242443 },
				repository_selection: "selected",
				id: 12,
			})
		if (url.endsWith("/access_tokens"))
			return Response.json({ token: "temporary" })
		return new Response(null, { status: 204 })
	}
	await dispatch("aventra", config, request)
	assert.deepEqual(calls[1][1], {
		repository_ids: [1200694536],
		permissions: { actions: "write" },
	})
	assert.deepEqual(calls[2], [
		"https://api.github.com/repos/NanaAddoDBa/nana-monorepo/actions/workflows/portfolio-previews.yml/dispatches",
		{ ref: "main", inputs: { projects: "aventra" } },
	])
	await assert.rejects(
		dispatch("aventra", config, async () =>
			Response.json({
				account: { id: 247242443 },
				repository_selection: "all",
				id: 12,
			}),
		),
		/Incorrect installation/,
	)
})

import { createHash } from "node:crypto"
import { projects } from "./catalog.mjs"

// Use the public release, including deployments made outside the source repository.
export async function releaseId(key, request = fetch) {
	const url = projects.get(key)
	if (!url) throw new Error("Unknown portfolio project")
	const response = await request(url, {
		redirect: "error",
		headers: { "Cache-Control": "no-cache", "Accept-Encoding": "identity" },
		signal: AbortSignal.timeout(20000),
	})
	if (
		response.status !== 200 ||
		!response.headers.get("content-type")?.includes("text/html")
	) {
		throw new Error("Public site did not return HTML")
	}
	const html = await response.text()
	if (!html.trim() || html.length > 2_000_000)
		throw new Error("Unexpected HTML size")
	return createHash("sha256")
		.update(
			JSON.stringify([
				url,
				response.headers.get("etag"),
				response.headers.get("last-modified"),
				html,
			]),
		)
		.digest("hex")
}

export async function changesSince(previous, probe = releaseId) {
	const changed = []
	const failed = []
	await Promise.all(
		[...projects.keys()].map(async (key) => {
			try {
				if ((await probe(key)) !== previous[key]) changed.push(key)
			} catch {
				failed.push(key)
			}
		}),
	)
	return { changed: changed.sort(), failed: failed.sort() }
}

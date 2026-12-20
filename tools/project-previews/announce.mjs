import { execFileSync } from "node:child_process"
import { createHmac } from "node:crypto"
import { readFile } from "node:fs/promises"
import { setTimeout as delay } from "node:timers/promises"

const commit = execFileSync("git", ["-C", "published", "rev-parse", "HEAD"], {
	encoding: "utf8",
}).trim()
const cards = JSON.parse(await readFile("published/cards.json", "utf8"))
const url = "https://portfolio-deployments.nanaaddodba.workers.dev/gallery"
for (let attempt = 0; attempt < 3; attempt++) {
	const body = JSON.stringify({ commit, cards, time: Date.now() })
	const signature = createHmac("sha256", process.env.PREVIEW_PUBLISH_KEY)
		.update(body)
		.digest("hex")
	const response = await fetch(url, {
		method: "POST",
		redirect: "error",
		signal: AbortSignal.timeout(8000),
		body,
		headers: {
			"Content-Type": "application/json",
			"X-Gallery-Signature": "sha256=" + signature,
		},
	}).catch(() => null)
	if (response?.status === 204) {
		console.log("Published gallery revision", commit)
		break
	}
	if (attempt === 2) throw new Error("Cannot announce the published gallery")
	await delay(2000)
}

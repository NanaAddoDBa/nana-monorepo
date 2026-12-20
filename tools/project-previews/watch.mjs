import { appendFile, readFile } from "node:fs/promises"
import { changesSince } from "./releases.mjs"
import { projects } from "./catalog.mjs"

let previous = {}
try {
	previous = JSON.parse(await readFile("published/releases.json", "utf8"))
} catch (error) {
	if (error.code !== "ENOENT") throw error
}
const { changed, failed } = await changesSince(previous)
console.log("New deployments", changed)
if (failed.length)
	console.warn("Unavailable sites will be checked again", failed)
if (failed.length === projects.size) process.exitCode = 1
if (process.env.GITHUB_OUTPUT) {
	await appendFile(
		process.env.GITHUB_OUTPUT,
		`changed=${changed.join(",")}\n`,
	)
}

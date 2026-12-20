import { lstat, readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { pathToFileURL } from "node:url"
import { createHash } from "node:crypto"
import {
	isPreview,
	validDetails,
} from "../../apps/nana-portfolio/lib/projectPreviews.ts"
import { projects } from "./catalog.mjs"

async function readFileSafely(file, optional = false) {
	try {
		const stat = await lstat(file)
		if (!stat.isFile() || stat.size > 1_000_000)
			throw new Error("Invalid preview file")
		return await readFile(file)
	} catch (error) {
		if (optional && error.code === "ENOENT") return
		throw error
	}
}

// Only copy known images. Keep the last successful release for every other site.
export async function publish(candidates, published) {
	const manifest = join(published, "releases.json")
	const previous = await readFileSafely(manifest, true)
	const releases = JSON.parse(previous ?? "{}")
	const updates = JSON.parse(
		await readFileSafely(join(candidates, "releases.json")),
	)
	const changed = []
	const cardFile = join(published, "cards.json")
	const oldCards = await readFileSafely(cardFile, true)
	const cards = JSON.parse(oldCards ?? "{}")
	const details = JSON.parse(
		await readFileSafely(join(candidates, "cards.json")),
	)
	for (const [key, release] of Object.entries(updates)) {
		if (
			!projects.has(key) ||
			typeof release !== "string" ||
			!/^[a-f0-9]{64}$/.test(release)
		)
			throw new Error("Invalid project or release")
		const filename = key + ".webp"
		const image = await readFileSafely(join(candidates, filename))
		if (!isPreview(image)) throw new Error("Invalid WebP for " + key)
		if (!validDetails(details[key]))
			throw new Error("Invalid details for " + key)
		const { summary, techStack } = details[key]
		cards[key] = {
			summary,
			techStack,
			version: createHash("sha256").update(image).digest("hex"),
		}
		const destination = join(published, filename)
		const current = await readFileSafely(destination, true)
		if (!current?.equals(image)) changed.push([destination, image])
		releases[key] = release
	}
	const data =
		JSON.stringify(releases, Object.keys(releases).sort(), 2) + "\n"
	if (previous?.toString() !== data) changed.push([manifest, data])
	const index =
		JSON.stringify(
			Object.fromEntries(
				Object.keys(cards)
					.sort()
					.map((key) => [key, cards[key]]),
			),
			null,
			2,
		) + "\n"
	if (oldCards?.toString() !== index) changed.push([cardFile, index])
	for (const [path, content] of changed) await writeFile(path, content)
	return changed.length
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
	const count = await publish("candidates", "published")
	console.log("Updated files", count)
}

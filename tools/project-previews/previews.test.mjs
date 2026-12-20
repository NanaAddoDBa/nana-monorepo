import assert from "node:assert/strict"
import { mkdtemp, mkdir, writeFile, readFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"
import sharp from "sharp"
import { projects, selectProjects } from "./catalog.mjs"
import { releaseId, changesSince } from "./releases.mjs"
import { encodePreview, record } from "./capture.mjs"
import { publish } from "./publish.mjs"
import { projectDetails } from "./details.mjs"
import { publishedCards } from "../../apps/nana-portfolio/lib/projectPreviews.ts"
import {
	isPreview,
	servePreview,
} from "../../apps/nana-portfolio/lib/projectPreviews.ts"

const image = await readFile(
	new URL(
		"../../apps/nana-portfolio/public/images/projects/aventra.webp",
		import.meta.url,
	),
)
const fixture = ["/images/projects/aventra.webp"]

test("only catalog keys can select public pages", () => {
	assert.deepEqual(selectProjects("all"), [...projects.keys()])
	assert.deepEqual(selectProjects("aventra,vee-show-gh,aventra"), [
		"aventra",
		"vee-show-gh",
	])
	for (const key of [
		"",
		"aventra,",
		"../test",
		"https://example.org",
		"all,aventra",
		"aventra\n",
	])
		assert.throws(() => selectProjects(key))
})

test("deployment identity tracks release headers and HTML but ignores cache age", async () => {
	const release = (extra = {}, html = "Home") =>
		releaseId(
			"aventra",
			async () =>
				new Response(html, {
					headers: { "content-type": "text/html", ...extra },
				}),
		)
	const base = await release()
	assert.equal(await release({ age: "60" }), base)
	assert.notEqual(await release({ etag: "new" }), base)
	assert.notEqual(await release({ "last-modified": "new" }), base)
	assert.notEqual(await release({}, "New home"), base)
	await assert.rejects(release({}, " "))
	await assert.rejects(
		releaseId("aventra", async () => new Response(null, { status: 503 })),
	)
})

test("only changed sites refresh and an unavailable site remains eligible for retry", async () => {
	const previous = Object.fromEntries(
		[...projects.keys()].map((k) => [k, "old"]),
	)
	assert.deepEqual(await changesSince(previous, async () => "old"), {
		changed: [],
		failed: [],
	})
	const probe = async (key) => {
		if (key === "vee-show-gh") throw new Error("Offline")
		return key === "aventra" ? "new" : "old"
	}
	assert.deepEqual(await changesSince(previous, probe), {
		changed: ["aventra"],
		failed: ["vee-show-gh"],
	})
	assert.equal(previous.aventra, "old")
})

test("a rolling deployment cannot publish a mismatched screenshot", async () => {
	let version = 0
	await assert.rejects(
		record(
			"aventra",
			async () => image,
			async () => ++version,
		),
		/changed during capture/,
	)
})

test("blank captures and unexpected image dimensions are rejected", async () => {
	const blank = await sharp({
		create: { width: 1360, height: 850, channels: 3, background: "white" },
	})
		.png()
		.toBuffer()
	await assert.rejects(encodePreview(blank), /low-contrast/)
	await assert.rejects(
		encodePreview(await sharp(image).resize(800).png().toBuffer()),
		/dimensions/,
	)
	assert.equal(isPreview(image), true)
	assert.equal(isPreview(image.subarray(0, -1)), false)
	const wrong = Buffer.from(image)
	wrong.writeUInt16LE(1200, 26)
	assert.equal(isPreview(wrong), false)
})

test("publishing only changes validated files, preserves other sites and skips duplicates", async (t) => {
	const root = await mkdtemp(join(tmpdir(), "previews-"))
	t.after(() => rm(root, { recursive: true, force: true }))
	const input = join(root, "candidates")
	const output = join(root, "published")
	await mkdir(input)
	await mkdir(output)
	const old = "a".repeat(64),
		next = "b".repeat(64)
	const manifest = (data) =>
		writeFile(join(input, "releases.json"), JSON.stringify(data))
	await writeFile(
		join(output, "releases.json"),
		JSON.stringify({ "vee-show-gh": old }),
	)
	await writeFile(join(output, "vee-show-gh.webp"), image)
	await manifest({ aventra: next })
	await writeFile(join(input, "aventra.webp"), image)
	const details = {
		summary: "A public car rental experience for travellers.",
		techStack: ["React", "TypeScript"],
	}
	await writeFile(
		join(input, "cards.json"),
		JSON.stringify({
			aventra: { ...details, href: "https://example.com" },
		}),
	)
	assert.equal(await publish(input, output), 3)
	assert.equal(await publish(input, output), 0)
	const first = await readFile(join(output, "cards.json"), "utf8")
	assert(!first.includes("example.com"))
	const index = await publishedCards(async () => new Response(first))
	const card = index.get(fixture[0])
	assert.deepEqual(card.techStack, details.techStack)
	assert.match(card.version, /^[a-f0-9]{64}$/)
	const revision = "c".repeat(40)
	const latest = await publishedCards(async () =>
		Response.json({ commit: revision, cards: JSON.parse(first) }),
	)
	assert.equal(latest.get(fixture[0]).commit, revision)
	const addresses = []
	await servePreview(
		"aventra.webp",
		fixture,
		async (url) => {
			addresses.push(url)
			return new Response(image)
		},
		card.version,
		revision,
	)
	assert(addresses[0].endsWith("/" + revision + "/aventra.webp"))
	await writeFile(
		join(input, "cards.json"),
		JSON.stringify({ aventra: { ...details, techStack: ["<script>"] } }),
	)
	await assert.rejects(publish(input, output), /Invalid details/)
	assert.equal(await readFile(join(output, "cards.json"), "utf8"), first)
	await manifest({ "../invalid": old })
	await assert.rejects(publish(input, output), /Invalid project/)
	await manifest({ aventra: old })
	await writeFile(join(input, "aventra.webp"), "invalid")
	await assert.rejects(publish(input, output), /Invalid WebP/)
	assert.deepEqual(
		JSON.parse(await readFile(join(output, "releases.json"))),
		{ aventra: next, "vee-show-gh": old },
	)
	for (const key of ["aventra", "vee-show-gh"])
		assert.deepEqual(await readFile(join(output, key + ".webp")), image)
})

test("published markers override the stack and invalid page text keeps the catalog summary", async () => {
	const summary = "A new search and comparison experience for travellers."
	const stack = ["Next.js", "TypeScript", "PostgreSQL"]
	assert.deepEqual(
		projectDetails(
			"aventra",
			{ summary: "Old" },
			{ description: summary, techStack: stack },
		),
		{ summary, techStack: stack },
	)
	const inferred = projectDetails("aventra", {
		summary: "<script>alert(1)</script>",
		detected: ["Next.js"],
	})
	assert(inferred.techStack.includes("Next.js"))
	assert(!inferred.techStack.includes("Vite"))
	assert(!inferred.summary.includes("<script>"))
	assert.throws(() =>
		projectDetails("aventra", { summary, stack: "NestJS,NestJS" }),
	)
	assert.equal(
		(await publishedCards(async () => new Response("invalid"))).size,
		0,
	)
	assert.equal(
		(
			await publishedCards(async () => {
				throw new Error("offline")
			})
		).size,
		0,
	)
})

test("gallery only serves a known valid screenshot and redirects to its bundled copy on failure", async () => {
	let calls = 0
	const request = async () => {
		calls++
		return new Response(image)
	}
	assert.equal((await servePreview("../foo", fixture, request)).status, 404)
	assert.equal(calls, 0)
	const response = await servePreview("aventra.webp", fixture, request)
	assert.equal(response.status, 200)
	assert.equal(response.headers.get("content-type"), "image/webp")
	assert.deepEqual(Buffer.from(await response.arrayBuffer()), image)
	for (const bad of [
		async () => new Response("bad"),
		async () => new Response(null, { status: 404 }),
		async () => {
			throw new Error("timeout")
		},
	]) {
		const fallback = await servePreview("aventra.webp", fixture, bad)
		assert.equal(fallback.status, 307)
		assert.equal(fallback.headers.get("location"), fixture[0])
	}
})

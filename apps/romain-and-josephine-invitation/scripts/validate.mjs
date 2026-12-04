import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, readdir, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

export const appRoot = fileURLToPath(new URL("../", import.meta.url));

export async function validate(root = path.join(appRoot, "public")) {
	const html = await readFile(path.join(root, "index.html"), "utf8");
	const css = await readFile(path.join(root, "styles.css"), "utf8");
	const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
	assert.equal(new Set(ids).size, ids.length, "HTML IDs must be unique");
	for (const id of [
		"welcome",
		"date",
		"chapter-1",
		"chapter-2",
		"chapter-3",
		"invitation",
		"rsvp",
		"wedding-programme",
		"background-music",
	]) {
		assert(ids.includes(id), `Missing invitation section: ${id}`);
	}
	const files = new Set(["styles.css", "story.js", "rsvp.js"]);
	for (const match of html.matchAll(/(?:src|href)="([^\"]+)"/g)) {
		const url = match[1];
		if (url.startsWith("#"))
			assert(ids.includes(url.slice(1)), `Unknown destination: ${url}`);
		else if (!/^(?:[a-z]+:|\/\/)/i.test(url)) files.add(url);
	}
	for (const match of css.matchAll(/url\(["']?(assets\/[^"')]+)["']?\)/g))
		files.add(match[1]);
	for (const file of files) {
		const resolved = path.resolve(root, file);
		assert(
			resolved.startsWith(path.resolve(root) + path.sep),
			`Asset outside public directory: ${file}`,
		);
		assert((await stat(resolved)).isFile(), `Missing asset: ${file}`);
	}
	const manifest = JSON.parse(
		await readFile(path.join(appRoot, "asset-integrity.json"), "utf8"),
	);
	for (const asset of manifest) {
		const content = await readFile(path.join(root, asset.path));
		assert.equal(
			createHash("sha256").update(content).digest("hex"),
			asset.sha256,
			`Changed approved asset: ${asset.path}`,
		);
	}
	const actualAssets = (
		await readdir(path.join(root, "assets"), {
			recursive: true,
			withFileTypes: true,
		})
	).filter((entry) => entry.isFile());
	assert.equal(
		actualAssets.length,
		manifest.length,
		"Unexpected unverified public asset",
	);
	assert.equal(
		manifest.filter((asset) => asset.path.startsWith("assets/photos/"))
			.length,
		6,
	);
	const calendar = await readFile(
		path.join(root, "assets/romain-and-josephine-save-the-date.ics"),
		"utf8",
	);
	assert(
		calendar.includes("DTSTART:20270109T080000Z"),
		"Incorrect ceremony date/time",
	);
	console.log(
		`Verified invitation sections, local links and ${manifest.length} unchanged assets, including six original photos and the soundtrack.`,
	);
}

if (
	process.argv[1] &&
	path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
	await validate();

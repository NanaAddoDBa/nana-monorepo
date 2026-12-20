import { mkdir, writeFile, appendFile } from "node:fs/promises"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { setTimeout as delay } from "node:timers/promises"
import { chromium } from "playwright"
import sharp from "sharp"
import { projects, selectProjects } from "./catalog.mjs"
import { releaseId } from "./releases.mjs"
import { collectDetails } from "./details.mjs"

const viewport = { width: 1360, height: 850 }
const titles = {
	"vee-show-gh": /vee show/i,
	"ahoofe-nkuto": /nkuto/i,
	"my-flashcards": /flashcards/i,
	"expense-tracker": /expense tracker/i,
	"sales-support": /sales.*support/i,
	aventra: /aventra/i,
}

export async function encodePreview(png) {
	const image = sharp(png, {
		limitInputPixels: viewport.width * viewport.height,
	})
	const { width, height } = await image.metadata()
	if (width !== viewport.width || height !== viewport.height)
		throw new Error("Unexpected screenshot dimensions")
	const { channels } = await image.stats()
	if (!channels.slice(0, 3).some((c) => c.stdev > 12))
		throw new Error("Empty or low-contrast screenshot")
	const webp = await image
		.webp({ quality: 90, effort: 6, smartSubsample: true })
		.toBuffer()
	if (webp.length < 10000 || webp.length > 1000000)
		throw new Error("Unexpected screenshot size")
	return webp
}

async function capture(browser, key) {
	const url = projects.get(key)
	const page = await browser.newPage({
		viewport,
		deviceScaleFactor: 1,
		locale: "en-GB",
		timezoneId: "Europe/Berlin",
		reducedMotion: "reduce",
		colorScheme: "light",
		acceptDownloads: false,
		serviceWorkers: "block",
	})
	page.setDefaultTimeout(15000)
	try {
		const response = await page.goto(url, {
			waitUntil: "domcontentloaded",
			timeout: 30000,
		})
		if (response?.status() !== 200 || page.url() !== url)
			throw new Error("Unexpected destination or HTTP status")
		await page.locator("body").waitFor()
		if (key === "expense-tracker") {
			await page
				.getByRole("button", { name: "Explore demo", exact: true })
				.click()
			await page
				.getByText("Money Overview", { exact: true })
				.first()
				.waitFor()
			await page
				.getByText(/starter sample data loaded/i)
				.first()
				.waitFor({ state: "hidden" })
		}
		await page.waitForFunction(
			() =>
				document.body.innerText.trim().length > 90 &&
				document.styleSheets.length > 0,
		)
		await page
			.waitForLoadState("networkidle", { timeout: 6000 })
			.catch(() => {})
		await page.evaluate(() => document.fonts.ready)
		await delay(1600)
		if (page.url() !== url || !titles[key]?.test(await page.title()))
			throw new Error("Unexpected page identity")
		const text = await page.locator("body").innerText()
		if (
			/application error:|internal server error|page not found|checking your browser|site unavailable|verify you are human/i.test(
				text,
			)
		)
			throw new Error("Error page")
		await page.waitForFunction(() =>
			Array.from(document.images).every((image) => {
				const box = image.getBoundingClientRect()
				return (
					box.width < 80 ||
					box.height < 60 ||
					box.top >= innerHeight ||
					box.bottom <= 0 ||
					(image.complete && image.naturalWidth > 0)
				)
			}),
		)
		const details = await collectDetails(page, key)
		const image = await encodePreview(
			await page.screenshot({
				animations: "disabled",
				caret: "hide",
				timeout: 15000,
			}),
		)
		return { image, details }
	} finally {
		await page.close()
	}
}

export async function record(key, render, probe = releaseId) {
	const release = await probe(key)
	const bytes = await render(key)
	if ((await probe(key)) !== release)
		throw new Error("Release changed during capture")
	return { release, bytes }
}

async function main() {
	const selected = selectProjects(process.env.PREVIEW_PROJECTS ?? "all")
	const output = resolve(
		process.env.PREVIEW_OUTPUT ?? "../../output/preview-candidates",
	)
	await mkdir(output, { recursive: true })
	const browser = await chromium.launch()
	const releases = {}
	const cards = {}
	try {
		for (const key of selected) {
			for (let attempt = 1; attempt <= 2; attempt++) {
				try {
					const { release, bytes } = await record(key, (project) =>
						capture(browser, project),
					)
					await writeFile(resolve(output, key + ".webp"), bytes.image)
					cards[key] = bytes.details
					releases[key] = release
					console.log(key, bytes.image.length, "bytes")
					break
				} catch (error) {
					console.warn(
						key,
						"attempt",
						attempt,
						error.name,
						error.message.split("\n")[0].slice(0, 100),
					)
					if (attempt === 1) await delay(2500)
				}
			}
		}
	} finally {
		await browser.close()
	}
	await writeFile(resolve(output, "releases.json"), JSON.stringify(releases))
	await writeFile(resolve(output, "cards.json"), JSON.stringify(cards))
	const captured = Object.keys(releases)
	const failed = selected.filter((key) => !captured.includes(key))
	if (process.env.GITHUB_OUTPUT)
		await appendFile(
			process.env.GITHUB_OUTPUT,
			`count=${captured.length}\nfailed=${failed.join(",")}\n`,
		)
	if (failed.length) {
		console.error("Keeping previous screenshots for", failed)
		process.exitCode = 1
	}
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) await main()

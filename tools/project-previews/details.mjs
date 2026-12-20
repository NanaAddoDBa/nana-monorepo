import { projectsData } from "../../apps/nana-portfolio/data/projectsData.ts"
import { validDetails } from "../../apps/nana-portfolio/lib/projectPreviews.ts"
import { projects } from "./catalog.mjs"

const normalize = (value) =>
	typeof value === "string" ? value.replace(/\s+/gu, " ").trim() : ""

export function projectDetails(key, metadata, manifest = null) {
	const project = projectsData.items.find(
		(p) => p.preview.href === projects.get(key),
	)
	if (!project) throw new Error("Unknown portfolio project")
	const explicit =
		manifest?.techStack ?? metadata.stack?.split(",").map(normalize)
	// Browser markers can confirm frontend changes, but cannot identify a private backend.
	const stack = new Set(project.techStack)
	const detected = metadata.detected ?? []
	if (
		detected.some((name) =>
			["Vue.js", "Angular", "Svelte"].includes(name),
		) &&
		!detected.includes("React")
	) {
		stack.delete("React")
		stack.delete("Next.js")
	}
	if (detected.includes("Next.js")) stack.delete("Vite")
	if (detected.includes("Vite")) stack.delete("Next.js")
	for (const name of detected) stack.add(name)
	const techStack = explicit ?? [...stack]
	const summary = normalize(
		manifest?.summary ?? manifest?.description ?? metadata.summary,
	)
	if (explicit && !validDetails({ summary: project.summary, techStack }))
		throw new Error("Invalid published technology list")
	if (manifest && !validDetails({ summary, techStack }))
		throw new Error("Invalid published project details")
	return {
		summary: validDetails({ summary, techStack: project.techStack })
			? summary
			: project.summary,
		techStack: validDetails({ summary: project.summary, techStack })
			? techStack
			: project.techStack,
	}
}

export async function collectDetails(page, key) {
	const metadata = await page.evaluate(() => {
		const meta = (selector) =>
			document.querySelector(selector)?.getAttribute("content")?.trim()
		const detected = []
		const scripts = Array.from(document.scripts, (s) => s.src)
		if (scripts.some((src) => src.includes("/_next/static/")))
			detected.push("Next.js")
		if (document.querySelector("[ng-version]")) detected.push("Angular")
		if (document.querySelector("[data-v-app]")) detected.push("Vue.js")
		if (document.querySelector("[data-sveltekit-preload-data]"))
			detected.push("Svelte")
		if (
			Array.from(document.querySelectorAll("body,body *"))
				.slice(0, 40)
				.some((el) =>
					Object.getOwnPropertyNames(el).some((name) =>
						name.startsWith("__reactFiber$"),
					),
				)
		)
			detected.push("React")
		if (window.gsap?.version) detected.push("GSAP")
		if (
			Array.from(document.styleSheets).some((sheet) => {
				try {
					return Array.from(sheet.cssRules).some((rule) =>
						rule.cssText.includes("--tw-ring-offset-shadow"),
					)
				} catch {
					return false
				}
			})
		)
			detected.push("Tailwind CSS")
		return {
			summary:
				meta('meta[name="portfolio:description"]') ||
				meta('meta[name="description"]') ||
				meta('meta[property="og:description"]'),
			stack: meta('meta[name="portfolio:stack"]'),
			detected,
		}
	})
	const url = new URL("portfolio.json", projects.get(key))
	const response = await fetch(url, {
		signal: AbortSignal.timeout(6000),
		redirect: "manual",
	}).catch(() => null)
	let manifest = null
	if (
		response?.ok &&
		response.headers.get("content-type")?.includes("application/json")
	) {
		if (Number(response.headers.get("content-length")) > 8192)
			throw new Error("Oversized project metadata")
		const text = await response.text()
		if (text.length > 8192) throw new Error("Oversized project metadata")
		manifest = JSON.parse(text)
		if (
			!manifest ||
			typeof manifest !== "object" ||
			Array.isArray(manifest)
		)
			throw new Error("Invalid project metadata")
	}
	return projectDetails(key, metadata, manifest)
}

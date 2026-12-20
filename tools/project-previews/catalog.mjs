import { projectsData } from "../../apps/nana-portfolio/data/projectsData.ts"

export const projects = new Map()
for (const { preview } of projectsData.items) {
	const match = /^\/images\/projects\/([a-z0-9-]+)\.webp$/.exec(preview.image)
	if (
		!match ||
		projects.has(match[1]) ||
		new URL(preview.href).protocol !== "https:"
	) {
		throw new Error("Invalid or duplicate project preview")
	}
	projects.set(match[1], preview.href)
}

export function selectProjects(input) {
	if (input === "all") return [...projects.keys()]
	const keys = [...new Set(input.split(","))]
	if (keys.some((key) => !projects.has(key)))
		throw new Error("Unknown portfolio project")
	return keys
}

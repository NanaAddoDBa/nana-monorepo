import type { SkillsData } from "@/types/aboutSectionTypes"

const items = (names: string[]) =>
	names.map((name) => ({
		name,
		slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
	}))

export const skillsData: SkillsData = {
	programming: [
		{
			category: "Frontend",
			items: items([
				"React",
				"Next.js",
				"TypeScript",
				"JavaScript (ES6+)",
				"HTML5",
				"CSS3",
				"Tailwind CSS",
				"shadcn/ui",
			]),
		},
		{
			category: "APIs & data",
			items: items([
				"SQL",
				"Node.js",
				"NestJS",
				"REST APIs",
				"PostgreSQL",
				"Supabase",
				"Prisma",
				"Firebase",
			]),
		},
		{
			category: "Forms & data visualisation",
			items: items([
				"React Hook Form",
				"Zod",
				"Yup",
				"Recharts",
				"TanStack Table",
				"@react-pdf/renderer",
			]),
		},
		{
			category: "Animation & 3D",
			items: items(["Framer Motion", "GSAP", "Blender"]),
		},
	],
	testing: [
		{
			category: "Testing & quality",
			items: items([
				"Playwright",
				"Cypress",
				"Jest",
				"Vitest",
				"LitterBox",
				"Whisker",
			]),
		},
		{
			category: "AI applications",
			items: items([
				"LLM orchestration",
				"Agentic systems",
				"Retrieval-augmented generation (RAG)",
				"Embeddings",
				"Vector search",
				"pgvector",
				"Tool-based validation",
			]),
		},
	],
	productivity: [
		{
			category: "Cloud & containers",
			items: items(["Google Cloud Run", "Docker", "Docker Compose"]),
		},
		{
			category: "Development & delivery",
			items: items(["Git", "GitHub Actions", "Vite", "CI/CD"]),
		},
	],
	languageSkills: [
		{ name: "English", slug: "english", level: "Native" },
		{ name: "German", slug: "german", level: "B1" },
		{ name: "Twi", slug: "twi", level: "Native" },
	],
	softSkills: [
		{
			category: "Working together",
			items: items([
				"Requirements gathering",
				"Milestone planning",
				"Client demos",
				"Post-launch support",
			]),
		},
	],
}

export const skillsAccordionSectionsData = [
	{
		id: "programming",
		title: "Frontend, APIs & data",
		type: "categories",
		dataKey: "programming",
	},
	{
		id: "testing",
		title: "AI applications & testing",
		type: "categories",
		dataKey: "testing",
	},
	{
		id: "productivity",
		title: "Cloud & delivery",
		type: "categories",
		dataKey: "productivity",
	},
	{
		id: "languages-spoken",
		title: "Languages",
		type: "languages",
		dataKey: "languageSkills",
	},
	{
		id: "soft-skills",
		title: "Collaboration",
		type: "categories",
		dataKey: "softSkills",
	},
] as const

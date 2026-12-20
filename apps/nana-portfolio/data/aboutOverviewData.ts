import type { AboutOverviewData } from "@/types/aboutSectionTypes"

export const aboutOverviewData = {
	eyebrow: "A little about me",
	heading: "From client work to research in Passau",
	summary:
		"I’m Nana Addo Dankwa Bampoe Addo. As a freelance software engineer, I work directly with clients, from the first demo to launch and ongoing support. I’m also completing an M.Sc. in Computer Science at the University of Passau. My thesis explores how an AI tutor can help beginners debug Scratch projects while leaving them in control of every change.",
	stats: [
		{
			id: "focus",
			value: "React + TypeScript",
			label: "Frontend engineering",
		},
		{ id: "approach", value: "LLMs + retrieval", label: "AI applications" },
		{
			id: "education",
			value: "March 2027",
			label: "Expected M.Sc. graduation",
		},
	],
	expertiseHeading: "What I bring to a team",
	expertiseItems: [
		{
			id: "frontend-development",
			title: "Frontend engineering",
			description:
				"I design mobile forms, searchable catalogues and publishing tools with React, TypeScript and Next.js.",
			iconKey: "laptop",
		},
		{
			id: "ai-applications",
			title: "AI applications",
			description:
				"I build assistants that cite the handbook page behind an answer or run tests before suggesting a code change.",
			iconKey: "blocks",
		},
		{
			id: "testing-quality",
			title: "Testing & delivery",
			description:
				"I use Playwright to test key user journeys and GitHub Actions to check builds and run tests before release.",
			iconKey: "testTube",
		},
	],
	closingNote:
		"I’m available for full-time frontend or AI application engineering roles with one month’s notice.",
} satisfies AboutOverviewData

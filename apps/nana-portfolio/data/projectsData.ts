import type { ProjectsData } from "@/types/projectsSectionTypes"

export const projectsData: ProjectsData = {
	heading: "Selected projects",
	items: [
		{
			id: "vee-show-gh",
			title: "The Vee Show GH",
			category: "Digital media",
			status: "Client website",
			featured: true,
			summary:
				"Search interviews and Shorts from The Vee Show GH. Viewers can send stories and questions to the host. Editors review submissions and publish articles in a private studio.",
			techStack: [
				"React",
				"TypeScript",
				"NestJS",
				"Firestore",
				"YouTube Data API",
				"remotion",
				"sharp",
				"React Router",
				"Framer Motion",
				"Tailwind CSS",
			],
			preview: {
				href: "https://veeshowgh.com/",
				label: "Visit website",
				image: "/images/projects/vee-show-gh.webp",
				alt: "The Vee Show homepage with host Victoria Sequence and a video search bar.",
			},
			repository: { private: true },
		},
		{
			id: "ahoofe-nkuto",
			title: "Ahoofe Nkuto",
			category: "Skincare",
			status: "Development preview",
			featured: true,
			summary:
				"Explore the botanical ingredients in a Ghanaian skincare range. Build a body care routine and save products for later. A simulated checkout estimates delivery fees by region. Shoppers can also browse the catalogue by preference.",
			techStack: [
				"Next.js",
				"React",
				"TypeScript",
				"GSAP",
				"Firebase Hosting",
				"Tailwind CSS",
				"Zod",
			],
			preview: {
				href: "https://ahoofe-nkuto-dev.web.app/",
				label: "Open preview",
				image: "/images/projects/ahoofe-nkuto.webp",
				alt: "Ahoofe Nkuto’s storefront featuring a green skincare jar and pump bottle against gold silk.",
			},
			repository: { private: true },
		},
		{
			id: "flashcard-learning-platform",
			title: "My Flashcards",
			category: "Learning",
			status: "Web app",
			featured: true,
			summary:
				"Study a deck one card at a time and rate each answer. Spaced repetition brings difficult cards back sooner. Review past sessions in your study history.",
			techStack: [
				"React",
				"JavaScript",
				"Vite",
				"Tailwind CSS",
				"Motion",
				"React Router",
			],
			preview: {
				href: "https://my-flashcards-aebiomb2jq-ey.a.run.app/",
				label: "Open app",
				image: "/images/projects/my-flashcards.webp",
				alt: "An interactive JavaScript flashcard asking what a closure is.",
			},
			repository: { private: true },
		},
		{
			id: "mobile-expenses-tracker",
			title: "Expense Tracker & Budget Manager",
			category: "Personal finance",
			status: "Sample data",
			featured: true,
			source: "github",
			summary:
				"Use sample transactions in your browser to track cash flow, compare spending with budgets, and follow savings goals. The full app also supports read-only bank imports.",
			techStack: [
				"React",
				"TypeScript",
				"NestJS",
				"Prisma",
				"PostgreSQL",
				"helmet",
				"rxjs",
				"D3.js",
				"Tailwind CSS",
			],
			preview: {
				href: "https://nanaaddodba.github.io/Mobile-expence-tracker/",
				label: "Explore demo",
				image: "/images/projects/expense-tracker.webp",
				alt: "The demo dashboard showing income, expenses, savings rate and a budget warning.",
			},
			repository: {
				private: false,
				href: "https://github.com/NanaAddoDBa/Mobile-expence-tracker",
			},
		},
		{
			id: "sales-support",
			title: "AI Sales & Customer Support",
			category: "Customer service",
			status: "Interactive preview",
			featured: true,
			source: "github",
			summary:
				"Take over a sample support chat while an AI assistant drafts a reply to a shopper. See how a staff reply blocks the pending draft. Hand the chat back without sending the old message.",
			techStack: ["JavaScript", "HTML", "CSS", "SVG"],
			preview: {
				href: "https://nanaaddodba.github.io/AI-Sales-Customer-Support-SaaS/",
				label: "Try the handoff",
				image: "/images/projects/sales-support.webp",
				alt: "A shopper’s exchange request and the option to take over a pending AI reply.",
			},
			repository: {
				private: false,
				href: "https://github.com/NanaAddoDBa/AI-Sales-Customer-Support-SaaS/tree/gh-pages",
			},
		},
		{
			id: "aventra",
			title: "Aventra",
			category: "Car rental",
			status: "Interactive demo",
			featured: true,
			source: "github",
			summary:
				"Filter a sample rental fleet by location, transmission and daily rate. Save vehicles for later. Estimate the cost for your dates and prepare an enquiry for the rental team.",
			techStack: [
				"React",
				"TypeScript",
				"React Router",
				"Tailwind CSS",
				"Vite",
			],
			preview: {
				href: "https://nanaaddodba.github.io/rent-car-react/",
				label: "Explore demo",
				image: "/images/projects/aventra.webp",
				alt: "Aventra’s rental homepage with a car beside a lake and a trip planner.",
			},
			repository: {
				private: false,
				href: "https://github.com/NanaAddoDBa/nana-monorepo/tree/main/apps/rent-car",
			},
		},
	],
	additional: [
		{
			id: "guided-scratch-tutor",
			title: "Guided Agentic AI Tutor for Scratch",
			category: "Master’s thesis in progress · University of Passau",
			summary:
				"The tutor asks guiding questions and tests suggested edits in a separate copy of the learner’s project. Learners decide which changes to apply. I verified the prototype with 102 tests across 10 suites.",
			techStack: ["React", "LitterBox", "Whisker", "Docker Compose"],
		},
		{
			id: "knowledge-assistant",
			title: "AI Knowledge Assistant",
			category: "Volunteer project · AIESEC in Passau",
			summary:
				"Volunteers can ask a question and follow the answer back to the exact page in a handbook. The assistant combines keyword and vector search across uploaded PDFs.",
			techStack: ["Next.js", "TypeScript", "Supabase", "pgvector"],
		},
		{
			id: "ai-customer-support-agent",
			title: "AI Customer Support Agent",
			category: "Messaging",
			summary:
				"A Telegram assistant that looks up information in a business knowledge base before answering customer questions.",
			techStack: ["RAG", "LLM APIs", "Telegram"],
		},
		{
			id: "ecommerce-storefront-prototype",
			title: "E-commerce Storefront",
			category: "Prototype",
			summary:
				"A responsive shop with catalogue search, filters, a wishlist and a persistent cart. Playwright tests cover the main shopping journeys.",
			techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Playwright"],
		},
	],
}

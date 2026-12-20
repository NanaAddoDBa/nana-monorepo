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
				"Viewers can search episodes and short clips. I built an editor so the team can publish stories and change images without a developer.",
			techStack: ["React", "TypeScript", "NestJS", "Firebase"],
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
				"A Ghanaian skincare storefront where shoppers can explore ingredients, pair body butters with fragrances and estimate delivery costs.",
			techStack: ["Next.js", "TypeScript", "Blender", "GSAP"],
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
				"Study a deck one card at a time, reveal the answer and rate your recall. The app uses that rating to schedule your next review.",
			techStack: ["React", "Vite", "Supabase", "PostgreSQL"],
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
				"Track spending, compare expenses with monthly budgets and set savings goals. The demo keeps sample transactions in your browser.",
			techStack: ["React", "TypeScript", "NestJS", "Prisma"],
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
				"Step into a sample chat while an AI assistant is drafting a reply. See what happens to the pending message when a staff member takes over.",
			techStack: ["React", "TypeScript", "Vite"],
			preview: {
				href: "https://nanaaddodba.github.io/AI-Sales-Customer-Support-SaaS/",
				label: "Try the handoff",
				image: "/images/projects/sales-support.webp",
				alt: "A shopper’s exchange request and the option to take over a pending AI reply.",
			},
			repository: {
				private: false,
				href: "https://github.com/NanaAddoDBa/AI-Sales-Customer-Support-SaaS",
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
				"Compare sample rental cars by location, daily rate and transmission. Save favourites and prepare an enquiry for your travel dates.",
			techStack: ["React", "TypeScript", "Vite", "Tailwind CSS"],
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
			title: "Guided AI Tutor for Scratch",
			category: "Master’s thesis in progress · University of Passau",
			summary:
				"The tutor asks guiding questions and tests suggested edits in a separate copy of the learner’s project. Learners decide which changes to apply. The implementation has 102 tests across 10 suites.",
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

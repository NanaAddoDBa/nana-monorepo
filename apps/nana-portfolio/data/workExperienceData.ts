import type { WorkExperienceData } from "@/types/aboutSectionTypes"

export const workExperienceData: WorkExperienceData = {
	eyebrow: "Experience",
	heading: "Professional experience",
	intro: "I’ve built software for media teams, retailers, volunteers, inspectors and branch managers in Ghana and Germany.",
	items: [
		{
			id: "freelance-software-engineer",
			role: "Freelance Software Engineer",
			company: "The Vee Show GH & Ahoofe Nkuto",
			location: "Remote",
			period: "Apr 2026 – Present",
			summary:
				"I plan milestones with clients, demo working features and use GitHub Actions to test builds before release.",
			responsibilities: [
				"Built and deployed The Vee Show GH with searchable episodes and short clips. The editorial team can publish stories and update images independently.",
				"I’m building Ahoofe Nkuto’s skincare storefront. The development preview includes ingredient filters, fragrance selection, a persistent cart and simulated checkout with regional delivery estimates.",
				"Created 3D product visuals in Blender and animated the storefront with GSAP.",
			],
			skills: [
				"React",
				"TypeScript",
				"Next.js",
				"NestJS",
				"Firebase",
				"PostgreSQL",
				"GitHub Actions",
			],
		},
		{
			id: "aiesec-frontend-developer",
			role: "Frontend Developer",
			company: "AIESEC in Passau",
			location: "Passau, Germany",
			workType: "Volunteer",
			period: "Oct 2025 – Mar 2026",
			summary:
				"I built tools for programme matching, volunteer onboarding and internship contracts.",
			responsibilities: [
				"Replaced a 20+ field recruitment form with three mobile steps. Completion rose from 25% to 65%, sign-up time fell from five minutes to 45 seconds and the page scored 99/100 for mobile performance in Lighthouse.",
				"Built a knowledge assistant that cites individual handbook pages. It scored 92% for faithfulness on a 30-question benchmark and reduced repeat enquiries to team leaders by 70%.",
				"Replaced manual Word editing with versioned contract templates and a live PDF preview. Staff could generate a personalised contract in seconds.",
			],
			skills: [
				"React",
				"Next.js",
				"TypeScript",
				"Supabase",
				"pgvector",
				"Zod",
				"@react-pdf/renderer",
			],
		},
		{
			id: "everything-beaded-software-developer",
			role: "Software Developer",
			company: "Everything Beaded",
			location: "Accra, Ghana",
			period: "Jan 2021 – Jan 2024",
			summary:
				"I built catalogue and inventory tools for 50+ vendors on a marketplace with 1,000+ daily active users.",
			responsibilities: [
				"Connected React forms to REST APIs so vendors could manage stock, pricing, product variants and personalisation.",
				"Gave each shop a shareable storefront and added search across the marketplace.",
				"Added Playwright tests to every pull request, cutting QA approval time by more than half.",
			],
			skills: ["React", "REST APIs", "Playwright"],
		},
		{
			id: "fda-national-service",
			role: "IT Officer",
			company: "Food and Drugs Authority",
			location: "Ghana",
			workType: "National Service",
			period: "Sep 2019 – Sep 2020",
			summary:
				"I built web tools for field inspections, product surveillance and licensing.",
			responsibilities: [
				"Created a compliance dashboard that flagged licences due to expire within 90 days.",
				"Enabled inspectors to fill in checklists offline and sync records when connectivity returned.",
				"Built a step-by-step eligibility and document checklist for small food producers that halved incomplete submissions.",
			],
			skills: ["React", "TypeScript", "React Table", "Recharts", "Yup"],
		},
		{
			id: "ccml-it-intern",
			role: "IT Technician Intern",
			company: "Christian Community Microfinance Ltd",
			location: "Ghana",
			period: "Jun 2018 – Sep 2018",
			summary:
				"I built a read-only Portfolio-at-Risk dashboard that processed end-of-day banking CSV files in the browser.",
			responsibilities: [
				"Branch managers could filter arrears at 30, 60 and 90 days and export collection lists without direct access to the banking database.",
			],
			skills: ["React", "TypeScript", "CSV"],
		},
	],
}

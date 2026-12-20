import type { HeroSlide } from "@/types/heroSectionTypes"

export const heroSlidesData = [
	{
		id: "intro",
		variant: "image",
		eyebrow: "Frontend & AI application engineer",
		title: "Hi, I'm Nana Addo.",
		highlightLine: "I build web apps and AI assistants.",
		description:
			"I use React, Next.js and TypeScript to build storefronts, media platforms and tools that help people learn to code.",
		primaryAction: {
			type: "link",
			label: "Explore my work",
			href: "#projects",
			variant: "primary",
		},
		secondaryAction: {
			type: "link",
			label: "Get in touch",
			href: "#contact",
			variant: "secondary",
		},
		image: {
			src: "/images/profile/nana-portrait.png",
			alt: "Nana Addo Dankwa Bampoe Addo",
		},
		supportingPoints: ["React & TypeScript", "Next.js", "Applied AI"],
	},
] satisfies HeroSlide[]

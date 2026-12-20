import { ArrowUpRight } from "lucide-react"

import { SectionShell } from "@/components/shared/sectionShell"
import { projectsData } from "@/data/projectsData"
import { connection } from "next/server"
import { publishedCards } from "@/lib/projectPreviews"
import { ProjectCard, ProjectSummary } from "./projectsCard"

export async function ProjectsSection() {
	await connection()
	const cards = await publishedCards()
	return (
		<SectionShell
			id="projects"
			aria-labelledby="projects-heading"
			className="scroll-mt-0 border-y border-border bg-secondary/20"
			contentClassName="pt-8 md:pt-10 lg:pt-10"
		>
			<div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 pb-7">
				<div className="space-y-3">
					<p className="text-xs font-semibold tracking-[0.2em] text-primary uppercase">
						Websites &amp; demos
					</p>
					<h2
						id="projects-heading"
						className="font-heading text-3xl md:text-4xl"
					>
						{projectsData.heading}
					</h2>
				</div>
				<a
					href="https://github.com/NanaAddoDBa"
					target="_blank"
					rel="noopener noreferrer"
					className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:text-primary"
				>
					More on GitHub
					<ArrowUpRight
						className="size-4"
						aria-hidden="true"
					/>
				</a>
			</div>
			<div className="grid gap-6 md:grid-cols-2">
				{projectsData.items.map((project) => (
					<ProjectCard
						key={project.id}
						project={project}
						card={cards.get(project.preview.image)}
					/>
				))}
			</div>
			<div className="mt-14 space-y-7">
				<h3 className="font-heading text-2xl md:text-3xl">
					Research &amp; other projects
				</h3>
				<div className="grid gap-x-8 gap-y-7 md:grid-cols-2">
					{projectsData.additional.map((project) => (
						<ProjectSummary
							key={project.id}
							project={project}
						/>
					))}
				</div>
			</div>
		</SectionShell>
	)
}

import Image from "next/image"
import { ArrowUpRight, Code2, LockKeyhole } from "lucide-react"

import type { HostedProject, ProjectItem } from "@/types/projectsSectionTypes"
import type { PublishedCard } from "@/lib/projectPreviews"

function Technologies({ stack }: Readonly<{ stack: string[] }>) {
	return (
		<ul
			aria-label="Technologies"
			className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-muted-foreground"
		>
			{stack.map((name) => (
				<li key={name}>{name}</li>
			))}
		</ul>
	)
}

export function ProjectCard({
	project,
	card,
}: Readonly<{
	project: HostedProject
	card?: PublishedCard
}>) {
	const { id, title, preview, repository } = project
	const { summary, techStack } = card ?? project

	return (
		<article
			id={id}
			aria-labelledby={`${id}-title`}
			className="grid grid-cols-1 grid-rows-[auto_1fr_auto] rounded-2xl border border-border bg-card transition-colors focus-within:border-primary hover:border-primary/40"
		>
			<a
				href={preview.href}
				target="_blank"
				rel="noopener noreferrer"
				aria-label={`${preview.label} for ${title} (opens in a new tab)`}
				className="group col-start-1 row-span-3 row-start-1 grid grid-rows-subgrid rounded-2xl"
			>
				<div className="overflow-hidden rounded-t-2xl border-b border-border bg-muted">
					<Image
						src={
							preview.image.replace(
								"/images/projects/",
								"/api/project-previews/"
							) +
							(card ? "?v=" + card.version : "") +
							(card?.commit ? "&r=" + card.commit : "")
						}
						alt={preview.alt}
						width={1360}
						height={850}
						unoptimized
						className="h-auto w-full motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.02]"
					/>
				</div>
				<div className="flex flex-col gap-3 p-5 lg:p-6">
					<p className="text-xs font-semibold tracking-wider text-primary uppercase">
						{project.category} · {project.status}
					</p>
					<h3
						id={`${id}-title`}
						className="font-heading text-2xl leading-tight text-balance lg:text-[1.7rem]"
					>
						{title}
					</h3>
					<p className="text-sm leading-6 text-muted-foreground lg:text-base lg:leading-7">
						{summary}
					</p>
					<div className="mt-auto pt-2">
						<Technologies stack={techStack} />
					</div>
				</div>
				<span className="mx-5 flex min-h-15 items-center gap-1.5 border-t border-border pr-28 text-sm font-bold text-primary group-hover:underline group-hover:underline-offset-4 lg:mx-6">
					{preview.label}
					<ArrowUpRight
						className="size-4"
						aria-hidden="true"
					/>
				</span>
			</a>
			{repository.private ? (
				<span className="pointer-events-none col-start-1 row-start-3 mr-5 inline-flex items-center gap-1.5 justify-self-end text-xs text-muted-foreground lg:mr-6">
					<LockKeyhole
						className="size-3.5"
						aria-hidden="true"
					/>
					Private repo
				</span>
			) : (
				<a
					href={repository.href}
					target="_blank"
					rel="noopener noreferrer"
					aria-label={`View source for ${title} on GitHub (opens in a new tab)`}
					className="col-start-1 row-start-3 mr-5 inline-flex min-h-11 items-center gap-1.5 self-center justify-self-end text-xs font-semibold text-muted-foreground hover:text-primary lg:mr-6"
				>
					<Code2
						className="size-4"
						aria-hidden="true"
					/>
					View source
				</a>
			)}
		</article>
	)
}

export function ProjectSummary({
	project,
}: Readonly<{ project: ProjectItem }>) {
	return (
		<article
			id={project.id}
			className="grid content-start gap-3 border-t border-border pt-6"
		>
			<p className="text-xs font-semibold text-primary">
				{project.category}
			</p>
			<h4 className="font-heading text-xl">{project.title}</h4>
			<p className="text-sm leading-6 text-muted-foreground">
				{project.summary}
			</p>
			<Technologies stack={project.techStack} />
		</article>
	)
}

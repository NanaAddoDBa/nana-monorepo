export type ProjectLink = {
	label: string
	href: string
}

export type ProjectItem = {
	id: string
	title: string
	organization?: string
	summary: string
	techStack: string[]
	category: string
	featured?: boolean
	status?: string
	outcomes?: string[]
	links?: ProjectLink[]
	owner?: string
	updatedAt?: string
	source?: "professional" | "github"
	stars?: number
	forks?: number
}

export type HostedProject = ProjectItem & {
	status: string
	preview: {
		href: `https://${string}`
		label: string
		image: `/images/projects/${string}.webp`
		alt: string
	}
	repository:
		| { private: true }
		| { private: false; href: `https://github.com/${string}` }
}

export type ProjectsData = {
	heading: string
	items: HostedProject[]
	additional: ProjectItem[]
}

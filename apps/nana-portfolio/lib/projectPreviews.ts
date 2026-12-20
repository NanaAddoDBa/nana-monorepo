const source =
	"https://raw.githubusercontent.com/NanaAddoDBa/nana-monorepo/refs/heads/portfolio-previews/"

export type ProjectDetails = { summary: string; techStack: string[] }
export type PublishedCard = ProjectDetails & {
	version: string
	commit?: string
}
const versionPattern = /^[a-f0-9]{64}$/
const commitPattern = /^[a-f0-9]{40}$/
const gallery = "https://portfolio-deployments.nanaaddodba.workers.dev/gallery"

export function validDetails(value: unknown): value is ProjectDetails {
	if (!value || typeof value !== "object") return false
	const { summary, techStack } = value as Partial<ProjectDetails>
	return (
		typeof summary === "string" &&
		summary.trim().length >= 25 &&
		summary.length <= 280 &&
		!/[<>\p{Cc}\p{Cf}]|https?:|www\.|\S@\S/iu.test(summary) &&
		Array.isArray(techStack) &&
		techStack.length > 0 &&
		techStack.length <= 10 &&
		techStack.every(
			(name) =>
				typeof name === "string" &&
				/^[A-Za-z0-9.][A-Za-z0-9 .#+/-]{0,31}$/.test(name) &&
				name === name.trim()
		) &&
		new Set(techStack.map((name) => name.toLowerCase())).size ===
			techStack.length
	)
}

export async function publishedCards(
	request: typeof fetch = fetch
): Promise<Map<string, PublishedCard>> {
	const cards = new Map<string, PublishedCard>()
	for (const endpoint of [gallery, source + "cards.json"]) {
		try {
			const result = await request(endpoint, {
				signal: AbortSignal.timeout(1500),
				redirect: "error",
				cache: "no-store",
			})
			if (
				!result.ok ||
				Number(result.headers.get("content-length")) > 32_768
			)
				continue
			const body = await result.text()
			if (body.length > 32_768) continue
			const data = JSON.parse(body)
			const commit = endpoint === gallery ? data.commit : undefined
			if (
				endpoint === gallery &&
				(typeof commit !== "string" || !commitPattern.test(commit))
			)
				continue
			const entries = commit ? data.cards : data
			for (const [key, item] of Object.entries(
				entries as Record<string, PublishedCard>
			)) {
				if (
					validDetails(item) &&
					typeof item.version === "string" &&
					versionPattern.test(item.version)
				) {
					cards.set("/images/projects/" + key + ".webp", {
						summary: item.summary,
						techStack: item.techStack,
						version: item.version,
						commit,
					})
				}
			}
			if (cards.size) break
		} catch {
			// The asset branch backs up the receiver and the local catalog backs up both.
		}
	}
	return cards
}

// The publisher only writes single-frame, opaque VP8 images at the gallery size.
export function isPreview(image: Buffer) {
	return (
		image.length >= 10000 &&
		image.length <= 1_000_000 &&
		image.toString("ascii", 0, 4) === "RIFF" &&
		image.readUInt32LE(4) === image.length - 8 &&
		image.toString("ascii", 8, 16) === "WEBPVP8 " &&
		Math.ceil(image.readUInt32LE(16) / 2) * 2 === image.length - 20 &&
		image.readUIntLE(23, 3) === 0x2a019d &&
		image.readUInt16LE(26) === 1360 &&
		image.readUInt16LE(28) === 850
	)
}

export async function servePreview(
	filename: string,
	images: string[],
	request: typeof fetch = fetch,
	version: string | null = null,
	commit: string | null = null
) {
	const fallback = images.find(
		(image) => image === "/images/projects/" + filename
	)
	if (!fallback) return new Response(null, { status: 404 })

	try {
		const tag =
			version && versionPattern.test(version) ? "?v=" + version : ""
		const address =
			commit && commitPattern.test(commit)
				? "https://raw.githubusercontent.com/NanaAddoDBa/nana-monorepo/" +
					commit +
					"/" +
					filename
				: source + filename + tag
		const response = await request(address, {
			signal: AbortSignal.timeout(3500),
			redirect: "error",
			next: { revalidate: 180 },
		})
		if (
			response.status === 200 &&
			Number(response.headers.get("content-length")) <= 1_000_000
		) {
			const image = await response.arrayBuffer()
			if (isPreview(Buffer.from(image))) {
				return new Response(image, {
					headers: {
						"Content-Type": "image/webp",
						"Cache-Control":
							"public, max-age=120, stale-while-revalidate=300",
					},
				})
			}
		}
	} catch {
		// Network failures must leave the bundled screenshot available.
	}
	return new Response(null, {
		status: 307,
		headers: {
			Location: fallback,
			"Cache-Control": "public, max-age=60",
		},
	})
}

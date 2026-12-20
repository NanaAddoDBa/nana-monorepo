const source =
	"https://raw.githubusercontent.com/NanaAddoDBa/nana-monorepo/refs/heads/portfolio-previews/"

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
	request: typeof fetch = fetch
) {
	const fallback = images.find(
		(image) => image === "/images/projects/" + filename
	)
	if (!fallback) return new Response(null, { status: 404 })

	try {
		const response = await request(source + filename, {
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

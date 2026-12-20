import { projectsData } from "@/data/projectsData"
import { servePreview } from "@/lib/projectPreviews"

const images = projectsData.items.map(({ preview }) => preview.image)

export async function GET(
	request: Request,
	{ params }: { params: Promise<{ file: string }> }
) {
	const { file } = await params
	return servePreview(
		file,
		images,
		fetch,
		new URL(request.url).searchParams.get("v")
	)
}

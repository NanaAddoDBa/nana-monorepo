import { projectsData } from "@/data/projectsData"
import { servePreview } from "@/lib/projectPreviews"

const images = projectsData.items.map(({ preview }) => preview.image)

export async function GET(
	_request: Request,
	{ params }: { params: Promise<{ file: string }> }
) {
	const { file } = await params
	return servePreview(file, images)
}

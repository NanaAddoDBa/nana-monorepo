import { projectsData } from "@/data/projectsData"
import { servePreview } from "@/lib/projectPreviews"

const images = projectsData.items.map(({ preview }) => preview.image)

export async function GET(
	request: Request,
	{ params }: { params: Promise<{ file: string }> }
) {
	const { file } = await params
	const query = new URL(request.url).searchParams
	return servePreview(file, images, fetch, query.get("v"), query.get("r"))
}

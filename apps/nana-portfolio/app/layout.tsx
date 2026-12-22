import { Geist_Mono, Noto_Serif, Raleway } from "next/font/google"
import type { Metadata } from "next"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { cn } from "@/lib/utils"

const notoSerifHeading = Noto_Serif({
	subsets: ["latin"],
	variable: "--font-noto-serif-heading",
})

const raleway = Raleway({
	subsets: ["latin"],
	variable: "--font-raleway",
})

const fontMono = Geist_Mono({
	subsets: ["latin"],
	variable: "--font-geist-mono",
})

const title =
	"Nana Addo Dankwa Bampoe Addo | Frontend & AI Application Engineer"
const description =
	"Nana Addo Dankwa Bampoe Addo builds React and Next.js applications, AI assistants and learning tools in Passau, Germany. Explore live projects, work experience and CVs."

export const metadata: Metadata = {
	metadataBase: new URL(
		process.env.NEXT_PUBLIC_SITE_URL ||
			"https://nana-portfolio-pypw7edcwa-ey.a.run.app/"
	),
	title,
	description,
	openGraph: {
		title,
		description,
		images: [
			{
				url: "/images/profile/nana-portrait.png",
				width: 1200,
				height: 1500,
				alt: "Portrait of Nana Addo Dankwa Bampoe Addo",
			},
		],
	},
}

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	return (
		<html
			lang="en"
			suppressHydrationWarning
			className={cn(
				"font-sans antialiased",
				raleway.variable,
				notoSerifHeading.variable,
				fontMono.variable
			)}
		>
			<body>
				<ThemeProvider>
					{children}
					<Toaster />
				</ThemeProvider>
			</body>
		</html>
	)
}

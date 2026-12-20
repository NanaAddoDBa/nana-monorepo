import type { CredentialsData } from "@/types/aboutSectionTypes"

export const credentialsData: CredentialsData = {
	educationHeading: "Education & technical qualifications",
	educationItems: [
		{
			id: "msc-computer-science-passau",
			degree: "M.Sc. Computer Science",
			institution: "University of Passau",
			location: "Passau, Germany",
			startDate: "Apr 2023",
			endDate: "Mar 2027 (expected)",
			description:
				"For my master’s thesis, I’m building a guided AI tutor for Scratch. It checks proposed edits in an isolated copy using LitterBox for static analysis and Whisker for behavioural tests.",
		},
		{
			id: "bsc-computer-science-csu",
			degree: "B.Sc. Computer Science",
			institution: "Christian Service University",
			location: "Kumasi, Ghana",
			startDate: "Sep 2015",
			endDate: "Jun 2019",
			description:
				"Awarded by the University of Ghana. Second Class Honours (Upper Division).",
		},
		{
			id: "ipmc-diplomas",
			degree: "Database Technology & Software Engineering",
			institution: "IPMC College of Technology",
			location: "Ghana",
			startDate: "Sep 2013",
			endDate: "Sep 2015",
			description:
				"Advanced Professional Diploma in Database Technology and Professional Diploma in Software Engineering.",
		},
	],
	certificationsHeading: "Selected courses",
	certificationItems: [
		{
			id: "cypress-web-automation",
			title: "Cypress: Web Automation Testing from Zero to Hero",
			issuer: "Udemy",
			issuedAt: "Aug 2024",
		},
		{
			id: "react-complete-guide",
			title: "React – The Complete Guide (incl. Next.js, Redux)",
			issuer: "Udemy",
		},
		{
			id: "modern-javascript-beginning",
			title: "Modern JavaScript From The Beginning 2.0",
			issuer: "Udemy",
		},
	],
}

export const whatsAppPrefilledMessage =
	"Hi Nana Addo, I found your portfolio and would like to discuss a potential opportunity or collaboration."

function createWhatsAppHref(phoneNumber: string) {
	const normalizedPhoneNumber = phoneNumber.replace(/\D/g, "")

	return `https://wa.me/${normalizedPhoneNumber}?text=${encodeURIComponent(whatsAppPrefilledMessage)}`
}

const germanyPhone = "+49 176 7490 9252"

export const whatsAppContacts = [
	{
		id: "germany",
		region: "Germany",
		designation: "Primary",
		phoneNumber: germanyPhone,
		href: createWhatsAppHref(germanyPhone),
		ariaLabel:
			"Message Nana Addo on WhatsApp using the primary Germany phone number.",
	},
] as const

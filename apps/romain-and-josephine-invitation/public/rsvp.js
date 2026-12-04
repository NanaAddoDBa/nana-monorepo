export function prepareRsvp({ name, attendance, song }) {
	if (
		typeof name !== "string" ||
		!name.trim() ||
		name.length > 120 ||
		typeof song !== "string" ||
		song.length > 180 ||
		!["Joyfully attending", "Celebrating with you in spirit"].includes(
			attendance,
		)
	)
		throw new Error("Please complete your RSVP details.");
	return {
		name: name.trim(),
		attendance,
		song: song.trim() || "No song requested",
	};
}

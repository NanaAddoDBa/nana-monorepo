import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { prepareRsvp } from "../public/rsvp.js";
const guest = {
	name: " Test Guest ",
	attendance: "Joyfully attending",
	song: "",
};
test("preserves RSVP details and special characters in form encoding", () => {
	const response = prepareRsvp({
		...guest,
		name: "  Renée & Jo  ",
		song: " Love + joy & peace ",
	});
	const encoded = new URLSearchParams(response);
	assert.deepEqual(
		Object.fromEntries(new URLSearchParams(encoded.toString())),
		{
			name: "Renée & Jo",
			attendance: guest.attendance,
			song: "Love + joy & peace",
		},
	);
	assert.equal(prepareRsvp(guest).song, "No song requested");
});
test("rejects blank names, missing attendance and oversized details", () => {
	for (const invalid of [
		{ ...guest, name: " " },
		{ ...guest, name: null },
		{ ...guest, name: "a".repeat(121) },
		{ ...guest, attendance: "other" },
		{ ...guest, attendance: null },
		{ ...guest, song: "a".repeat(181) },
	])
		assert.throws(() => prepareRsvp(invalid), /complete your RSVP/);
});
test("native form sends all named fields and returns to the invitation without guest data", async () => {
	const html = await readFile(
		new URL("../public/index.html", import.meta.url),
		"utf8",
	);
	const form = html.match(/<form\b[^>]*id="rsvp-form"[\s\S]*?<\/form>/)?.[0];
	assert.ok(form);
	assert.match(form, /method="POST"/);
	assert.match(
		form,
		/action="https:\/\/formsubmit\.co\/afyapeggyaddo@gmail\.com"/,
	);
	for (const field of [
		"name",
		"attendance",
		"song",
		"_subject",
		"_template",
		"_url",
		"_next",
		"_captcha",
		"_honey",
	])
		assert.ok(
			form.includes(`name="${field}"`),
			`Missing form field: ${field}`,
		);
	const returnUrl = new URL(form.match(/name="_next"\s+value="([^"]+)"/)[1]);
	assert.equal(returnUrl.origin, "https://romain-and-josephine-2027.web.app");
	assert.equal(returnUrl.search, "?rsvp=sent");
	assert.equal(returnUrl.hash, "#rsvp");
});

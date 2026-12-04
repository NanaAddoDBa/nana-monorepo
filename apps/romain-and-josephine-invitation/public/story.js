const scenes = [...document.querySelectorAll(".scene")];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const chapterNames = [
	"Welcome",
	"Save the date",
	"A beautiful beginning",
	"Together",
	"Our families & you",
	"Your invitation",
];
const navigation = document.querySelector(".story-navigation");
const playButton = document.querySelector("#play");
const envelope = document.querySelector("#open-envelope");
const envelopeHome = document.createComment("Envelope position");
envelope.before(envelopeHome);
const wait = (milliseconds) =>
	new Promise((resolve) => setTimeout(resolve, milliseconds));
const envelopeDuration = 2000;
const introductionDwell = 3000;
const dwell = 5000;
let current = 0;
let transitioning = false;
let transitionVersion = 0;
let autoPlaying = !reduceMotion.matches;
let autoTimer;
let startedAt = 0;
let remaining = dwell;
let invitationScrollTop = 0;
const inStory = () => current >= 2 && current <= 4;

function stopTimer() {
	clearTimeout(autoTimer);
	autoTimer = undefined;
}
function updatePlayControl() {
	document.body.classList.toggle("playing", autoPlaying);
	playButton.setAttribute("aria-pressed", String(autoPlaying));
	document.querySelector("#play-icon").textContent = autoPlaying ? "Ⅱ" : "▶";
	document.querySelector("#play-label").textContent = autoPlaying
		? "Pause story"
		: "Play story";
}
function startTimer(delay = current === 1 ? introductionDwell : dwell) {
	stopTimer();
	remaining = delay;
	if (
		!autoPlaying ||
		current === 5 ||
		transitioning ||
		document.hidden ||
		document.querySelector("dialog[open]")
	)
		return;
	if (current === 0) {
		openEnvelope({ historyMode: "replace" });
		return;
	}
	startedAt = performance.now();
	autoTimer = setTimeout(
		() => goToScene(current + 1, { historyMode: "replace" }),
		delay,
	);
}
function updateNavigation() {
	envelope.disabled = transitioning || current !== 0;
	document.querySelector(".keepsake-details").disabled = transitioning;
	playButton.disabled = transitioning;
	playButton.hidden = current === 5;
	navigation.hidden = !inStory();
	document
		.querySelectorAll("[data-next]")
		.forEach((button) => (button.disabled = transitioning));
	document.querySelector("#previous").disabled = transitioning;
	document.querySelector("#next").disabled = transitioning;
	document
		.querySelector("#next")
		.setAttribute(
			"aria-label",
			current === 4 ? "Continue to your invitation" : "Next story moment",
		);
	document.body.classList.toggle(
		"guest-page",
		current === 1 || current === 5,
	);
	document.body.classList.toggle("outside-story", !inStory());
	document.body.classList.toggle("reading-invitation", current === 5);
	document.querySelector(".reading-progress").hidden = current !== 5;
	document.querySelector("#chapter-name").textContent = chapterNames[current];
	document.querySelector("#chapter-number").textContent =
		`${String(current - 1).padStart(2, "0")} / 03`;
	document.querySelector("#story-progress").style.width =
		`${(Math.max(0, current - 1) / 3) * 100}%`;
	document.querySelector(".topbar-caption").textContent =
		current === 5
			? "YOUR INVITATION · 09.01.2027"
			: "THE BEGINNING OF FOREVER";
	updatePlayControl();
}
function closeDialogs() {
	document
		.querySelectorAll("dialog[open]")
		.forEach((dialog) => dialog.close());
}
function activateScene(target, historyMode = "push") {
	if (current === 5) invitationScrollTop = scenes[5].scrollTop;
	if (target === 1) {
		document.querySelector("#opened-envelope-slot").append(envelope);
		document.body.classList.add("opening-envelope", "paper-unfolded");
		envelope.setAttribute("aria-label", "Opened invitation envelope");
	} else if (target === 0) {
		envelopeHome.after(envelope);
		envelope.setAttribute(
			"aria-label",
			"Break the seal and enter our story",
		);
		document.body.classList.remove("opening-envelope");
	}
	scenes.forEach((scene, index) => {
		scene.hidden = index !== target;
		scene.classList.toggle("active", index === target);
		if (index === target)
			scene.scrollTop = target === 5 ? invitationScrollTop : 0;
	});
	current = target;
	if (current !== 1) document.body.classList.remove("paper-unfolded");
	if (current === 5) autoPlaying = false;
	const heading = scenes[current].querySelector("h1,h2");
	heading.setAttribute("tabindex", "-1");
	heading.focus({ preventScroll: true });
	document.querySelector("#announcement").textContent = chapterNames[current];
	if (historyMode !== "none") {
		history[historyMode === "replace" ? "replaceState" : "pushState"](
			{ scene: current },
			"",
			`#${scenes[current].id}`,
		);
	}
	updateNavigation();
	if (current === 5) updateReadingProgress();
}
async function goToScene(target, options = {}) {
	if (target < 0 || target >= scenes.length) return;
	if (target === current && !transitioning) return;
	closeDialogs();
	const version = ++transitionVersion;
	transitioning = true;
	stopTimer();
	if (options.pause) autoPlaying = false;
	updateNavigation();
	const previous = scenes[current];
	if (!reduceMotion.matches) {
		previous.classList.add("scene-leaving");
		await wait(240);
	}
	previous.classList.remove("scene-leaving");
	if (version !== transitionVersion) return;
	activateScene(target, options.historyMode || "push");
	transitioning = false;
	updateNavigation();
	startTimer();
}
async function openEnvelope(options = {}) {
	if (transitioning || current !== 0) return;
	const version = ++transitionVersion;
	transitioning = true;
	stopTimer();
	updateNavigation();
	document.body.classList.add("opening-envelope");
	if (!reduceMotion.matches) await wait(envelopeDuration);
	if (version !== transitionVersion) return;
	const before = envelope.getBoundingClientRect();
	activateScene(1, options.historyMode || "push");
	if (!reduceMotion.matches) {
		const after = envelope.getBoundingClientRect();
		envelope.animate(
			[
				{
					transform: `translate(${before.left - after.left}px, ${before.top - after.top}px) scale(${before.width / after.width})`,
					transformOrigin: "0 0",
				},
				{ transform: "none", transformOrigin: "0 0" },
			],
			{ duration: 900, easing: "cubic-bezier(.22,.7,.25,1)" },
		);
	}
	if (version !== transitionVersion) return;
	transitioning = false;
	updateNavigation();
	startTimer();
}
envelope.addEventListener("click", () => openEnvelope());
document.querySelectorAll("[data-next]").forEach((button) =>
	button.addEventListener("click", () => {
		if (transitioning) return;
		goToScene(current + 1);
	}),
);
document
	.querySelector("#previous")
	.addEventListener("click", () => goToScene(current - 1, { pause: true }));
document
	.querySelector("#next")
	.addEventListener("click", () => goToScene(current + 1));
document.querySelector("[data-replay]").addEventListener("click", () => {
	invitationScrollTop = 0;
	autoPlaying = !reduceMotion.matches;
	goToScene(0);
});
playButton.addEventListener("click", () => {
	if (transitioning || current === 5) return;
	autoPlaying = !autoPlaying;
	updatePlayControl();
	if (autoPlaying) startTimer();
	else stopTimer();
});
document.querySelectorAll("[data-dialog]").forEach((button) =>
	button.addEventListener("click", () => {
		autoPlaying = false;
		stopTimer();
		updatePlayControl();
		document.getElementById(button.dataset.dialog).showModal();
	}),
);
document
	.querySelectorAll("[data-close-dialog]")
	.forEach((button) =>
		button.addEventListener("click", () =>
			button.closest("dialog").close(),
		),
	);
const routeAliases = {
	details: "date",
	"invitation-card": "invitation",
	"address-details": "wedding-programme",
	venue: "wedding-programme",
	programme: "wedding-programme",
	readings: "wedding-programme",
};
function routeFromHash() {
	const route =
		routeAliases[location.hash.slice(1)] || location.hash.slice(1);
	const scene = scenes.findIndex((item) => item.id === route);
	const section = document.getElementById(route);
	return {
		scene: scene >= 0 ? scene : section?.closest("#invitation") ? 5 : 0,
		section: scene < 0 ? section : null,
	};
}
window.addEventListener("popstate", async () => {
	const route = routeFromHash();
	await goToScene(route.scene, { pause: true, historyMode: "none" });
	if (route.section)
		route.section.scrollIntoView({ behavior: "instant", block: "start" });
});
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
document.addEventListener("keydown", (event) => {
	if (
		event.altKey ||
		event.ctrlKey ||
		event.metaKey ||
		transitioning ||
		document.querySelector("dialog[open]") ||
		!inStory()
	)
		return;
	if (event.target.closest("input,textarea,select,summary")) return;
	if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
		event.preventDefault();
		goToScene(current + (event.key === "ArrowRight" ? 1 : -1), {
			pause: true,
		});
	} else if (event.code === "Space" && !event.target.closest("button,a")) {
		event.preventDefault();
		playButton.click();
	}
});
let touchOrigin;
document.querySelector("#theatre").addEventListener(
	"touchstart",
	(event) => {
		touchOrigin =
			inStory() &&
			event.touches.length === 1 &&
			!event.target.closest("button,a")
				? { x: event.touches[0].clientX, y: event.touches[0].clientY }
				: null;
	},
	{ passive: true },
);
document.querySelector("#theatre").addEventListener(
	"touchend",
	(event) => {
		if (!touchOrigin || transitioning) return;
		const dx = event.changedTouches[0].clientX - touchOrigin.x;
		const dy = event.changedTouches[0].clientY - touchOrigin.y;
		if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.6)
			goToScene(current + (dx < 0 ? 1 : -1), { pause: true });
		touchOrigin = null;
	},
	{ passive: true },
);
const interactiveTarget =
	"button,a,input,textarea,select,label,summary,dialog,[role='button'],[contenteditable='true']";
let pageTap;
document.addEventListener("pointerdown", (event) => {
	pageTap =
		event.isPrimary &&
		event.button === 0 &&
		!transitioning &&
		!event.target.closest(interactiveTarget) &&
		!document.querySelector("dialog[open]")
			? {
					x: event.clientX,
					y: event.clientY,
					scene: current,
					scrollTop: scenes[current].scrollTop,
					startedAt: performance.now(),
				}
			: null;
});
document.addEventListener("pointercancel", () => (pageTap = null));
document.addEventListener("pointerup", (event) => {
	const tap = pageTap;
	pageTap = null;
	if (
		!tap ||
		!event.isPrimary ||
		transitioning ||
		tap.scene !== current ||
		event.target.closest(interactiveTarget) ||
		Math.hypot(event.clientX - tap.x, event.clientY - tap.y) > 12 ||
		Math.abs(scenes[current].scrollTop - tap.scrollTop) > 8 ||
		performance.now() - tap.startedAt > 700 ||
		window.getSelection()?.toString()
	)
		return;
	if (current === 0) openEnvelope();
	else if (current < 5) goToScene(current + 1);
	else {
		const pageTop = scenes[5].getBoundingClientRect().top;
		const nextSection = [
			...scenes[5].querySelectorAll("[data-section]"),
		].find((section) => section.getBoundingClientRect().top > pageTop + 48);
		nextSection?.scrollIntoView({
			behavior: reduceMotion.matches ? "instant" : "smooth",
			block: "start",
		});
	}
});
function updateReadingProgress() {
	const page = scenes[5];
	const available = page.scrollHeight - page.clientHeight;
	document.querySelector("#reading-progress-fill").style.width =
		`${available > 0 ? (page.scrollTop / available) * 100 : 0}%`;
}
scenes[5].addEventListener("scroll", updateReadingProgress, { passive: true });
window.addEventListener("resize", updateReadingProgress);
const sectionObserver = new IntersectionObserver(
	(entries) => {
		if (current !== 5) return;
		const visible = entries.find((entry) => entry.isIntersecting);
		if (visible)
			document.querySelector(".topbar-caption").textContent =
				`${visible.target.dataset.section.toUpperCase()} · 09.01.2027`;
	},
	{ root: scenes[5], rootMargin: "-15% 0px -65% 0px" },
);
document
	.querySelectorAll("[data-section]")
	.forEach((section) => sectionObserver.observe(section));

const weddingTime = Date.parse("2027-01-09T08:00:00Z");
function updateCountdown() {
	const total = Math.max(0, Math.floor((weddingTime - Date.now()) / 1000));
	const units = {
		days: Math.floor(total / 86400),
		hours: Math.floor(total / 3600) % 24,
		minutes: Math.floor(total / 60) % 60,
		seconds: total % 60,
	};
	document.querySelectorAll("[data-count]").forEach((element) => {
		const value = String(units[element.dataset.count]).padStart(2, "0");
		if (element.dataset.value === value) return;
		const previous = element.dataset.value;
		element.dataset.value = value;
		element.setAttribute("aria-label", `${value} ${element.dataset.count}`);
		const incoming = document.createElement("span");
		incoming.textContent = value;
		incoming.setAttribute("aria-hidden", "true");
		element.classList.remove("rolling");
		const rect = element.getBoundingClientRect();
		if (
			previous !== undefined &&
			current === 5 &&
			!reduceMotion.matches &&
			rect.bottom > 0 &&
			rect.top < innerHeight &&
			!document.hidden
		) {
			const outgoing = document.createElement("span");
			outgoing.textContent = previous;
			outgoing.className = "outgoing";
			outgoing.setAttribute("aria-hidden", "true");
			incoming.className = "incoming";
			element.replaceChildren(outgoing, incoming);
			void element.offsetWidth;
			element.classList.add("rolling");
		} else element.replaceChildren(incoming);
	});
	document.querySelector("#countdown-message").hidden =
		Date.now() < weddingTime;
}

// A confirmed recipient enables the RSVP form.
const rsvpContact = {
	email: "afyapeggyaddo@gmail.com",
};
const rsvpEnabled = Boolean(rsvpContact.email);
document.querySelector("#rsvp-pending").hidden = rsvpEnabled;
document.querySelector("#rsvp-form").hidden = !rsvpEnabled;
if (rsvpEnabled) {
	document.querySelector("#rsvp-delivery-note").textContent =
		"Review your response, then send it by email.";
	document.querySelector("#rsvp-form").addEventListener("submit", (event) => {
		event.preventDefault();
		const form = event.currentTarget;
		if (!form.reportValidity()) return;
		const fields = new FormData(form);
		const name = String(fields.get("name")).trim();
		if (!name) {
			document
				.querySelector("#guest-name")
				.setCustomValidity("Please enter your name.");
			form.reportValidity();
			return;
		}
		const song = String(fields.get("song")).trim();
		const message = `RSVP — Romain & Josephine\nJanuary 9th, 2027\n\nName: ${name}\nResponse: ${fields.get("attendance")}${song ? `\nSong request: ${song}` : ""}`;
		document.querySelector("#rsvp-message").textContent = message;
		const subject = "RSVP — Romain & Josephine";
		document.querySelector("#rsvp-email").href =
			`mailto:${rsvpContact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
		document.querySelector("#rsvp-gmail").href =
			`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(rsvpContact.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
		form.hidden = true;
		document.querySelector("#rsvp-review").hidden = false;
		document.querySelector("#rsvp-email").focus();
	});
	document
		.querySelector("#guest-name")
		.addEventListener("input", (event) =>
			event.target.setCustomValidity(""),
		);
	document.querySelector("#rsvp-edit").addEventListener("click", () => {
		document.querySelector("#rsvp-review").hidden = true;
		document.querySelector("#rsvp-form").hidden = false;
		document.querySelector("#guest-name").focus();
	});
}

document.querySelector("#fullscreen").addEventListener("click", async () => {
	try {
		if (!document.fullscreenElement)
			await document.documentElement.requestFullscreen();
		else await document.exitFullscreen();
	} catch {
		document.querySelector("#announcement").textContent =
			"Full screen is unavailable in this browser window.";
	}
});
document.addEventListener("fullscreenchange", () => {
	document
		.querySelector("#fullscreen")
		.setAttribute(
			"aria-label",
			document.fullscreenElement
				? "Exit full screen"
				: "Enter full screen",
		);
});

document.querySelector("#calendar-download").addEventListener("click", () => {
	document.querySelector("#announcement").textContent =
		"Open the calendar file in your calendar app to add January 9th, 2027, at 8 AM GMT.";
});

const backgroundMusic = document.querySelector("#background-music");
const soundButton = document.querySelector("#sound");
let soundRequested = true;
let soundPlaying = false;
let soundLoading = false;
let soundAwaitingGesture = false;
let soundRequestVersion = 0;
backgroundMusic.volume = 0.35;
soundButton.disabled = !backgroundMusic.getAttribute("src");

function updateSoundControl() {
	soundButton.setAttribute("aria-pressed", String(soundPlaying));
	document.querySelector("#sound-label").textContent = soundLoading
		? "Loading sound…"
		: soundPlaying
			? "Sound on"
			: soundAwaitingGesture
				? "Play sound"
				: "Sound off";
	soundButton.title = soundButton.disabled
		? "Soundtrack pending"
		: soundAwaitingGesture
			? "Start our soundtrack"
			: soundRequested
				? "Turn off our soundtrack"
				: "Play our soundtrack";
}
async function setSound(enabled) {
	const version = ++soundRequestVersion;
	soundRequested = enabled;
	soundAwaitingGesture = false;
	if (!enabled) {
		backgroundMusic.pause();
		soundPlaying = false;
		soundLoading = false;
		updateSoundControl();
		return;
	}
	soundLoading = true;
	updateSoundControl();
	try {
		await backgroundMusic.play();
		if (version !== soundRequestVersion) return;
		soundPlaying = !backgroundMusic.paused;
		soundLoading = false;
		updateSoundControl();
	} catch (error) {
		if (version !== soundRequestVersion) return;
		soundPlaying = false;
		soundLoading = false;
		if (error.name === "NotAllowedError") {
			soundAwaitingGesture = true;
			updateSoundControl();
			return;
		}
		soundRequested = false;
		updateSoundControl();
		document.querySelector("#announcement").textContent =
			"Music could not start. Tap Sound to try again.";
	}
}
soundButton.addEventListener("click", () =>
	setSound(soundAwaitingGesture || !soundRequested),
);
function resumeSoundFromGesture(event) {
	if (
		!soundRequested ||
		!soundAwaitingGesture ||
		document.hidden ||
		soundButton.contains(event.target) ||
		(event.type === "keydown" && !["Enter", " "].includes(event.key))
	)
		return;
	setSound(true);
}
document.addEventListener("click", resumeSoundFromGesture, { capture: true });
document.addEventListener("keydown", resumeSoundFromGesture, { capture: true });
backgroundMusic.addEventListener("playing", () => {
	if (!soundRequested || document.hidden) {
		backgroundMusic.pause();
		return;
	}
	soundPlaying = true;
	soundLoading = false;
	soundAwaitingGesture = false;
	updateSoundControl();
});
backgroundMusic.addEventListener("pause", () => {
	soundPlaying = false;
	updateSoundControl();
});
updateSoundControl();

const dustCanvas = document.querySelector("#gold-dust");
const dustContext = dustCanvas.getContext("2d");
let particles = [];
let animationFrame;
let lastFrame = 0;
let pointer = { x: 0.5, y: 0.5 };

function sizeDust() {
	const ratio = Math.min(window.devicePixelRatio || 1, 2);
	dustCanvas.width = Math.round(window.innerWidth * ratio);
	dustCanvas.height = Math.round(window.innerHeight * ratio);
	dustContext.setTransform(ratio, 0, 0, ratio, 0, 0);
	particles = Array.from(
		{ length: window.innerWidth < 760 ? 24 : 45 },
		() => ({
			x: Math.random() * window.innerWidth,
			y: Math.random() * window.innerHeight,
			radius: 0.5 + Math.random() * 1.7,
			speed: 0.1 + Math.random() * 0.22,
			phase: Math.random() * Math.PI * 2,
		}),
	);
}

function paintDust(timestamp) {
	if (document.hidden || reduceMotion.matches) {
		animationFrame = undefined;
		return;
	}
	const elapsed = Math.min((timestamp - (lastFrame || timestamp)) / 16.67, 3);
	lastFrame = timestamp;
	dustContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
	particles.forEach((particle) => {
		particle.y -= particle.speed * elapsed;
		particle.x +=
			Math.sin(timestamp * 0.00025 + particle.phase) * 0.12 * elapsed;
		if (particle.y < -10) particle.y = window.innerHeight + 10;
		const glow = 0.18 + 0.18 * Math.sin(timestamp * 0.001 + particle.phase);
		dustContext.beginPath();
		dustContext.arc(
			particle.x + (pointer.x - 0.5) * 9,
			particle.y + (pointer.y - 0.5) * 6,
			particle.radius,
			0,
			Math.PI * 2,
		);
		dustContext.fillStyle = `rgba(174,123,49,${glow})`;
		dustContext.fill();
	});
	animationFrame = requestAnimationFrame(paintDust);
}
function resumeDust() {
	if (!animationFrame && !reduceMotion.matches && !document.hidden)
		animationFrame = requestAnimationFrame(paintDust);
}
window.addEventListener("resize", sizeDust);
window.addEventListener(
	"pointermove",
	(event) => {
		pointer = {
			x: event.clientX / window.innerWidth,
			y: event.clientY / window.innerHeight,
		};
	},
	{ passive: true },
);

document.addEventListener("visibilitychange", () => {
	if (document.hidden) {
		if (autoTimer)
			remaining = Math.max(
				1000,
				remaining - (performance.now() - startedAt),
			);
		stopTimer();
		document.body.classList.add("paused-visibility");
		if (soundRequested) {
			++soundRequestVersion;
			soundLoading = false;
			backgroundMusic.pause();
		}
	} else {
		document.body.classList.remove("paused-visibility");
		startTimer(remaining);
		resumeDust();
		if (soundRequested) setSound(true);
	}
});
reduceMotion.addEventListener("change", () => {
	if (reduceMotion.matches) {
		autoPlaying = false;
		stopTimer();
		updatePlayControl();
		dustContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
	} else resumeDust();
});

const initialRoute = routeFromHash();
activateScene(initialRoute.scene, "replace");
if (initialRoute.section)
	requestAnimationFrame(() =>
		initialRoute.section.scrollIntoView({
			behavior: "instant",
			block: "start",
		}),
	);
updateCountdown();
setInterval(updateCountdown, 1000);
sizeDust();
resumeDust();
startTimer();
if (!soundButton.disabled && !document.hidden) setSound(true);

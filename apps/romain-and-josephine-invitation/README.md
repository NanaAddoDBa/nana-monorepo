# Romain & Josephine — Wedding Invitation

An interactive invitation for Augustus Romain Bampoe Addo and Josephine Asampong,
celebrating on Saturday, January 9th, 2027 at 8:00 AM GMT at Teshie Camp Appiah
Mess, Teshie, Accra, Ghana.

One continuous journey connects the envelope reveal, love story, families,
countdown, programme and RSVP. The story advances every eight seconds with
manual navigation and pause controls. Reduced-motion preferences disable
automatic advancement and animation.

## Development

Requires Node.js 22 or later. Run inside this app directory:

```sh
npm ci
npm run ci
npm run dev
```

The optional local preview uses Python 3 and opens at http://127.0.0.1:4393.
Source files live in `public/`; `npm run build` validates and copies them into
`dist/`. No application runtime or database is required.

The central monorepo pipeline discovers this app through `pipeline.json` and
runs its Makefile install and CI targets. `deploy_enabled: false` disables the
monorepo's Cloud Run deployment for this Firebase-hosted static site.

## Firebase Hosting

Site: [romain-and-josephine-2027.web.app](https://romain-and-josephine-2027.web.app/).
The dedicated Firebase project and Hosting site are both
`romain-and-josephine-2027`, configured in `.firebaserc` and `firebase.json`.

```sh
npx --yes firebase-tools@15.38.1 login
npm run deploy
```

The Hosting predeploy check validates formatting, JavaScript syntax, links,
calendar data and every approved asset before rebuilding `dist/`. Only `dist/`
is uploaded. Credentials, preview files, build output and Firebase's local
cache are excluded from Git. Production deployments are explicit; GitHub pushes
and pull requests do not automatically deploy this invitation.

After deploying, check the envelope and story sequence, audio, countdown, venue
links, calendar download and RSVP review on the HTTPS site. Firebase Hosting's
release history provides rollback to a previous deployed version.

## Soundtrack and photographs

The supplied _Bless the Broken Road_ MP3 by Rascal Flatts plays in the background
at 35% volume and loops. Sound is requested by default. When browser autoplay is
blocked, the first click, tap or Enter/Space interaction starts playback.
Guests can turn sound off and resume from the same position. Moving away from
the tab pauses audio; returning resumes it when sound remains enabled.

The six selected photographs and supplied media retain their exact bytes.
`asset-integrity.json` records their SHA-256 values and is checked before each
build. Any intentional asset replacement requires updating that manifest after
review. Photo framing is controlled with CSS. The family invitation is typeset
directly on the continuous paper scroll, with the family request, stacked names,
date, time and venue followed by calendar and directions controls. Its wording
and visual hierarchy follow the supplied invitation reference.

## RSVP and event details

Guests enter their name, attendance and an optional song, review their response,
then choose WhatsApp or email to send it. There is no server-side submission
storage or automatic message sending. Programme details beyond the confirmed
start time remain pending the formal invitation.

# Romain & Josephine — Wedding Invitation

An interactive invitation for Augustus Romain Bampoe Addo and Josephine Asampong,
celebrating on Saturday, January 9th, 2027 at 8:00 AM GMT at Teshie Camp Appiah
Mess, Teshie, Accra, Ghana.

One continuous journey connects the envelope reveal, love story, families,
countdown, programme and RSVP. The envelope waits for a tap, then opens over two
seconds. The save-the-date scene and each story chapter advance after five
seconds. Manual navigation and pause controls remain available. Call-to-action
buttons share a prominent size pulse, disabled for reduced-motion preferences.
Tapping a photo, text or empty space advances to the next scene or invitation
section; controls, forms, scrolling and text selection retain their own behavior.
The final invitation stays available for reading and responding. Reduced-motion
preferences disable automatic advancement and animation.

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
links, calendar download and RSVP delivery on the HTTPS site. Firebase Hosting's
release history provides rollback to a previous deployed version.

## Soundtrack and photographs

The supplied _Bless the Broken Road_ MP3 by Rascal Flatts plays in the background
at 35% volume and loops. Audio preloads and requests playback as the page opens.
When browser autoplay is
blocked, the first click, tap or Enter/Space interaction starts playback.
Guests can turn sound off and resume from the same position. Moving away from
the tab pauses audio; returning resumes it when sound remains enabled.

The six selected photographs and supplied media retain their exact bytes.
`asset-integrity.json` records their SHA-256 values and is checked before each
build. Any intentional asset replacement requires updating that manifest after
review. Photographs fill consistent 4:5 frames using CSS cover sizing; their
source files remain unchanged. The family invitation uses separate
transparent couple, copper silk and floral assets, with live text beside the
couple on the continuous paper texture. The outer container is transparent, exposing the continuous paper texture. The original full
portrait remains above this section, followed by the families' invitation text. On desktop, the composition follows the
supplied invitation reference; on phones, the uncropped couple sits above the
names and event details in a vertical stack. The invitation text sits directly on the
paper beneath the copper silk, with larger type and comfortable spacing.
The same floral assets frame the envelope, story and reading view, with quieter decoration behind reading text. The calendar
action remains here; a single directions action is available in the venue section.
The extracted components are stored separately from the six original photographs.

## RSVP and event details

Guests enter their name, attendance and an optional song, review their response,
then send it through their email app or Gmail. No phone number or WhatsApp contact is published by the invitation. There is no server-side submission
storage or automatic message sending. Programme details beyond the confirmed
start time remain pending the formal invitation.

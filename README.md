# Casa Club

The members app for Casa Club: a private, worldwide network for golfers. iPhone and Android, built with Expo (SDK 58) and Expo Router, with Supabase as the backend.

This first version mirrors the clickable prototype screen for screen and runs on sample data, so it can be tried on a phone today. The database schema for the real backend is in `supabase/migrations`.

## Screens

| Area | What it does |
| --- | --- |
| Welcome | Two "CASA CLUB" bands moving in opposite directions. Apply, I have an invitation (skips the waitlist), Sign in. |
| Application | 3 steps: about you and photos, your game (About me, favourite round, happy to host), introductions (LinkedIn required). Then "With the committee" and "Welcome home". |
| Discover | One member at a time. Swipe right = Play with me, left = next. Both want to play = match. "Members near you" switcher (near you, your trips, anywhere) and a filter sheet (hosts only, handicap). Tap a card for the full profile. |
| Trips | Your trips, members travelling soon with Offer to host, and Add a trip (destination search, range calendar, what you're looking for, who can see it, note). |
| Rounds | History list and Log a round: course search fills in par (par can't be edited), past-only calendar, score ring, members you played with confirm the round. |
| Messages | New connections and chats. |
| Profile | % complete with the next tip, Edit profile, Edit photos (up to 6, tap for main), Preview (your own Discover card), settings. |

Rules kept from the prototype: dates are always picked on a calendar, never typed. No open name search.

## Try it on your phone

1. Install **Expo Go** from the App Store or Google Play.
2. On a computer with Node.js 20+:
   ```bash
   git clone https://github.com/alexandergoullet/casa-club-app
   cd casa-club-app
   npm install
   npx expo start
   ```
3. Scan the QR code with the iPhone camera (or the Expo Go app on Android).

## Connect Supabase (next step)

1. Create a free project at supabase.com.
2. Run `supabase/migrations/0001_init.sql` in the SQL editor (or `supabase db push`).
3. Copy `.env.example` to `.env` and fill in the project URL and publishable key.

The client is in `src/lib/supabase.ts`. Screens still use `src/data.ts` and `src/store.tsx` until they are wired up.

## Code layout

- `src/app/` routes (Expo Router). `home.tsx` holds the five tabs.
- `src/screens/` the tab screens, plus the shared match screen.
- `src/ui.tsx` buttons, cards, calendar, switch, toast and icons. `src/theme.ts` colours and fonts (fog, ink, straw; Newsreader, Instrument Sans, IBM Plex Mono).
- `src/data.ts` sample members, courses and destinations. The real app searches a licensed golf course database for every course.

## Checks

```bash
npm run typecheck
npx expo lint
```

## TestFlight (install on iPhone like a normal app)

One-time setup, about 15 minutes on any Mac or Windows computer:

1. Join the Apple Developer Program (developer.apple.com/programs, $99/year). Approval can take a day or two, longer for a company.
2. Make a free Expo account at expo.dev.
3. In a terminal, inside this folder (after `npm install`):
   ```bash
   npx testflight
   ```
   It asks you to log in to Expo and to your Apple account, creates the signing certificates, builds the app in the cloud and sends it to TestFlight.
4. In App Store Connect > Casa Club > TestFlight, add yourself under Internal Testing, then install the TestFlight app on your iPhone and accept the invite.

After that, connect this GitHub repository to the project on expo.dev (Project settings > GitHub). Every push to `main` then builds and uploads a new version automatically (`.eas/workflows/testflight.yml`). No computer needed.

## Releasing

Builds and App Store / Play Store submission go through EAS (`npx eas-cli@latest build`). That needs an Apple Developer account and a Google Play developer account, ideally in the company's name.

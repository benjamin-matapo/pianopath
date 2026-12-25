# PianoPath

PianoPath is an interactive, browser-based piano learning app built with Next.js. It combines guided lessons, an on-screen piano, real-time microphone pitch detection, practice exercises, and progress tracking.

## Features

- Guided curriculum covering foundations, rhythm, scales, chords, repertoire, expression, and improvisation
- Interactive piano with mouse, touch, and computer-keyboard input
- Real-time pitch detection through the browser microphone
- Theory, exercise, interactive, and song lesson sections
- XP, lesson completion, practice minutes, and task checklist tracking
- Guest mode with progress persisted locally in `localStorage`
- Firebase Authentication and Firestore progress syncing
- Guest-progress merging when a user creates or signs into an account
- Responsive interface for desktop and mobile

## Tech stack

- Next.js 16 and React 19
- TypeScript
- Tailwind CSS 4
- Tone.js and the Salamander piano samples
- VexFlow
- Zustand with persistent local state
- Firebase Authentication and Firestore
- YIN pitch-detection algorithm
- Framer Motion and Lucide icons

## Getting started

### Requirements

- Node.js 20.9 or later
- npm
- A modern browser
- A Firebase project for authentication and cloud progress

### Install

```bash
npm install
```

### Configure Firebase

Copy the environment template:

```bash
cp .env.example .env.local
```

Add the web app configuration from your Firebase project:

```dotenv
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

In the Firebase console:

1. Enable Email/Password and Google authentication.
2. Add `localhost` and your deployed domains to Authentication authorized domains.
3. Create a Firestore database.
4. Allow signed-in users to access `users/{uid}/progress/current`.

Without Firebase environment variables, the app can still be used as a guest. Guest progress remains on the current device.

### Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Microphone access requires a secure context. It works on `localhost` and HTTPS deployments.

## Scripts

```bash
npm run dev      # Start the development server
npm run build    # Create a production build
npm run start    # Run the production server
npm run lint     # Run ESLint
```

## Usage

1. Start from the landing page as a guest or sign in.
2. Open the dashboard to browse the curriculum.
3. Complete lesson sections and use the on-screen piano or microphone.
4. Practice scales and chords from the Practice page.
5. Export or clear guest progress from the Profile page.
6. Sign in to merge guest progress and sync it across devices.

The computer keyboard mapping is:

- White keys: `A S D F G H J K`
- Black keys: `W E T Y U`

## Project structure

```text
src/
  app/                 Next.js routes and layouts
  components/
    auth/              Authentication and landing UI
    layout/            App navigation
    lessons/           Lesson player
    piano/             Keyboard, audio, sheet music, and microphone UI
    ui/                Shared UI components
  hooks/               Piano, pitch detection, and user hooks
  lib/
    audio/             Audio helpers
    curriculum/        Curriculum and lesson content
    firebase/          Firebase app, auth, and Firestore helpers
    pitch-detection/   YIN pitch detection
  store/               Persistent progress state
  types/               Shared database types
```

## Progress storage

Guest progress is stored under the `pianopath-progress` localStorage key. It includes lesson statuses, XP, practice minutes, task checklists, and lesson notes.

When a guest signs in or registers, local progress is merged with Firestore progress. Completed lessons and checked tasks are preserved, numeric values use reconciled values, and the combined result is saved back to:

```text
users/{uid}/progress/current
```

See [MIGRATION.md](MIGRATION.md) for Firebase setup details and the guest-progress merge behavior.

## Testing the user journey

A manual end-to-end checklist is available in [TEST_JOURNEY.md](TEST_JOURNEY.md). It covers guest use, lesson completion, account syncing, practice, profile controls, and persisted progress.

## License

See [LICENSE](LICENSE).

# Firebase Authentication Migration

## Firebase Console setup

1. Create a Firebase project.
2. Enable Email/Password and Google providers under Authentication > Sign-in method.
3. Add `localhost` and the Vercel production/preview domains under Authentication > Settings > Authorized domains.
4. Create a Web app in Project settings and copy its Firebase configuration.
5. Create a Firestore database.
6. Add rules that allow each signed-in user to read and write only `users/{uid}/progress/current`.

## Environment variables

Copy `.env.example` to `.env.local` and set:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`

Do not commit real credentials.

## Guest progress merge

Guest progress remains in the Zustand persisted `pianopath-progress` localStorage entry. On every successful Firebase sign-in or account creation, the app merges that local state with `users/{uid}/progress/current`. Completed lesson status wins, checklist items are OR-merged, and cloud/local progress values are reconciled before the merged state is written back.

Email verification is optional for this migration and is not currently required before using the app.

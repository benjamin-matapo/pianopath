# User journey QA

1. Open `/`.
   - Confirm “Start learning (guest)” and “Sign in” are visible.
   - Start learning as a guest.
2. Open `/app/dashboard`.
   - Confirm module cards render.
   - Open a beginner lesson and complete its sections.
   - Finish the lesson and confirm the save-progress prompt appears for a guest.
3. Dismiss the prompt or create an account.
   - Sign in with Email/Password or Google.
   - Confirm guest progress is merged into Firestore under the signed-in UID.
4. Return to `/app/dashboard`.
   - Confirm completed lesson counts and XP reflect merged progress.
5. Open `/app/practice` and an interactive lesson.
   - Confirm the piano responds to mouse/touch on desktop and mobile.
6. Open `/app/profile`.
   - Confirm account details and sign-out for registered users.
   - Confirm guest export and clear-local-progress controls.
7. Close and reopen the browser.
   - Guest progress remains because it is persisted in localStorage.
8. Open a curriculum resource link.
   - Confirm it opens in a new tab with no opener relationship.

# Security and privacy

dontbunk signs in to CampX as the student, so it handles a real password. This is exactly what happens to it and to everything else.

## The password

- It is never logged and never written to a database.
- By default it is used for one sign-in request and then dropped.
- CampX ends every sign-in after about a day and offers no way to renew one. So, unless the student unticks **Keep me signed in** (ticked by default), the roll number and password are kept on their own device: AES-256-GCM-encrypted with a key from `REMEMBER_SECRET`, in an httpOnly cookie. When CampX ends the session, the server uses them to sign back in.

## Keep me signed in

Each saved sign-in has a row in Supabase (`remembered_sign_ins`) holding only a random id and the hash of a one-time token from the cookie.

- Every automatic re-sign-in swaps the token. An old token coming back revokes the sign-in.
- A saved sign-in ends 30 days after the sign-in that made it, at most.
- Logging out, or CampX refusing the saved password, revokes it and deletes the cookie.
- Without `REMEMBER_SECRET` or the Supabase settings, the option isn't shown at all.

## The session

What keeps a student signed in is the portal's own session token, encrypted (AES-256-GCM, key from `SESSION_SECRET`) in httpOnly cookies on their device. Logging out ends the session at the portal and deletes the cookies. Without `SESSION_SECRET`, nothing is stored and the portal session is ended right after the page is sent.

## Everything else

- Failed sign-ins are rate limited per roll number and per address. The limit lives in each server instance's memory, so it slows guessing rather than stopping it.
- Answers to "did you attend?" questions, planned bunks and the light/dark choice stay in the student's browser (localStorage).
- Portal data is cached in server memory only for a short time (the first screen for 2 minutes, subjects for 10) and is forgotten on log-out or an expired session.
- Diagnostics written to Supabase (`portal_events`) hold the cause of a sign-out, the CampX endpoint path, the status and the session's age: never roll numbers, tokens or attendance.

## Reporting a problem

Use the **Found a problem?** link in the site's footer (it opens a WhatsApp chat with the maintainer), or open an issue on this repository. Please don't post anything that identifies a student.

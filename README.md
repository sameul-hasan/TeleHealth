# TeleHealth (JavaScript Edition)

This project is now fully JavaScript/JSX based and uses Firebase Email/Password authentication.

## What is integrated

- Normal auth flow (Email/Password sign in + sign up)
- Firestore-backed appointments page (real-time read + create + cancel)
- Fake payment processing page (UI-only demo, no real charge)
- Security rules for users and appointments
- Optional Firebase emulators for zero-cost local development

## Free cost guidance

You can run this on the Firebase Spark plan (free tier) if usage stays inside free limits.

- Firebase Authentication Email/Password is available on Spark plan
- Firestore has free daily reads/writes/storage quotas
- Local emulator mode costs nothing and is recommended for development

## Prerequisites

- Node.js 20+
- A Firebase project (Spark plan is enough)

## Firebase setup (required)

1. Open Firebase Console and create/select your project.
2. Authentication > Sign-in method > enable Email/Password.
3. Firestore Database > create a database (production or test mode).
4. Update [firebase-applet-config.json](firebase-applet-config.json) with your Firebase web app config.
5. Deploy rules from [firestore.rules](firestore.rules).

### Detailed setup checklist

1. In Firebase Console, create a Web App inside your Firebase project.
2. Copy the firebase config values into [firebase-applet-config.json](firebase-applet-config.json).
3. In Authentication > Settings, ensure your authorized domain includes localhost (for local dev).
4. In Authentication > Sign-in method, enable Email/Password provider.
5. In Firestore, create database in your preferred region.
6. Publish the rules from [firestore.rules](firestore.rules):
   - Option A: Copy/paste in Firestore Rules tab and click Publish.
   - Option B: Firebase CLI deploy command (if your project is initialized):
     - firebase deploy --only firestore:rules

### Firebase CLI (optional but recommended)

1. Install CLI:
   - npm install -g firebase-tools
2. Login:
   - firebase login
3. (Optional) initialize locally:
   - firebase init firestore emulators
4. Start emulators:
   - firebase emulators:start

## Local run

1. Install dependencies:
   npm install
2. Start dev server:
   npm run dev

## Zero-cost local development (recommended)

To avoid any Firebase billing while developing:

1. Set VITE_USE_FIREBASE_EMULATORS="true" in your local env file.
2. Run Firebase emulators (Auth + Firestore).
3. Start the app with npm run dev.

The project will auto-connect to local emulators when this flag is enabled in development.

## Admin: add doctor and admin access

The admin dashboard now includes an "Add Doctor and Admin Access" section.

How to use it:

1. User signs up normally (they are created as patient by default).
2. Login as admin.
3. Open dashboard and enter the user's email.
4. Select target role (doctor or admin).
5. Submit role assignment.

Important:

- The role update requires the latest rules from [firestore.rules](firestore.rules) to be deployed.
- If user email is not found, that person has not signed up yet.

## Appointments data integration

The [src/pages/Appointments.jsx](src/pages/Appointments.jsx) page is connected end-to-end with Firestore:

- Real-time list via onSnapshot
- New appointment creation via addDoc
- Patient-side cancel action via updateDoc
- Role-aware reads (patient vs doctor/admin) enforced by [firestore.rules](firestore.rules)

## Payments page (demo)

- Route: /payments
- Behavior: simulates processing + success receipt
- No external payment gateway, no real transaction, UI-only showcase

## Scripts

- npm run dev
- npm run build
- npm run preview
- npm run clean
- npm run lint

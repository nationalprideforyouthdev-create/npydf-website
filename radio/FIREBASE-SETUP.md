# NPYD Radio — secure studio setup (Phase 2)

## Files
- `studio.html`: Firebase Email/Password sign-in, role verification, and Firestore-backed media metadata, programme and schedule records.
- `firestore-radio-rules.snippet`: restrictive rules to append to the existing root Firestore rules.
- `FIREBASE-SETUP.md`: this guide.

## Important: preserve the existing NPYD website
The repository already has Firestore rules for the NPYD Admin Portal. Do **not** replace the root `firestore.rules` with the radio snippet. Append the contents of `firestore-radio-rules.snippet` inside the existing database documents match block, then publish and test the complete rules.

## Enable sign-in
1. Open Firebase Console for project `npydf-admin`.
2. Authentication → Sign-in method → enable Email/Password.
3. Create each authorised administrator/presenter account in Authentication → Users.
4. In Firestore, create a root collection named `radio_staff`.
5. For each user, create a document whose ID is exactly their Firebase Auth UID. Fields:
   - `display_name` (string)
   - `role` (string: `administrator` or `presenter`)
   - `active` (boolean: `true`)
6. Only trusted project administrators should create or change these role documents. The browser app cannot grant itself roles.

## Deploy rules safely
1. Download/copy the current root `firestore.rules` and keep a backup.
2. Append the radio match blocks from `firestore-radio-rules.snippet` inside the existing `match /databases/{database}/documents` block.
3. Publish the combined rules in Firebase Console → Firestore Database → Rules.
4. Test: signed-out users denied; unassigned users denied; active presenters can read/create records; presenters cannot delete; administrators can update/delete.
5. Do not publish open rules.

## Deploy the studio
GitHub Pages path: `https://nationalprideforyouthdev-create.github.io/npydf-website/radio/studio.html`

## Scope and remaining infrastructure
The studio uses the existing public Firebase web config. It never contains service-account credentials. It currently stores media *metadata*, not audio binaries. Actual audio upload needs a protected Storage path and Storage rules. Live broadcast, AutoDJ, streaming credentials, monitoring and listener analytics still require a separately hosted Icecast-compatible service and automation engine (e.g. Liquidsoap). Do not paste source passwords into the public site.

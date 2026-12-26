# NPYD Radio — secure studio setup (Phase 2)

## Files
- `studio.html`: Firebase Email/Password sign-in, role verification, Firestore-backed media metadata, programme and schedule records, plus administrator-only AutoDJ settings and playlist drafts.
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
4. Test: signed-out users denied; unassigned users denied; active presenters can read/create media, programme and schedule records; presenters cannot access AutoDJ management or delete records; administrators can manage AutoDJ settings and playlists and update/delete records.
5. Do not publish open rules.

## Deploy the studio
GitHub Pages path: `https://nationalprideforyouthdev-create.github.io/npydf-website/radio/studio.html`

## Scope and remaining infrastructure
The studio uses the existing public Firebase web config. It never contains service-account credentials. It currently stores media *metadata*, not audio binaries. Actual audio upload needs a protected Storage path and Storage rules. Live broadcast, AutoDJ, streaming credentials, monitoring and listener analytics still require a separately hosted Icecast-compatible service and automation engine (e.g. Liquidsoap). Do not paste source passwords into the public site.


## AutoDJ management (development mode)
The Studio now includes an administrator-only **AutoDJ** tab. It can save rotation mode, repeat preference, crossfade preference, an enable-when-connected flag, and named playlist drafts to Firestore under `radio/station/autodj`. The rules restrict AutoDJ writes to administrators. These are configuration records only: they do not start playback or broadcast audio until the separately hosted Liquidsoap/Icecast engine is deployed and connected. Playlist track entries are currently text labels; audio file upload and track-to-file matching are a later storage integration.


## Presenter management and presenter desk

The Studio includes an administrator-only Presenter management tab. Create a presenter profile using the Firebase Authentication UID of an account that already has an active `presenter` role in `radio_staff`. Profiles record the presenter's display name, assigned programme and specialty. The Presenter desk is available to both administrators and presenters for show preparation and handover notes. Handover records are visible to authorised radio staff. Publish the updated `firestore-radio-rules.snippet` in the existing Firestore rules file before using these features; do not replace your existing rules. Presenter profiles can only be created by radio administrators.


## Local audio uploads in the Studio

The Media Library can store audio files in the current browser using IndexedDB. This requires no Firebase Storage bucket and does not incur a cloud-storage charge. Files remain local to that browser/device, can be previewed there, and are not visible to other presenters or administrators. They are not automatically linked to Firestore catalogue entries, AutoDJ playlists or the streaming engine. Keep separate backups of original files. A later production stage will require a protected shared storage service and server-side validation before files can be used for broadcast.


## Public weekly programme guide publishing

The public listener guide at `/radio/guide.html` reads only the top-level `radio_public_schedule` collection. The studio can publish a schedule slot only when its status is **confirmed**. An administrator can also unpublish a previously published slot. The public collection contains only the show title, day, start/end time, presenter display name, public programme description and category. It does not receive private schedule notes, staff UIDs, handover records or authentication details.

To enable this feature, append the `match /radio_public_schedule/{recordId}` block from the updated `firestore-radio-rules.snippet` inside the existing database documents match block, alongside the other radio rules. It deliberately allows public read-only access and restricts create/update/delete to active radio administrators. Preserve the existing NPYD Admin Portal rules; do not replace the root rules file. Publish the combined rules in Firebase Console, then sign in to the Studio as an administrator, mark a schedule slot **Confirmed**, and use **Manage public listing** to publish it. Unpublishing hides it from the public guide without deleting the studio schedule record.

The guide will show an empty-state message until an administrator publishes a slot. Publishing code and website changes do not automatically deploy Firestore rules.

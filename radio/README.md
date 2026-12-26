# NPYD Radio

This project contains the public NPYD Radio listener page, secure studio foundation and deployable streaming-engine configuration.

## Public and studio interfaces

- Public listener page: `/radio/`
- Secure staff studio: `/radio/studio.html`
- Firebase setup notes: [FIREBASE-SETUP.md](./FIREBASE-SETUP.md)

The public page is a web client. The staff studio uses Firebase Authentication and role checks; authorised staff records must be provisioned in Firestore before sign-in can succeed.

## Streaming engine

The `streaming/` folder contains:
- Icecast 2.5.0 for the public listener stream.
- Liquidsoap 2.4.7 for continuous AutoDJ and live-presenter priority.
- Caddy for automatic HTTPS and reverse proxy.
- A private presenter input on port 8005, intended to be reached over SSH tunnelling or VPN.
- Randomised AutoDJ rotation from `streaming/music/`.

Start with [streaming/DEPLOYMENT.md](./streaming/DEPLOYMENT.md). Never commit the real `.env` file or publish source credentials. The Icecast origin and presenter input are bound to server loopback; only Caddy's HTTPS listener is public.

## Current deployment status

The code and server configuration are committed to GitHub, but this does not provision a VPS or start the services. NPYD Radio is **not yet broadcasting**. It still requires:
1. A Linux VPS with Docker and Docker Compose.
2. A radio subdomain pointing to the VPS.
3. Strong server passwords stored only in the server's private `.env`.
4. Licensed/original audio in the music library.
5. Firebase Authentication and Firestore role setup for the staff studio.
6. A verified public HTTPS stream URL connected to the website player.

GitHub Pages can host the website but cannot run the always-on Icecast/Liquidsoap streaming engine.

## Brand

**NPYD Radio** — Your Voice. Your Community. Your Future.  
National Pride for Youth Development · Chipata, Zambia.

## Installable listener app (zero-cost development mode)

The public listener page now includes a web app manifest, NPYD Radio app icon and a service worker that caches the website shell for repeat visits and offline viewing. On a supported phone browser, open the public radio page and use the browser menu's **Install app** or **Add to Home screen** option when offered.

Offline caching applies to the website interface only. It does not provide offline radio audio, a live broadcast, server-side AutoDJ, or secure production storage. The audio player still requires a verified public stream URL. The service worker deliberately does not cache audio streams or third-party requests.


## Local audio library (zero-cost development feature)

The Studio Media Library now supports selecting audio files and saving them in the browser's IndexedDB storage for local preview. The upload control accepts browser-supported audio files, with a 100 MB per-file guard. Files are **not** uploaded to Firebase or shared with other staff, and they are not connected to AutoDJ or the live stream. Keep original copies elsewhere: clearing browser data or changing devices may remove the local collection. This is a development-stage local library, not production cloud media storage.


## Local AutoDJ playlist builder (development mode)

The administrator AutoDJ tab can now select audio files from the browser's local library, save named device-only playlists, and preview them sequentially with previous/next controls. Device playlists are stored in IndexedDB alongside local audio. They are not synced to Firestore, are not shared with other staff, and do not feed the Liquidsoap/Icecast stream. Cloud AutoDJ settings remain configuration drafts until the streaming server is deployed and a secure audio-sync pipeline is implemented.

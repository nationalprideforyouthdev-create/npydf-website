# NPYD Radio

This project contains the public NPYD Radio listener page, secure studio foundation and the first deployable streaming-engine configuration.

## Public and studio interfaces

- Public listener page: `/radio/`
- Secure staff studio: `/radio/studio.html`
- Firebase setup notes: [FIREBASE-SETUP.md](./FIREBASE-SETUP.md)

The public page is a web client. The staff studio uses Firebase Authentication and role checks; authorised staff records must be provisioned in Firestore before sign-in can succeed.

## Streaming engine (Phase 3)

The `streaming/` folder contains:
- Docker Compose services for Icecast 2.5.0 and Liquidsoap 2.4.7.
- Liquidsoap AutoDJ playlist rotation from `streaming/music/`.
- Live presenter takeover through the authenticated `/live` source mount.
- Environment-variable template and deployment instructions.

Start with [streaming/DEPLOYMENT.md](./streaming/DEPLOYMENT.md). Never commit the real `.env` file or publish source credentials. Keep the Icecast origin behind a TLS reverse proxy and keep the presenter input port private behind a VPN or secure tunnel.

## Current deployment status

The code and server configuration are committed to GitHub, but this does not provision a VPS or start the services. NPYD Radio is **not yet broadcasting**. It still requires:
1. A Linux VPS with Docker and Docker Compose.
2. A domain/subdomain and TLS reverse proxy.
3. Strong server passwords stored only in the server's private `.env`.
4. Licensed/original audio in the music library.
5. Firebase Authentication and Firestore role setup for the staff studio.
6. A verified public HTTPS stream URL connected to the website player.

GitHub Pages can host the website but cannot run the always-on Icecast/Liquidsoap streaming engine.

## Brand

**NPYD Radio** — Your Voice. Your Community. Your Future.  
National Pride for Youth Development · Chipata, Zambia.

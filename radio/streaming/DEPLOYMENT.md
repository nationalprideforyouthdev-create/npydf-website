# NPYD Radio streaming engine

This folder contains the first deployable broadcast engine for NPYD Radio:

- Icecast 2.5.0: public listener stream and stream status.
- Liquidsoap 2.4.7: continuous AutoDJ and live-presenter priority.
- Public mount: `/npyd.mp3`
- Live presenter input: Liquidsoap Harbor mount `/live`, port 8005.
- Audio library: `radio/streaming/music/`

The design follows the official [Liquidsoap Docker installation](https://www.liquidsoap.info/doc.html?path=install.html), [Icecast output guide](https://www.liquidsoap.info/doc.html?path=icecast.html), and [Harbor live-input guide](https://www.liquidsoap.info/doc.html?path=harbor.html). The Icecast container is maintained by LibreTime: https://github.com/libretime/icecast-docker.

## 1. Server requirements

Use a Linux VPS with Docker Engine and the Docker Compose plugin. For a small initial station, start with at least 2 vCPU, 2 GB RAM and sufficient storage for the audio library. Actual listener capacity depends on bandwidth: a 128 kbps stream uses roughly 0.16 Mbps per listener before network overhead.

You need a domain or subdomain, for example `radio.yourdomain.org`, pointed to the VPS. Configure a TLS reverse proxy (Caddy, Nginx or equivalent) for the public listener endpoint. Do not publish the plain Icecast origin directly to the internet.

## 2. Configure secrets

From this directory on the VPS:

```sh
cp .env.example .env
```

Edit `.env`. Replace every CHANGE_ME value with a different, strong random password. Use long random values (at least 32 characters). Never commit `.env` to GitHub, share it in chat, or reuse a Firebase password.

Set `ICECAST_HOSTNAME` to the public radio domain. Keep `.env` readable only by the deployment administrator:

```sh
chmod 600 .env
```

## 3. Add music

Upload NPYD-owned, original, public-domain, or properly licensed audio to `music/`. Do not broadcast commercial music unless NPYD has the necessary broadcast/public-performance rights. Start with MP3 files and use clear filenames such as `Artist - Track.mp3`.

## 4. Start the services

```sh
docker compose up -d
docker compose ps
docker compose logs -f autodj
```

The Liquidsoap service will connect to Icecast and publish the stream at:

`http://127.0.0.1:8000/npyd.mp3`

This loopback URL is for server-side testing only. After TLS reverse proxy configuration, the public player URL should be:

`https://radio.yourdomain.org/npyd.mp3`

The public Icecast status page is available at `/status.xsl` through the same TLS proxy if you choose to expose it.

## 5. Configure the TLS reverse proxy

Proxy the public HTTPS hostname to `http://127.0.0.1:8000`. Preserve the request path and support long-lived HTTP responses. Enable WebSocket only if another service requires it; the MP3 stream itself is a regular long-lived HTTP response.

Do not expose Icecast admin endpoints to the public. Restrict `/admin/` and any administration interface to trusted administrators (VPN or IP allowlist). The compose file binds both origin ports to loopback.

## 6. Connect a presenter

The live input is accepted at the private server port 8005 and mount `/live`. Use a compatible source client such as BUTT or Mixxx:

- Server: the VPS address reachable through an approved VPN or secure tunnel.
- Port: 8005
- Mount: `/live`
- Username: `source`
- Password: the value of `LIVE_SOURCE_PASSWORD` in the server's private `.env`
- Stream format: MP3 is recommended for the first test.

The source port is loopback-only in this compose file. A remote presenter must connect through a VPN or administrator-managed secure TCP tunnel. Do not open port 8005 directly to the internet. Share presenter credentials privately and rotate them if they are exposed.

When a presenter connects, Liquidsoap gives the live source priority. When the presenter disconnects, AutoDJ resumes.

## 7. Connect the website player

After the TLS hostname works, set the public player stream URL to:

`https://radio.yourdomain.org/npyd.mp3`

The current website's player is still a preview and its sample studio settings are browser-local. The secure staff studio and public player must be connected to the production stream URL in a later integration step.

## 8. Validate and monitor

Useful commands:

```sh
docker compose ps
docker compose logs --tail=100 icecast
docker compose logs --tail=100 autodj
curl -I http://127.0.0.1:8000/npyd.mp3
```

Check that the AutoDJ log shows a successful Icecast connection, then listen to the public HTTPS stream from a phone using mobile data. Test presenter takeover and AutoDJ recovery before announcing the station.

Back up `.env`, the audio library, playlists and server configuration securely. Keep Docker images updated and review release notes before upgrades.

## Important deployment status

Committing these files to GitHub does not create a VPS, configure DNS/TLS, or start a broadcast. NPYD Radio is not live until the deployment steps above are completed and a real stream is verified. The GitHub Pages website cannot host the Icecast/Liquidsoap server; it needs a separate always-on Linux server.

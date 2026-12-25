# NPYD Radio streaming engine

This folder contains the first deployable broadcast engine for NPYD Radio:

- Icecast 2.5.0: public listener stream and stream status.
- Liquidsoap 2.4.7: continuous AutoDJ and live-presenter priority.
- Caddy: automatic HTTPS certificates and reverse proxy for the listener stream.
- Public mount: `/npyd.mp3`
- Live presenter input: Liquidsoap Harbor mount `/live`, port 8005.
- Audio library: `radio/streaming/music/`

The setup uses the [Liquidsoap Docker image](https://www.liquidsoap.info/doc.html?path=install.html), [Liquidsoap Harbor input](https://www.liquidsoap.info/doc-2.4.6/harbor.html), and [LibreTime Icecast container](https://github.com/libretime/icecast-docker).

## 1. Server and domain

Use a Linux VPS with Docker Engine and the Docker Compose plugin. For an initial station, start with at least 2 vCPU, 2 GB RAM and enough disk for the audio library. Listener capacity depends mainly on outbound bandwidth: a 128 kbps stream uses about 0.16 Mbps per listener before overhead.

Create a DNS A record for a radio subdomain (for example, `radio.example.org`) pointing to the VPS public IPv4 address. If using IPv6, configure the matching AAAA record too. Allow inbound TCP ports 80 and 443 in the VPS firewall. Do not open ports 8000 or 8005 to the public internet.

## 2. Configure secrets

On the VPS, copy this folder from the repository, then:

```sh
cp .env.example .env
```

Edit `.env`:
- Set `ICECAST_HOSTNAME` to the exact radio subdomain in DNS.
- Set `ICECAST_ADMIN_EMAIL` to an email address that can receive certificate notices.
- Replace every `CHANGE_ME` value with a different, strong random password (at least 32 characters).

Keep the file private:

```sh
chmod 600 .env
```

Never commit the real `.env` file, share it in chat, or reuse a Firebase password.

## 3. Add music

Upload NPYD-owned, original, public-domain, or properly licensed audio to `music/`. Do not broadcast commercial music unless NPYD has the necessary broadcast/public-performance rights. Start with MP3 files and use clear filenames such as `Artist - Track.mp3`.

## 4. Start the broadcasting stack

From the `radio/streaming/` directory:

```sh
docker compose config
docker compose up -d
docker compose ps
docker compose logs -f autodj
```

The stack starts Icecast, Liquidsoap AutoDJ and Caddy. Caddy requests and renews HTTPS certificates automatically once DNS points to the server and ports 80/443 are reachable.

The public listener stream will be:

```
https://YOUR_RADIO_HOSTNAME/npyd.mp3
```

Replace `YOUR_RADIO_HOSTNAME` with the value of `ICECAST_HOSTNAME`. The Icecast origin remains bound to server loopback; Caddy reaches it over the private Docker network. The public `/admin/` paths are blocked by Caddy.

## 5. Connect a live presenter securely

The live input is accepted at the private server port 8005 and mount `/live`. The simplest first setup is an SSH tunnel from the presenter's computer. On the presenter's computer, run:

```sh
ssh -N -L 8005:127.0.0.1:8005 YOUR_SSH_USER@YOUR_SERVER_IP
```

Keep that terminal open while broadcasting. In BUTT or Mixxx, configure:
- Server/host: `127.0.0.1`
- Port: `8005`
- Mount: `/live`
- Username: `source`
- Password: the private `LIVE_SOURCE_PASSWORD` from the server's `.env`
- Stream format: MP3 for the initial test.

Use an individual VPN/tunnel arrangement for each remote presenter if multiple presenters need simultaneous access. Do not expose TCP 8005 directly to the public internet and do not send passwords in public group chats.

When a presenter connects, Liquidsoap gives the live source priority. When the presenter disconnects, AutoDJ resumes.

## 6. Connect the website player

After the HTTPS stream has been verified, configure the public radio page player to use:

```
https://YOUR_RADIO_HOSTNAME/npyd.mp3
```

The public page and studio still need a follow-up integration to read the production stream URL and programme metadata from the secure backend. Do not put Icecast source credentials in browser code.

## 7. Validate and monitor

Run:

```sh
docker compose ps
docker compose logs --tail=100 icecast
docker compose logs --tail=100 autodj
docker compose logs --tail=100 caddy
curl -I https://YOUR_RADIO_HOSTNAME/npyd.mp3
```

Confirm that Liquidsoap connects to Icecast, Caddy has obtained a valid certificate, and a phone on mobile data can play the HTTPS stream. Test presenter takeover and AutoDJ recovery before announcing the station.

Back up `.env`, the audio library, playlists and server configuration securely. Keep images updated and review release notes before upgrades. For reproducible production deployments, pin container images to verified digests after testing.

## Deployment status

These files prepare the server stack; committing them to GitHub does not create a VPS, configure DNS, or start a broadcast. NPYD Radio is not live until the services are deployed and the stream is verified. GitHub Pages hosts the website only, not the always-on streaming engine.

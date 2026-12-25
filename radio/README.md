# NPYD Radio — first interface build

This folder is the first front-end foundation for NPYD Radio, added without changing the existing NPYD website pages.

## Included in this phase
- Responsive public station landing page
- Station identity and six programme descriptions
- Public audio player shell
- Draft weekly schedule display
- Studio dashboard navigation for Overview, Media Library, Playlists, Schedule, Programmes, Presenters and Settings
- Local browser-only preview for adding media metadata, draft schedule entries and a public stream URL

## Important current limitations
This is **not yet a production radio station**. It does not yet provide secure user authentication, cloud file uploads, live microphone broadcasting, AutoDJ, server-side scheduling, listener analytics, or a live stream. The media and schedule preview entries are stored only in the current browser's local storage. The stream URL field can play a compatible public audio stream once a real endpoint exists; it does not create that endpoint.

## Production architecture to implement
1. **Web client:** this public player and responsive studio interface.
2. **Identity and roles:** Firebase Authentication with administrator and presenter roles; enforce roles in Firestore/Storage security rules and server endpoints. Never rely on hiding UI controls.
3. **Station data:** Firestore collections for station settings, users, presenters, programmes, schedules, playlists and metadata.
4. **Media storage:** private object storage with authenticated upload, validation, size limits and audio metadata extraction.
5. **Streaming:** a separately hosted Icecast-compatible streaming server with TLS, public listen mount, protected source credentials and operational monitoring.
6. **AutoDJ:** server-side playout/scheduler (e.g. Liquidsoap with Icecast) that reads approved playlists and programme schedules.
7. **Live presenters:** broadcast encoder workflow (e.g. BUTT or Mixxx) using per-presenter source credentials; do not expose source passwords in browser code.
8. **Operations:** server logs, stream health checks, backups, access audit and moderation procedures.

## Deployment preview
If GitHub Pages is enabled for the repository, the initial interface will be available at:
`https://nationalprideforyouthdev-create.github.io/npydf-website/radio/`

The public listener page can be deployed before the streaming server, but the player will remain offline until a compatible public stream URL is configured.

## Next production tasks
- Confirm the streaming host/provider and expected listener capacity.
- Set up Icecast + Liquidsoap on a managed VPS or radio streaming provider.
- Confirm whether NPYD will use the existing `npyd-admin` Firebase project or a separate Firebase project. Review existing rules before adding radio collections.
- Implement secure role-based access, media uploads, AutoDJ and live broadcasting.

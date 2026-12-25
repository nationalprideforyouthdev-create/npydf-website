# NPYD Radio - Liquidsoap 2.4.x
# Live presenters take priority; AutoDJ resumes when the presenter disconnects.

settings.log.stdout := true
settings.log.level := 3
settings.harbor.bind_addrs := ["0.0.0.0"]

icecast_password = environment.get("ICECAST_SOURCE_PASSWORD", "")
live_password = environment.get("LIVE_SOURCE_PASSWORD", "")

if icecast_password == "" then
  raise("ICECAST_SOURCE_PASSWORD is required")
end

if live_password == "" then
  raise("LIVE_SOURCE_PASSWORD is required")
end

# Randomised AutoDJ rotation from /music.
autodj = playlist(mode="randomize", reload_mode="watch", "/music")

# Presenter connection: use an Icecast-compatible source client such as BUTT
# or Mixxx. The live source takes over immediately when authenticated.
live = input.harbor(
  "live",
  port=8005,
  user="source",
  password=live_password,
  buffer=5.0,
  max=20.0
)

# A live presenter overrides AutoDJ. AutoDJ continues after disconnect.
radio = fallback(track_sensitive=false, [live, autodj])

# Public listener stream.
output.icecast(
  %mp3(bitrate=128, samplerate=44100, stereo=true),
  host="icecast",
  port=8000,
  password=icecast_password,
  mount="/npyd.mp3",
  name="NPYD Radio",
  description="Your Voice. Your Community. Your Future.",
  genre="Community, Youth, Education",
  public=true,
  radio
)

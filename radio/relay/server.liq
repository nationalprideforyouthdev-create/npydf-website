# NPYD Radio browser-to-SHOUTcast relay for Hostless.
# The Node gateway exposes HTTPS/WSS on PORT and proxies /mount to this local Harbor input.

settings.harbor.bind_addrs := ["127.0.0.1"]

webcast_password = environment.get(default="", "WEBCAST_PASSWORD")
shoutcast_password = environment.get(default="", "SHOUTCAST_SOURCE_PASSWORD")

live = input.harbor(
  "mount",
  port=8081,
  user="source",
  password=webcast_password
)

# Keep the station source alive when the browser presenter disconnects.
radio = mksafe(live)

output.shoutcast(
  %mp3(bitrate=96),
  host="s23.myradiostream.com",
  port=21428,
  password=shoutcast_password,
  name="NPYD Radio",
  radio
)

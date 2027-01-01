# NPYD Radio browser-to-SHOUTcast relay
# Render terminates HTTPS/WSS; Liquidsoap receives the proxied WebSocket.
port = int_of_string(environment.get(default="10000", "PORT"))
webcast_password = environment.get(default="CHANGE_THIS_IN_RENDER", "WEBCAST_PASSWORD")
shoutcast_password = environment.get(default="", "SHOUTCAST_SOURCE_PASSWORD")

live = input.harbor(
  "mount",
  port=port,
  user="source",
  password=webcast_password
)

# Keep the SHOUTcast source connected with silence when the browser is not live.
radio = mksafe(live)

output.shoutcast(
  %mp3(bitrate=96),
  host="s23.myradiostream.com",
  port=21428,
  password=shoutcast_password,
  name="NPYD Radio",
  radio
)

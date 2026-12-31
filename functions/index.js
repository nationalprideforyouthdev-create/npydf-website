const {onSchedule} = require("firebase-functions/v2/scheduler");
const {initializeApp} = require("firebase-admin/app");
const {getFirestore, FieldValue} = require("firebase-admin/firestore");

initializeApp();

const db = getFirestore();
const ICECAST_STATUS_URL = "http://s23.myradiostream.com:21428/status-json.xsl";

function hasActiveSource(icestats) {
  const source = icestats && icestats.source;
  if (!source) return false;
  if (Array.isArray(source)) return source.length > 0;
  return typeof source === "object";
}

exports.monitorNpydRadio = onSchedule(
    {
      schedule: "every 5 minutes",
      timeZone: "Africa/Lusaka",
      region: "us-central1",
      timeoutSeconds: 30,
      memory: "256MiB",
    },
    async () => {
      let serverStatus = "offline";
      let encoderStatus = "disconnected";
      let audioStatus = "not-playing";

      try {
        const response = await fetch(ICECAST_STATUS_URL, {
          headers: {"Accept": "application/json"},
          signal: AbortSignal.timeout(12000),
        });

        if (!response.ok) {
          throw new Error(`Icecast returned HTTP ${response.status}`);
        }

        const payload = await response.json();
        const icestats = payload && payload.icestats;

        if (!icestats || icestats.server_id !== "Icecast 2.4.4") {
          throw new Error("Icecast status response was not recognised");
        }

        serverStatus = "online";

        // Icecast reports a source only while an encoder is connected.
        // This indicates an active source, not independent proof that a
        // listener can hear audio end-to-end.
        if (hasActiveSource(icestats)) {
          encoderStatus = "connected";
          audioStatus = "playing";
        }
      } catch (error) {
        console.error("NPYD Radio monitor check failed:", error);
      }

      await db.collection("radio_public_status").doc("current").set({
        server_status: serverStatus,
        encoder_status: encoderStatus,
        audio_status: audioStatus,
        updated_by: "system-monitor",
        updated_by_name: "NPYD Radio automatic monitor",
        updated_at: FieldValue.serverTimestamp(),
      });
    },
);

const ALLOWED_ORIGIN = "https://nationalprideforyouthdev-create.github.io";
const FIREBASE_API_KEY = "AIzaSyCpzljt3wF6dz8bXm5hUQkZJAIk3EQRSJs";
const PROJECT_ID = "npydf-admin";

function reply(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Cache-Control": "no-store",
      "Vary": "Origin"
    }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (origin !== ALLOWED_ORIGIN) return new Response("Forbidden", { status: 403 });

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Max-Age": "86400",
        "Vary": "Origin"
      }});
    }
    if (request.method !== "POST") return reply({ error: "POST required." }, 405, origin);
    if (!env.FISH_API_KEY) return reply({ error: "FISH_API_KEY secret is missing." }, 500, origin);

    try {
      const authorization = request.headers.get("Authorization") || "";
      const idToken = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
      if (!idToken) return reply({ error: "Sign in to NPYD Radio first." }, 401, origin);

      const identityResponse = await fetch(
        "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + FIREBASE_API_KEY,
        { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken }) }
      );
      if (!identityResponse.ok) return reply({ error: "Your Firebase session is invalid. Sign in again." }, 401, origin);
      const identity = await identityResponse.json();
      const user = identity.users && identity.users[0];
      if (!user || user.localId == null || user.disabled === true) {
        return reply({ error: "Firebase account not recognised or disabled." }, 403, origin);
      }

      const staffResponse = await fetch(
        "https://firestore.googleapis.com/v1/projects/" + PROJECT_ID +
        "/databases/(default)/documents/radio_staff/" + encodeURIComponent(user.localId),
        { headers: { Authorization: "Bearer " + idToken } }
      );
      if (!staffResponse.ok) return reply({ error: "Could not verify your NPYD Radio staff access." }, 403, origin);
      const staff = await staffResponse.json();
      const fields = staff.fields || {};
      const active = fields.active && fields.active.booleanValue === true;
      const role = fields.role && fields.role.stringValue;
      if (!active || !["administrator", "presenter"].includes(role)) {
        return reply({ error: "Your account is not authorised to generate radio audio." }, 403, origin);
      }

      const input = await request.json();
      const text = typeof input.text === "string" ? input.text.trim() : "";
      if (!text || text.length > 5000) {
        return reply({ error: "Enter a script between 1 and 5,000 characters." }, 400, origin);
      }

      const payload = { text, format: "mp3" };
      if (typeof input.reference_id === "string" && input.reference_id.trim()) {
        payload.reference_id = input.reference_id.trim();
      }

      // Bound the upstream request AND full audio download so the browser receives
      // a useful server error instead of waiting until its own four-minute timeout.
      const fishController = new AbortController();
      const fishTimeout = setTimeout(() => fishController.abort(), 180000);
      let audioBytes;
      try {
        const audioResponse = await fetch("https://api.fish.audio/v1/tts", {
          method: "POST",
          headers: {
            "Authorization": "Bearer " + env.FISH_API_KEY,
            "Content-Type": "application/json",
            "model": "s3-pro-free",
            "Accept": "audio/mpeg"
          },
          body: JSON.stringify(payload),
          signal: fishController.signal
        });
        if (!audioResponse.ok) {
          const details = await audioResponse.text();
          return reply({ error: "Fish Audio generation failed.", details: details.slice(0, 400) },
            audioResponse.status, origin);
        }
        // Read the complete MP3 before responding; this also catches a stalled audio stream.
        audioBytes = await audioResponse.arrayBuffer();
        if (!audioBytes.byteLength) {
          return reply({ error: "Fish Audio returned an empty MP3 file." }, 502, origin);
        }
      } catch (error) {
        if (error && error.name === "AbortError") {
          return reply({
            error: "Fish Audio did not finish generating and transferring the MP3 within 3 minutes.",
            details: "The request reached the voice server, but Fish Audio timed out. Try a shorter script or retry later."
          }, 504, origin);
        }
        throw error;
      } finally {
        clearTimeout(fishTimeout);
      }

      return new Response(audioBytes, {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Content-Disposition": 'attachment; filename="npyd-radio-voice.mp3"',
          "Access-Control-Allow-Origin": origin,
          "Cache-Control": "no-store",
          "Vary": "Origin"
        }
      });
    } catch (error) {
      return reply({ error: "Voice service error.", details: String(error.message || error) }, 500, origin);
    }
  }
};

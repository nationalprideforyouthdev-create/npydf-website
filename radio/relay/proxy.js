const http = require("http");
const net = require("net");
const dns = require("dns").promises;
const { spawn } = require("child_process");

const PORT = Number(process.env.PORT || 10000);
const LIQUIDSOAP_PORT = 8081;
const SOURCE_HOST = "s23.myradiostream.com";
const SOURCE_PORT = 21428;
const REQUIRED = ["WEBCAST_PASSWORD", "SHOUTCAST_SOURCE_PASSWORD"];
for (const key of REQUIRED) {
  if (!process.env[key]) {
    console.error("Missing required environment variable:", key);
    process.exit(1);
  }
}

const liquidsoap = spawn("liquidsoap", ["/app/server.liq"], {
  env: process.env,
  stdio: ["ignore", "inherit", "inherit"]
});
liquidsoap.on("exit", (code) => {
  console.error("Liquidsoap exited with code", code);
  process.exit(code || 1);
});

function testSourceTcp() {
  return new Promise(async (resolve) => {
    let addresses;
    try {
      addresses = await dns.lookup(SOURCE_HOST, { all: true });
    } catch (error) {
      resolve({
        host: SOURCE_HOST,
        port: SOURCE_PORT,
        dns: "failed",
        error: error.code || error.message
      });
      return;
    }

    const socket = net.createConnection({ host: SOURCE_HOST, port: SOURCE_PORT });
    const timer = setTimeout(() => {
      socket.destroy();
      resolve({
        host: SOURCE_HOST,
        port: SOURCE_PORT,
        dns: "ok",
        addresses: addresses.map((entry) => entry.address),
        tcp: "timeout"
      });
    }, 5000);

    socket.once("connect", () => {
      clearTimeout(timer);
      socket.destroy();
      resolve({
        host: SOURCE_HOST,
        port: SOURCE_PORT,
        dns: "ok",
        addresses: addresses.map((entry) => entry.address),
        tcp: "connected"
      });
    });

    socket.once("error", (error) => {
      clearTimeout(timer);
      resolve({
        host: SOURCE_HOST,
        port: SOURCE_PORT,
        dns: "ok",
        addresses: addresses.map((entry) => entry.address),
        tcp: "failed",
        error: error.code || error.message
      });
    });
  });
}

const server = http.createServer(async (req, res) => {
  if (req.url === "/health" || req.url === "/") {
    res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
    res.end(JSON.stringify({ service: "NPYD Radio relay", status: "running" }));
    return;
  }
  if (req.url === "/diagnostics") {
    const result = await testSourceTcp();
    res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
    res.end(JSON.stringify({
      service: "NPYD Radio relay",
      check: "source-server TCP reachability",
      result,
      checked_at: new Date().toISOString()
    }, null, 2));
    return;
  }
  res.writeHead(404);
  res.end("Not found");
});

server.on("upgrade", (req, client, head) => {
  if (req.url.split("?")[0] !== "/mount") {
    client.end("HTTP/1.1 404 Not Found\\r\\nConnection: close\\r\\n\\r\\n");
    return;
  }
  const upstream = net.connect(LIQUIDSOAP_PORT, "127.0.0.1");
  upstream.once("connect", () => {
    const headers = { ...req.headers, host: "127.0.0.1:" + LIQUIDSOAP_PORT };
    let request = req.method + " " + req.url + " HTTP/" + req.httpVersion + "\\r\\n";
    for (const [name, value] of Object.entries(headers)) {
      if (Array.isArray(value)) {
        for (const item of value) request += name + ": " + item + "\\r\\n";
      } else if (value !== undefined) {
        request += name + ": " + value + "\\r\\n";
      }
    }
    upstream.write(request + "\\r\\n");
    if (head && head.length) upstream.write(head);
    client.pipe(upstream);
    upstream.pipe(client);
  });
  upstream.on("error", () => client.destroy());
  client.on("error", () => upstream.destroy());
  client.on("close", () => upstream.destroy());
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("NPYD Radio relay gateway listening on", PORT);
});

process.on("SIGTERM", () => {
  liquidsoap.kill("SIGTERM");
  server.close(() => process.exit(0));
});

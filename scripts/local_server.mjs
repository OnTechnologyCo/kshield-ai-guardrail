import http from "node:http";
import worker from "../src/worker.js";

const PORT = parseInt(process.env.PORT || "18996", 10);

const server = http.createServer(async (req, res) => {
  try {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const bodyBuf = Buffer.concat(chunks);
    const url = `http://127.0.0.1:${PORT}${req.url || "/"}`;
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (v != null) headers.set(k, Array.isArray(v) ? v.join(", ") : v);
    }
    const init = {
      method: req.method,
      headers,
      body: req.method === "GET" || req.method === "HEAD" ? undefined : bodyBuf,
    };
    const workerRes = await worker.fetch(new Request(url, init), {
      ENFORCE_AUTH: process.env.ENFORCE_AUTH || "false",
      SERVICE_VERSION: "1.0.0",
    });
    res.statusCode = workerRes.status;
    workerRes.headers.forEach((val, key) => res.setHeader(key, val));
    const arr = Buffer.from(await workerRes.arrayBuffer());
    res.end(arr);
  } catch (err) {
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: err.message }));
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`K-Shield local server running at http://127.0.0.1:${PORT}`);
});

import http from "node:http";
import https from "node:https";

export function pingHttp(url, timeoutMs = 2000) {
  return new Promise((resolve) => {
    try {
      const parsed = new URL(url);
      const client = parsed.protocol === "https:" ? https : http;
      const req = client.request(
        {
          hostname: parsed.hostname,
          port: parsed.port || (parsed.protocol === "https:" ? 443 : 80),
          path: parsed.pathname + parsed.search,
          method: "GET",
          timeout: timeoutMs,
        },
        (res) => {
          res.resume();
          resolve({ ok: true, statusCode: res.statusCode });
        }
      );
      req.on("timeout", () => {
        req.destroy();
        resolve({ ok: false, error: "timeout" });
      });
      req.on("error", (err) => {
        resolve({ ok: false, error: err.message });
      });
      req.end();
    } catch (err) {
      resolve({ ok: false, error: err.message });
    }
  });
}

export async function ensureCitVoiceStudio(timeoutMs = 3000) {
  const res = await pingHttp("http://127.0.0.1:8001", timeoutMs);
  return {
    ok: res.ok,
    statusCode: res.statusCode,
    error: res.error,
    url: "http://127.0.0.1:8001",
  };
}

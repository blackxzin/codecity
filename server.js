import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { orders } from "./api/orders.js";
const files = [
  "app.js",
  "city.js",
  "server.js",
  "analyze.js",
  "github.js",
  "test.js",
  "browser.js",
];
for (const folder of ["ui", "api", "domain", "data"])
  for (const file of await readdir(folder))
    if (file.endsWith(".js")) files.push(folder + "/" + file);
const sources = await Promise.all(
  files.map(async (path) => [path, await readFile(path, "utf8")]),
);
const assets = new Map([
  ["/", ["index.html", "text/html"]],
  ["/app.js", ["dist/app.js", "text/javascript"]],
  ["/style.css", ["style.css", "text/css"]],
]);
createServer(async (req, res) => {
  try {
    if (
      req.url === "/order" &&
      req.method === "POST" &&
      ["normal", "duplicate"].includes(req.headers["x-demo"])
    ) {
      res.writeHead(200, { "Content-Type": "application/x-ndjson" });
      await orders(req.headers["x-demo"] === "duplicate", async (...args) => {
        res.write(JSON.stringify(args) + "\n");
        await delay(550);
      });
      return res.end();
    }
    if (req.url === "/demo") {
      res.setHeader("Content-Type", "application/json");
      return res.end(JSON.stringify(sources));
    }
    if (!assets.has(req.url)) {
      res.writeHead(404);
      return res.end();
    }
    const [file, type] = assets.get(req.url);
    res.setHeader("Content-Type", type + "; charset=utf-8");
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; connect-src 'self' https://api.github.com https://raw.githubusercontent.com; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
    );
    res.end(await readFile(file));
  } catch {
    res.destroy();
  }
}).listen(4173, "127.0.0.1", () => console.log("http://127.0.0.1:4173"));

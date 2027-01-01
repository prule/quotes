import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";

const docsRoot = resolve("docs");
const port = Number(process.env.PORT ?? 4173);

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".xml": "application/xml; charset=utf-8",
};

const NO_CACHE_PATHS = new Set(["/", "/index.html", "/version.json"]);

const server = createServer((req, res) => {
  const urlPath = new URL(req.url ?? "/", `http://127.0.0.1:${port}`).pathname;
  const relativePath =
    urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
  const candidate = resolve(docsRoot, relativePath);

  if (!candidate.startsWith(docsRoot)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  const filePath =
    existsSync(candidate) && statSync(candidate).isDirectory()
      ? join(candidate, "index.html")
      : candidate;

  if (!existsSync(filePath) || !statSync(filePath).isFile()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }

  const contentType =
    MIME_TYPES[extname(filePath)] ?? "application/octet-stream";
  const headers = { "Content-Type": contentType };
  if (NO_CACHE_PATHS.has(urlPath)) {
    headers["Cache-Control"] = "no-cache";
  }

  res.writeHead(200, headers);
  createReadStream(filePath).pipe(res);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Serving docs/ at http://127.0.0.1:${port}`);
});

import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";

const root = resolve("dist");
const indexFile = resolve(root, "index.html");
const port = Number(process.env.PORT || 3000);
const apiTarget = new URL(process.env.API_PROXY_TARGET || "http://host.docker.internal:8080");
const proxyRequest = apiTarget.protocol === "https:" ? httpsRequest : httpRequest;
const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp"
};

function sendError(response, status, message) {
  if (response.headersSent) {
    response.destroy();
    return;
  }
  response.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  response.end(message);
}

function proxyApi(request, response) {
  const targetPath = `${apiTarget.pathname.replace(/\/$/, "")}${request.url}`;
  const headers = { ...request.headers, host: apiTarget.host };
  const upstream = proxyRequest({
    protocol: apiTarget.protocol,
    hostname: apiTarget.hostname,
    port: apiTarget.port || undefined,
    method: request.method,
    path: targetPath,
    headers
  }, (upstreamResponse) => {
    response.writeHead(upstreamResponse.statusCode || 502, upstreamResponse.headers);
    upstreamResponse.pipe(response);
  });

  upstream.on("error", () => sendError(response, 502, "Backend API is unavailable"));
  request.pipe(upstream);
}

function serveStatic(request, response) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  } catch {
    sendError(response, 400, "Invalid URL");
    return;
  }

  const requestedFile = resolve(root, `.${pathname}`);
  if (requestedFile !== root && !requestedFile.startsWith(`${root}${sep}`)) {
    sendError(response, 403, "Forbidden");
    return;
  }

  const file = existsSync(requestedFile) && statSync(requestedFile).isFile()
    ? requestedFile
    : indexFile;
  const contentType = mimeTypes[extname(file)] || "application/octet-stream";
  response.writeHead(200, {
    "Content-Type": contentType,
    "Content-Length": statSync(file).size
  });

  if (request.method === "HEAD") {
    response.end();
    return;
  }
  createReadStream(file).pipe(response);
}

createServer((request, response) => {
  if (request.url?.startsWith("/api/") || request.url === "/api") {
    proxyApi(request, response);
    return;
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    sendError(response, 405, "Method Not Allowed");
    return;
  }
  serveStatic(request, response);
}).listen(port, "0.0.0.0", () => {
  console.log(`Frontend listening on port ${port}`);
});

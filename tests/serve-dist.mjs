import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../dist/", import.meta.url));
const origin = "http://127.0.0.1:4395";
const types = new Map([
  [".html", "text/html; charset=UTF-8"],
  [".css", "text/css; charset=UTF-8"],
  [".js", "text/javascript; charset=UTF-8"],
  [".svg", "image/svg+xml"],
  [".avif", "image/avif"],
  [".webp", "image/webp"],
  [".png", "image/png"],
  [".woff2", "font/woff2"],
  [".xml", "application/xml; charset=UTF-8"],
  [".txt", "text/plain; charset=UTF-8"],
]);

function localFile(pathname) {
  const candidate = resolve(root, `.${decodeURIComponent(pathname)}`);
  const fromRoot = relative(root, candidate);
  if (isAbsolute(fromRoot) || fromRoot === ".." || fromRoot.startsWith(`..${sep}`)) {
    return undefined;
  }
  const info = statSync(candidate, { throwIfNoEntry: false });
  return info?.isDirectory() ? join(candidate, "index.html") : candidate;
}

function respond(request, response) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  let file;
  try {
    file = localFile(new URL(request.url, origin).pathname);
  } catch {
    response.writeHead(400).end();
    return;
  }

  let status = 200;
  let info = file ? statSync(file, { throwIfNoEntry: false }) : undefined;
  if (!info?.isFile()) {
    status = 404;
    file = join(root, "404.html");
    info = statSync(file);
  }

  response.writeHead(status, {
    "Content-Type": types.get(extname(file)) ?? "application/octet-stream",
    "Content-Length": info.size,
  });
  if (request.method === "HEAD") {
    response.end();
  } else {
    createReadStream(file).on("error", (error) => response.destroy(error)).pipe(response);
  }
}

createServer(respond).listen(4395, "127.0.0.1");

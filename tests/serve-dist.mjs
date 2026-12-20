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
  [".jpg", "image/jpeg"],
  [".mp4", "video/mp4"],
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

  const options = {};
  const headers = {
    "Content-Type": types.get(extname(file)) ?? "application/octet-stream",
    "Content-Length": info.size,
  };
  if (extname(file) === ".mp4") {
    headers["Accept-Ranges"] = "bytes";
    const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? "");
    if (range) {
      const start = Number(range[1]);
      const end = Math.min(Number(range[2] || info.size - 1), info.size - 1);
      if (start > end) {
        response.writeHead(416, { "Content-Range": "bytes */" + info.size }).end();
        return;
      }
      status = 206;
      options.start = start;
      options.end = end;
      headers["Content-Length"] = end - start + 1;
      headers["Content-Range"] = `bytes ${start}-${end}/${info.size}`;
    }
  }
  response.writeHead(status, headers);
  if (request.method === "HEAD") {
    response.end();
  } else {
    createReadStream(file, options).on("error", (error) => response.destroy(error)).pipe(response);
  }
}

createServer(respond).listen(4395, "127.0.0.1");

import { defineConfig } from "vite";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname } from "node:path";
import { fileURLToPath } from "node:url";

const project = new URL("./", import.meta.url);
const mediaType = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".ttf": "font/ttf",
  ".woff2": "font/woff2",
  ".zip": "application/zip",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json",
};

export default defineConfig({
  base: "./",
  plugins: [
    {
      name: "preview-generated-atlas",
      configureServer(server) {
        // Serve the last generated release at the same relative URLs as production.
        server.middlewares.use(async (req, res, next) => {
          const pathname = (req.url ?? "").split("?")[0];
          if (!/^\/(?:html|downloads)\//.test(pathname)) return next();
          const key = pathname.endsWith("/")
            ? pathname + "index.html"
            : pathname;
          if (!/^\/[a-zA-Z0-9./_-]+$/.test(key) || key.includes("..")) {
            res.statusCode = 400;
            return res.end("Invalid release path");
          }
          const file = fileURLToPath(new URL("dist" + key, project));
          const info = await stat(file).catch(() => null);
          if (!info?.isFile()) {
            res.statusCode = 404;
            res.setHeader("Content-Type", "text/plain; charset=utf-8");
            return res.end(
              "Build the HTML and downloads from this checkout with npm run build.",
            );
          }
          res.setHeader(
            "Content-Type",
            mediaType[extname(file)] ?? "application/octet-stream",
          );
          res.setHeader("Content-Length", info.size);
          if (req.method === "HEAD") return res.end();
          createReadStream(file)
            .on("error", (error) => res.destroy(error))
            .pipe(res);
        });
      },
    },
  ],
});

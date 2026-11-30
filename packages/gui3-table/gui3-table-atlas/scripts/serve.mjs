import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";

const directory = new URL("../dist/", import.meta.url);
const types = { ".html": "text/html; charset=utf-8", ".tgz": "application/gzip" };
http.createServer(async (req,res)=>{
  const name = new URL(req.url ?? "/", "http://localhost").pathname.slice(1) || "index.html";
  if (!/^[a-zA-Z0-9_.-]+$/.test(name) || name.startsWith(".")) {
    res.writeHead(404).end(); return;
  }
  try {
    const bytes=await readFile(new URL(name,directory));
    res.writeHead(200,{"Content-Type":types[extname(name)] ?? "application/octet-stream"}).end(bytes);
  } catch {
    res.writeHead(404,{"Content-Type":"text/plain"}).end("File unavailable. Run npm run build to generate the atlas.");
  }
}).listen(4173,"127.0.0.1",()=>console.log("http://127.0.0.1:4173"));

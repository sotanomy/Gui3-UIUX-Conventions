// Offline static server for the atlas QA run (Playwright `webServer`). See server.mjs.
import { startAtlasServer } from "./server.mjs";

const { url } = await startAtlasServer({ port: Number(process.env.GUI3_ATLAS_PORT ?? 4329) });
console.log(`atlas QA server on ${url}`);

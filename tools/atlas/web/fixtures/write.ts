import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { index, snapshot } from "./snapshot.ts";

const destino = join(dirname(fileURLToPath(import.meta.url)), "out", "data");
mkdirSync(destino, { recursive: true });
writeFileSync(join(destino, "index.json"), JSON.stringify(index, null, 2));
writeFileSync(join(destino, index.snapshots[0].file), JSON.stringify(snapshot, null, 2));
console.log(`Fixture escrito en ${destino}`);

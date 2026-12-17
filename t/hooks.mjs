import { readFile } from "node:fs/promises";
export async function resolve(spec, ctx, next) {
  if (spec === "cloudflare:email") return { url: "stub:email", shortCircuit: true };
  return next(spec, ctx);
}
export async function load(url, ctx, next) {
  if (url === "stub:email") return { format: "module", source: "export class EmailMessage{constructor(f,t,r){this.from=f;this.to=t;this.raw=r}}", shortCircuit: true };
  if (/\.(webp|png|jpg|woff2)$/.test(url)) {
    const b = await readFile(new URL(url));
    return { format: "module", source: `export default Uint8Array.from(atob(${JSON.stringify(b.toString("base64"))}), c => c.charCodeAt(0)).buffer;`, shortCircuit: true };
  }
  return next(url, ctx);
}

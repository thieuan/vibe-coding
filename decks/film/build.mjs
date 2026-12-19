// Nhúng toàn bộ <link>/<script src> và phông chữ của src/index.html thành một tệp index.html duy nhất (ngay trong thư mục này).
import { readFileSync, writeFileSync } from "node:fs";
const src = (p) => new URL("./src/" + p, import.meta.url);
const read = (p) => readFileSync(src(p), "utf8");
let html = read("index.html");
const css = read("style.css").replace(/url\("(fonts\/[^"]+\.woff2)"\)/g, (_, p) => `url(data:font/woff2;base64,${readFileSync(src(p)).toString("base64")})`);
html = html.replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${css}</style>`);
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, p) => `<script>\n${read(p).replaceAll("</script", "<\\/script")}</script>`);
// node build.mjs --out <đường-dẫn>  : build ra vị trí khác (khi nhiều người cùng kiểm thử đồng thời)
const oi = process.argv.indexOf("--out");
if (oi > 0) { writeFileSync(process.argv[oi + 1], html); console.log(`${process.argv[oi + 1]} ${(html.length / 1e6).toFixed(2)} MB`); }
else {
  writeFileSync(new URL("./index.html", import.meta.url), html);
  console.log(`index.html ${(html.length / 1e6).toFixed(2)} MB`);
}

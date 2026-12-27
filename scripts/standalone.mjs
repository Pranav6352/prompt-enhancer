import fs from "node:fs";
import path from "node:path";
const folder = "dist";
const read = file => fs.readFileSync(path.join(folder,file),"utf8");
const logo = "data:image/svg+xml;base64," + Buffer.from(read("icon.svg")).toString("base64");
const html = read("index.html").replace('"./icon.svg"', () => '"' + logo + '"')
  .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, (_,file) =>
    '<script type="module">' + read(file).replace(/<\/script/gi, "<\\/script") + '</script>')
  .replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/, (_,file) =>
    "<style>" + read(file).replaceAll("../icon.svg",logo) + "</style>");
if (html.includes('src="./assets') || html.includes('href="./assets')) throw new Error("Failed to inline bundled assets");
fs.writeFileSync(process.argv[2] || "build/Prompt-Enhancer.html",html);

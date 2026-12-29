import { writeFileSync } from "node:fs";

const INK = "#1d1a2b";
const FIELD = { left: 30, right: 1250, top: 166, bottom: 590 };
const textBoxes = [];
const figureBoxes = [];

const line = (points, width = 7, color = INK) =>
  `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const rect = (x, y, w, h, fill, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${INK}" stroke-width="4" ${extra}/>`;
const circle = (cx, cy, r, fill, width = 4) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="${width}"/>`;
const path = (d, fill, width = 4) =>
  `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
const named = (name, body) => `<g><title>${name}</title>${body}</g>`;

// textLength 固定文字宽度，使下面的重叠检查与字体无关
function text(name, content, x, y, size, width, color = INK) {
  textBoxes.push({ name, left: x - width / 2, right: x + width / 2, top: y - size * 0.8, bottom: y + size * 0.22 });
  return `<text x="${x}" y="${y}" style="font:bold ${size}px Arial, sans-serif" text-anchor="middle" textLength="${width}" lengthAdjust="spacingAndGlyphs" fill="${color}"><title>${name}</title>${content}</text>`;
}

const parcel = (x, y, size) =>
  rect(x, y, size, size * 0.8, "#c98a3d") +
  line(`${x + size / 2},${y} ${x + size / 2},${y + size * 0.8}`, 4, "#d6334c");

function runner({ ordinal, label, x, y, dress, hair }) {
  figureBoxes.push({ name: label, left: x - 66, right: x + 72, top: y - 68, bottom: y + 66 });
  const body =
    line(`${x - 66},${y - 4} ${x - 44},${y - 4}`, 5) +
    line(`${x - 62},${y + 18} ${x - 40},${y + 18}`, 5) +
    line(`${x - 6},${y + 26} ${x - 22},${y + 46} ${x - 40},${y + 60}`) +
    line(`${x + 8},${y + 26} ${x + 26},${y + 42} ${x + 24},${y + 62}`) +
    line(`${x - 10},${y - 8} ${x - 34},${y - 26} ${x - 50},${y - 44}`, 9) +
    line(`${x + 12},${y - 8} ${x + 38},${y - 6} ${x + 52},${y - 22}`, 9) +
    path(`M ${x - 12} ${y - 18} L ${x + 14} ${y - 18} L ${x + 30} ${y + 34} L ${x - 28} ${y + 34} Z`, dress) +
    circle(x - 18, y - 56, 12, hair) +
    circle(x + 2, y - 40, 25, "#ffd9b3") +
    path(`M ${x - 23} ${y - 42} Q ${x - 20} ${y - 70} ${x + 6} ${y - 66} Q ${x + 24} ${y - 62} ${x + 26} ${y - 50} Q ${x} ${y - 56} ${x - 23} ${y - 42} Z`, hair, 3) +
    circle(x + 4, y - 42, 3, INK, 1) +
    circle(x + 18, y - 42, 3, INK, 1) +
    path(`M ${x + 2} ${y - 32} Q ${x + 12} ${y - 16} ${x + 22} ${y - 32} Z`, "#a3213a", 3) +
    parcel(x + 38, y - 50, 30);
  return named(`${ordinal} woman running in with open arms and a parcel`, body) +
    text(`Name of the ${ordinal.toLowerCase()} woman`, label, x, y + 98, 30, label.length * 19);
}

function leaver(x, y) {
  figureBoxes.push({ name: "leaver", left: x - 46, right: x + 56, top: y - 74, bottom: y + 68 });
  const body =
    line(`${x - 4},${y + 24} ${x - 16},${y + 44} ${x - 18},${y + 64}`, 8) +
    line(`${x + 6},${y + 24} ${x + 30},${y + 40} ${x + 40},${y + 62}`, 8) +
    line(`${x - 10},${y - 8} ${x - 32},${y + 6} ${x - 42},${y - 8}`, 9) +
    line(`${x + 12},${y - 10} ${x + 38},${y - 30} ${x + 46},${y - 62}`, 9) +
    circle(x + 46, y - 66, 8, "#ffd9b3") +
    rect(x - 17, y - 18, 36, 46, "#1f9e6e", 'rx="10"') +
    circle(x + 2, y - 42, 27, "#ffd9b3", 5) +
    path(`M ${x - 24} ${y - 48} Q ${x - 14} ${y - 80} ${x + 18} ${y - 68} L ${x + 30} ${y - 56} Q ${x} ${y - 58} ${x - 24} ${y - 48} Z`, "#3a2a20", 3) +
    circle(x - 7, y - 45, 6, "#ffffff", 3) +
    circle(x + 13, y - 45, 6, "#ffffff", 3) +
    circle(x - 9, y - 45, 2.5, INK, 1) +
    circle(x + 11, y - 45, 2.5, INK, 1) +
    path(`M ${x - 6} ${y - 27} Q ${x + 3} ${y - 36} ${x + 12} ${y - 27} Q ${x + 3} ${y - 22} ${x - 6} ${y - 27} Z`, "#a3213a", 3) +
    path(`M ${x - 36} ${y - 56} q -9 13 0 17 q 9 -4 0 -17 Z`, "#7fc8f8", 3);
  return named("The player at the garden gate, calling out with one hand raised", body);
}

function doorway() {
  const body =
    rect(36, 196, 190, 388, "#8b5a8c") +
    path("M 76 584 L 76 318 Q 131 248 186 318 L 186 584 Z", "#ffd95a", 6) +
    path("M 186 318 L 214 340 L 214 570 L 186 584 Z", "#6b3d2e") +
    path("M 76 584 L 186 584 L 300 590 L 100 590 Z", "#fff0a8", 2);
  return named("The lit doorway behind the women", body);
}

function gate() {
  let body = "";
  for (const [from, to] of [[176, 280], [478, 582]]) {
    body += rect(814, from, 12, to - from, "#ffffff");
    for (let y = from + 12; y < to - 10; y += 30) body += rect(802, y, 36, 10, "#ffffff");
  }
  body += circle(820, 280, 12, "#d6334c") + circle(820, 478, 12, "#d6334c");
  body += path("M 826 470 L 896 524 L 896 572 L 826 518 Z", "#ffffff");
  body += line("843,483 843,531", 4) + line("861,497 861,545", 4) + line("879,511 879,559", 4);
  return named("The open garden gate", body);
}

function car() {
  figureBoxes.push({ name: "car", left: 1004, right: 1236, top: 268, bottom: 498 });
  const ring = `<circle cx="1130" cy="378" r="80" fill="none" stroke="#ffffff" stroke-width="5" stroke-dasharray="14 12"/>`;
  let load = "";
  for (let i = 0; i < 8; i += 1) load += parcel(1040 + (i % 3) * 25, 392 - Math.floor(i / 3) * 21, 24);
  const body =
    path("M 1036 372 L 1006 306 L 1024 296 L 1062 372 Z", "#2f6fd0") +
    path("M 1112 372 L 1126 322 L 1186 322 L 1206 372 Z", "#2f6fd0", 5) +
    path("M 1132 368 L 1142 334 L 1180 334 L 1192 368 Z", "#cfeaff", 3) +
    path("M 1034 418 L 1112 418 L 1112 372 L 1212 372 Q 1234 378 1234 400 L 1234 456 L 1034 456 Z", "#2f6fd0", 5) +
    circle(1076, 458, 30, INK) + circle(1076, 458, 12, "#cfd3da") +
    circle(1192, 458, 30, INK) + circle(1192, 458, 12, "#cfd3da") +
    circle(1222, 404, 9, "#ffd95a") +
    load;
  const horn = line("1204,306 1226,288", 6) + line("1210,330 1238,322", 6) + line("1188,292 1196,270", 6);
  return named("The drop circle around the car", ring) +
    named("The waiting car with its boot open and eight parcels inside", body) +
    named("The sound of the car horn", horn) +
    text("Horn sound", "BEEP!", 1124, 262, 44, 130, "#a3213a");
}

const speech =
  named("The speech bubble of the player",
    path("M 776 180 L 1030 180 Q 1046 180 1046 196 L 1046 224 Q 1046 240 1030 240 L 900 240 L 858 292 L 862 240 L 776 240 Q 760 240 760 224 L 760 196 Q 760 180 776 180 Z", "#ffffff")) +
  text("Words of the player", "Right, I'm off!", 903, 222, 36, 250);

const svg = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">`,
  named("The top and bottom strips", `<rect width="1280" height="720" fill="#fff7e6"/>`),
  named("The garden on the near side of the gate", `<rect x="30" y="166" width="790" height="424" fill="#8ed081"/>`),
  named("The street", `<rect x="820" y="166" width="430" height="424" fill="#9aa3b5"/>`),
  named("The edge of the field", `<rect x="30" y="166" width="1220" height="424" fill="none" stroke="${INK}" stroke-width="5"/>`),
  named("The clock panel", rect(30, 40, 250, 90, INK, 'rx="14"')),
  text("Seconds left on the clock", "Time 65", 155, 101, 48, 190, "#ffffff"),
  named("The arm counter panel", rect(420, 40, 390, 90, "#ffffff", 'rx="14"')),
  text("Count of parcels on the arms", "On your arms: 0", 615, 99, 40, 330),
  named("The car counter panel", rect(850, 40, 400, 90, "#ffd95a", 'rx="14"')),
  text("Count of parcels in the car", "Boxes in the car: 8", 1050, 99, 40, 360),
  doorway(),
  gate(),
  car(),
  runner({ ordinal: "First", label: "Rosa", x: 388, y: 290, dress: "#d6334c", hair: "#d8d8e0" }),
  runner({ ordinal: "Second", label: "Ida", x: 522, y: 466, dress: "#7b4fc9", hair: "#e07a1f" }),
  runner({ ordinal: "Third", label: "Bea", x: 640, y: 278, dress: "#f08c1a", hair: "#4a2f22" }),
  runner({ ordinal: "Fourth", label: "Nell", x: 694, y: 460, dress: "#2461b5", hair: "#f4f4f4" }),
  leaver(812, 378),
  speech,
  text("Goal of the round", "Get as many boxes into the car as you can!", 640, 660, 42, 900),
  `</svg>`,
].join("\n");

writeFileSync(new URL("picture-3.svg", import.meta.url), svg + "\n");

const overlaps = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const faults = [];
textBoxes.forEach((a, i) => {
  if (a.left < 0 || a.right > 1280 || a.top < 0 || a.bottom > 720) faults.push(`text outside: ${a.name}`);
  for (const b of textBoxes.slice(i + 1)) if (overlaps(a, b)) faults.push(`texts overlap: ${a.name} / ${b.name}`);
});
for (const f of figureBoxes) {
  if (f.left < FIELD.left || f.right > FIELD.right || f.top < FIELD.top || f.bottom > FIELD.bottom) faults.push(`figure outside: ${f.name}`);
  for (const t of textBoxes) if (overlaps(f, t) && !t.name.startsWith("Name of") && t.name !== "Horn sound") faults.push(`text on figure: ${t.name} / ${f.name}`);
}
textBoxes.filter((t) => t.name.startsWith("Name of")).forEach((t) => {
  if (t.bottom > FIELD.bottom) faults.push(`name outside field: ${t.name}`);
});
console.log(faults.length ? faults.join("\n") : "no faults");

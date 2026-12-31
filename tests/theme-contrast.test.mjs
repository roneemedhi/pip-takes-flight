import assert from "node:assert";
// WCAG AA contrast for the semantic text pairs used in both themes.
function lum(hex) {
  const c = hex.replace('#','').match(/../g).map((v) => { v = parseInt(v,16)/255;
    return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); });
  return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2];
}
function ratio(a,b) { const x=lum(a), y=lum(b); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); }
const pairs = [
  ["#16223a", "#f4faff"],
  ["#16223a", "#ffffff"],
  ["#3f4d68", "#f4faff"],
  ["#3f4d68", "#ffffff"],
  ["#b42318", "#f4faff"],
  ["#0369a1", "#ffffff"],
  ["#ffffff", "#c62828"],
  ["#16223a", "#ffd166"],
  ["#eef4ff", "#0b1424"],
  ["#eef4ff", "#16223a"],
  ["#c2cfe6", "#0b1424"],
  ["#c2cfe6", "#16223a"],
  ["#ff9a8a", "#0b1424"],
  ["#7dd3fc", "#16223a"],
  ["#16223a", "#ffffff"]
];
for (const [fg,bg] of pairs) assert.ok(ratio(fg,bg) >= 4.5, `${fg} on ${bg} = ${ratio(fg,bg).toFixed(2)}`);
console.log("pip-takes-flight theme contrast tests passed");

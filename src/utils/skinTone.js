export function classifyFitzpatrick(r, g, b) {
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  const redness = r / (g + 1);

  if (brightness > 210 && redness > 1.1) return { type: "I", label: "Very Fair", description: "Light, pale white skin" };
  if (brightness > 185 && redness > 1.05) return { type: "II", label: "Fair", description: "Fair skin, slightly beige" };
  if (brightness > 155) return { type: "III", label: "Medium", description: "Beige to light brown" };
  if (brightness > 115) return { type: "IV", label: "Olive", description: "Light brown to olive" };
  if (brightness > 75) return { type: "V", label: "Brown", description: "Brown skin tone" };
  return { type: "VI", label: "Deep", description: "Dark brown to black" };
}

export function getSuggestions(fitzType) {
  const map = {
    I:   { foundation: ["Ivory","Porcelain","Fair Beige"], blush: ["Baby Pink","Peach","Soft Coral"], lip: ["Nude Pink","Baby Rose","Sheer Berry"] },
    II:  { foundation: ["Sand","Vanilla","Warm Ivory"],    blush: ["Peach","Coral","Rose"],          lip: ["Mauve","Dusty Rose","Coral Nude"] },
    III: { foundation: ["Beige","Warm Sand","Natural"],    blush: ["Coral","Warm Peach","Terracotta"],lip: ["Classic Red","Terracotta","Warm Nude"] },
    IV:  { foundation: ["Honey","Golden Beige","Caramel"], blush: ["Berry","Warm Rose","Brick"],     lip: ["Brick Red","Berry","Warm Mauve"] },
    V:   { foundation: ["Toffee","Caramel","Warm Brown"],  blush: ["Berry","Plum","Deep Coral"],     lip: ["Deep Plum","Wine","Berry"] },
    VI:  { foundation: ["Espresso","Deep","Ebony"],         blush: ["Wine","Deep Berry","Plum"],      lip: ["Dark Berry","Deep Plum","Black Cherry"] },
  };
  return map[fitzType] || map["III"];
}

export function rgbToHex(r, g, b) {
  return "#" + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
}

export function samplePixels(ctx, x, y, size = 5) {
  const half = Math.floor(size / 2);
  let rSum = 0, gSum = 0, bSum = 0, count = 0;
  const data = ctx.getImageData(Math.max(0, x - half), Math.max(0, y - half), size, size).data;
  for (let i = 0; i < data.length; i += 4) {
    rSum += data[i]; gSum += data[i + 1]; bSum += data[i + 2]; count++;
  }
  return { r: Math.round(rSum / count), g: Math.round(gSum / count), b: Math.round(bSum / count) };
}

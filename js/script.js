// Lit un dialogue écrit comme un script de théâtre (« Nom : réplique », une par ligne)
// et le transforme en répliques au format de story-data.js. Logique pure, sans DOM.

const SPEAKERS = { Delbot: 'delbo', Valchat: 'valchat', Narration: 'narration' };
const POSITIONS = { 1: [78], 2: [20, 80], 3: [15, 50, 85] };

const slug = (name) => name.normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-');

function spread(n) {
  return POSITIONS[n] ?? Array.from({ length: n }, (_, i) => Math.round(10 + (i * 80) / (n - 1)));
}

/** Renvoie { steps, crowd } à partir du texte du script. */
export function parseScript(script) {
  const names = new Map();
  const steps = [];
  script.split('\n').forEach((raw, i) => {
    const line = raw.trim();
    if (!line) return;
    const sep = line.indexOf(' : ');
    if (sep < 1) throw new Error(`Script, ligne ${i + 1} : « Nom : réplique » attendu`);
    const name = line.slice(0, sep);
    const text = line.slice(sep + 3);
    if (SPEAKERS[name]) {
      steps.push({ who: SPEAKERS[name], text });
      return;
    }
    if (!names.has(name)) names.set(name, slug(name));
    steps.push({ who: 'crowd', crowd: names.get(name), text });
  });
  const xs = spread(names.size);
  const crowd = [...names].map(([name, id], i) => ({ id, name, x: xs[i] }));
  return { steps, crowd };
}

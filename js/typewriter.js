// Effet « machine à écrire » pour le terminal de Valchat.
// schedule/cancel sont injectables pour pouvoir tester sans vrai timer.

export function createTypewriter(text, {
  onUpdate,
  onDone = () => {},
  speed = 22,
  schedule = (fn, ms) => setTimeout(fn, ms),
  cancel = (id) => clearTimeout(id),
} = {}) {
  const chars = Array.from(text); // découpe par caractère Unicode (accents, emojis)
  let shown = 0;
  let timer = null;
  let done = false;

  const finish = () => {
    if (done) return;
    done = true;
    onDone();
  };

  const tick = () => {
    shown += 1;
    onUpdate(chars.slice(0, shown).join(''));
    if (shown >= chars.length) finish();
    else timer = schedule(tick, speed);
  };

  if (chars.length === 0) finish();
  else timer = schedule(tick, speed);

  return {
    isDone: () => done,
    skip() {
      if (done) return;
      cancel(timer);
      shown = chars.length;
      onUpdate(text);
      finish();
    },
  };
}

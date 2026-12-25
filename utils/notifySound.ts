// Short "message sent" chime, synthesized with Web Audio (no audio file).
let ctx: AudioContext | null = null;

const getCtx = (): AudioContext | null => {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || (window as any).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  return ctx;
};

// Call from a user gesture (click) so iOS/Safari allow sound later.
export const unlockAudio = () => {
  const c = getCtx();
  if (!c) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  const buf = c.createBuffer(1, 1, 22050);
  const src = c.createBufferSource();
  src.buffer = buf;
  src.connect(c.destination);
  src.start(0);
};

// Bell-like tone: sine fundamental + soft upper partials, fast attack, ringing decay.
const bell = (c: AudioContext, freq: number, start: number, dur: number, gain: number) => {
  const partials: [number, number][] = [[1, 1], [2, 0.35], [3, 0.12], [4.2, 0.06]];
  const g = c.createGain();
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(gain, start + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  g.connect(c.destination);
  partials.forEach(([mult, amp]) => {
    const osc = c.createOscillator();
    const pg = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * mult, start);
    pg.gain.value = amp;
    osc.connect(pg);
    pg.connect(g);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  });
};

// Three quick rising bell notes, like a phone's incoming-text tone.
export const playTing = () => {
  const c = getCtx();
  if (!c) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  const t = c.currentTime + 0.02;
  bell(c, 1174.7, t, 0.45, 0.22);         // D6
  bell(c, 1568.0, t + 0.13, 0.45, 0.22);  // G6
  bell(c, 2093.0, t + 0.26, 0.8, 0.2);    // C7
};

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

const note = (c: AudioContext, freq: number, start: number, dur: number, gain: number) => {
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, start);
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(gain, start + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
};

export const playTing = () => {
  const c = getCtx();
  if (!c) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  const t = c.currentTime + 0.02;
  note(c, 1318.5, t, 0.35, 0.25);        // E6
  note(c, 2637, t, 0.2, 0.06);           // overtone
  note(c, 1760, t + 0.11, 0.5, 0.22);    // A6
  note(c, 3520, t + 0.11, 0.25, 0.05);   // overtone
};

/**
 * Plays a gentle two-note acoustic classroom bell chime using Web Audio API.
 * Safe in browsers where AudioContext might be suspended or unavailable.
 */
export function playPeriodChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [
      { freq: 523.25, start: 0, duration: 1.1 }, // C5
      { freq: 659.25, start: 0.28, duration: 1.4 }, // E5
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, now + note.start);

      gain.gain.setValueAtTime(0.0001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(0.14, now + note.start + 0.03);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + note.start + note.duration
      );

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + note.start);
      osc.stop(now + note.start + note.duration + 0.05);
    }

    window.setTimeout(() => {
      void ctx.close();
    }, 2200);
  } catch {
    // Ignore audio context errors when autoplay policy blocks sound
  }
}

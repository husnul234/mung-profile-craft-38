/**
 * Web Audio API synthesizer for incoming order alerts.
 * Generates a clean, pleasant modern two-tone melodic chime without external mp3/wav files.
 */

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new AudioContextClass();
    }
    return sharedAudioCtx;
  } catch (e) {
    console.warn('Web Audio not supported:', e);
    return null;
  }
}

/**
 * Check if sound is enabled in localStorage (default is true)
 */
export function isOrderSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return localStorage.getItem('admin_order_sound_enabled') !== 'false';
  } catch {
    return true;
  }
}

/**
 * Set sound enabled/disabled preference in localStorage
 */
export function setOrderSoundEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('admin_order_sound_enabled', enabled ? 'true' : 'false');
  } catch {}
}

/**
 * Play a double-chime notification sound (D5 -> A5 + shimmer)
 */
export function playOrderChime(force: boolean = false): void {
  try {
    if (!force && !isOrderSoundEnabled()) return;

    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;

    // Tone 1: D5 (587.33 Hz) - warm bell strike
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, now);
    gain1.gain.setValueAtTime(0.28, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.55);

    // Tone 2: A5 (880 Hz) - pleasant harmony arriving slightly after
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880.0, now + 0.12);
    gain2.gain.setValueAtTime(0.32, now + 0.12);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.12);
    osc2.stop(now + 0.85);

    // Subtle third shimmer: F#6 (1479.98 Hz) - crystal clarity
    const osc3 = ctx.createOscillator();
    const gain3 = ctx.createGain();
    osc3.type = 'triangle';
    osc3.frequency.setValueAtTime(1479.98, now + 0.2);
    gain3.gain.setValueAtTime(0.12, now + 0.2);
    gain3.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    osc3.connect(gain3);
    gain3.connect(ctx.destination);
    osc3.start(now + 0.2);
    osc3.stop(now + 0.95);
  } catch (err) {
    console.warn('Audio chime playback error:', err);
  }
}

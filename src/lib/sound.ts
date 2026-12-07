// Ton am Ende der Pause. iOS erlaubt Audio erst nach einer Berührung:
// unlockAudio() wird deshalb beim Speichern eines Satzes aufgerufen.
let ctx: AudioContext | undefined

export function unlockAudio() {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
  } catch {
    /* kein Audio verfügbar */
  }
}

export function beep(times = 3) {
  if (!ctx) return
  const now = ctx.currentTime
  for (let i = 0; i < times; i++) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = i === times - 1 ? 1320 : 880
    const t = now + i * 0.32
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.6, t + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.26)
  }
}

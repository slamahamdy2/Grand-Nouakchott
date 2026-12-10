// همهمة المدينة تُولَّد في المتصفح، ولا تبدأ إلا بضغطة
export function createAmbience() {
  try {
    const audio = new AudioContext()
    const buffer = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate)
    const data = buffer.getChannelData(0)
    let last = 0
    for (let i = 0; i < data.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; data[i] = last * 3.5 }
    const source = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain()
    source.buffer = buffer; source.loop = true
    filter.type = 'lowpass'; filter.frequency.value = 500
    gain.gain.value = 0
    source.connect(filter).connect(gain).connect(audio.destination)
    source.start()
    return { set(on: boolean) { audio.resume(); gain.gain.linearRampToValueAtTime(on ? 0.12 : 0, audio.currentTime + 0.6) } }
  } catch { return null }
}

// Generate engine sound programmatically - simplified version
export function generateEngineSound(): HTMLAudioElement {
  const audioElement = new Audio();
  
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const duration = 2; // 2 seconds loop
    const sampleRate = audioContext.sampleRate;
    const length = duration * sampleRate;
    
    const buffer = audioContext.createBuffer(1, length, sampleRate);
    const channelData = buffer.getChannelData(0);
    
    // Generate engine-like sound with multiple frequencies
    for (let i = 0; i < length; i++) {
      const time = i / sampleRate;
      
      // Base engine rumble (low frequency)
      const rumble = Math.sin(2 * Math.PI * 80 * time) * 0.3;
      
      // Engine harmonics
      const harmonic1 = Math.sin(2 * Math.PI * 160 * time) * 0.2;
      const harmonic2 = Math.sin(2 * Math.PI * 240 * time) * 0.1;
      
      // Add some noise for realism
      const noise = (Math.random() - 0.5) * 0.1;
      
      // Combine all components
      channelData[i] = rumble + harmonic1 + harmonic2 + noise;
    }
    
    // Convert buffer to blob URL
    const offlineContext = new OfflineAudioContext(1, length, sampleRate);
    const bufferSource = offlineContext.createBufferSource();
    bufferSource.buffer = buffer;
    bufferSource.connect(offlineContext.destination);
    bufferSource.start(0);
    
    offlineContext.startRendering().then(renderedBuffer => {
      // Convert to WAV and create blob URL
      const wav = audioBufferToWav(renderedBuffer);
      const blob = new Blob([wav], { type: 'audio/wav' });
      audioElement.src = URL.createObjectURL(blob);
    }).catch(error => {
      console.log("Engine sound generation failed, using simple tone fallback:", error);
      // Fallback: create a simple tone without using background music
      createSimpleTone(audioElement);
    });
    
  } catch (error) {
    console.log("AudioContext not available, using simple tone fallback:", error);
    // Fallback: create a simple tone without using background music
    createSimpleTone(audioElement);
  }
  
  return audioElement;
}

// Create a simple tone fallback for engine sound
function createSimpleTone(audioElement: HTMLAudioElement) {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.frequency.setValueAtTime(80, audioContext.currentTime); // Low engine rumble
    oscillator.type = 'sawtooth';
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // We can't directly convert oscillator to audio element easily,
    // so just create a minimal data URI with a simple sine wave
    const sampleRate = 22050;
    const duration = 2;
    const samples = sampleRate * duration;
    const buffer = new ArrayBuffer(44 + samples * 2);
    const view = new DataView(buffer);
    
    // Simple WAV header
    const writeString = (offset: number, string: string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };
    
    writeString(0, 'RIFF');
    view.setUint32(4, 36 + samples * 2, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, samples * 2, true);
    
    // Generate simple engine tone
    let offset = 44;
    for (let i = 0; i < samples; i++) {
      const time = i / sampleRate;
      const sample = Math.sin(2 * Math.PI * 80 * time) * 0.3;
      view.setInt16(offset, sample * 0x7FFF, true);
      offset += 2;
    }
    
    const blob = new Blob([buffer], { type: 'audio/wav' });
    audioElement.src = URL.createObjectURL(blob);
  } catch (error) {
    console.log("Simple tone generation failed, engine sound disabled:", error);
    // Final fallback: create silent audio
    audioElement.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IAAAAAAAAAAAAAAAAAAAAABkYXRhAgAAAAEA';
  }
}

// Convert AudioBuffer to WAV format
function audioBufferToWav(buffer: AudioBuffer): ArrayBuffer {
  const length = buffer.length;
  const numberOfChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const arrayBuffer = new ArrayBuffer(44 + length * numberOfChannels * 2);
  const view = new DataView(arrayBuffer);
  
  // WAV header
  const writeString = (offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };
  
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + length * numberOfChannels * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numberOfChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numberOfChannels * 2, true);
  view.setUint16(32, numberOfChannels * 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, length * numberOfChannels * 2, true);
  
  // Convert audio data
  const channelData = buffer.getChannelData(0);
  let offset = 44;
  for (let i = 0; i < length; i++) {
    const sample = Math.max(-1, Math.min(1, channelData[i]));
    view.setInt16(offset, sample * 0x7FFF, true);
    offset += 2;
  }
  
  return arrayBuffer;
}
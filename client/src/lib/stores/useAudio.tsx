import { create } from "zustand";

interface AudioState {
  backgroundMusic: HTMLAudioElement | null;
  hitSound: HTMLAudioElement | null;
  successSound: HTMLAudioElement | null;
  engineSound: HTMLAudioElement | null;
  isMuted: boolean;
  
  // Setter functions
  setBackgroundMusic: (music: HTMLAudioElement) => void;
  setHitSound: (sound: HTMLAudioElement) => void;
  setSuccessSound: (sound: HTMLAudioElement) => void;
  setEngineSound: (sound: HTMLAudioElement) => void;
  
  // Control functions
  toggleMute: () => void;
  playHit: () => void;
  playSuccess: () => void;
  updateEngineSound: (speed: number, maxSpeed: number) => void;
  stopEngineSound: () => void;
}

export const useAudio = create<AudioState>((set, get) => ({
  backgroundMusic: null,
  hitSound: null,
  successSound: null,
  engineSound: null,
  isMuted: true, // Start muted by default
  
  setBackgroundMusic: (music) => set({ backgroundMusic: music }),
  setHitSound: (sound) => set({ hitSound: sound }),
  setSuccessSound: (sound) => set({ successSound: sound }),
  setEngineSound: (sound) => set({ engineSound: sound }),
  
  toggleMute: () => {
    const { isMuted, backgroundMusic, engineSound, hitSound, successSound } = get();
    const newMutedState = !isMuted;
    
    // Update the muted state
    set({ isMuted: newMutedState });
    
    // Apply mute state to all audio elements
    if (backgroundMusic) {
      backgroundMusic.muted = newMutedState;
      if (!newMutedState && backgroundMusic.paused) {
        backgroundMusic.play().catch(console.log);
      }
    }
    
    if (engineSound) {
      engineSound.muted = newMutedState;
    }
    
    if (hitSound) {
      hitSound.muted = newMutedState;
    }
    
    if (successSound) {
      successSound.muted = newMutedState;
    }
    
    // Log the change
    console.log(`Sound ${newMutedState ? 'muted' : 'unmuted'}`);
  },
  
  playHit: () => {
    const { hitSound, isMuted } = get();
    if (hitSound) {
      // If sound is muted, don't play anything
      if (isMuted) {
        console.log("Hit sound skipped (muted)");
        return;
      }
      
      // Clone the sound to allow overlapping playback
      const soundClone = hitSound.cloneNode() as HTMLAudioElement;
      soundClone.volume = 0.3;
      soundClone.play().catch(error => {
        console.log("Hit sound play prevented:", error);
      });
    }
  },
  
  playSuccess: () => {
    const { successSound, isMuted } = get();
    if (successSound) {
      // If sound is muted, don't play anything
      if (isMuted) {
        console.log("Success sound skipped (muted)");
        return;
      }
      
      successSound.currentTime = 0;
      successSound.play().catch(error => {
        console.log("Success sound play prevented:", error);
      });
    }
  },
  
  updateEngineSound: (speed: number, maxSpeed: number) => {
    const { engineSound, isMuted } = get();
    if (!engineSound || isMuted) return;
    
    // Calculate volume and playback rate based on speed
    const speedRatio = Math.max(0, Math.min(1, speed / maxSpeed));
    
    // Engine volume increases with speed
    engineSound.volume = Math.max(0.1, speedRatio * 0.5);
    
    // Engine pitch increases with speed (playback rate)
    engineSound.playbackRate = Math.max(0.8, 1 + speedRatio * 0.5);
    
    // Start playing if not already playing
    if (engineSound.paused && speed > 0) {
      engineSound.loop = true;
      engineSound.play().catch(error => {
        console.log("Engine sound play prevented:", error);
      });
    }
    
    // Stop if speed is 0
    if (speed <= 0.1 && !engineSound.paused) {
      engineSound.pause();
      engineSound.currentTime = 0;
    }
  },
  
  stopEngineSound: () => {
    const { engineSound } = get();
    if (engineSound && !engineSound.paused) {
      engineSound.pause();
      engineSound.currentTime = 0;
    }
  }
}));

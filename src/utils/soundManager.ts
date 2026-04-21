'use client';

class SoundManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  private getContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  public toggleMute() {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }

  private playTone(freq: number, type: OscillatorType, duration: number, vol: number = 0.1) {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  public playClick() {
    this.playTone(800, 'sine', 0.05, 0.2);
  }

  public playTick() {
    this.playTone(1200, 'triangle', 0.02, 0.05);
  }

  public playSuccess() {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    // Play a quick ascending arpeggio
    const freqs = [440, 554.37, 659.25, 880]; // A4, C#5, E5, A5 (A major)
    let time = ctx.currentTime;
    
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.1, time + 0.05);
      gain.gain.linearRampToValueAtTime(0, time + 0.15);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(time);
      osc.stop(time + 0.15);
      
      time += 0.08; // stagger the notes
    });
  }

  public playAlarm() {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    // Two quick beeps
    for (let i = 0; i < 4; i++) {
      this.playTone(880, 'square', 0.1, 0.1);
      // We can't easily schedule playTone multiple times directly without passing time, 
      // so let's just do a simple setTimeout for the alarm effect since it's just UI.
      setTimeout(() => {
        this.playTone(880, 'square', 0.1, 0.1);
      }, i * 300);
    }
  }
}

export const soundManager = new SoundManager();

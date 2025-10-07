export class AudioManager {
  constructor() {
    this.context = null;
    this.sounds = {};
    this.enabled = true;
    this.init();
  }

  init() {
    try {
      this.context = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.log('Web Audio API not supported');
      this.enabled = false;
    }
  }

  createBeep(frequency = 440, duration = 0.1, type = 'sine') {
    if (!this.enabled || !this.context) return;

    const oscillator = this.context.createOscillator();
    const gainNode = this.context.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.context.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = type;

    gainNode.gain.setValueAtTime(0.3, this.context.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + duration);

    oscillator.start(this.context.currentTime);
    oscillator.stop(this.context.currentTime + duration);
  }

  playHoverSound() {
    this.createBeep(800, 0.05, 'sine');
  }

  playClickSound() {
    this.createBeep(600, 0.1, 'square');
  }

  playScrollSound() {
    this.createBeep(400, 0.05, 'triangle');
  }

  playSectionSound() {
    this.createBeep(1000, 0.2, 'sine');
  }
}
export interface AudioSettings {
    sfxVolume: number;
    musicVolume: number;
    sfxMuted: boolean;
    musicMuted: boolean;
}

export class AudioManager {
    private static context: AudioContext | null = null;
    private static settings: AudioSettings = {
        sfxVolume: 0.7,
        musicVolume: 0.3,
        sfxMuted: false,
        musicMuted: false,
    };

    static init() {
        // Load settings from localStorage
        const saved = localStorage.getItem('audioSettings');
        if (saved) {
            try {
                this.settings = JSON.parse(saved);
            } catch (e) {
                console.error('Failed to load audio settings', e);
            }
        }
    }

    private static getContext(): AudioContext {
        if (!this.context) {
            this.context = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        return this.context;
    }

    static getSettings(): AudioSettings {
        return { ...this.settings };
    }

    static setSfxVolume(volume: number) {
        this.settings.sfxVolume = Math.max(0, Math.min(1, volume));
        this.saveSettings();
    }

    static setMusicVolume(volume: number) {
        this.settings.musicVolume = Math.max(0, Math.min(1, volume));
        this.saveSettings();
    }

    static toggleSfxMute() {
        this.settings.sfxMuted = !this.settings.sfxMuted;
        this.saveSettings();
        return this.settings.sfxMuted;
    }

    static toggleMusicMute() {
        this.settings.musicMuted = !this.settings.musicMuted;
        this.saveSettings();
        return this.settings.musicMuted;
    }

    private static saveSettings() {
        localStorage.setItem('audioSettings', JSON.stringify(this.settings));
    }

    private static playTone(frequency: number, type: OscillatorType, duration: number, startTime: number = 0) {
        if (this.settings.sfxMuted) return;
        const ctx = this.getContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(frequency, ctx.currentTime + startTime);

        // Use sfxVolume setting
        const volume = this.settings.sfxVolume * 0.1;
        gain.gain.setValueAtTime(volume, ctx.currentTime + startTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + startTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + startTime);
        osc.stop(ctx.currentTime + startTime + duration);
    }

    static playMove() {
        // Low blip
        this.playTone(220, 'square', 0.1);
    }

    static playRotate() {
        // Higher blip
        this.playTone(440, 'triangle', 0.1);
    }

    static playCollect() {
        // Coin sound (two tones)
        this.playTone(880, 'sine', 0.1);
        this.playTone(1760, 'sine', 0.2, 0.1);
    }

    static playWin() {
        // Victory fanfare
        const now = 0;
        this.playTone(523.25, 'square', 0.2, now);
        this.playTone(659.25, 'square', 0.2, now + 0.2);
        this.playTone(783.99, 'square', 0.2, now + 0.4);
        this.playTone(1046.50, 'square', 0.6, now + 0.6);
    }

    static playError() {
        // Error buzz
        this.playTone(110, 'sawtooth', 0.3);
    }

    static playButton() {
        // Button click
        this.playTone(300, 'sine', 0.05);
    }
}

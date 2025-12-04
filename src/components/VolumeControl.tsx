import React, { useState, useEffect } from 'react';
import { AudioManager, type AudioSettings } from '../engine/AudioManager';

interface VolumeControlProps {
    isOpen: boolean;
    onClose: () => void;
}

export const VolumeControl: React.FC<VolumeControlProps> = ({ isOpen, onClose }) => {
    const [settings, setSettings] = useState<AudioSettings>(AudioManager.getSettings());

    useEffect(() => {
        if (isOpen) {
            setSettings(AudioManager.getSettings());
        }
    }, [isOpen]);

    const handleSfxVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const volume = parseFloat(e.target.value);
        AudioManager.setSfxVolume(volume);
        setSettings(AudioManager.getSettings());
    };

    const handleMusicVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const volume = parseFloat(e.target.value);
        AudioManager.setMusicVolume(volume);
        setSettings(AudioManager.getSettings());
    };

    const handleToggleSfx = () => {
        AudioManager.toggleSfxMute();
        setSettings(AudioManager.getSettings());
    };

    const handleToggleMusic = () => {
        AudioManager.toggleMusicMute();
        setSettings(AudioManager.getSettings());
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-gray-900 border-2 border-gray-700 rounded-lg p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        🔊 Controles de Áudio
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-white text-2xl leading-none"
                    >
                        ×
                    </button>
                </div>

                <div className="space-y-6">
                    {/* Sound Effects */}
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <label className="text-white font-semibold">Efeitos Sonoros</label>
                            <button
                                onClick={handleToggleSfx}
                                className={`px-3 py-1 rounded transition-colors ${settings.sfxMuted
                                        ? 'bg-red-600 hover:bg-red-500'
                                        : 'bg-green-600 hover:bg-green-500'
                                    }`}
                            >
                                {settings.sfxMuted ? '🔇 Mudo' : '🔊 Ativo'}
                            </button>
                        </div>
                        <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.1"
                            value={settings.sfxVolume}
                            onChange={handleSfxVolumeChange}
                            disabled={settings.sfxMuted}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
                        />
                        <div className="text-sm text-gray-400 mt-1">
                            Volume: {Math.round(settings.sfxVolume * 100)}%
                        </div>
                    </div>

                    {/* Music */}
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <label className="text-white font-semibold">Música de Fundo</label>
                            <button
                                onClick={handleToggleMusic}
                                className={`px-3 py-1 rounded transition-colors ${settings.musicMuted
                                        ? 'bg-red-600 hover:bg-red-500'
                                        : 'bg-green-600 hover:bg-green-500'
                                    }`}
                            >
                                {settings.musicMuted ? '🔇 Mudo' : '🎵 Ativo'}
                            </button>
                        </div>
                        <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.1"
                            value={settings.musicVolume}
                            onChange={handleMusicVolumeChange}
                            disabled={settings.musicMuted}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
                        />
                        <div className="text-sm text-gray-400 mt-1">
                            Volume: {Math.round(settings.musicVolume * 100)}%
                        </div>
                        <div className="text-xs text-gray-500 mt-2 italic">
                            (Música será adicionada em breve)
                        </div>
                    </div>

                    {/* Test Button */}
                    <div className="pt-4 border-t border-gray-700">
                        <button
                            onClick={() => AudioManager.playCollect()}
                            className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded transition-colors"
                        >
                            🎵 Testar Som
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

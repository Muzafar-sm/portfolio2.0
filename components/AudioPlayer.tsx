'use client';

import { useEffect, useRef, useState } from 'react';

// Same behaviour as before (muted autoplay, unmute on first click); now rendered as a dock button.
export default function AudioPlayer() {
    const [isPlaying, setIsPlaying] = useState(false);
    const audioRef = useRef<HTMLAudioElement>(null);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.muted = true;
        audio
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => {
                /* autoplay blocked; the button still works */
            });

        const handleUserGesture = () => {
            audio.muted = false;
            window.removeEventListener('click', handleUserGesture);
        };
        window.addEventListener('click', handleUserGesture);
        return () => window.removeEventListener('click', handleUserGesture);
    }, []);

    const togglePlay = () => {
        const audio = audioRef.current;
        if (!audio) return;
        if (isPlaying) audio.pause();
        else audio.play();
        setIsPlaying(!isPlaying);
    };

    return (
        <>
            <span className="dock-div" aria-hidden />
            <audio ref={audioRef} loop src="/music/background.mp3" preload="none" />
            <button
                className="dock-btn dock-audio"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause music' : 'Play music'}
                aria-pressed={isPlaying}
            >
                {isPlaying ? '⏸' : '▶'}
            </button>
        </>
    );
}

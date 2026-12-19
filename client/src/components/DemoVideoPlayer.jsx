import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Maximize2, Subtitles, Volume2, RotateCcw } from 'lucide-react';
import { assetUrl } from '../api/client';

export default function DemoVideoPlayer({
  videoUrl,
  title,
  durationSeconds = 180,
  chapters = [],
  captionsText = '',
  initialTime = 0,
  onProgressTick,
  onComplete,
}) {
  const isDemo = !videoUrl || videoUrl.startsWith('demo://');
  const videoRef = useRef(null);
  const containerRef = useRef(null);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(initialTime || 0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showCaptions, setShowCaptions] = useState(true);

  useEffect(() => {
    setCurrentTime(initialTime || 0);
    setPlaying(false);
    if (!isDemo && videoRef.current) {
      videoRef.current.currentTime = initialTime || 0;
    }
  }, [videoUrl, title, initialTime, isDemo]);

  // Simulated playback timer for interactive demo lessons when no real MP4/WebM is attached
  useEffect(() => {
    if (!isDemo || !playing) return;
    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + playbackRate;
        if (next >= durationSeconds) {
          setPlaying(false);
          onComplete && onComplete();
          return durationSeconds;
        }
        if (Math.floor(next) % 10 === 0) {
          onProgressTick && onProgressTick(Math.floor(next));
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isDemo, playing, playbackRate, durationSeconds, onComplete, onProgressTick]);

  function togglePlay() {
    if (isDemo) {
      setPlaying((p) => !p);
      return;
    }
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setPlaying(true);
    } else {
      videoRef.current.pause();
      setPlaying(false);
    }
  }

  function seekTo(sec) {
    setCurrentTime(sec);
    if (!isDemo && videoRef.current) {
      videoRef.current.currentTime = sec;
    }
  }

  function changeSpeed(rate) {
    setPlaybackRate(rate);
    if (!isDemo && videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  }

  function toggleFullscreen() {
    if (!containerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      containerRef.current.requestFullscreen?.();
    }
  }

  function formatTime(sec) {
    const s = Math.floor(sec || 0);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r.toString().padStart(2, '0')}`;
  }

  const activeChapter =
    [...chapters].reverse().find((c) => currentTime >= c.timeSeconds) || chapters[0] || null;

  return (
    <div ref={containerRef} className="rounded-xl overflow-hidden bg-[#0D1A16] text-white border border-[#233831]">
      <div className="relative aspect-video bg-gradient-to-br from-[#0D302A] via-[#123F36] to-[#0B1F1B] flex items-center justify-center">
        {!isDemo ? (
          <video
            ref={videoRef}
            src={assetUrl(videoUrl)}
            className="w-full h-full object-contain bg-black"
            onTimeUpdate={(e) => {
              const t = Math.floor(e.target.currentTime);
              setCurrentTime(t);
              if (t % 10 === 0) onProgressTick && onProgressTick(t);
            }}
            onEnded={() => {
              setPlaying(false);
              onComplete && onComplete();
            }}
          />
        ) : (
          <div className="p-6 sm:p-10 text-center max-w-2xl space-y-4">
            <span className="inline-block px-3 py-1 rounded-full text-[11px] font-mono bg-accent/20 text-accent border border-accent/40">
              SAMPLE EDUCATIONAL DEMONSTRATION MEDIA
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-white">{title}</h3>
            {activeChapter && (
              <div className="text-sm font-mono text-accent">
                Current Chapter: {activeChapter.title}
              </div>
            )}
            <div className="flex items-center justify-center gap-3 pt-2">
              <div
                className={`w-3 h-3 rounded-full ${playing ? 'bg-emerald-400 animate-pulse' : 'bg-white/40'}`}
              />
              <span className="text-xs text-white/75 font-mono">
                {playing ? `Playing interactive walkthrough (${playbackRate}x)` : 'Paused — press Play to step through lesson'}
              </span>
            </div>
          </div>
        )}

        {showCaptions && (captionsText || activeChapter) && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/75 px-4 py-1.5 rounded-lg text-xs sm:text-sm text-white max-w-[90%] text-center">
            {captionsText || `Chapter: ${activeChapter?.title}`}
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div className="p-3 bg-[#0B1713] space-y-2">
        <input
          type="range"
          min={0}
          max={durationSeconds || 100}
          value={Math.min(currentTime, durationSeconds || 100)}
          onChange={(e) => seekTo(Number(e.target.value))}
          className="w-full accent-[#E3B341] cursor-pointer h-1.5"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <button
              onClick={togglePlay}
              className="p-2 rounded-lg bg-primary hover:bg-primary/80 text-white"
              aria-label={playing ? 'Pause' : 'Play'}
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              onClick={() => seekTo(0)}
              className="p-2 rounded-lg hover:bg-white/10 text-white/80"
              title="Restart"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <span className="font-mono text-white/80">
              {formatTime(currentTime)} / {formatTime(durationSeconds)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={playbackRate}
              onChange={(e) => changeSpeed(Number(e.target.value))}
              className="bg-white/10 text-white rounded px-2 py-1 text-xs border border-white/15 focus:outline-none"
              aria-label="Playback speed"
            >
              {[0.5, 0.75, 1, 1.25, 1.5, 2].map((r) => (
                <option key={r} value={r} className="text-ink">
                  {r}x
                </option>
              ))}
            </select>
            <button
              onClick={() => setShowCaptions((c) => !c)}
              className={`p-2 rounded-lg ${showCaptions ? 'bg-accent text-ink' : 'hover:bg-white/10 text-white/80'}`}
              title="Toggle Captions"
            >
              <Subtitles className="w-4 h-4" />
            </button>
            <span className="p-2 text-white/60 hidden sm:inline">
              <Volume2 className="w-4 h-4" />
            </span>
            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-lg hover:bg-white/10 text-white/80"
              title="Fullscreen"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {chapters.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1 border-t border-white/10">
            {chapters.map((ch, idx) => (
              <button
                key={idx}
                onClick={() => seekTo(ch.timeSeconds)}
                className={`px-2 py-1 rounded text-[11px] font-mono transition-colors ${
                  activeChapter?.title === ch.title
                    ? 'bg-accent text-ink font-semibold'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                {formatTime(ch.timeSeconds)} · {ch.title}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

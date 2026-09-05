import React, { useEffect, useRef } from 'react';
import { JarvisState } from './JarvisOrb3D';

interface JarvisWaveformCanvasProps {
  state: JarvisState;
  isSpeaking: boolean;
  isListening: boolean;
  className?: string;
}

export default function JarvisWaveformCanvas({
  state,
  isSpeaking,
  isListening,
  className = ''
}: JarvisWaveformCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let step = 0;

    const resize = () => {
      if (!canvas.parentElement) return;
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight || 60;
    };

    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;

      step += 0.05;

      // Color scheme based on active state
      let primaryColor = 'rgba(6, 182, 212, 0.8)';
      let secondaryColor = 'rgba(59, 130, 246, 0.4)';

      if (isListening) {
        primaryColor = 'rgba(244, 63, 94, 0.9)';
        secondaryColor = 'rgba(251, 113, 133, 0.5)';
      } else if (isSpeaking) {
        primaryColor = 'rgba(16, 185, 129, 0.9)';
        secondaryColor = 'rgba(52, 211, 153, 0.5)';
      } else if (state === 'thinking') {
        primaryColor = 'rgba(245, 158, 11, 0.9)';
        secondaryColor = 'rgba(251, 191, 36, 0.5)';
      }

      // Draw Multi-Layer Sine Wave or Spectrum Bars
      const active = isListening || isSpeaking || state === 'thinking';
      const amplitude = active ? 18 : 3;

      // Wave 1 - Primary Sine Wave
      ctx.beginPath();
      ctx.lineWidth = 2;
      ctx.strokeStyle = primaryColor;
      ctx.shadowBlur = active ? 10 : 2;
      ctx.shadowColor = primaryColor;

      for (let x = 0; x < width; x++) {
        const freq = active ? 0.03 : 0.01;
        const speed = active ? step * 2 : step * 0.5;
        const y = centerY + Math.sin(x * freq + speed) * amplitude * Math.sin(x / width * Math.PI);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Wave 2 - Out-of-phase secondary wave
      ctx.beginPath();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = secondaryColor;

      for (let x = 0; x < width; x++) {
        const freq = active ? 0.04 : 0.015;
        const speed = active ? -step * 1.5 : -step * 0.3;
        const y = centerY + Math.cos(x * freq + speed) * (amplitude * 0.7) * Math.sin(x / width * Math.PI);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Audio frequency bars overlay at center
      const barCount = 28;
      const barWidth = 3;
      const barGap = 4;
      const totalBarWidth = barCount * (barWidth + barGap);
      const startX = (width - totalBarWidth) / 2;

      for (let i = 0; i < barCount; i++) {
        const bx = startX + i * (barWidth + barGap);
        const noise = active ? Math.sin(i * 0.4 + step * 3) * 0.5 + 0.5 : 0.1;
        const barHeight = Math.max(2, noise * (active ? 28 : 4));
        const by = centerY - barHeight / 2;

        ctx.fillStyle = primaryColor;
        ctx.fillRect(bx, by, barWidth, barHeight);
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, [state, isSpeaking, isListening]);

  return (
    <div className={`relative w-full h-14 bg-black/60 rounded-xl border border-white/10 overflow-hidden flex items-center justify-center ${className}`}>
      <canvas ref={canvasRef} className="w-full h-full block" />
      <div className="absolute top-1 left-2 text-[8px] font-mono text-slate-500 uppercase tracking-widest pointer-events-none">
        HUD AUDIO WAVEFORM HARMONICS
      </div>
    </div>
  );
}

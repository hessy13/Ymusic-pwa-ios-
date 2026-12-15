import React, { useEffect, useRef } from 'react';

interface AudioVisualizerProps {
  isPlaying: boolean;
  barCount?: number;
  height?: number;
  className?: string;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({
  isPlaying,
  barCount = 24,
  height = 36,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let phase = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const barWidth = Math.max(2, Math.floor((width - (barCount - 1) * 3) / barCount));

      phase += isPlaying ? 0.08 : 0.01;

      for (let i = 0; i < barCount; i++) {
        const x = i * (barWidth + 3);
        // Harmonic wave oscillation
        let hRatio = 0.15;
        if (isPlaying) {
          const wave1 = Math.sin(phase + i * 0.45);
          const wave2 = Math.cos(phase * 1.3 + i * 0.25);
          const wave3 = Math.sin(phase * 0.7 - i * 0.6);
          const combined = (wave1 + wave2 + wave3) / 3;
          hRatio = Math.max(0.12, Math.min(0.95, (combined + 1) / 2));
        } else {
          hRatio = 0.08;
        }

        const barH = hRatio * height;
        const y = height - barH;

        // Gradient from crimson to orange
        const grad = ctx.createLinearGradient(0, y, 0, height);
        grad.addColorStop(0, '#FF2D55');
        grad.addColorStop(1, '#FF6B00');

        ctx.fillStyle = grad;
        ctx.beginPath();
        const radius = Math.min(barWidth / 2, 3);
        // Rounded top bar
        ctx.roundRect(x, y, barWidth, barH, [radius, radius, 1, 1]);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isPlaying, barCount, height]);

  return (
    <canvas
      ref={canvasRef}
      width={barCount * 7}
      height={height}
      className={`inline-block ${className}`}
    />
  );
};

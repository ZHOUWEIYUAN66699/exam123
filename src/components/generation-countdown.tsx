'use client';

import { useState, useEffect } from 'react';

interface GenerationCountdownProps {
  isActive: boolean;
  onComplete?: () => void;
  onFirstRoundComplete?: () => void;
  onSecondRoundComplete?: () => void;
  initialSeconds?: number;
}

export default function GenerationCountdown({
  isActive,
  onComplete,
  onFirstRoundComplete,
  onSecondRoundComplete,
  initialSeconds = 120
}: GenerationCountdownProps) {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSecondRound, setIsSecondRound] = useState(false);

  // 重置倒计时当isActive变为true时
  useEffect(() => {
    if (isActive) {
      setSeconds(initialSeconds);
      setIsCompleted(false);
      setIsSecondRound(false);
    }
  }, [isActive, initialSeconds]);

  // 倒计时逻辑
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isActive && seconds > 0) {
      interval = setInterval(() => {
        setSeconds(prevSeconds => {
          if (prevSeconds <= 1) {
            if (!isSecondRound) {
              // 第一轮120秒完成，启动30秒倒计时
              setIsSecondRound(true);
              onFirstRoundComplete?.();
              onComplete?.();
              return 30;
            } else {
              // 第二轮30秒完成
              setIsCompleted(true);
              onSecondRoundComplete?.();
              onComplete?.();
              return 0;
            }
          }
          return prevSeconds - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, seconds, onComplete, isSecondRound]);

  const formatTime = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const remainingSeconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    return ((initialSeconds - seconds) / initialSeconds) * 100;
  };

  const getTimerColor = () => {
    if (isCompleted) return 'text-green-400';

    if (isSecondRound) {
      // 第二轮30秒倒计时使用更紧急的颜色
      if (seconds <= 5) return 'text-red-500';
      if (seconds <= 15) return 'text-orange-400';
      return 'text-yellow-400';
    } else {
      // 第一轮120秒倒计时
      if (seconds <= 10) return 'text-red-400';
      if (seconds <= 30) return 'text-yellow-400';
      return 'text-blue-400';
    }
  };

  const getProgressColor = () => {
    if (isCompleted) return 'bg-green-400';
    if (seconds <= 10) return 'bg-red-400';
    if (seconds <= 30) return 'bg-yellow-400';
    return 'bg-blue-400';
  };

  // 如果不活跃则不显示
  if (!isActive) return null;

  return (
    <div className="text-center">
      <div className={`text-2xl font-mono font-bold ${getTimerColor()} transition-colors duration-300`}>
        {formatTime(seconds)}
      </div>
    </div>
  );
}

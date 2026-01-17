import React, { useEffect, useState, useRef } from 'react';
import { Pause, Play, FastForward, RotateCcw, AlarmClock } from 'lucide-react';
import { Task } from '../types';

interface TimerProps {
  task: Task;
  onNext: () => void;
  onExit: () => void;
}

const Timer: React.FC<TimerProps> = ({ task, onNext, onExit }) => {
  const initialTime = task.durationMinutes * 60;
  const [timeLeft, setTimeLeft] = useState(initialTime);
  const [isActive, setIsActive] = useState(true);
  const [isFinished, setIsFinished] = useState(false);
  const [autoNextCountdown, setAutoNextCountdown] = useState<number | null>(null);
  const endTimeRef = useRef<number | null>(null);

  // Initialize end time on mount for auto-start
  useEffect(() => {
    endTimeRef.current = Date.now() + initialTime * 1000;
  }, []);

  useEffect(() => {
    let interval: number;

    if (isActive && timeLeft > 0) {
      if (!endTimeRef.current) {
        endTimeRef.current = Date.now() + timeLeft * 1000;
      }

      interval = window.setInterval(() => {
        const now = Date.now();
        const remaining = Math.max(0, Math.ceil((endTimeRef.current! - now) / 1000));

        setTimeLeft(remaining);

        if (remaining <= 0) {
          setIsActive(false);
          setIsFinished(true);
          // Start auto-jump countdown
          setAutoNextCountdown(3);
        }
      }, 100);
    } else {
       endTimeRef.current = null;
    }

    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  // Handle auto-jump countdown
  useEffect(() => {
    if (autoNextCountdown === null) return;

    if (autoNextCountdown > 0) {
      const timer = setTimeout(() => {
        setAutoNextCountdown(prev => (prev !== null ? prev - 1 : null));
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      // Countdown finished, go next
      onNext();
    }
  }, [autoNextCountdown, onNext]);

  const toggleTimer = () => {
    if (isFinished) return;
    if (!isActive) {
      endTimeRef.current = Date.now() + timeLeft * 1000;
    }
    setIsActive(!isActive);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progress = initialTime > 0 ? ((initialTime - timeLeft) / initialTime) * 100 : 0;
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] animate-fade-in w-full max-w-full overflow-hidden py-4">
      <div className="mb-6 text-center px-4 w-full">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2 truncate">{task.title}</h2>
        <p className="text-gray-500 text-sm md:text-base">
            {isFinished
                ? (autoNextCountdown !== null ? `即将自动跳转 (${autoNextCountdown}s)...` : "时间到！")
                : "专注当下，自动计时中。"}
        </p>
      </div>

      <div className="relative group cursor-pointer w-full flex justify-center" onClick={toggleTimer}>
        {/* Responsive Ring SVG Wrapper */}
        <div className="w-64 h-64 md:w-80 md:h-80 relative">
            <svg className="transform -rotate-90 w-full h-full" viewBox="0 0 288 288">
            <circle
                cx="144"
                cy="144"
                r={radius}
                stroke="#e2e8f0"
                strokeWidth="12"
                fill="transparent"
            />
            <circle
                cx="144"
                cy="144"
                r={radius}
                stroke={isFinished ? "#ef4444" : "#6366f1"}
                strokeWidth="12"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-100 ease-linear"
            />
            </svg>

            {/* Time Text Overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
             {isFinished ? (
                  <div className="flex flex-col items-center animate-bounce">
                    <AlarmClock size={48} className="text-red-500 mb-2" />
                    <span className="text-2xl font-bold text-red-500">时间到</span>
                  </div>
              ) : (
                <>
                    <span className="text-5xl md:text-6xl font-mono font-bold text-gray-800 tabular-nums">
                        {formatTime(timeLeft)}
                    </span>
                    <span className={`text-xs md:text-sm font-medium uppercase tracking-wider mt-2 ${isActive ? 'text-indigo-500' : 'text-gray-400'}`}>
                        {isActive ? '计时中' : '已暂停'}
                    </span>
                </>
              )}
            </div>
        </div>
      </div>

      <div className="flex items-center gap-4 md:gap-6 mt-8 md:mt-12">
        <button
          onClick={onExit}
          className="p-3 md:p-4 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
          title="退出循环"
        >
          <RotateCcw size={20} />
        </button>

        {!isFinished && (
            <button
            onClick={(e) => { e.stopPropagation(); toggleTimer(); }}
            className={`p-5 md:p-6 rounded-full shadow-lg transition-transform active:scale-95 ${
                isActive ? 'bg-amber-100 text-amber-600' : 'bg-indigo-600 text-white hover:bg-indigo-700'
            }`}
            >
            {isActive ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" />}
            </button>
        )}

        <button
          onClick={onNext}
          className={`rounded-full flex items-center gap-2 font-bold shadow-lg transition-all active:scale-95 ${
              isFinished
                ? 'bg-green-600 text-white hover:bg-green-700 px-6 py-3 md:px-8 md:py-4 text-base md:text-lg'
                : 'bg-indigo-100 text-indigo-600 hover:bg-indigo-200 p-3 md:p-4'
          }`}
          title="下一个任务"
        >
          {isFinished ? (
              <>立即跳转 <FastForward size={20} fill="currentColor"/></>
          ) : (
              <FastForward size={20} />
          )}
        </button>
      </div>
    </div>
  );
};

export default Timer;
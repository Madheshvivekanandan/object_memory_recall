import React, { useEffect, useState } from 'react';
import './Game.css';

export default function Timer({ duration, onComplete, isRunning }) {
  const [timeLeft, setTimeLeft] = useState(duration);

  useEffect(() => {
    setTimeLeft(duration);
  }, [duration]);

  useEffect(() => {
    if (!isRunning || timeLeft <= 0) {
      if (timeLeft === 0 && onComplete) {
        onComplete();
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, timeLeft, onComplete]);

  const percentage = (timeLeft / duration) * 100;
  const isUrgent = timeLeft <= 3 && timeLeft > 0;

  return (
    <div className={`timer-container glass-panel${isUrgent ? ' timer-urgent' : ''}`}>
      <div className="timer-circle" style={{ '--percentage': `${percentage}%` }}>
        <div className="timer-inside">
          <span className="time-text">{timeLeft}</span>
          <span className="time-label">sec</span>
        </div>
      </div>
    </div>
  );
}

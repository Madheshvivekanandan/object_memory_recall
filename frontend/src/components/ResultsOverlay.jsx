import React, { useState, useEffect } from 'react';
import './Game.css';

export default function ResultsOverlay({ score, maxScore, timeTaken, onRetry, onNewGame, onReviewGrid, reviewingGrid }) {
  const percentage = Math.round((score / maxScore) * 100) || 0;

  // Animated count-up for score and accuracy
  const [displayScore, setDisplayScore] = useState(0);
  const [displayPct, setDisplayPct]   = useState(0);
  // Delayed visibility so modal slides in after the grid reveal finishes
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!visible) return;
    let start = null;
    const duration = 900; // ms

    function step(timestamp) {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(eased * score));
      setDisplayPct(Math.round(eased * percentage));
      if (progress < 1) requestAnimationFrame(step);
    }

    const raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [score, percentage, visible]);

  if (reviewingGrid) return null;

  return (
    <div className={`overlay-container ${visible ? 'overlay-visible' : 'overlay-hidden'}`}>
      <div className="results-modal glass-panel animate-slide-up">
        <h2 className="title" style={{ fontSize: '2.5rem' }}>Game Over!</h2>

        <div className="score-board">
          <div className="score-item">
            <span className="score-label">Score</span>
            <span className="score-value">{displayScore} / {maxScore}</span>
          </div>
          <div className="score-item">
            <span className="score-label">Accuracy</span>
            <span className={`score-value ${displayPct === 100 ? 'score-perfect' : displayPct >= 50 ? 'score-good' : 'score-poor'}`}>
              {displayPct}%
            </span>
          </div>
          <div className="score-item">
            <span className="score-label">Time Taken</span>
            <span className="score-value">{timeTaken}s</span>
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn-review" onClick={onReviewGrid} title="Hide this panel to inspect the grid">
            🔍 Review Grid
          </button>
          <button className="btn-primary" onClick={onRetry}>Retry</button>
          <button className="btn-secondary" onClick={onNewGame}>Main Menu</button>
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import './Game.css';

export default function ResultsOverlay({ score, maxScore, timeTaken, onRetry, onNewGame }) {
  const percentage = Math.round((score / maxScore) * 100) || 0;
  
  return (
    <div className="overlay-container">
      <div className="results-modal glass-panel animate-fade-in">
        <h2 className="title" style={{ fontSize: '2.5rem' }}>Game Over!</h2>
        
        <div className="score-board">
          <div className="score-item">
            <span className="score-label">Score</span>
            <span className="score-value">{score} / {maxScore}</span>
          </div>
          <div className="score-item">
            <span className="score-label">Accuracy</span>
            <span className="score-value">{percentage}%</span>
          </div>
          <div className="score-item">
            <span className="score-label">Time Taken</span>
            <span className="score-value">{timeTaken}s</span>
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn-primary" onClick={onRetry}>Retry Difficulty</button>
          <button className="btn-secondary" onClick={onNewGame}>Main Menu</button>
        </div>
      </div>
    </div>
  );
}

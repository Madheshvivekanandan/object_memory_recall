import React from 'react';
import './Game.css'; // We will put related styles here

const difficulties = [
  { level: 'Easy', grid: '3×3', time: '15s', distractors: 4 },
  { level: 'Medium', grid: '4×4', time: '10s', distractors: 6 },
  { level: 'Hard', grid: '5×5', time: '7s', distractors: 8 }
];

export default function DifficultySelector({ onSelect }) {
  return (
    <div className="difficulty-container animate-fade-in glass-panel">
      <h1 className="title">Object Placement Memory</h1>
      <p className="subtitle">Select your difficulty to start</p>
      
      <div className="cards-wrapper">
        {difficulties.map((diff, i) => (
          <div 
            key={diff.level} 
            className="difficulty-card glass-panel"
            style={{ '--i': i }}
            onClick={() => onSelect(diff.level.toLowerCase())}
          >
            <h2>{diff.level}</h2>
            <div className="card-details">
              <p><span>Grid</span> {diff.grid}</p>
              <p><span>Time</span> {diff.time}</p>
              <p><span>Distractors</span> {diff.distractors}</p>
            </div>
            <button className="btn-primary start-btn">Select</button>
          </div>
        ))}
      </div>
    </div>
  );
}

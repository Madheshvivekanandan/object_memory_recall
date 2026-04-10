import React from 'react';
import GridCell from './GridCell';
import './Game.css';

export default function Grid({ rows, cols, phase, originalGrid, userPlacements, onDrop, showCorrectAnswers }) {
  // Generate grid columns based on cols
  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: `repeat(${cols}, 1fr)`,
    gap: '10px',
    padding: '20px',
  };

  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cellIndex = r * cols + c;
      let imageToDisplay = null;
      if (phase === 'memorize') {
        imageToDisplay = originalGrid[r][c];
      } else if (phase === 'play' || phase === 'review' || phase === 'results') {
        imageToDisplay = userPlacements[r] && userPlacements[r][c];
      }

      cells.push(
        <GridCell 
          key={`${r}-${c}`} 
          row={r} 
          col={c} 
          cellIndex={cellIndex}
          phase={phase}
          image={imageToDisplay} 
          expectedImage={originalGrid[r][c]}
          onDrop={onDrop}
          showCorrectAnswers={showCorrectAnswers}
        />
      );
    }
  }

  return (
    <div
      key={phase === 'memorize' ? 'memorize' : 'play-review-results'}
      className="grid-container glass-panel animate-scale-in grid-container--flip"
      style={gridStyle}
    >
      {cells}
    </div>
  );
}

import React from 'react';
import { useDrop } from 'react-dnd';

export default function GridCell({ row, col, image, expectedImage, phase, onDrop }) {
  const [{ isOver, canDrop }, drop] = useDrop({
    accept: 'IMAGE',
    drop: (item) => onDrop(item.id, row, col),
    canDrop: () => phase === 'play',
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
      canDrop: !!monitor.canDrop()
    })
  });

  let borderStyle = '1px solid var(--glass-border)';
  if (isOver && canDrop) {
    borderStyle = '2px solid var(--accent-color)';
  }

  // Determine correct/incorrect highlighting in results phase
  let resultClass = '';
  if (phase === 'results') {
    if (image?.filename === expectedImage?.filename) {
      resultClass = 'cell-correct';
    } else {
      resultClass = 'cell-incorrect';
    }
  }

  return (
    <div 
      ref={drop} 
      className={`grid-cell ${resultClass}`}
      style={{ border: borderStyle }}
    >
      {image && (
        <img 
          src={image.url} 
          alt="placed object" 
          className="cell-image animate-fade-in" 
          draggable={false} // don't allow html5 drag if we don't have react-dnd setup for placed items
        />
      )}
      {isOver && <div className="cell-hover-overlay" />}
    </div>
  );
}

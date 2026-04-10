import React, { useRef, useEffect, useState } from 'react';
import { useDrop } from 'react-dnd';

export default function GridCell({ row, col, cellIndex, image, expectedImage, phase, onDrop }) {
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

  const staggerDelay = `${(cellIndex ?? 0) * 40}ms`;

  // Track when a new image is placed so we can fire the pop-in animation
  const prevImageId = useRef(null);
  const [popKey, setPopKey] = useState(0);
  useEffect(() => {
    if (image?.id && image.id !== prevImageId.current) {
      setPopKey(k => k + 1);
    }
    prevImageId.current = image?.id ?? null;
  }, [image?.id]);

  // Stagger result animations so cells reveal one-by-one
  const resultDelay = phase === 'results' ? `${(cellIndex ?? 0) * 60}ms` : '0ms';

  return (
    <div 
      ref={drop} 
      className={`grid-cell grid-cell--stagger ${resultClass}`}
      style={{ border: borderStyle, '--stagger-delay': staggerDelay, animationDelay: resultClass ? resultDelay : undefined }}
    >
      {image && (
        <img 
          key={popKey}
          src={image.url} 
          alt="placed object" 
          className="cell-image cell-image--pop" 
          draggable={false}
        />
      )}
      {isOver && <div className="cell-hover-overlay" />}
    </div>
  );
}

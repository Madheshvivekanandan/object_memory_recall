import React, { useRef, useEffect, useState } from 'react';
import { useDrop } from 'react-dnd';

export default function GridCell({ row, col, cellIndex, image, expectedImage, phase, onDrop, showCorrectAnswers }) {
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

  const isReviewOrResults = phase === 'review' || phase === 'results';
  const isCorrect = isReviewOrResults && image?.filename === expectedImage?.filename;
  const isIncorrect = isReviewOrResults && image && image?.filename !== expectedImage?.filename;
  const isEmpty = isReviewOrResults && !image;

  // Stagger delay for the flip reveal animation
  const staggerDelay = `${(cellIndex ?? 0) * 80}ms`;

  // Track when a new image is placed so we can fire the pop-in animation
  const prevImageId = useRef(null);
  const [popKey, setPopKey] = useState(0);
  useEffect(() => {
    if (image?.id && image.id !== prevImageId.current) {
      setPopKey(k => k + 1);
    }
    prevImageId.current = image?.id ?? null;
  }, [image?.id]);

  // Build class names
  let cellClass = 'grid-cell grid-cell--stagger';
  if (isReviewOrResults) {
    cellClass += ' grid-cell--review';
    if (isCorrect) cellClass += ' cell-correct';
    else if (isIncorrect) cellClass += ' cell-incorrect';
    else if (isEmpty) cellClass += ' cell-empty-miss';
  }

  const cellStyle = {
    border: isReviewOrResults ? undefined : borderStyle,
    '--stagger-delay': phase === 'play' ? staggerDelay : '0ms',
    '--reveal-delay': isReviewOrResults ? staggerDelay : '0ms',
  };

  // Whether to show the correct-answer swap overlay
  const showSwap = showCorrectAnswers && (isIncorrect || isEmpty);

  return (
    <div
      ref={drop}
      className={cellClass}
      style={cellStyle}
    >
      {/* User's placed image (or empty state) */}
      {image && (
        <img
          key={popKey}
          src={image.url}
          alt="placed object"
          className={`cell-image ${phase === 'play' ? 'cell-image--pop' : ''} ${showSwap ? 'cell-image--swap-out' : ''}`}
          draggable={false}
        />
      )}

      {/* Correct-answer swap in for wrong/empty cells */}
      {showSwap && expectedImage && (
        <div className="correct-answer-reveal">
          <img
            src={expectedImage.url}
            alt="correct answer"
            className="cell-image cell-image--swap-in"
            draggable={false}
          />
          <span className="correct-answer-label">Correct</span>
        </div>
      )}

      {/* ✓ / ✗ badge */}
      {isReviewOrResults && (
        <div className={`result-badge ${isCorrect ? 'result-badge--correct' : isIncorrect ? 'result-badge--incorrect' : 'result-badge--miss'}`}
          style={{ animationDelay: `calc(${staggerDelay} + 200ms)` }}
        >
          {isCorrect ? '✓' : '✗'}
        </div>
      )}

      {isOver && <div className="cell-hover-overlay" />}
    </div>
  );
}

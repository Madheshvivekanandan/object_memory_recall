import React, { useState, useEffect, useCallback } from 'react';
import DifficultySelector from './DifficultySelector';
import Timer from './Timer';
import Grid from './Grid';
import ImageTray from './ImageTray';
import ResultsOverlay from './ResultsOverlay';
import './Game.css';

const CONFIG = {
  easy: { rows: 3, cols: 3, time: 15, distractors: 4 },
  medium: { rows: 4, cols: 4, time: 10, distractors: 6 },
  hard: { rows: 5, cols: 5, time: 7, distractors: 8 }
};

export default function Game() {
  const [phase, setPhase] = useState('setup'); // setup | memorize | play | review | results
  const [difficulty, setDifficulty] = useState(null);
  const [availableImages, setAvailableImages] = useState([]);
  const [loadingError, setLoadingError] = useState(null);

  // Game state
  const [originalGrid, setOriginalGrid] = useState([]);
  const [userPlacements, setUserPlacements] = useState([]);
  const [trayImages, setTrayImages] = useState([]);

  // Review phase state
  const [showCorrectAnswers, setShowCorrectAnswers] = useState(false);
  const [reviewingGrid, setReviewingGrid] = useState(false);

  // Results
  const [score, setScore] = useState(0);
  const [maxScore, setMaxScore] = useState(0);
  const [timeTaken, setTimeTaken] = useState(0);
  const [playStartTime, setPlayStartTime] = useState(0);

  // Fetch images on mount
  useEffect(() => {
    fetch('/api/images')
      .then(res => res.json())
      .then(data => {
        if (!data.images || data.images.length === 0) {
          setLoadingError("No images found in /images directory. Please upload images.");
        } else {
          setAvailableImages(data.images.map((filename, i) => ({
            id: `img-${i}-${filename}`,
            filename,
            url: `/images/${filename}`
          })));
        }
      })
      .catch(err => {
        console.error(err);
        setLoadingError("Could not connect to the backend server.");
      });
  }, []);

  const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const startGame = (selectedDiff) => {
    const conf = CONFIG[selectedDiff];
    const totalNeeded = (conf.rows * conf.cols) + conf.distractors;
    
    if (availableImages.length < totalNeeded) {
      alert(`Need at least ${totalNeeded} images for ${selectedDiff} mode, but only found ${availableImages.length}.`);
      return;
    }

    const shuffledImages = shuffleArray(availableImages);
    const gridImgs = shuffledImages.slice(0, conf.rows * conf.cols);
    const distractorImgs = shuffledImages.slice(conf.rows * conf.cols, totalNeeded);

    // Build the grid
    const initialGrid = [];
    let imgIdx = 0;
    for (let r = 0; r < conf.rows; r++) {
      const row = [];
      for (let c = 0; c < conf.cols; c++) {
        row.push(gridImgs[imgIdx++]);
      }
      initialGrid.push(row);
    }

    setOriginalGrid(initialGrid);
    
    // Prepare empty placements grid
    const emptyPlacements = Array(conf.rows).fill(null).map(() => Array(conf.cols).fill(null));
    setUserPlacements(emptyPlacements);

    // Prepare tray images (to be set when play phase starts)
    const allTrayImages = shuffleArray([...gridImgs, ...distractorImgs]);
    setTrayImages(allTrayImages);

    setDifficulty(selectedDiff);
    setMaxScore(conf.rows * conf.cols * 20);
    setShowCorrectAnswers(false);
    setReviewingGrid(false);
    setPhase('memorize');
  };

  const onMemorizeComplete = useCallback(() => {
    setPhase('play');
    setPlayStartTime(Date.now());
  }, []);

  const handleDrop = (imgId, row, col) => {
    // Find image in tray
    const imgFromTray = trayImages.find(img => img.id === imgId);
    
    setUserPlacements(prev => {
      const newPlacements = prev.map(r => [...r]);
      const replacedImg = newPlacements[row][col];
      
      let nextTray = [...trayImages];

      if (imgFromTray) {
        newPlacements[row][col] = imgFromTray;
        nextTray = nextTray.filter(img => img.id !== imgId);
      } else {
        // Image was dragged from another cell? Not implemented yet for simplicity
        // We only allow dragging from tray. (React-DnD setup in this plan only makes tray items draggable)
      }

      // If replacing an existing image, put it back in the tray
      if (replacedImg) {
        nextTray.push(replacedImg);
      }

      setTrayImages(nextTray);
      return newPlacements;
    });

    // We check if all cells are filled in a useEffect or here
  };

  // Check for auto-submit
  useEffect(() => {
    if (phase === 'play' && difficulty) {
      const conf = CONFIG[difficulty];
      let filledCount = 0;
      for (let r = 0; r < conf.rows; r++) {
        for (let c = 0; c < conf.cols; c++) {
          if (userPlacements[r][c] !== null) filledCount++;
        }
      }

      if (filledCount === conf.rows * conf.cols) {
        submitGame();
      }
    }
  }, [userPlacements, phase, difficulty]);

  const submitGame = () => {
    const elapsedSeconds = Math.floor((Date.now() - playStartTime) / 1000);
    setTimeTaken(elapsedSeconds);

    let currentScore = 0;
    const conf = CONFIG[difficulty];
    for (let r = 0; r < conf.rows; r++) {
      for (let c = 0; c < conf.cols; c++) {
        if (userPlacements[r][c]?.filename === originalGrid[r][c]?.filename) {
          currentScore += 20;
        }
      }
    }

    setScore(currentScore);
    setShowCorrectAnswers(false);
    setReviewingGrid(false);
    setPhase('review');

    const totalCells = conf.rows * conf.cols;
    // Phase 1: staggered cell flip reveal (80ms per cell + 500ms buffer)
    const revealDuration = totalCells * 80 + 500;
    // Phase 2: swap wrong cells to show correct answers (800ms after reveal)
    setTimeout(() => setShowCorrectAnswers(true), revealDuration + 800);
    // Phase 3: show results overlay (1200ms after correct answers shown)
    setTimeout(() => setPhase('results'), revealDuration + 800 + 1200);
  };

  if (loadingError) {
    return (
      <div className="game-wrapper">
        <div className="glass-panel animate-fade-in" style={{ padding: '2rem', textAlign: 'center' }}>
          <h2 style={{ color: 'var(--error)' }}>Setup Required</h2>
          <p>{loadingError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="game-wrapper">
      {phase === 'setup' && (
        <DifficultySelector onSelect={startGame} />
      )}

      {phase !== 'setup' && difficulty && (
        <div className="game-header animate-slide-up">
          <div className="game-status-text">
            {phase === 'memorize' && 'Memorize the grid!'}
            {phase === 'play' && 'Reconstruct the grid!'}
            {phase === 'review' && (showCorrectAnswers ? 'Correct answers revealed!' : 'Checking your answers...')}
            {phase === 'results' && 'Results'}
          </div>
          {phase === 'play' && (
            <button className="btn-primary" onClick={submitGame}>Submit Early</button>
          )}
        </div>
      )}

      {phase === 'memorize' && (
        <div className="animate-scale-in" style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <Grid 
            rows={CONFIG[difficulty].rows} 
            cols={CONFIG[difficulty].cols} 
            phase={phase}
            originalGrid={originalGrid}
            userPlacements={userPlacements}
          />
          <Timer 
            duration={CONFIG[difficulty].time}
            isRunning={true}
            onComplete={onMemorizeComplete}
          />
        </div>
      )}

      {(phase === 'play' || phase === 'review' || phase === 'results') && (
        <div key={phase === 'play' ? 'play' : 'review-results'} className="animate-scale-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem', width: '100%' }}>
          <Grid 
            rows={CONFIG[difficulty].rows} 
            cols={CONFIG[difficulty].cols} 
            phase={phase}
            originalGrid={originalGrid}
            userPlacements={userPlacements}
            onDrop={handleDrop}
            showCorrectAnswers={showCorrectAnswers}
          />
          {phase === 'play' && <ImageTray images={trayImages} />}
        </div>
      )}

      {phase === 'results' && (
        <ResultsOverlay 
          score={score}
          maxScore={maxScore}
          timeTaken={timeTaken}
          onRetry={() => startGame(difficulty)}
          onNewGame={() => setPhase('setup')}
          onReviewGrid={() => setReviewingGrid(true)}
          reviewingGrid={reviewingGrid}
        />
      )}
    </div>
  );
}

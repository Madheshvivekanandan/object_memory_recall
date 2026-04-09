import React from 'react';
import TrayImage from './TrayImage';
import './Game.css';

export default function ImageTray({ images }) {
  return (
    <div className="image-tray glass-panel animate-fade-in">
      {images.map((img) => (
        <TrayImage key={img.id} image={img} />
      ))}
      {images.length === 0 && (
        <div className="empty-tray-message">All items placed!</div>
      )}
    </div>
  );
}

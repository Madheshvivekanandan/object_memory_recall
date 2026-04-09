import React from 'react';
import { useDrag } from 'react-dnd';
import './Game.css';

export default function TrayImage({ image }) {
  const [{ isDragging }, drag] = useDrag({
    type: 'IMAGE',
    item: { id: image.id, url: image.url, filename: image.filename },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  });

  return (
    <div 
      ref={drag} 
      className={`tray-image-wrapper ${isDragging ? 'dragging' : ''}`}
      style={{ opacity: isDragging ? 0.4 : 1, cursor: 'grab' }}
    >
      <img src={image.url} alt="draggable object" draggable={false} />
    </div>
  );
}

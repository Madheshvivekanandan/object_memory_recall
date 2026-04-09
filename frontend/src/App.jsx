import React from 'react'
import { DndProvider } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import Game from './components/Game'
import './index.css'

function App() {
  return (
    <DndProvider backend={HTML5Backend}>
      <div className="app-container" style={{ minHeight: '100vh', padding: '2rem' }}>
        <Game />
      </div>
    </DndProvider>
  )
}

export default App

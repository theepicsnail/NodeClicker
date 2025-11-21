import React from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { GameProvider, useGame } from './context/GameContext';
import GameCanvas from './components/GameCanvas';
import Shop from './components/Shop';
import Inspector from './components/Inspector';

const UIOverlay = () => {
  const { resources } = useGame();

  return (
    <div style={{
      position: 'absolute',
      top: '20px',
      left: '20px',
      zIndex: 10,
      background: 'rgba(15, 15, 19, 0.8)',
      padding: '15px',
      borderRadius: '12px',
      border: '1px solid var(--node-border)',
      backdropFilter: 'blur(10px)',
      pointerEvents: 'none' // Allow clicking through to canvas if needed, but usually UI blocks
    }}>
      <h1 style={{ margin: '0 0 10px 0', fontSize: '1.5rem', color: 'var(--accent-color)' }}>Node Clicker</h1>
      <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
        Clicks: <span style={{ color: 'var(--success-color)' }}>{Math.floor(resources.clicks)}</span>
      </div>
    </div>
  );
};

function App() {
  return (
    <ReactFlowProvider>
      <GameProvider>
        <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
          <UIOverlay />
          <Shop />
          <Inspector />
          <GameCanvas />
        </div>
      </GameProvider>
    </ReactFlowProvider>
  );
}

export default App;

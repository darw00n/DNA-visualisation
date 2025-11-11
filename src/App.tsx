/**
 * Main App component
 */

import { Scene } from './vis/Scene';
import { HUD } from './components/HUD';
import { Controls } from './components/Controls';
import { Caption } from './components/Caption';
import './App.css';

function App() {
  return (
    <div className="app">
      <Scene />
      <HUD />
      <Controls />
      <Caption />
    </div>
  );
}

export default App;

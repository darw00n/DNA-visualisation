/**
 * Controls - Play/Pause/Reset/Speed controls
 */

import { useTrainingStore } from '../state/useTrainingStore';
import '../components/Controls.css';

export function Controls() {
  const state = useTrainingStore((s) => s.state);
  const speedMultiplier = useTrainingStore((s) => s.speedMultiplier);
  const play = useTrainingStore((s) => s.play);
  const pause = useTrainingStore((s) => s.pause);
  const reset = useTrainingStore((s) => s.reset);
  const setSpeed = useTrainingStore((s) => s.setSpeed);

  const handlePlayPause = () => {
    if (state === 'running') {
      pause();
    } else {
      play();
    }
  };

  return (
    <div className="controls">
      <button
        className={`control-btn ${state === 'running' ? 'active' : ''}`}
        onClick={handlePlayPause}
      >
        {state === 'running' ? '⏸ Pause' : '▶ Play'}
      </button>

      <button className="control-btn" onClick={reset}>
        ↻ Reset
      </button>

      <div className="speed-controls">
        <span className="speed-label">Speed:</span>
        <button
          className={`speed-btn ${speedMultiplier === 0.5 ? 'active' : ''}`}
          onClick={() => setSpeed(0.5)}
        >
          0.5×
        </button>
        <button
          className={`speed-btn ${speedMultiplier === 1 ? 'active' : ''}`}
          onClick={() => setSpeed(1)}
        >
          1×
        </button>
        <button
          className={`speed-btn ${speedMultiplier === 2 ? 'active' : ''}`}
          onClick={() => setSpeed(2)}
        >
          2×
        </button>
      </div>
    </div>
  );
}

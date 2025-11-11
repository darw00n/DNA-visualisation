/**
 * HUD - Heads-up display for training metrics
 */

import { useTrainingStore } from '../state/useTrainingStore';
import '../components/HUD.css';

export function HUD() {
  const currentMetrics = useTrainingStore((state) => state.currentMetrics);
  const state = useTrainingStore((state) => state.state);

  if (!currentMetrics) return null;

  const progress = (currentMetrics.batch / currentMetrics.batches_in_epoch) * 100;

  return (
    <div className="hud">
      <div className="hud-section">
        <div className="hud-title">Training Status</div>
        <div className="hud-item">
          <span className="hud-label">State:</span>
          <span className="hud-value status">{state}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Epoch:</span>
          <span className="hud-value">{currentMetrics.epoch} / 5</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Batch:</span>
          <span className="hud-value">
            {currentMetrics.batch} / {currentMetrics.batches_in_epoch}
          </span>
        </div>
        <div className="hud-progress">
          <div className="hud-progress-bar" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="hud-section">
        <div className="hud-title">Metrics</div>
        <div className="hud-item">
          <span className="hud-label">Loss:</span>
          <span className="hud-value metric">{currentMetrics.loss.toFixed(4)}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Δ Loss:</span>
          <span
            className={`hud-value metric ${currentMetrics.loss_delta < 0 ? 'positive' : 'negative'}`}
          >
            {currentMetrics.loss_delta > 0 ? '+' : ''}
            {currentMetrics.loss_delta.toFixed(4)}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Grad Norm:</span>
          <span className="hud-value metric">{currentMetrics.grad_norm.toFixed(3)}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Weight Var:</span>
          <span className="hud-value metric">{currentMetrics.weight_var.toFixed(5)}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Images/s:</span>
          <span className="hud-value metric">{currentMetrics.images_per_sec.toFixed(1)}</span>
        </div>
      </div>

      <div className="hud-section">
        <div className="hud-title">Attention</div>
        <div className="hud-item">
          <span className="hud-label">Face:</span>
          <span className="hud-value">{(currentMetrics.attention_stats.face * 100).toFixed(1)}%</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Torso:</span>
          <span className="hud-value">{(currentMetrics.attention_stats.torso * 100).toFixed(1)}%</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Limbs:</span>
          <span className="hud-value">{(currentMetrics.attention_stats.limbs * 100).toFixed(1)}%</span>
        </div>
      </div>
    </div>
  );
}

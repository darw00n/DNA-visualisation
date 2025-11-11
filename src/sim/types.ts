/**
 * Core types for the training metrics simulation
 */

export interface AttentionStats {
  face: number;
  torso: number;
  limbs: number;
  background: number;
}

export interface TrainingMetrics {
  t: number; // timestamp
  epoch: number; // 1-5
  batch: number;
  batches_in_epoch: number;
  loss: number;
  loss_delta: number;
  grad_norm: number;
  weight_var: number;
  images_per_sec: number;
  attention_stats: AttentionStats;
}

export interface SimulationConfig {
  totalEpochs: number;
  batchesPerEpoch: number;
  baseInterval: number; // ms between events
  speedMultiplier: number; // 0.5, 1, 2
}

export type SimulationState = 'idle' | 'running' | 'paused' | 'completed';

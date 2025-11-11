/**
 * Metrics simulation for 5-epoch LoRA training run
 *
 * Rules:
 * - 5 epochs total, each with 30-60 batches (configurable)
 * - loss trends downward; loss_delta small negative on average
 * - grad_norm higher early, dampens later
 * - weight_var decreases over time (stabilization)
 * - images_per_sec stable to slightly increasing
 * - attention_stats gradually shift toward face by epoch 4-5
 */

import type { TrainingMetrics, AttentionStats } from './types';
import { clamp } from '../utils/clamp';

export class MetricsGenerator {
  private currentEpoch = 1;
  private currentBatch = 0;
  private batchesPerEpoch: number;
  private totalEpochs = 5;

  // State tracking for realistic deltas
  private lastLoss = 0.42;

  constructor(batchesPerEpoch = 45) {
    this.batchesPerEpoch = batchesPerEpoch;
  }

  /**
   * Generate the next training metric event
   */
  next(): TrainingMetrics | null {
    if (this.currentEpoch > this.totalEpochs) {
      return null; // Training complete
    }

    // Progress through training: 0 (start) to 1 (end)
    const overallProgress =
      (this.currentEpoch - 1 + this.currentBatch / this.batchesPerEpoch) / this.totalEpochs;

    // Generate loss with downward trend and some noise
    const baseLoss = 0.42 - overallProgress * 0.38; // 0.42 → 0.04
    const noise = (Math.random() - 0.5) * 0.02;
    const loss = clamp(baseLoss + noise, 0.01, 0.5);
    const loss_delta = loss - this.lastLoss;

    // Gradient norm: high early, dampens later
    const baseGradNorm = 3.2 - overallProgress * 2.5; // 3.2 → 0.7
    const gradNoise = (Math.random() - 0.5) * 0.3;
    const grad_norm = clamp(baseGradNorm + gradNoise, 0.3, 4.0);

    // Weight variance: decreases as training stabilizes
    const baseWeightVar = 0.012 - overallProgress * 0.01; // 0.012 → 0.002
    const weightNoise = (Math.random() - 0.5) * 0.0005;
    const weight_var = clamp(baseWeightVar + weightNoise, 0.001, 0.02);

    // Images per second: stable with slight increase
    const baseImagesPerSec = 25 + overallProgress * 5; // 25 → 30
    const throughputNoise = (Math.random() - 0.5) * 2;
    const images_per_sec = clamp(baseImagesPerSec + throughputNoise, 20, 35);

    // Attention stats: shift toward face in later epochs
    const attention_stats = this.generateAttentionStats(overallProgress);

    // Update state
    this.lastLoss = loss;

    const metrics: TrainingMetrics = {
      t: Date.now(),
      epoch: this.currentEpoch,
      batch: this.currentBatch,
      batches_in_epoch: this.batchesPerEpoch,
      loss,
      loss_delta,
      grad_norm,
      weight_var,
      images_per_sec,
      attention_stats,
    };

    // Advance batch/epoch
    this.currentBatch++;
    if (this.currentBatch >= this.batchesPerEpoch) {
      this.currentBatch = 0;
      this.currentEpoch++;
    }

    return metrics;
  }

  /**
   * Generate attention statistics with progressive shift to face
   */
  private generateAttentionStats(progress: number): AttentionStats {
    // Early epochs: distributed attention
    // Later epochs: concentrated on face

    const faceBase = 0.25 + progress * 0.55; // 0.25 → 0.80
    const torsoBase = 0.30 - progress * 0.15; // 0.30 → 0.15
    const limbsBase = 0.25 - progress * 0.15; // 0.25 → 0.10
    const bgBase = 0.20 - progress * 0.15; // 0.20 → 0.05

    // Add some noise and normalize
    const face = faceBase + (Math.random() - 0.5) * 0.05;
    const torso = torsoBase + (Math.random() - 0.5) * 0.03;
    const limbs = limbsBase + (Math.random() - 0.5) * 0.03;
    const background = bgBase + (Math.random() - 0.5) * 0.02;

    // Normalize to sum to ~1.0
    const total = face + torso + limbs + background;

    return {
      face: clamp(face / total, 0, 1),
      torso: clamp(torso / total, 0, 1),
      limbs: clamp(limbs / total, 0, 1),
      background: clamp(background / total, 0, 1),
    };
  }

  /**
   * Reset the generator to start
   */
  reset(): void {
    this.currentEpoch = 1;
    this.currentBatch = 0;
    this.lastLoss = 0.42;
  }

  /**
   * Check if training is complete
   */
  isComplete(): boolean {
    return this.currentEpoch > this.totalEpochs;
  }

  /**
   * Get current progress (0-1)
   */
  getProgress(): number {
    if (this.isComplete()) return 1;
    return (this.currentEpoch - 1 + this.currentBatch / this.batchesPerEpoch) / this.totalEpochs;
  }
}

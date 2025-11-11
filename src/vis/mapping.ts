/**
 * Pure functions mapping training metrics to visual properties
 *
 * Mappings (as specified):
 * - Helix rotation speed ← images_per_sec (normalize to 0.2–1.0 rad/s)
 * - Base-pair hue ← grad_norm (low→blue, mid→cyan/green, high→orange/red)
 * - Base-pair brightness ← inverse of loss (lower loss → brighter)
 * - Helix vibration amplitude ← weight_var (stabilizes as it falls)
 * - Orbiting particle spawn rate ← batch progress (batch / batches_in_epoch)
 * - Humanoid morph strength ← attention_stats.face (0→hidden wireframe, 1→fully revealed)
 * - Neural field density ← epoch index (≥3): line segments between particle anchors
 */

import type { TrainingMetrics } from '../sim/types';
import { mapRange, clamp } from '../utils/clamp';

export interface VisualParams {
  // DNA Helix
  helixRotationSpeed: number; // rad/s
  basePairHue: number; // 0-1 (will map to 0-360 degrees)
  basePairBrightness: number; // 0-1
  helixVibrationAmplitude: number; // scale factor

  // Particles
  particleSpawnRate: number; // particles per second

  // Neural Field
  neuralFieldDensity: number; // 0-1

  // Humanoid
  humanoidMorphStrength: number; // 0-1
  humanoidOpacity: number; // 0-1

  // General
  epoch: number;
  batchProgress: number; // 0-1
}

/**
 * Map training metrics to visual parameters
 */
export function mapMetricsToVisuals(metrics: TrainingMetrics): VisualParams {
  const batchProgress = metrics.batch / metrics.batches_in_epoch;

  // Helix rotation speed: images_per_sec (20-35) → 0.2-1.0 rad/s
  const helixRotationSpeed = mapRange(metrics.images_per_sec, 20, 35, 0.2, 1.0);

  // Base-pair hue: grad_norm (0.3-4.0) → hue
  // Low gradient (0.3-1.0) → blue (0.55-0.65)
  // Mid gradient (1.0-2.0) → cyan/green (0.45-0.55)
  // High gradient (2.0-4.0) → orange/red (0.0-0.15)
  const basePairHue = calculateHueFromGradNorm(metrics.grad_norm);

  // Base-pair brightness: loss (0.01-0.5) → brightness (inversely)
  // Lower loss → higher brightness
  const basePairBrightness = mapRange(metrics.loss, 0.5, 0.01, 0.2, 1.0);

  // Helix vibration: weight_var (0.001-0.02) → amplitude
  // Higher variance → more vibration
  const helixVibrationAmplitude = mapRange(metrics.weight_var, 0.001, 0.02, 0.02, 0.15);

  // Particle spawn rate: batch progress → rate
  // More particles as batch progresses
  const particleSpawnRate = mapRange(batchProgress, 0, 1, 5, 25);

  // Neural field density: appears at epoch 3+
  // Density increases with epoch
  const neuralFieldDensity =
    metrics.epoch >= 3 ? mapRange(metrics.epoch, 3, 5, 0.2, 1.0) : 0;

  // Humanoid morph strength: attention on face
  // Only appears at epoch 4+
  const humanoidMorphStrength =
    metrics.epoch >= 4 ? clamp(metrics.attention_stats.face, 0, 1) : 0;

  // Humanoid opacity: fade in during epoch 4-5
  const humanoidOpacity =
    metrics.epoch >= 4
      ? mapRange(metrics.epoch + batchProgress, 4, 5, 0.3, 1.0)
      : 0;

  return {
    helixRotationSpeed,
    basePairHue,
    basePairBrightness,
    helixVibrationAmplitude,
    particleSpawnRate,
    neuralFieldDensity,
    humanoidMorphStrength,
    humanoidOpacity,
    epoch: metrics.epoch,
    batchProgress,
  };
}

/**
 * Calculate hue from gradient norm
 * Low gradient → blue, mid → cyan/green, high → orange/red
 */
function calculateHueFromGradNorm(gradNorm: number): number {
  // Clamp gradient norm to expected range
  const clamped = clamp(gradNorm, 0.3, 4.0);

  if (clamped <= 1.0) {
    // Low gradient: blue (0.55-0.65 in HSL color wheel)
    return mapRange(clamped, 0.3, 1.0, 0.60, 0.50);
  } else if (clamped <= 2.0) {
    // Mid gradient: cyan/green (0.40-0.50)
    return mapRange(clamped, 1.0, 2.0, 0.50, 0.35);
  } else {
    // High gradient: orange/red (0.0-0.15)
    return mapRange(clamped, 2.0, 4.0, 0.10, 0.02);
  }
}

/**
 * Get stage caption based on epoch
 */
export function getStageCaption(epoch: number): string {
  switch (epoch) {
    case 1:
      return 'Collecting neural DNA fragments...';
    case 2:
      return 'Encoding motion, light, and color patterns...';
    case 3:
      return 'Genome alignment achieved — loss stabilizing...';
    case 4:
      return 'Synthesis of identity vectors...';
    case 5:
      return 'Digital genome assembled.';
    default:
      return epoch === 0 ? 'Initializing...' : 'Complete.';
  }
}

/**
 * HSL to RGB conversion for shader use
 */
export function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h * 6) % 2) - 1));
  const m = l - c / 2;

  let r = 0,
    g = 0,
    b = 0;

  if (h < 1 / 6) {
    r = c;
    g = x;
    b = 0;
  } else if (h < 2 / 6) {
    r = x;
    g = c;
    b = 0;
  } else if (h < 3 / 6) {
    r = 0;
    g = c;
    b = x;
  } else if (h < 4 / 6) {
    r = 0;
    g = x;
    b = c;
  } else if (h < 5 / 6) {
    r = x;
    g = 0;
    b = c;
  } else {
    r = c;
    g = 0;
    b = x;
  }

  return [r + m, g + m, b + m];
}

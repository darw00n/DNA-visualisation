/**
 * Zustand store for training simulation state
 */

import { create } from 'zustand';
import type { TrainingMetrics, SimulationState } from '../sim/types';
import { MetricsGenerator } from '../sim/generateMetrics';

interface TrainingStore {
  // State
  state: SimulationState;
  currentMetrics: TrainingMetrics | null;
  metricsHistory: TrainingMetrics[];
  generator: MetricsGenerator;
  intervalId: number | null;
  speedMultiplier: number;
  baseInterval: number; // ms

  // Actions
  play: () => void;
  pause: () => void;
  reset: () => void;
  setSpeed: (multiplier: number) => void;
  tick: () => void;
}

// Initial dummy metrics
const createInitialMetrics = (): TrainingMetrics => ({
  t: Date.now(),
  epoch: 0,
  batch: 0,
  batches_in_epoch: 45,
  loss: 0.42,
  loss_delta: 0,
  grad_norm: 3.2,
  weight_var: 0.012,
  images_per_sec: 25,
  attention_stats: {
    face: 0.25,
    torso: 0.30,
    limbs: 0.25,
    background: 0.20,
  },
});

export const useTrainingStore = create<TrainingStore>((set, get) => ({
  state: 'idle',
  currentMetrics: createInitialMetrics(),
  metricsHistory: [],
  generator: new MetricsGenerator(45),
  intervalId: null,
  speedMultiplier: 1,
  baseInterval: 600, // 600ms base

  play: () => {
    const { state, intervalId, baseInterval, speedMultiplier } = get();

    // Don't start if already running
    if (state === 'running' && intervalId !== null) return;

    // Clear any existing interval
    if (intervalId !== null) {
      clearInterval(intervalId);
    }

    // Start the simulation loop
    const id = window.setInterval(() => {
      get().tick();
    }, baseInterval / speedMultiplier);

    set({ state: 'running', intervalId: id });
  },

  pause: () => {
    const { intervalId } = get();
    if (intervalId !== null) {
      clearInterval(intervalId);
    }
    set({ state: 'paused', intervalId: null });
  },

  reset: () => {
    const { intervalId } = get();
    if (intervalId !== null) {
      clearInterval(intervalId);
    }

    const newGenerator = new MetricsGenerator(45);
    set({
      state: 'idle',
      currentMetrics: createInitialMetrics(),
      metricsHistory: [],
      generator: newGenerator,
      intervalId: null,
    });
  },

  setSpeed: (multiplier: number) => {
    const { state, intervalId, baseInterval } = get();
    set({ speedMultiplier: multiplier });

    // Restart interval with new speed if currently running
    if (state === 'running' && intervalId !== null) {
      clearInterval(intervalId);
      const id = window.setInterval(() => {
        get().tick();
      }, baseInterval / multiplier);
      set({ intervalId: id });
    }
  },

  tick: () => {
    const { generator, metricsHistory } = get();
    const nextMetrics = generator.next();

    if (nextMetrics === null) {
      // Training complete
      const { intervalId } = get();
      if (intervalId !== null) {
        clearInterval(intervalId);
      }
      set({ state: 'completed', intervalId: null });
      return;
    }

    // Update state with new metrics
    const newHistory = [...metricsHistory, nextMetrics];

    // Keep only last 100 metrics in history to avoid memory bloat
    if (newHistory.length > 100) {
      newHistory.shift();
    }

    set({
      currentMetrics: nextMetrics,
      metricsHistory: newHistory,
    });
  },
}));

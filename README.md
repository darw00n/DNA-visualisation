# Digital Genome Assembly

A real-time WebGL visualization of AI model training (LoRA) represented as a DNA helix that evolves into a humanoid form across 5 training epochs. Built with React, Three.js, and react-three-fiber.

![Status](https://img.shields.io/badge/status-prototype-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![React](https://img.shields.io/badge/React-18.x-blue)

## Overview

This prototype simulates a 5-epoch LoRA training run and transforms real training metrics into stunning 3D visualizations:

- **DNA Helix**: Rotates and vibrates based on training throughput and weight variance
- **Base Pairs**: Color and brightness driven by gradient norms and loss values
- **Particle System**: Batch progress visualized as spiraling particles
- **Neural Field**: Connection network that emerges at epoch 3
- **Humanoid Avatar**: Materializes from the helix during epochs 4-5, driven by attention metrics

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Modern browser with WebGL 2.0 support

### Installation & Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The app will be available at `http://localhost:5173`

## Features

### Epoch-Driven Evolution

1. **Epoch 1 - Initialization**: Faint helix, slow rotation, low brightness
2. **Epoch 2 - Early Learning**: Base pairs light up based on gradient norms; particles orbit
3. **Epoch 3 - Stabilization**: Neural field appears; rotation stabilizes as loss drops
4. **Epoch 4 - Emergence**: Helix begins unwinding; wireframe humanoid forms
5. **Epoch 5 - Synthesis Complete**: Humanoid becomes semi-solid with breathing animation

### Visual Mappings (Metrics → Visuals)

All animations are **metrics-driven**, not arbitrary timers:

| Metric | Visual Effect |
|--------|---------------|
| `images_per_sec` (20-35) | Helix rotation speed (0.2-1.0 rad/s) |
| `grad_norm` (0.3-4.0) | Base-pair hue (blue → cyan → orange → red) |
| `loss` (0.01-0.5) | Base-pair brightness (inverse: lower loss = brighter) |
| `weight_var` (0.001-0.02) | Helix vibration amplitude |
| `batch / batches_in_epoch` | Particle spawn rate (5-25 particles/s) |
| `attention_stats.face` | Humanoid morph strength & opacity |
| `epoch` (≥3) | Neural field density |

### Controls

- **▶ Play / ⏸ Pause**: Start/stop the simulation
- **↻ Reset**: Restart from epoch 1
- **Speed**: 0.5×, 1×, 2× playback speed

### UI Components

- **HUD** (top-left): Real-time metrics display
  - Training status, epoch/batch progress
  - Loss, gradient norm, weight variance
  - Attention distribution stats

- **Caption** (top-right): Stage-based messages
  - "Collecting neural DNA fragments..."
  - "Encoding motion, light, and color patterns..."
  - "Genome alignment achieved — loss stabilizing..."
  - "Synthesis of identity vectors..."
  - "Digital genome assembled."

- **Controls** (bottom-center): Playback controls

## Project Structure

```
/src
  /sim                  # Simulation layer
    types.ts            # TypeScript interfaces
    generateMetrics.ts  # 5-epoch training metrics generator
  /state
    useTrainingStore.ts # Zustand store for global state
  /vis                  # 3D visualization components
    Scene.tsx           # Main R3F canvas + lighting
    DNAHelix.tsx        # Double helix with instanced base pairs
    BatchParticles.tsx  # GPU particle system
    NeuralField.tsx     # Dynamic connection network (epoch 3+)
    Humanoid.tsx        # Procedural humanoid figure (epoch 4+)
    mapping.ts          # Pure functions: metrics → visual params
  /components           # UI components
    HUD.tsx             # Metrics heads-up display
    Controls.tsx        # Play/pause/reset/speed controls
    Caption.tsx         # Stage captions
  /utils
    easing.ts           # Interpolation functions (lerp, smoothLerp)
    clamp.ts            # Range mapping utilities
  App.tsx               # Root component
  main.tsx              # React entry point
```

## Configuration & Tuning

### Simulation Parameters

Edit `src/sim/generateMetrics.ts`:

```typescript
// Adjust number of batches per epoch (default: 45)
const generator = new MetricsGenerator(60); // More batches = longer epochs

// Total epochs (fixed at 5 currently)
// Modify totalEpochs in MetricsGenerator class
```

### Visual Mapping Constants

Edit `src/vis/mapping.ts`:

```typescript
// Example: Adjust rotation speed range
const helixRotationSpeed = mapRange(
  metrics.images_per_sec,
  20,    // min images/s
  35,    // max images/s
  0.2,   // min rotation (rad/s)
  1.0    // max rotation (rad/s)
);

// Example: Adjust brightness sensitivity
const basePairBrightness = mapRange(
  metrics.loss,
  0.5,   // high loss (dim)
  0.01,  // low loss (bright)
  0.2,   // min brightness
  1.0    // max brightness
);
```

### Performance Knobs

Edit constants in component files:

**`DNAHelix.tsx`**:
```typescript
const BASE_PAIR_COUNT = 2000;  // Reduce for lower-end hardware
const STRAND_RADIUS = 0.08;    // Visual detail
```

**`BatchParticles.tsx`**:
```typescript
const MAX_PARTICLES = 500;      // GPU particle budget
const PARTICLE_LIFETIME = 3.0;  // seconds
```

**`NeuralField.tsx`**:
```typescript
const MAX_NODES = 50;            // Network nodes
const MAX_CONNECTIONS = 120;     // Line segments
```

**Post-processing** (`Scene.tsx`):
```typescript
// Disable bloom/vignette for performance boost
<EffectComposer>
  {/* <Bloom ... /> */}
  {/* <Vignette ... /> */}
</EffectComposer>
```

### Camera & Lighting

Edit `src/vis/Scene.tsx`:

```typescript
<PerspectiveCamera position={[0, 2, 12]} fov={50} />
<ambientLight intensity={0.3} />
<pointLight position={[10, 10, 10]} intensity={0.8} />
```

## Performance Notes

- **Target**: 60 FPS on modern hardware (tested on mid-range laptops)
- **Optimizations Applied**:
  - Instanced rendering for DNA base pairs (2000 instances)
  - GPU-based particle system with BufferGeometry
  - Smooth interpolation to avoid jitter
  - Conditional rendering (Neural field only visible epoch 3+, humanoid 4+)

**If experiencing low FPS**:
1. Reduce `BASE_PAIR_COUNT` to 1000
2. Reduce `MAX_PARTICLES` to 250
3. Disable post-processing effects
4. Lower `MAX_NODES` and `MAX_CONNECTIONS` in NeuralField

## Tech Stack

| Library | Version | Purpose |
|---------|---------|---------|
| React | 18.x | UI framework |
| TypeScript | 5.x | Type safety |
| Vite | 7.x | Build tool & dev server |
| Three.js | Latest | WebGL rendering |
| @react-three/fiber | Latest | React renderer for Three.js |
| @react-three/drei | Latest | R3F helpers (Camera, Controls) |
| @react-three/postprocessing | Latest | Bloom, Vignette effects |
| Zustand | Latest | Lightweight state management |

## Architecture Highlights

### Metrics-Driven Rendering

Unlike traditional animations with hardcoded timings, every visual change is a **pure function** of training metrics:

```typescript
// metrics → visual parameters
const visualParams = mapMetricsToVisuals(currentMetrics);

// Visual components consume params
<DNAHelix visualParams={visualParams} />
<BatchParticles visualParams={visualParams} />
```

### Smooth Interpolation

All visual transitions use exponential smoothing to prevent jitter:

```typescript
// Smoothly interpolate toward target
currentValue = smoothLerp(currentValue, targetValue, delta);
```

### Epoch-Based Conditional Rendering

Components enable/disable based on epoch:

```typescript
// Neural Field only visible at epoch 3+
const density = epoch >= 3 ? mapRange(epoch, 3, 5, 0.2, 1.0) : 0;

// Humanoid only appears epoch 4+
const opacity = epoch >= 4 ? mapRange(epoch + progress, 4, 5, 0.3, 1.0) : 0;
```

## Known Limitations

- **No Backend**: Metrics are simulated client-side (no real training logs)
- **Fixed 5 Epochs**: Hardcoded for this prototype
- **Humanoid Model**: Procedural geometry (not GLTF) for simplicity
- **No Audio**: Sonification feature not implemented (nice-to-have)

## Future Enhancements

- [ ] Load real training logs from JSON/CSV
- [ ] WebSocket support for live training monitoring
- [ ] GLTF model support with skeletal animation
- [ ] Audio sonification (pitch ~ loss delta, tempo ~ throughput)
- [ ] Recording/replay system with scrubbing
- [ ] Comparison mode (side-by-side runs)
- [ ] Light/dark theme toggle
- [ ] Debug panel (?debug=1 query param)

## Development

### Adding a New Visual Mapping

1. Add metric to `src/sim/types.ts`:
```typescript
export interface TrainingMetrics {
  // ... existing
  new_metric: number;
}
```

2. Update generator in `src/sim/generateMetrics.ts`:
```typescript
const metrics: TrainingMetrics = {
  // ... existing
  new_metric: Math.random(),
};
```

3. Add mapping in `src/vis/mapping.ts`:
```typescript
const newVisualParam = mapRange(metrics.new_metric, 0, 1, 0, 10);
```

4. Consume in component:
```typescript
// DNAHelix.tsx
const someEffect = visualParams.newVisualParam;
```

### Hot Module Replacement (HMR)

Edit any `.tsx` file and save — Vite will hot-reload instantly without losing state.

## Troubleshooting

**Black screen / nothing renders**:
- Check browser console for errors
- Ensure WebGL 2.0 is enabled: Visit `chrome://gpu`

**Low FPS / stuttering**:
- Reduce particle/instance counts (see Performance Knobs)
- Disable post-processing effects
- Close other GPU-intensive applications

**TypeScript errors**:
- Run `npm run build` to see all errors
- Ensure all dependencies are installed (`npm install`)

## License

MIT

## Credits

Built with:
- [Three.js](https://threejs.org/)
- [react-three-fiber](https://docs.pmnd.rs/react-three-fiber)
- [Zustand](https://github.com/pmndrs/zustand)

---

**Prototype Status**: ✅ Runnable | 🎨 Visually Complete | ⚡ Optimized for 60 FPS

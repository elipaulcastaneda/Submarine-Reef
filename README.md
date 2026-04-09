# Submarine Reef Explorer

An immersive first-person submarine explorer game built with Babylon.js. Dive into a realistic underwater environment and explore coral reefs, manage your submarine systems, and discover the depths of the ocean.

## Overview

Submarine Reef is a browser-based 3D exploration game featuring:
- **Fluid, realistic submarine physics** with inertia and drag
- **First-person commander's perspective** from inside the submarine
- **Exploratory gameplay** - discover coral formations and underwater terrain
- **Submarine systems simulation** - depth, heading, pitch, roll, and hull integrity
- **Realistic underwater graphics** with lighting, fog effects, and particle systems
- **Responsive controls** for intuitive submarine maneuvering

## Features

✨ **Gameplay**
- Smooth submarine movement with realistic acceleration and deceleration
- 6-degree-of-freedom controls (forward/back, up/down, roll)
- Mouse look with full 360° rotation capability
- Depth tracking and pressure simulation
- Procedurally placed coral reef structures

🎮 **Controls**
- **W/A/S/D** - Forward/Left/Backward/Right movement
- **SPACE** - Ascend (reduce depth)
- **CTRL** - Descend (increase depth)
- **Q/E** - Roll left/right
- **SHIFT** - Boost speed (1.5x multiplier)
- **MOUSE** - Look around and control heading
- **Click** - Lock/unlock pointer for mouse look

📊 **UI Systems**
- Real-time depth gauge with visual indicator
- Speed indicator in knots
- Heading display (0-360°)
- Pitch and roll angles
- Hull integrity monitor
- On-screen control help

## Getting Started

### Prerequisites

- **Node.js** (v14 or higher) - for TypeScript compilation and development server
- **npm** - comes with Node.js
- Modern web browser (Chrome, Firefox, Safari, or Edge)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/elipaulcastaneda/Submarine-Reef.git
   cd Submarine-Reef
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Compile TypeScript:
   ```bash
   npm run build
   ```

## Running the Game

### Development Mode (with auto-compilation)

```bash
npm run watch
```

Then in another terminal, start a local server:
```bash
npm run dev
```

This will automatically open the game in your default browser at `http://localhost:8000`

### Play Directly

After running `npm run build`, you can open `index.html` directly in your browser, or serve it with your preferred HTTP server.

## Project Structure

```
Submarine-Reef/
├── index.html              # Main HTML entry point with UI styling
├── package.json            # Project dependencies and scripts
├── tsconfig.json           # TypeScript configuration
├── README.md               # This file
├── .gitignore              # Git ignore file
└── src/                    # TypeScript source files
    ├── main.ts             # Entry point and initialization
    ├── game.ts             # Main game loop and engine management
    ├── submarine.ts        # Submarine controller and physics
    └── scene.ts            # Ocean environment and graphics
```

## Technical Details

### Built With

- **Babylon.js 7.0** - 3D graphics engine
- **TypeScript 5.0** - Programming language
- **Node.js** - Build and development tools

### Game Architecture

**Submarine Physics**
- Velocity-based movement with realistic drag (95% per frame)
- Separate angular velocities for pitch, roll, and yaw
- Acceleration/deceleration for smooth control response
- Quaternion-based rotation system for gimbal-lock prevention

**Scene Management**
- Underwater lighting with hemispherical ambient light
- Directional "sun" light for depth effect
- Linear fog for underwater atmosphere
- Dynamic bubble particle system
- Procedurally generated coral structures

**Input System**
- Pointer lock for immersive mouse control
- Key state tracking for smooth input response
- Delta movement calculation for frame-rate independent gameplay

### Depth and Boundaries

- **Depth Range**: 0 m (surface) to 1000 m (maximum depth)
- **Exploration Area**: 500 m radius horizontal boundary (wraps around)
- **Collision Detection**: Ground at -1000m depth prevents falling through

## Future Enhancement Ideas

🎯 Planned Features
- [ ] Marine life encounters (fish, sharks, intelligent AI)
- [ ] Wreck exploration with loot collection
- [ ] Multi-player support
- [ ] Equipment loadouts (cameras, sonar, tools)
- [ ] Dynamic weather and visibility systems
- [ ] Submarine upgrades and progression
- [ ] Mission-based gameplay
- [ ] Detailed interior submarine view
- [ ] Communication systems
- [ ] Environmental hazards (thermal vents, pressure increases)

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Performance Tips

- The game targets 60 FPS on modern hardware
- Reduce view distance by adjusting fog values if needed
- Lower particle count in `oceanScene.addParticles()` for lower-end systems
- Use Chrome/Firefox for best performance

## Known Limitations

⚠️ Current Version
- Single-player only
- Limited marine life (no AI creatures yet)
- Simple geometric coral structures
- No sound/audio system
- No save/load functionality

## License

This project is licensed under the MIT License - see LICENSE file for details.

## Contact & Support

For questions, suggestions, or bug reports, please open an issue on GitHub or contact the project maintainers.

## Acknowledgments

- Babylon.js community for excellent documentation
- Inspiration from classic submarine simulation games
- Marine biology research for realistic ocean parameters

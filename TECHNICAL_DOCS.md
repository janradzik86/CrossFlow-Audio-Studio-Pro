# TECHNICAL DOCUMENTATION — CROSSFLOW AUDIO STUDIO PRO

## Architecture
- **Backend (`crossflow-studio/server/`):** Node.js 20 + Express serving REST APIs and static assets on `0.0.0.0:3000`.
- **32-bit Float DSP Engine (`server/dspEngine.js`):** Pure-JS IEEE 754 32-bit float synthesis, music theory engine (8 scales, 22 genre profiles, Genre Fusion), ITU-R BS.1770 LUFS approximation, True Peak, RMS, Stereo Correlation, Mono Compatibility, Mid/Side + frequency-band 4-stem separation, and IEEE Float WAV encoder.
- **Real-Time Browser Audio (`public/audioEngine.js`):** Web Audio API 32-bit float graph: `BufferSource -> 10x BiquadFilterNode (EQ) -> DynamicsCompressorNode -> Parallel Delay/Spatial Bus -> MasterGain -> AnalyserNode (FFT) -> AudioDestination`.
- **3D Visuals (`public/visuals3d.js`):** 60 FPS perspective 3D holographic ribbon + particle field synchronized to `AnalyserNode.getByteFrequencyData()`.
- **Cloud AI Orchestrator (`server/aiOrchestrator.js`):** 15-platform registry with live `/models` discovery, capability-scored task routing, and automatic 429/402/503 checkpointing & failover.

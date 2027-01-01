# Wuzhu Interactive Physics & Math Labs

**Live Playground:** [https://wuzhu2026.github.io/](https://wuzhu2026.github.io/)  
**Classroom Physics Collection:** [https://wuzhu2026.github.io/physics.html](https://wuzhu2026.github.io/physics.html)

A collection of **101 zero-dependency, single-file browser simulations** covering classical mechanics, electromagnetism, relativity, optics, thermodynamics, acoustics, and algorithms. Every simulation runs directly in any modern browser (desktop or mobile) with no build step, no external CDN dependencies, and full offline support.

## Highlights

- **Single-file & offline-ready**: Each lab is a self-contained HTML file using native HTML5 Canvas / WebGL / Web Audio APIs.
- **Interactive parameter exploration**: Real-time sliders, phase plots, and direct manipulation designed for visual intuition rather than static formulas.
- **Mobile-first**: Built to work smoothly on both desktop and touchscreens.

## Selected Simulations

### Classical Mechanics & Electromagnetism (`/p/01/` – `/p/14/`)
- [Physics Labs Index](https://wuzhu2026.github.io/physics.html) — 14 interactive classroom models including projectile motion, circular motion, electromagnetic induction, charged particles in magnetic fields, LC oscillations, and self-inductance flash-back (`p/14/`).

### Relativity, Thermodynamics & Complex Systems (`/s/`)
- [Why Relativity Squeezes Instead of Rotates (`/s/59/`)](https://wuzhu2026.github.io/s/59/) — Interactive Minkowski spacetime diagram comparing Lorentz hyperbolic transformations (invariant 45° light cone, `det Λ = 1`) against rigid rotation.
- [Closed-Universe Twin Paradox Cylinder (`/s/57/`)](https://wuzhu2026.github.io/s/57/) — 3D cylindrical spacetime visualization of global simultaneity helices without acceleration turnaround.
- [Life Feeds on Negentropy (`/s/60/`)](https://wuzhu2026.github.io/s/60/) — 5772 K solar visible photons splitting into ~20× 288 K infrared photons with real-time Planck blackbody spectra and cosmic oven slider.
- [DX7 FM Synthesis & Kepler Orbit Equivalence (`/s/42/`)](https://wuzhu2026.github.io/s/42/) — Interactive Bessel sideband & orbital mechanics visualizer.
- [Anchorsort In-Place Stable Merge (`/s/61/`)](https://wuzhu2026.github.io/s/61/) — Visual step-through of cycle permutation and circular buffer tracking in <100 lines.

## Local Usage

Clone the repository and open any `index.html` directly in your browser, or serve locally:

```bash
git clone --depth 1 https://github.com/wuzhu2026/wuzhu2026.github.io.git
cd wuzhu2026.github.io
python3 -m http.server 8000
```

---

## 中文简介

**无住（Wuzhu）交互式物理与算法实验站**：收录 101 个单文件、零外部依赖、原生浏览器离线可运行的交互可视化实验（涵盖高中物理力学/电磁学、狭义/广义相对论、热力学负熵、声学与经典算法），支持手机与桌面端零门槛直接交互体验。

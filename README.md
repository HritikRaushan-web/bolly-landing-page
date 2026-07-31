# 🧴 Bolly - 3D Interactive Clarifying Shampoo Landing Page

[![Vercel Deployment](https://img.shields.io/badge/Vercel-Deployed-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://bolly-landing-page-ten.vercel.app)
[![Three.js](https://img.shields.io/badge/Three.js-r128-black?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![JavaScript](https://img.shields.io/badge/ES6+-JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![CSS3](https://img.shields.io/badge/CSS3-Vanilla_Design_System-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://www.w3.org/TR/css-2023/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

An ultra-premium, interactive 3D product showcase and landing page for **Bolly Clarifying Shampoo**, engineered with **Three.js (WebGL)**, **Vanilla ES6+ JavaScript**, **Procedural Canvas Texturing**, and modern **CSS Glassmorphism**.

---

## 📑 Table of Contents

- [✨ Features](#-features)
- [🛠️ Tech Stack](#️-tech-stack)
- [🏛️ High-Level Architecture (HLD)](#️-high-level-architecture-hld)
- [⚙️ Low-Level Design (LLD)](#️-low-level-design-lld)
  - [1. 3D Scene & Rendering Engine Pipeline](#1-3d-scene--rendering-engine-pipeline)
  - [2. Procedural Label Texture Generator](#2-procedural-label-texture-generator)
  - [3. Inertia Physics & Interactive Pointer Engine](#3-inertia-physics--interactive-pointer-engine)
- [📁 Directory Structure](#-directory-structure)
- [🚀 Quick Start & Local Setup](#-quick-start--local-setup)
- [🌐 Deployment (Vercel Edge)](#-deployment-vercel-edge)
- [📄 License](#-license)

---

## ✨ Features

- **360° Interactive 3D Product Viewer**: Smooth drag-to-rotate interaction powered by inertia physics and pointer events.
- **Procedural 2D Texture Engine**: Dynamically draws high-resolution 1024x1024 branding graphics directly onto a 2D HTML5 canvas mapped to 3D materials.
- **Studio-Grade 6-Point Lighting System**: Key light (shadow casting), Fill light, Rim light (purple glow), Bounce light (lime accent), Ambient light, and Specular highlight point lights.
- **Realistic Shader Mapping**: `MeshPhysicalMaterial` and `MeshStandardMaterial` for realistic plastic gloss, reflectivity, and depth.
- **Harmonic Passive Floating Motion**: Continuous micro-animations using trigonometric sine functions when idle.
- **Responsive & Glassmorphic UI**: Custom CSS design system with HSL color tokens, glassmorphism containers, and typography from Google Fonts (*Plus Jakarta Sans* & *Playfair Display*).
- **Zero-Dependency Development Server**: Lightweight Node.js HTTP dev server (`server.dev.js`) included for instant local preview.

---

## 🛠️ Tech Stack

### Core Technologies
- **WebGL / 3D Engine**: [Three.js (r128)](https://threejs.org/)
- **Frontend Logic**: Vanilla JavaScript (ES6+ Object-Oriented Architecture)
- **Markup & Layout**: HTML5 (Semantic & Accessible Structure)
- **Styling & Aesthetics**: Vanilla CSS3 (CSS Variables, Flexbox, Grid, Glassmorphism, Keyframe Animations)
- **Fonts**: Google Fonts (`Plus Jakarta Sans`, `Playfair Display`)

### Infrastructure & Deployment
- **Local Dev Server**: Node.js `http` & `fs` core modules
- **Edge Deployment**: Vercel Static Hosting (`@vercel/static`)

---

## 🏛️ High-Level Architecture (HLD)

The application architecture is strictly modularized into three main layers: **Client Presentation Layer**, **3D Graphics Engine Layer**, and **Deployment / Edge CDN Layer**.

```mermaid
graph TD
    subgraph Client Browser
        A[HTML5 Web Page - index.html] --> B[CSS3 Styling System - styles.css]
        A --> C[Three.js Viewport Container - #canvas-container]
    end

    subgraph 3D Graphics Engine - main.js
        C --> D[BottleViewer Controller]
        D --> E[Three.js Scene & Camera]
        D --> F[WebGLRenderer & ACESFilmic Tone Mapper]
        D --> G[Procedural Canvas Texture Engine]
        D --> H[6-Point Studio Lighting System]
        D --> I[Pointer & Inertia Physics Event Engine]
    end

    subgraph Production Hosting Layer
        J[Vercel Edge Global CDN] -->|Serves Static Assets| Client Browser
    end
```

### Architectural Flow:
1. **Document Lifecycle**: `index.html` loads external dependencies (Three.js r128 via CDN) and initializes DOM structures.
2. **Engine Instantiation**: `main.js` instantiates the `BottleViewer` class targeting `#canvas-container`.
3. **Texture Generation**: `createLabelTexture()` generates a 1024x1024 canvas in memory, drawing brand vectors and text.
4. **Scene Assembly**: 3D meshes (bottle body, cap, pump nozzle, dynamically textured label) are constructed and lit by 6 light sources.
5. **Render Loop**: The requestAnimationFrame loop computes inertia physics, auto-rotation, harmonic float, and renders WebGL frames at up to 60/120 FPS.

---

## ⚙️ Low-Level Design (LLD)

### 1. 3D Scene & Rendering Engine Pipeline

The `BottleViewer` class handles all WebGL operations:

```mermaid
classDiagram
    class BottleViewer {
        +HTMLElement container
        +THREE.Scene scene
        +THREE.PerspectiveCamera camera
        +THREE.WebGLRenderer renderer
        +THREE.Group bottleGroup
        +THREE.Mesh bottleBody
        +THREE.Mesh labelMesh
        +Boolean isDragging
        +Object previousMousePosition
        +Number currentRotationY
        +Number targetRotationY
        +Number currentRotationX
        +Number targetRotationX
        +Number rotationDamping
        +Number dragSensitivity
        +init()
        +setupScene()
        +setupCamera()
        +setupRenderer()
        +setupLights()
        +createLabelTexture() CanvasTexture
        +buildBottle(labelTexture)
        +setupEvents()
        +animate(timestamp)
    }
```

#### Key Technical Parameters:
- **Tone Mapping**: `THREE.ACESFilmicToneMapping` with exposure tuned to `1.1`.
- **Shadow Mapping**: `THREE.PCFSoftShadowMap` with 1024x1024 depth texture maps.
- **Lighting Rig**:
  - `AmbientLight` (Intensity: `0.6`)
  - `DirectionalLight` Key Light (`#ffffff`, Intensity: `1.2`, Position: `5, 6, 4`)
  - `DirectionalLight` Fill Light (`#f2e8ff`, Intensity: `0.6`, Position: `-5, 2, 2`)
  - `DirectionalLight` Rim Light (`#7b58c7`, Intensity: `1.4`, Position: `-3, 3, -4`)
  - `DirectionalLight` Bounce Light (`#d2f53c`, Intensity: `0.25`, Position: `0, -4, 2`)
  - `PointLight` Specular Highlight (`#ffffff`, Intensity: `0.8`, Position: `2.5, 0.5, 3`)

---

### 2. Procedural Label Texture Generator

Instead of relying on external static image textures, the project generates textures procedurally using the HTML5 2D Canvas API inside `createLabelTexture()`:

```js
const canvas = document.createElement('canvas');
canvas.width = 1024;
canvas.height = 1024;
const ctx = canvas.getContext('2d');

// 1. Deep Brand Fill
ctx.fillStyle = '#5c35b6';
ctx.fillRect(0, 0, 1024, 1024);

// 2. High-DPI Vector Typography & Accent Strokes
ctx.fillStyle = '#ffffff';
ctx.font = 'bold 72px "Plus Jakarta Sans"';
ctx.fillText('bolly', 512, 180);
```

**Benefits**: Zero HTTP request overhead for texture images, infinite scaling crispness, and reduced bundle size.

---

### 3. Inertia Physics & Interactive Pointer Engine

The rotation system uses continuous dampening interpolation (LERP) for smooth rotational momentum:

$$\text{currentRotationY} \mathrel{+}= (\text{targetRotationY} - \text{currentRotationY}) \times \text{rotationDamping}$$

$$\text{currentRotationX} \mathrel{+}= (\text{targetRotationX} - \text{currentRotationX}) \times \text{rotationDamping}$$

When user interaction ceases, harmonic vertical floating is calculated per frame:

$$y_{\text{float}} = \sin(\text{time} \times 1.5) \times 0.08$$

---

## 📁 Directory Structure

```
new project/
├── index.html          # Core HTML structure & Three.js CDN link
├── styles.css          # Design system tokens, glassmorphism & layouts
├── main.js             # BottleViewer class & WebGL rendering logic
├── server.dev.js       # Local Node.js static development server
├── package.json        # Project metadata & npm dev scripts
├── vercel.json         # Vercel Edge deployment & static routing config
└── README.md           # Documentation
```

---

## 🚀 Quick Start & Local Setup

### Prerequisites
- Node.js (v14+ recommended)

### 1. Clone the Repository
```bash
git clone https://github.com/HritikRaushan-web/bolly-landing-page.git
cd bolly-landing-page
```

### 2. Run Local Development Server
No external dependencies are required (`npm install` is unnecessary).

```bash
npm start
```
*or*
```bash
node server.dev.js
```

### 3. Open in Browser
Navigate to `http://localhost:8080` to view the application live.

---

## 🌐 Deployment (Vercel Edge)

This repository is optimized for instant zero-config static hosting on Vercel.

### Vercel Deployment Configuration (`vercel.json`)
```json
{
  "version": 2,
  "builds": [
    { "src": "index.html", "use": "@vercel/static" },
    { "src": "styles.css", "use": "@vercel/static" },
    { "src": "main.js", "use": "@vercel/static" }
  ],
  "routes": [
    { "src": "/(.*)", "dest": "/$1" }
  ]
}
```

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

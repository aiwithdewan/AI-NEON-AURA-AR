# AI Neon Aura AR & Drawing Studio by Dewon Studio

A premium, interactive single-page AR experience and drawing studio that tracks your hands in real time. Built with vanilla HTML, CSS, JavaScript, and powered by Google MediaPipe Hands, it turns your physical gestures into glowing neon visual effects and mid-air artwork.

---

## 🚀 Live Demo & Hosting
Since this is a client-side application with no backend requirements, you can easily host it on **GitHub Pages**:
1. Create a new repository on GitHub.
2. Commit and push these files (`index.html`, `styles.css`, `app.js`, `README.md`).
3. Go to **Settings** > **Pages** of your repository.
4. Choose the `main`/`master` branch as the source and click **Save**.
5. Your live app will be available at `https://<your-username>.github.io/<your-repo-name>/`.

---

## 🎨 Core Features
- **Real-Time Landmark Tracking**: Detects up to 2 hands and maps 21 key coordinate joints at 60 FPS.
- **EMA Coordinate Smoothing**: Utilizes Exponential Moving Average filters with a `0.35` factor to eliminate landmark jitter, creating stable drawings and skeleton overlays.
- **Dynamic Neon Lens Flares**: Renders glowing starburst light rays, neon radial halos, and lens reflection rings when making Pinch, Open Hand, or Fist gestures.
- **Neon Glowing Skeleton**: Renders futuristic, glowing lines linking hand joints, color-matched to the active theme.
- **Matrix Digital Rain**: Digital code rain streams cascade down the background, tinted to match the current theme palette.
- **Sparkler Particles**: fingertip tracking emitter that sprays custom particle trails in *Neon Aura Mode*.
- **Laser Bridge Connections**: Draws multi-hand linear gradient connections connecting matching joints across hands when two hands are detected.
- **Theme Capsules**: Instantly cycle between 5 pre-configured visual modes (Rainbow, Cyberpunk, Lava, Ocean, Galaxy).
- **Air Drawing Canvas**: Draw in mid-air using your index finger. Features smooth line rendering on a persistent canvas layer.
- **Interactive Gesture Guide**: A collapsible tutorial dropdown showing instructions for each active gesture.
- **Creative controls**:
  - Switch between `DRAW` and `ERASE` modes.
  - Choose from 7 preset neon colors or click `CUSTOM` to trigger the color picker.
  - Slider controls for brush sizes ranging from 2px to 50px.
  - Actions: `CLEAR CANVAS` and `SAVE DRAWING` (downloads a correctly mirrored PNG).
- **Mobile Friendly SaaS UI**: Fully responsive layouts optimized for tablets (<768px) and portrait mobile phones (<480px) with auto-scaling glassmorphism modules and horizontal touch theme capsules. Includes a light/dark mode switch.

---

## 🕹️ Gesture Instructions
Click the **GESTURE GUIDE** card on the left panel to toggle the interactive cheat-sheet:
- **PINCH** (Index tip + Thumb tip touching): Triggers drawing mode (when *Drawing Mode* is active).
- **OPEN PALM** (All fingers extended): Stops drawing and lets you hover around the screen without making marks.
- **TWO HANDS** (Both hands shown to camera): Connects matching fingers with neon laser bridges.
- **FIST** (Fingers closed to palm): Default neutral state.

---

## 💻 Tech Stack
- **Structure**: Semantic HTML5.
- **Styling**: Vanilla CSS3 (CSS variables, glassmorphism, flexbox/grid layouts, responsive scaling, keyframe slide-ins).
- **ML Detection**: [Google MediaPipe Hands](https://developers.google.com/mediapipe/solutions/vision/hand_landmarker) (via jsDelivr CDN).
- **Canvas Rendering**: HTML5 Canvas API (dual-layer: drawing state separate from camera state for clean saving).
- **Icons**: Text-only label styling (no icon library dependencies).

---

## 💻 How to Run Locally
1. Clone or download this folder to your machine.
2. In your terminal (within this project folder), run a local HTTP server:
   ```bash
   python -m http.server 8000
   ```
3. Open `http://localhost:8000` in Google Chrome or Microsoft Edge.
4. Allow camera permissions when prompted. Click **ENTER EXPERIENCE** and start drawing!

---

## 🔒 Privacy & Permissions
- All image processing is done **locally in your browser**.
- No camera data or personal information is sent to external servers or backends.
- Camera access is requested solely to run the MediaPipe hand tracker client-side.

*Powered by Dewon Studio*

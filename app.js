/**
 * AI Neon Aura AR & Drawing Studio
 * 
 * Main Application Script (HUD Fullscreen Version)
 * 
 * Features:
 * - Webcam fit-cover calculations & fullscreen canvas resizing
 * - Google MediaPipe Hands tracking & dynamic skeleton styling
 * - Scale-invariant gestures (Fist, Open Hand, Pinch, Neutral)
 * - Knuckle splay spread % metrics calculation
 * - Background Matrix Digital Rain Columns
 * - Fingertip Sparkler Particle System
 * - Dual-hand Laser Connection Bridges
 * - 5 Aesthetic Themes (Rainbow, Cyberpunk, Lava, Ocean, Galaxy)
 * - Enter Experience Splash transitions
 * - Drawing vs Aura Mode toggling with side-out toolbars
 */

document.addEventListener('DOMContentLoaded', () => {

  // ----------------------------------------------------
  // DOM ELEMENT REFERENCES
  // ----------------------------------------------------
  const video = document.getElementById('webcam-video');
  const outputCanvas = document.getElementById('output-canvas');
  const outputCtx = outputCanvas.getContext('2d');
  
  const landingScreen = document.getElementById('landing-screen');
  const enterBtn = document.getElementById('enter-experience-btn');
  const appViewport = document.getElementById('app-viewport');
  
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const modeSwitcherBtn = document.getElementById('mode-switcher-btn');
  const drawingPanel = document.getElementById('drawing-panel');
  
  // HUD Displays
  const handsDetectedVal = document.getElementById('hands-detected-val');
  const fpsVal = document.getElementById('fps-val');
  const gestureVal = document.getElementById('gesture-val');
  const spreadVal = document.getElementById('spread-val');
  const activeModeVal = document.getElementById('active-mode-val');
  
  // Drawing Controls
  const toolDrawBtn = document.getElementById('tool-draw-btn');
  const toolEraseBtn = document.getElementById('tool-erase-btn');
  const brushSizeSlider = document.getElementById('brush-size-slider');
  const brushSizeVal = document.getElementById('brush-size-val');
  const colorSwatches = document.querySelectorAll('.color-swatch');
  const customColorInput = document.getElementById('custom-color-input');
  const customColorWrapper = document.querySelector('.custom-color-picker-wrapper');
  const clearCanvasBtn = document.getElementById('clear-canvas-btn');
  const saveCanvasBtn = document.getElementById('save-canvas-btn');
  
  // Theme Capsules
  const capsuleBtns = document.querySelectorAll('.capsule-btn');

  // Gesture Guide Dropdown
  const gestureGuideTrigger = document.getElementById('gesture-guide-trigger');
  const gestureGuideContent = document.getElementById('gesture-guide-content');
  const guideArrow = document.getElementById('guide-arrow');

  // Camera Zoom Controls
  const cameraZoomSlider = document.getElementById('camera-zoom-slider');
  const cameraZoomVal = document.getElementById('camera-zoom-val');

  // ----------------------------------------------------
  // STATE MANAGEMENT
  // ----------------------------------------------------
  let activeMode = 'aura'; // 'aura' or 'drawing'
  let activeTheme = 'rainbow'; // 'rainbow', 'cyberpunk', 'lava', 'ocean', 'galaxy'
  let isDarkTheme = true;
  let zoomLevel = 1.0;
  
  // Emoji Rain particle system states
  let emojiParticles = [];
  const MAX_EMOJI_PARTICLES = 300;
  
  // Hand tracking smoothing states (EMA filter)
  let smoothedHands = [null, null];
  const SMOOTHING_FACTOR = 0.35;
  
  // Drawing config
  let activeTool = 'draw'; // 'draw' or 'erase'
  let brushColor = '#3b82f6';
  let brushSize = 8;
  let isDrawing = false; // True if pinching in drawing mode
  let lastIndexTip = null; // {x, y} relative to high-res canvas

  // High-resolution persistent drawing canvas
  const drawingCanvas = document.createElement('canvas');
  drawingCanvas.width = 1280;
  drawingCanvas.height = 960;
  const drawingCtx = drawingCanvas.getContext('2d');
  drawingCtx.lineCap = 'round';
  drawingCtx.lineJoin = 'round';

  // Screen Aspect sizing properties
  let aspectX = 0, aspectY = 0, aspectW = 0, aspectH = 0;

  // FPS & Performance tracking
  let lastFrameTime = performance.now();
  let fpsFrames = [];
  
  // Dynamic color state (Rainbow color loops)
  let rainbowHue = 0;

  // ----------------------------------------------------
  // GESTURE PATH INDEX ARRAYS
  // ----------------------------------------------------
  const SKELETON_PATHS = [
    [0, 1, 2, 3, 4],       // Thumb
    [0, 5, 6, 7, 8],       // Index
    [0, 9, 10, 11, 12],    // Middle
    [0, 13, 14, 15, 16],   // Ring
    [0, 17, 18, 19, 20],   // Pinky
    [5, 9, 13, 17]         // Knuckles joint
  ];

  // ----------------------------------------------------
  // 1. DIGITAL CODE MATRIX RAIN SYSTEM
  // ----------------------------------------------------
  let matrixRainDrops = [];
  const matrixGlyphs = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ$#@&%+*";

  function resizeCanvas() {
    outputCanvas.width = window.innerWidth;
    outputCanvas.height = window.innerHeight;
    initMatrixRain();
  }

  function initMatrixRain() {
    const columns = Math.ceil(outputCanvas.width / 24);
    matrixRainDrops = [];
    for (let i = 0; i < columns; i++) {
      matrixRainDrops.push({
        x: i * 24,
        y: Math.random() * -outputCanvas.height,
        speed: Math.random() * 2.5 + 1.5,
        opacity: Math.random() * 0.12 + 0.04
      });
    }
  }

  function renderMatrixRain(matrixColor) {
    outputCtx.save();
    outputCtx.font = "9px monospace";
    outputCtx.textAlign = "center";
    
    // Set custom opacity matrix drop color
    outputCtx.fillStyle = matrixColor;
    
    matrixRainDrops.forEach(drop => {
      // Pick random glyph
      const glyph = matrixGlyphs[Math.floor(Math.random() * matrixGlyphs.length)];
      
      // Draw character
      outputCtx.fillText(glyph, drop.x, drop.y);
      
      // Update drop coordinate
      drop.y += drop.speed;
      
      // Reset if drops leave viewport
      if (drop.y > outputCanvas.height && Math.random() > 0.98) {
        drop.y = Math.random() * -100;
      }
    });
    outputCtx.restore();
  }

  // ----------------------------------------------------
  // 2. FINGERTIP NEON SPARK PARTICLE ENGINE
  // ----------------------------------------------------
  let particlesList = [];
  const MAX_PARTICLES = 250;

  function spawnFingertipSparkles(x, y, themeColors) {
    // Pick a random color from theme palette
    const colors = themeColors.particleColors;
    const color = colors[Math.floor(Math.random() * colors.length)];
    
    if (particlesList.length < MAX_PARTICLES) {
      particlesList.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4 - 0.8, // Slow floating lift
        size: Math.random() * 3.5 + 1.5,
        color: color,
        life: Math.random() * 25 + 15,
        maxLife: 40
      });
    }
  }

  function renderFingertipParticles() {
    outputCtx.save();
    particlesList.forEach((p, index) => {
      p.x += p.vx;
      p.y += p.vy;
      p.life--;

      // Remove dead particles
      if (p.life <= 0) {
        particlesList.splice(index, 1);
        return;
      }

      // Draw particle circle with fading opacity
      const opacity = p.life / p.maxLife;
      outputCtx.globalAlpha = opacity;
      outputCtx.shadowBlur = 8;
      outputCtx.shadowColor = p.color;
      outputCtx.fillStyle = p.color;
      
      outputCtx.beginPath();
      outputCtx.arc(p.x, p.y, p.size, 0, 2 * Math.PI);
      outputCtx.fill();
    });
    outputCtx.restore();
  }

  // ----------------------------------------------------
  // 2A. EMOJI RAIN PARTICLE SYSTEM ENGINE
  // ----------------------------------------------------
  const HEART_EMOJIS = ['❤️', '💖', '💝', '💕', '💗', '💓', '💘'];
  const THUMBS_UP_EMOJIS = ['👍', '👍🏻', '👍🏼', '👍🏽', '👍🏾', '👍🏿'];
  const THUMBS_DOWN_EMOJIS = ['👎', '👎🏻', '👎🏼', '👎🏽', '👎🏾', '👎🏿'];

  function spawnEmojiRain(type, originX, originY) {
    if (emojiParticles.length >= MAX_EMOJI_PARTICLES) return;

    const colors = getThemeColors().particleColors;

    if (type === 'heart') {
      // 1. Rain down from the top
      emojiParticles.push({
        x: Math.random() * outputCanvas.width,
        y: -30,
        vx: (Math.random() - 0.5) * 3,
        vy: Math.random() * 10 + 20, // Much faster initial falling speed
        size: Math.random() * 24 + 16,
        char: HEART_EMOJIS[Math.floor(Math.random() * HEART_EMOJIS.length)],
        isConfetti: false,
        opacity: 1,
        angle: (Math.random() - 0.5) * 0.4,
        spin: (Math.random() - 0.5) * 0.06
      });

      // 2. Burst from hand midpoint coordinates
      if (originX !== undefined && originY !== undefined && Math.random() < 0.45) {
        emojiParticles.push({
          x: originX,
          y: originY,
          vx: (Math.random() - 0.5) * 18,
          vy: (Math.random() - 0.5) * 18 - 18, // High-speed upward burst
          size: Math.random() * 20 + 12,
          char: HEART_EMOJIS[Math.floor(Math.random() * HEART_EMOJIS.length)],
          isConfetti: false,
          opacity: 1,
          angle: (Math.random() - 0.5) * 0.4,
          spin: (Math.random() - 0.5) * 0.1
        });
      }
    } 
    else if (type === 'balloon') {
      // 1. Balloons float UP from the bottom
      emojiParticles.push({
        x: Math.random() * outputCanvas.width,
        y: outputCanvas.height + 30,
        vx: (Math.random() - 0.5) * 3,
        vy: -(Math.random() * 10 + 20), // Much faster initial rise speed
        size: Math.random() * 28 + 18,
        char: '🎈',
        isConfetti: false,
        opacity: 1,
        angle: (Math.random() - 0.5) * 0.3,
        spin: (Math.random() - 0.5) * 0.05
      });

      // 2. Burst from victory finger tip coordinates
      if (originX !== undefined && originY !== undefined && Math.random() < 0.45) {
        emojiParticles.push({
          x: originX,
          y: originY,
          vx: (Math.random() - 0.5) * 12,
          vy: -(Math.random() * 16 + 16), // High-speed rising burst
          size: Math.random() * 22 + 14,
          char: '🎈',
          isConfetti: false,
          opacity: 1,
          angle: (Math.random() - 0.5) * 0.3,
          spin: (Math.random() - 0.5) * 0.08
        });
      }
    } 
    else if (type === 'thumbsup') {
      emojiParticles.push({
        x: Math.random() * outputCanvas.width,
        y: -30,
        vx: (Math.random() - 0.5) * 2.5,
        vy: Math.random() * 10 + 20,
        size: Math.random() * 26 + 16,
        char: THUMBS_UP_EMOJIS[Math.floor(Math.random() * THUMBS_UP_EMOJIS.length)],
        isConfetti: false,
        opacity: 1,
        angle: (Math.random() - 0.5) * 0.2,
        spin: (Math.random() - 0.5) * 0.03
      });

      if (originX !== undefined && originY !== undefined && Math.random() < 0.45) {
        emojiParticles.push({
          x: originX,
          y: originY,
          vx: (Math.random() - 0.5) * 14,
          vy: (Math.random() - 0.5) * 14 - 15,
          size: Math.random() * 20 + 12,
          char: THUMBS_UP_EMOJIS[Math.floor(Math.random() * THUMBS_UP_EMOJIS.length)],
          isConfetti: false,
          opacity: 1,
          angle: (Math.random() - 0.5) * 0.2,
          spin: (Math.random() - 0.5) * 0.06
        });
      }
    } 
    else if (type === 'thumbsdown') {
      emojiParticles.push({
        x: Math.random() * outputCanvas.width,
        y: -30,
        vx: (Math.random() - 0.5) * 2.5,
        vy: Math.random() * 10 + 20,
        size: Math.random() * 26 + 16,
        char: THUMBS_DOWN_EMOJIS[Math.floor(Math.random() * THUMBS_DOWN_EMOJIS.length)],
        isConfetti: false,
        opacity: 1,
        angle: (Math.random() - 0.5) * 0.2,
        spin: (Math.random() - 0.5) * 0.03
      });

      if (originX !== undefined && originY !== undefined && Math.random() < 0.45) {
        emojiParticles.push({
          x: originX,
          y: originY,
          vx: (Math.random() - 0.5) * 14,
          vy: (Math.random() - 0.5) * 14 + 15,
          size: Math.random() * 20 + 12,
          char: THUMBS_DOWN_EMOJIS[Math.floor(Math.random() * THUMBS_DOWN_EMOJIS.length)],
          isConfetti: false,
          opacity: 1,
          angle: (Math.random() - 0.5) * 0.2,
          spin: (Math.random() - 0.5) * 0.06
        });
      }
    } 
    else if (type === 'confetti') {
      // 1. Confetti (sprinkles) falling from top
      for (let i = 0; i < 2; i++) {
        emojiParticles.push({
          x: Math.random() * outputCanvas.width,
          y: -20,
          vx: (Math.random() - 0.5) * 5,
          vy: Math.random() * 12 + 22,
          size: Math.random() * 8 + 6,
          aspect: Math.random() * 1.5 + 1.5,
          color: colors[Math.floor(Math.random() * colors.length)],
          isConfetti: true,
          opacity: 1,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.3
        });
      }

      // 2. Confetti burst from origin
      if (originX !== undefined && originY !== undefined && Math.random() < 0.5) {
        emojiParticles.push({
          x: originX,
          y: originY,
          vx: (Math.random() - 0.5) * 20,
          vy: (Math.random() - 0.5) * 20 - 18,
          size: Math.random() * 6 + 4,
          aspect: Math.random() * 1.2 + 1.5,
          color: colors[Math.floor(Math.random() * colors.length)],
          isConfetti: true,
          opacity: 1,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.4
        });
      }
    }
  }

  function renderEmojiRain() {
    outputCtx.save();
    
    for (let i = emojiParticles.length - 1; i >= 0; i--) {
      const p = emojiParticles[i];

      // Apply acceleration (Gravity for falling, Buoyancy for balloons)
      if (p.char === '🎈') {
        p.vy -= 1.5; // Accelerate upward faster (was 0.65)
        p.vy = Math.max(-55, p.vy); // Clamp max float speed (was -35)
      } else {
        p.vy += 1.8; // Accelerate downward faster (stronger gravity, was 0.85)
        p.vy = Math.min(60, p.vy); // Clamp max falling speed (was 38)
      }

      // Update positions
      p.x += p.vx;
      p.y += p.vy;
      
      // Update rotation
      if (p.angle !== undefined && p.spin !== undefined) {
        p.angle += p.spin;
      }

      // Gently sway horizontally
      if (p.char === '🎈') {
        p.vx = Math.sin(performance.now() / 300 + p.x) * 0.8;
      } else {
        p.vx += Math.sin(performance.now() / 400 + p.x) * 0.05;
        p.vx = Math.max(-4, Math.min(4, p.vx));
      }

      // Smooth edge fade (longer fade zone to clear cleanly)
      let opacity = 1.0;
      if (p.char === '🎈') {
        if (p.y < 160) {
          opacity = Math.max(0, p.y / 160);
        }
      } else {
        if (p.y > outputCanvas.height - 160) {
          opacity = Math.max(0, (outputCanvas.height - p.y) / 160);
        }
      }
      
      p.opacity = opacity;

      // Delete offscreen/faded particles
      if (p.opacity <= 0 || p.x < -100 || p.x > outputCanvas.width + 100 || p.y < -100 || p.y > outputCanvas.height + 100) {
        emojiParticles.splice(i, 1);
        continue;
      }

      outputCtx.save();
      outputCtx.globalAlpha = p.opacity;

      if (p.isConfetti) {
        outputCtx.translate(p.x, p.y);
        outputCtx.rotate(p.angle);
        
        outputCtx.shadowBlur = 10;
        outputCtx.shadowColor = p.color;
        outputCtx.fillStyle = p.color;
        
        const w = p.size;
        const h = p.size * p.aspect;
        outputCtx.fillRect(-w / 2, -h / 2, w, h);
      } else {
        outputCtx.translate(p.x, p.y);
        outputCtx.rotate(p.angle);
        
        outputCtx.font = `${p.size}px Arial`;
        outputCtx.textAlign = 'center';
        outputCtx.textBaseline = 'middle';
        
        outputCtx.fillText(p.char, 0, 0);
      }

      outputCtx.restore();
    }

    outputCtx.restore();
  }

  // ----------------------------------------------------
  // 3. CORE THEME PALETTE DEFINITIONS
  // ----------------------------------------------------
  function getThemeColors() {
    rainbowHue = (rainbowHue + 0.5) % 360;
    
    switch (activeTheme) {
      case 'cyberpunk':
        return {
          primary: '#ec4899', // Pink
          secondary: '#06b6d4', // Cyan
          glow: 'rgba(236, 72, 153, 0.7)',
          particleColors: ['#ec4899', '#06b6d4', '#8b5cf6', '#ffffff'],
          matrixColor: 'rgba(6, 182, 212, 0.08)'
        };
      case 'lava':
        return {
          primary: '#f97316', // Orange
          secondary: '#ef4444', // Red
          glow: 'rgba(249, 115, 22, 0.7)',
          particleColors: ['#ef4444', '#f97316', '#facc15', '#ffffff'],
          matrixColor: 'rgba(249, 115, 22, 0.06)'
        };
      case 'ocean':
        return {
          primary: '#06b6d4', // Cyan
          secondary: '#3b82f6', // Blue
          glow: 'rgba(6, 182, 212, 0.7)',
          particleColors: ['#3b82f6', '#06b6d4', '#0d9488', '#ffffff'],
          matrixColor: 'rgba(6, 182, 212, 0.08)'
        };
      case 'galaxy':
        return {
          primary: '#a855f7', // Violet
          secondary: '#6366f1', // Indigo
          glow: 'rgba(168, 85, 247, 0.7)',
          particleColors: ['#a855f7', '#6366f1', '#ec4899', '#ffffff'],
          matrixColor: 'rgba(168, 85, 247, 0.08)'
        };
      case 'rainbow':
      default:
        // Rotates color hues dynamically over time
        return {
          primary: `hsl(${rainbowHue}, 100%, 50%)`,
          secondary: `hsl(${(rainbowHue + 120) % 360}, 100%, 50%)`,
          glow: `hsla(${rainbowHue}, 100%, 50%, 0.7)`,
          particleColors: ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7'],
          matrixColor: `hsla(${rainbowHue}, 100%, 50%, 0.08)`
        };
    }
  }

  function mapLandmarkToCanvas(pt) {
    const videoW = video.videoWidth || 640;
    const videoH = video.videoHeight || 480;

    if (zoomLevel >= 1.0) {
      const srcW = videoW / zoomLevel;
      const srcH = videoH / zoomLevel;
      const srcX = (videoW - srcW) / 2;
      const srcY = (videoH - srcH) / 2;
      
      const mappedX = (pt.x * videoW - srcX) / srcW;
      const mappedY = (pt.y * videoH - srcY) / srcH;
      
      return {
        x: aspectX + mappedX * aspectW,
        y: aspectY + mappedY * aspectH
      };
    } else {
      const destW = aspectW * zoomLevel;
      const destH = aspectH * zoomLevel;
      const destX = aspectX + (aspectW - destW) / 2;
      const destY = aspectY + (aspectH - destH) / 2;
      
      return {
        x: destX + pt.x * destW,
        y: destY + pt.y * destH
      };
    }
  }

  function applyHardwareZoom(zoomVal) {
    if (!video.srcObject) return;
    const videoTrack = video.srcObject.getVideoTracks()[0];
    if (!videoTrack) return;
    
    if (videoTrack.getCapabilities && videoTrack.applyConstraints) {
      try {
        const capabilities = videoTrack.getCapabilities();
        if (capabilities.zoom) {
          const min = capabilities.zoom.min || 1.0;
          const max = capabilities.zoom.max || 1.0;
          const step = capabilities.zoom.step || 0.1;
          
          if (zoomVal >= 1.0) {
            const t = Math.min(1.0, (zoomVal - 1.0) / 2.0); // Map 1.0..3.0 to 0..1
            const targetZoom = min + t * (max - min);
            const roundedZoom = Math.round(targetZoom / step) * step;
            
            videoTrack.applyConstraints({
              advanced: [{ zoom: roundedZoom }]
            }).catch(e => console.warn("Failed to apply hardware zoom constraint:", e));
          } else {
            videoTrack.applyConstraints({
              advanced: [{ zoom: min }]
            }).catch(e => console.warn("Failed to reset hardware zoom constraint:", e));
          }
        }
      } catch (err) {
        console.warn("Hardware zoom detection error:", err);
      }
    }
  }

  // ----------------------------------------------------
  // GESTURE & SPLAY HEURISTICS
  // ----------------------------------------------------
  function getDistance3D(p1, p2) {
    return Math.sqrt(
      Math.pow(p1.x - p2.x, 2) +
      Math.pow(p1.y - p2.y, 2) +
      Math.pow(p1.z - p2.z, 2)
    );
  }

  function analyzeHandData(landmarks) {
    const wrist = landmarks[0];
    const thumbTip = landmarks[4];
    const indexBase = landmarks[5];
    const indexTip = landmarks[8];
    const middleBase = landmarks[9];
    const middleTip = landmarks[12];
    const ringBase = landmarks[13];
    const ringTip = landmarks[16];
    const pinkyBase = landmarks[17];
    const pinkyTip = landmarks[20];

    // Reference hand scale: wrist to middle finger knuckle
    const handScale = getDistance3D(wrist, middleBase);
    if (handScale === 0) return { gestureName: 'NONE', splayPercent: 0, isPinching: false, isVictory: false, isThumbsUp: false, isThumbsDown: false };

    // 1. Gesture Classification
    // Assess if fingers index, middle, ring, pinky are extended relative to base MCP knuckle
    const indexExt = getDistance3D(wrist, indexTip) > getDistance3D(wrist, indexBase) * 1.25;
    const middleExt = getDistance3D(wrist, middleTip) > getDistance3D(wrist, middleBase) * 1.25;
    const ringExt = getDistance3D(wrist, ringTip) > getDistance3D(wrist, ringBase) * 1.25;
    const pinkyExt = getDistance3D(wrist, pinkyTip) > getDistance3D(wrist, pinkyBase) * 1.25;

    // Pinch distance check (Index Tip to Thumb Tip normalized)
    const pinchDistance = getDistance3D(thumbTip, indexTip) / handScale;
    const isPinching = pinchDistance < 0.22;

    // New gestures heuristics
    // Victory (Peace): Index and Middle extended; Ring and Pinky folded.
    const isVictory = indexExt && middleExt && !ringExt && !pinkyExt;

    // Thumbs Up / Down: all other fingers folded, thumb extended and pointing up/down.
    const allFingersFolded = !indexExt && !middleExt && !ringExt && !pinkyExt;
    const thumbExtended = getDistance3D(thumbTip, indexBase) > handScale * 0.75;
    
    let isThumbsUp = false;
    let isThumbsDown = false;
    if (allFingersFolded && thumbExtended) {
      if (thumbTip.y < landmarks[3].y && thumbTip.y < landmarks[2].y) {
        isThumbsUp = true;
      } else if (thumbTip.y > landmarks[3].y && thumbTip.y > landmarks[2].y) {
        isThumbsDown = true;
      }
    }

    let gestureName = 'NEUTRAL';
    if (isVictory) {
      gestureName = 'VICTORY';
    } else if (isThumbsUp) {
      gestureName = 'THUMBS UP';
    } else if (isThumbsDown) {
      gestureName = 'THUMBS DOWN';
    } else if (indexExt && middleExt && ringExt && pinkyExt) {
      gestureName = 'OPEN HAND';
    } else if (!indexExt && !middleExt && !ringExt && !pinkyExt) {
      gestureName = 'FIST';
    } else if (isPinching) {
      gestureName = 'PINCH';
    }

    // 2. Knuckle Splay Spread calculation
    // Calculate cumulative distances between neighboring fingertips
    const splaySum = getDistance3D(thumbTip, indexTip) + 
                     getDistance3D(indexTip, middleTip) + 
                     getDistance3D(middleTip, ringTip) + 
                     getDistance3D(ringTip, pinkyTip);
    
    const normalizedSplay = splaySum / handScale;
    // Map fist (approx 1.0) to open hand splayed (approx 3.0) to 0% - 100%
    const splayPercent = Math.min(100, Math.max(0, Math.round(((normalizedSplay - 1.0) / 2.0) * 100)));

    return { gestureName, splayPercent, isPinching, isVictory, isThumbsUp, isThumbsDown };
  }

  // ----------------------------------------------------
  // DRAWING CANVAS LOGIC
  // ----------------------------------------------------
  function executeAirDrawing(indexTip, isPinching) {
    // Map indexTip to 1280x960 canvas coordinates
    const drawX = indexTip.x * drawingCanvas.width;
    const drawY = indexTip.y * drawingCanvas.height;

    // Toggle drawing state in drawing mode
    if (activeMode === 'drawing' && isPinching) {
      isDrawing = true;
    } else {
      isDrawing = false;
      lastIndexTip = null; // Break line path
    }

    // Paint paths if drawing is active
    if (isDrawing) {
      if (lastIndexTip !== null) {
        drawingCtx.beginPath();
        drawingCtx.moveTo(lastIndexTip.x, lastIndexTip.y);
        drawingCtx.lineTo(drawX, drawY);

        if (activeTool === 'draw') {
          drawingCtx.globalCompositeOperation = 'source-over';
          drawingCtx.strokeStyle = brushColor;
          drawingCtx.lineWidth = brushSize;
          drawingCtx.shadowBlur = 8;
          drawingCtx.shadowColor = brushColor;
        } else {
          drawingCtx.globalCompositeOperation = 'destination-out';
          drawingCtx.strokeStyle = 'rgba(0,0,0,1)';
          drawingCtx.lineWidth = brushSize * 1.5;
          drawingCtx.shadowBlur = 0;
        }
        
        drawingCtx.stroke();
      }
      lastIndexTip = { x: drawX, y: drawY };
    }
  }

  // Helper to draw a glowing high-tech neon lens flare
  function drawNeonFlare(ctx, x, y, size, primaryColor, secondaryColor, gesture) {
    ctx.save();
    
    // 1. Soft, outer glowing aura (large radial gradient)
    const auraGrad = ctx.createRadialGradient(x, y, 0, x, y, size * 2.5);
    auraGrad.addColorStop(0, primaryColor);
    auraGrad.addColorStop(0.3, primaryColor);
    auraGrad.addColorStop(0.6, secondaryColor);
    auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
    
    ctx.fillStyle = auraGrad;
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.arc(x, y, size * 2.5, 0, Math.PI * 2);
    ctx.fill();

    // 2. Intense core glow (smaller, brighter radial gradient)
    const coreGrad = ctx.createRadialGradient(x, y, 0, x, y, size * 0.7);
    coreGrad.addColorStop(0, '#ffffff');
    coreGrad.addColorStop(0.2, '#ffffff');
    coreGrad.addColorStop(0.6, primaryColor);
    coreGrad.addColorStop(1, 'rgba(0,0,0,0)');
    
    ctx.fillStyle = coreGrad;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(x, y, size * 0.7, 0, Math.PI * 2);
    ctx.fill();

    // 3. Starburst light rays (thin intersecting lines)
    ctx.strokeStyle = '#ffffff';
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 1;
    
    // Rotate rays slightly over time to make it dynamic
    const timeRotation = (performance.now() / 1500) % (Math.PI * 2);
    const rayCount = 8;
    for (let i = 0; i < rayCount; i++) {
      const angle = (i * Math.PI / (rayCount / 2)) + timeRotation;
      ctx.beginPath();
      // Alternate long and short rays
      const length = i % 2 === 0 ? size * 2.2 : size * 1.3;
      const dx = Math.cos(angle) * length;
      const dy = Math.sin(angle) * length;
      ctx.moveTo(x - dx, y - dy);
      ctx.lineTo(x + dx, y + dy);
      ctx.stroke();
    }

    // 4. Subtle orbital lens rings (classic flare rings)
    ctx.strokeStyle = secondaryColor;
    ctx.globalAlpha = 0.15;
    ctx.lineWidth = 1.5;
    
    ctx.beginPath();
    ctx.arc(x + size * 0.4, y - size * 0.4, size * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.strokeStyle = primaryColor;
    ctx.globalAlpha = 0.08;
    ctx.beginPath();
    ctx.arc(x - size * 0.8, y + size * 0.8, size * 1.2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  // ----------------------------------------------------
  // IMAGING DRAW COVER CALCULATIONS & CAMERA MERGER LOOP
  // ----------------------------------------------------
  function renderARScene(results) {
    outputCtx.clearRect(0, 0, outputCanvas.width, outputCanvas.height);

    // 1. Calculate aspect cover parameters for video stream
    const canvasW = outputCanvas.width;
    const canvasH = outputCanvas.height;
    const videoW = video.videoWidth || 640;
    const videoH = video.videoHeight || 480;

    const videoAspect = videoW / videoH;
    const canvasAspect = canvasW / canvasH;

    if (canvasAspect > videoAspect) {
      aspectW = canvasW;
      aspectH = canvasW / videoAspect;
      aspectX = 0;
      aspectY = (canvasH - aspectH) / 2;
    } else {
      aspectW = canvasH * videoAspect;
      aspectH = canvasH;
      aspectX = (canvasW - aspectW) / 2;
      aspectY = 0;
    }

    // 2. Draw mirrored background camera frame (incorporating Zoom)
    outputCtx.save();
    if (zoomLevel >= 1.0) {
      const srcW = videoW / zoomLevel;
      const srcH = videoH / zoomLevel;
      const srcX = (videoW - srcW) / 2;
      const srcY = (videoH - srcH) / 2;
      outputCtx.drawImage(video, srcX, srcY, srcW, srcH, aspectX, aspectY, aspectW, aspectH);
    } else {
      const destW = aspectW * zoomLevel;
      const destH = aspectH * zoomLevel;
      const destX = aspectX + (aspectW - destW) / 2;
      const destY = aspectY + (aspectH - destH) / 2;
      outputCtx.drawImage(video, destX, destY, destW, destH);
    }
    outputCtx.restore();

    // Get current theme parameters
    const themeColors = getThemeColors();

    // 3. Render Matrix Rain drops
    renderMatrixRain(themeColors.matrixColor);

    // 4. Render persistent drawing paths (with Zoom)
    outputCtx.save();
    if (zoomLevel >= 1.0) {
      const srcW = drawingCanvas.width / zoomLevel;
      const srcH = drawingCanvas.height / zoomLevel;
      const srcX = (drawingCanvas.width - srcW) / 2;
      const srcY = (drawingCanvas.height - srcH) / 2;
      outputCtx.drawImage(drawingCanvas, srcX, srcY, srcW, srcH, aspectX, aspectY, aspectW, aspectH);
    } else {
      const destW = aspectW * zoomLevel;
      const destH = aspectH * zoomLevel;
      const destX = aspectX + (aspectW - destW) / 2;
      const destY = aspectY + (aspectH - destH) / 2;
      outputCtx.drawImage(drawingCanvas, destX, destY, destW, destH);
    }
    outputCtx.restore();

    // 5. Draw Hand overlays if landmarks are detected
    const handsDetected = results.multiHandLandmarks ? results.multiHandLandmarks.length : 0;
    handsDetectedVal.textContent = handsDetected;
    
    // Apply Exponential Moving Average (EMA) smoothing for stable/accurate tracking
    let handsList = [];
    if (handsDetected > 0) {
      if (handsDetected === 1) {
        smoothedHands[1] = null; // Clear hand 2 state if not present
      }
      
      for (let h = 0; h < handsDetected; h++) {
        const rawHand = results.multiHandLandmarks[h];
        if (!smoothedHands[h]) {
          // Initialize smoothed points
          smoothedHands[h] = rawHand.map(pt => ({ x: pt.x, y: pt.y, z: pt.z }));
        } else {
          // Smooth 21 points with previous frame states
          for (let i = 0; i < 21; i++) {
            smoothedHands[h][i].x = SMOOTHING_FACTOR * rawHand[i].x + (1 - SMOOTHING_FACTOR) * smoothedHands[h][i].x;
            smoothedHands[h][i].y = SMOOTHING_FACTOR * rawHand[i].y + (1 - SMOOTHING_FACTOR) * smoothedHands[h][i].y;
            smoothedHands[h][i].z = SMOOTHING_FACTOR * rawHand[i].z + (1 - SMOOTHING_FACTOR) * smoothedHands[h][i].z;
          }
        }
        handsList.push(smoothedHands[h]);
      }
    } else {
      smoothedHands = [null, null];
    }
    
    if (handsDetected > 0) {
      const hand1 = handsList[0];
      const hand1Analysis = analyzeHandData(hand1);
      
      let finalGestureName = hand1Analysis.gestureName;
      spreadVal.textContent = `${hand1Analysis.splayPercent}%`;
      
      // Run air drawing coordinates calculation (uses raw coordinates on canvas scale)
      const indexTip = hand1[8];
      executeAirDrawing(indexTip, hand1Analysis.isPinching);

      // Check two-hand gestures if 2 hands detected
      let isTwoHandGestureActive = false;
      if (handsDetected >= 2) {
        const hand2 = handsList[1];
        const hand2Analysis = analyzeHandData(hand2);

        // Check Heart shape
        const indexTipDist = getDistance3D(hand1[8], hand2[8]);
        const thumbTipDist = getDistance3D(hand1[4], hand2[4]);
        const wristDist = getDistance3D(hand1[0], hand2[0]);

        if (indexTipDist < 0.12 && thumbTipDist < 0.12 && wristDist > 0.22) {
          isTwoHandGestureActive = true;
          finalGestureName = 'HEART SHAPE';
          
          const pos1_8 = mapLandmarkToCanvas(hand1[8]);
          const pos2_8 = mapLandmarkToCanvas(hand2[8]);
          const midX = (pos1_8.x + pos2_8.x) / 2;
          const midY = (pos1_8.y + pos2_8.y) / 2;
          
          spawnEmojiRain('heart', midX, midY);
        }
        // Check Double Victory
        else if (hand1Analysis.gestureName === 'VICTORY' && hand2Analysis.gestureName === 'VICTORY') {
          isTwoHandGestureActive = true;
          finalGestureName = 'DOUBLE VICTORY';
          
          const pos1_8 = mapLandmarkToCanvas(hand1[8]);
          const pos1_12 = mapLandmarkToCanvas(hand1[12]);
          const pos2_8 = mapLandmarkToCanvas(hand2[8]);
          const pos2_12 = mapLandmarkToCanvas(hand2[12]);
          
          spawnEmojiRain('confetti', (pos1_8.x + pos1_12.x) / 2, (pos1_8.y + pos1_12.y) / 2);
          spawnEmojiRain('confetti', (pos2_8.x + pos2_12.x) / 2, (pos2_8.y + pos2_12.y) / 2);
        }
      }

      // If no two-hand gesture is active, spawn emoji rains for individual hands
      if (!isTwoHandGestureActive) {
        handsList.forEach((handLandmarks) => {
          const handAnalysis = analyzeHandData(handLandmarks);
          if (handAnalysis.gestureName === 'VICTORY') {
            const pos8 = mapLandmarkToCanvas(handLandmarks[8]);
            const pos12 = mapLandmarkToCanvas(handLandmarks[12]);
            spawnEmojiRain('balloon', (pos8.x + pos12.x) / 2, (pos8.y + pos12.y) / 2);
          } else if (handAnalysis.gestureName === 'THUMBS UP') {
            const pos4 = mapLandmarkToCanvas(handLandmarks[4]);
            spawnEmojiRain('thumbsup', pos4.x, pos4.y);
          } else if (handAnalysis.gestureName === 'THUMBS DOWN') {
            const pos4 = mapLandmarkToCanvas(handLandmarks[4]);
            spawnEmojiRain('thumbsdown', pos4.x, pos4.y);
          }
        });

        if (handsDetected >= 2) {
          const hand2Analysis = analyzeHandData(handsList[1]);
          if (hand1Analysis.gestureName !== 'NEUTRAL' && hand1Analysis.gestureName !== 'NONE') {
            finalGestureName = hand1Analysis.gestureName;
          } else if (hand2Analysis.gestureName !== 'NEUTRAL' && hand2Analysis.gestureName !== 'NONE') {
            finalGestureName = hand2Analysis.gestureName;
          }
        }
      }

      gestureVal.textContent = finalGestureName;

      // Render skeletons for each detected hand
      handsList.forEach((handLandmarks) => {
        outputCtx.save();
        
        const handAnalysis = analyzeHandData(handLandmarks);
        const handGesture = handAnalysis.gestureName;
        
        // Use neon theme parameters
        outputCtx.strokeStyle = themeColors.primary;
        outputCtx.shadowColor = themeColors.glow;
        outputCtx.shadowBlur = 15;
        outputCtx.lineWidth = 4;
        outputCtx.lineCap = 'round';
        outputCtx.lineJoin = 'round';

        // Draw joint links (with Zoom mapping)
        SKELETON_PATHS.forEach(path => {
          outputCtx.beginPath();
          for (let i = 0; i < path.length; i++) {
            const pt = handLandmarks[path[i]];
            const pos = mapLandmarkToCanvas(pt);
            
            if (i === 0) outputCtx.moveTo(pos.x, pos.y);
            else outputCtx.lineTo(pos.x, pos.y);
          }
          outputCtx.stroke();
        });

        // Draw joint nodes (with Zoom mapping)
        outputCtx.fillStyle = '#ffffff';
        outputCtx.shadowBlur = 8;
        outputCtx.shadowColor = themeColors.primary;

        handLandmarks.forEach((pt, idx) => {
          const pos = mapLandmarkToCanvas(pt);
          
          if (idx === 8) {
            // Drawing pointer tip
            outputCtx.fillStyle = themeColors.primary;
            outputCtx.beginPath();
            outputCtx.arc(pos.x, pos.y, 7.5, 0, 2 * Math.PI);
            outputCtx.fill();
            
            // Emit particles at index finger tip in Aura Mode
            if (activeMode === 'aura') {
              for (let c = 0; c < 2; c++) {
                spawnFingertipSparkles(pos.x, pos.y, themeColors);
              }
            }
          } else {
            // General joints
            outputCtx.fillStyle = '#ffffff';
            outputCtx.beginPath();
            outputCtx.arc(pos.x, pos.y, 3.5, 0, 2 * Math.PI);
            outputCtx.fill();
          }

          // Emit particles from other fingertips in Aura Mode
          if (activeMode === 'aura' && (idx === 4 || idx === 12 || idx === 16 || idx === 20)) {
            spawnFingertipSparkles(pos.x, pos.y, themeColors);
          }
        });

        // Draw dynamic neon gesture flares (with Zoom mapping)
        const palmCenterPt = handLandmarks[9]; // Middle MCP joint serves as palm center
        const posPalm = mapLandmarkToCanvas(palmCenterPt);
        
        if (handGesture === 'PINCH') {
          const thumbTipPt = handLandmarks[4];
          const indexTipPt = handLandmarks[8];
          const posThumb = mapLandmarkToCanvas(thumbTipPt);
          const posIndex = mapLandmarkToCanvas(indexTipPt);
          const pinchX = (posThumb.x + posIndex.x) / 2;
          const pinchY = (posThumb.y + posIndex.y) / 2;
          drawNeonFlare(outputCtx, pinchX, pinchY, 22, themeColors.primary, themeColors.secondary, handGesture);
        } else if (handGesture === 'OPEN HAND') {
          drawNeonFlare(outputCtx, posPalm.x, posPalm.y, 36, themeColors.primary, themeColors.secondary, handGesture);
        } else if (handGesture === 'FIST') {
          drawNeonFlare(outputCtx, posPalm.x, posPalm.y, 28, themeColors.secondary, themeColors.primary, handGesture);
        }

        outputCtx.restore();
      });

      // 6. Draw Dual Hand connecting laser strings (with Zoom mapping)
      if (handsDetected >= 2) {
        const hand2 = handsList[1];
        
        outputCtx.save();
        outputCtx.lineWidth = 3;
        outputCtx.shadowBlur = 18;
        outputCtx.lineCap = 'round';

        // Connect Wrist (0) and finger tips (4, 8, 12, 16, 20)
        const connectIndices = [0, 4, 8, 12, 16, 20];
        connectIndices.forEach((idx) => {
          const ptA = hand1[idx];
          const ptB = hand2[idx];

          const posA = mapLandmarkToCanvas(ptA);
          const posB = mapLandmarkToCanvas(ptB);

          // Create neon linear gradient between points
          const laserGrad = outputCtx.createLinearGradient(posA.x, posA.y, posB.x, posB.y);
          laserGrad.addColorStop(0, themeColors.primary);
          laserGrad.addColorStop(1, themeColors.secondary);
          
          outputCtx.strokeStyle = laserGrad;
          outputCtx.shadowColor = themeColors.primary;
          
          outputCtx.beginPath();
          outputCtx.moveTo(posA.x, posA.y);
          outputCtx.lineTo(posB.x, posB.y);
          outputCtx.stroke();
        });
        
        outputCtx.restore();
      }

      // 7. Draw pointer cursor ring (in drawing mode, with Zoom mapping)
      if (activeMode === 'drawing') {
        const idxTip = hand1[8];
        const posRing = mapLandmarkToCanvas(idxTip);

        outputCtx.save();
        outputCtx.beginPath();
        const sizePreview = activeTool === 'draw' ? brushSize : brushSize * 1.5;
        outputCtx.arc(posRing.x, posRing.y, sizePreview / 2, 0, 2 * Math.PI);
        outputCtx.strokeStyle = activeTool === 'draw' ? brushColor : '#f43f5e';
        outputCtx.shadowColor = activeTool === 'draw' ? brushColor : '#f43f5e';
        outputCtx.shadowBlur = 6;
        outputCtx.lineWidth = 1.5;
        outputCtx.stroke();
        outputCtx.restore();
      }

    } else {
      gestureVal.textContent = 'NONE';
      spreadVal.textContent = '0%';
      isDrawing = false;
      lastIndexTip = null;
    }

    // 8. Render floating sparkles particles
    renderFingertipParticles();

    // 8A. Render emoji rain particles
    renderEmojiRain();

    // 9. Process and Display FPS metric
    calculateRealtimeFPS();
  }

  // Calculates real-time running frame rates
  function calculateRealtimeFPS() {
    const now = performance.now();
    const delta = now - lastFrameTime;
    lastFrameTime = now;
    
    const curFps = 1000 / delta;
    fpsFrames.push(curFps);
    if (fpsFrames.length > 20) fpsFrames.shift(); // Average over 20 frames
    
    const avgFps = fpsFrames.reduce((a, b) => a + b, 0) / fpsFrames.length;
    fpsVal.textContent = Math.round(avgFps);
  }

  // ----------------------------------------------------
  // HUD EVENT LISTENERS & SWITCHERS
  // ----------------------------------------------------
  
  // 1. Enter Experience Button (Splash Screen transition)
  enterBtn.addEventListener('click', () => {
    // Fade out splash
    landingScreen.style.opacity = '0';
    
    // Setup video camera access
    navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 640 },
        height: { ideal: 480 },
        facingMode: 'user'
      },
      audio: false
    })
    .then(stream => {
      video.srcObject = stream;
      video.addEventListener('loadedmetadata', () => {
        video.play();
        
        // Apply initial hardware zoom constraint
        applyHardwareZoom(zoomLevel);
        
        // Hide landing panel & display dashboard HUD viewport
        setTimeout(() => {
          landingScreen.classList.add('hidden');
          appViewport.classList.remove('hidden');
          resizeCanvas();
        }, 500);
        
        // Start camera loop
        requestAnimationFrame(streamCameraFrame);
      });
    })
    .catch(err => {
      console.error('Camera refusal error:', err);
      alert('Camera access is requested for tracking. Please check browser permissions, allow camera, and reload.');
    });
  });

  // 2. Light/Dark SaaS Theme Toggle
  function initThemeStyles() {
    const savedTheme = localStorage.getItem('ar-theme') || 'dark';
    if (savedTheme === 'light') {
      isDarkTheme = false;
      document.body.classList.remove('dark-theme');
      document.body.classList.add('light-theme');
      themeToggleBtn.textContent = 'DARK MODE';
    } else {
      isDarkTheme = true;
      document.body.classList.remove('light-theme');
      document.body.classList.add('dark-theme');
      themeToggleBtn.textContent = 'LIGHT MODE';
    }
  }

  themeToggleBtn.addEventListener('click', () => {
    isDarkTheme = !isDarkTheme;
    if (isDarkTheme) {
      document.body.classList.replace('light-theme', 'dark-theme');
      themeToggleBtn.textContent = 'LIGHT MODE';
      localStorage.setItem('ar-theme', 'dark');
    } else {
      document.body.classList.replace('dark-theme', 'light-theme');
      themeToggleBtn.textContent = 'DARK MODE';
      localStorage.setItem('ar-theme', 'light');
    }
  });

  // 3. Switcher mode button (Aura Mode vs Drawing Mode)
  modeSwitcherBtn.addEventListener('click', () => {
    if (activeMode === 'aura') {
      activeMode = 'drawing';
      modeSwitcherBtn.textContent = 'SWITCH TO NEON AURA';
      activeModeVal.textContent = 'DRAWING';
      drawingPanel.classList.remove('collapsed'); // Slide in drawing settings
    } else {
      activeMode = 'aura';
      modeSwitcherBtn.textContent = 'SWITCH TO DRAWING';
      activeModeVal.textContent = 'NEON AURA';
      drawingPanel.classList.add('collapsed'); // Slide out drawing settings
      isDrawing = false;
      lastIndexTip = null;
    }
  });

  // 4. Color Swatches handlers
  colorSwatches.forEach(swatch => {
    swatch.addEventListener('click', () => {
      document.querySelector('.color-swatch.active')?.classList.remove('active');
      customColorWrapper.classList.remove('active');
      
      swatch.classList.add('active');
      brushColor = swatch.getAttribute('data-color');
      
      // Auto switch back to draw mode if user is on eraser
      if (activeTool === 'erase') toolDrawBtn.click();
    });
  });

  // 5. Custom Color Input selection
  customColorInput.addEventListener('input', (e) => {
    brushColor = e.target.value;
    document.querySelector('.color-swatch.active')?.classList.remove('active');
    customColorWrapper.classList.add('active');
    if (activeTool === 'erase') toolDrawBtn.click();
  });

  customColorWrapper.addEventListener('click', (e) => {
    if (e.target !== customColorInput) customColorInput.click();
  });

  // 6. Draw vs Eraser toggles
  toolDrawBtn.addEventListener('click', () => {
    activeTool = 'draw';
    toolDrawBtn.classList.add('active-tool');
    toolEraseBtn.classList.remove('active-tool');
  });

  toolEraseBtn.addEventListener('click', () => {
    activeTool = 'erase';
    toolEraseBtn.classList.add('active-tool');
    toolDrawBtn.classList.remove('active-tool');
  });

  // 7. Slider brush sizes
  brushSizeSlider.addEventListener('input', (e) => {
    brushSize = parseInt(e.target.value);
    brushSizeVal.textContent = `${brushSize}PX`;
  });

  // 8. Actions: Clear Canvas
  clearCanvasBtn.addEventListener('click', () => {
    drawingCtx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
  });

  // 9. Actions: Save Canvas PNG (mirrored back naturally)
  saveCanvasBtn.addEventListener('click', () => {
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = drawingCanvas.width;
    tempCanvas.height = drawingCanvas.height;
    const tempCtx = tempCanvas.getContext('2d');
    
    // Mirror drawing horizontal to match onscreen viewport
    tempCtx.translate(tempCanvas.width, 0);
    tempCtx.scale(-1, 1);
    tempCtx.drawImage(drawingCanvas, 0, 0);
    
    const dataURL = tempCanvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = 'ai_hand_drawing.png';
    link.href = dataURL;
    link.click();
  });

  // 10. Theme Capsule switcher buttons
  capsuleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelector('.capsule-btn.active')?.classList.remove('active');
      btn.classList.add('active');
      activeTheme = btn.getAttribute('data-theme');
    });
  });

  // 11. Gesture Guide Dropdown Toggle
  gestureGuideTrigger.addEventListener('click', () => {
    const isCollapsed = gestureGuideContent.classList.toggle('collapsed');
    guideArrow.textContent = isCollapsed ? 'SHOW' : 'HIDE';
  });

  // 12. Camera Zoom Slider Event Handler
  cameraZoomSlider.addEventListener('input', (e) => {
    zoomLevel = parseFloat(e.target.value);
    cameraZoomVal.textContent = `${zoomLevel.toFixed(1)}X`;
    applyHardwareZoom(zoomLevel);
  });

  // ----------------------------------------------------
  // CAMERA PROCESSING FEED & INITIALIZATION
  // ----------------------------------------------------
  
  // Setup Window resize events
  window.addEventListener('resize', resizeCanvas);
  
  // Set theme details
  initThemeStyles();

  // Create MediaPipe Hands tracking wrapper
  const hands = new Hands({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
  });

  hands.setOptions({
    maxNumHands: 2, // Track up to 2 hands for connect lines (Image 4 feature)
    modelComplexity: 1,
    minDetectionConfidence: 0.75, // Increase threshold to 0.75 for highly accurate detections
    minTrackingConfidence: 0.75 // Increase threshold to 0.75 for stable/accurate tracking
  });

  hands.onResults((results) => {
    // Render final scene
    renderARScene(results);
  });

  // Camera frame streaming loop
  let sendingFrame = false;
  async function streamCameraFrame() {
    if (video.paused || video.ended) return;

    if (!sendingFrame) {
      sendingFrame = true;
      try {
        await hands.send({ image: video });
      } catch (err) {
        console.error('MediaPipe hand tracking send error:', err);
      }
      sendingFrame = false;
    }
    requestAnimationFrame(streamCameraFrame);
  }

});

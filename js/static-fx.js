// ============================================================
// REWINDTV — STATIC FX ENGINE
// Canvas-based TV static, noise, and interference effects
// ============================================================

const StaticFX = (() => {

  // ---- Active canvases ----
  let bootCanvas = null;
  let screenCanvas = null;
  let bootCtx = null;
  let screenCtx = null;
  let animFrame = null;
  let screenFrame = null;
  let isRunning = false;

  // ---- Noise pixel array (reuse for performance) ----
  let imageData = null;
  let screenImageData = null;

  // ============================================================
  // FULL-SCREEN STATIC (Boot + Channel Switch)
  // ============================================================

  function initBoot(canvasEl) {
    bootCanvas = canvasEl;
    bootCtx = canvasEl.getContext('2d', { alpha: false });
    resize(bootCanvas);
  }

  function resize(canvas) {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  // Generate one frame of white noise
  function drawNoise(ctx, canvas, intensity = 1.0) {
    const w = canvas.width;
    const h = canvas.height;

    if (!imageData || imageData.width !== w || imageData.height !== h) {
      imageData = ctx.createImageData(w, h);
    }

    const data = imageData.data;
    const len = data.length;

    for (let i = 0; i < len; i += 4) {
      const v = Math.random() * 255 * intensity | 0;
      // Add slight green phosphor tint to static
      data[i]     = v * 0.6;  // R
      data[i + 1] = v * 0.9;  // G (slightly boosted)
      data[i + 2] = v * 0.5;  // B
      data[i + 3] = 255;
    }

    ctx.putImageData(imageData, 0, 0);
  }

  // Draw VHS tracking distortion — horizontal bands
  function drawTrackingBands(ctx, canvas) {
    const w = canvas.width;
    const h = canvas.height;
    const numBands = 3 + Math.random() * 4 | 0;

    for (let b = 0; b < numBands; b++) {
      const y = Math.random() * h;
      const bandH = 4 + Math.random() * 16;
      const shift = (Math.random() - 0.5) * 40;

      ctx.save();
      ctx.globalAlpha = 0.4 + Math.random() * 0.4;
      const slice = ctx.getImageData(0, y, w, bandH);
      ctx.putImageData(slice, shift, y);
      ctx.restore();
    }
  }

  // Full screen static loop (for boot sequence)
  function startBootStatic(intensity = 1.0) {
    if (!bootCanvas || !bootCtx) return;
    isRunning = true;

    function frame() {
      if (!isRunning) return;
      resize(bootCanvas);
      drawNoise(bootCtx, bootCanvas, intensity);
      // Occasional tracking bands
      if (Math.random() < 0.15) drawTrackingBands(bootCtx, bootCanvas);
      animFrame = requestAnimationFrame(frame);
    }

    frame();
  }

  function stopBootStatic() {
    isRunning = false;
    if (animFrame) {
      cancelAnimationFrame(animFrame);
      animFrame = null;
    }
    if (bootCtx && bootCanvas) {
      bootCtx.clearRect(0, 0, bootCanvas.width, bootCanvas.height);
    }
  }

  // ============================================================
  // SCREEN STATIC (inside CRT TV screen during channel switch)
  // ============================================================

  function initScreen(canvasEl) {
    screenCanvas = canvasEl;
    screenCtx = canvasEl.getContext('2d', { alpha: false });
  }

  function startScreenStatic(duration = 600, intensity = 1.0) {
    if (!screenCanvas || !screenCtx) return;

    const start = performance.now();
    let frame_count = 0;

    function frame(now) {
      const elapsed = now - start;
      if (elapsed >= duration) {
        stopScreenStatic();
        return;
      }

      // Fade out intensity over time
      const progress = elapsed / duration;
      const currentIntensity = intensity * (1 - progress * 0.7);

      screenCanvas.width = screenCanvas.offsetWidth;
      screenCanvas.height = screenCanvas.offsetHeight;

      if (!screenImageData ||
          screenImageData.width !== screenCanvas.width ||
          screenImageData.height !== screenCanvas.height) {
        screenImageData = screenCtx.createImageData(screenCanvas.width, screenCanvas.height);
      }

      const data = screenImageData.data;
      const len = data.length;

      // Scanline-aware noise — every other row is dimmer
      const w = screenCanvas.width;
      for (let i = 0; i < len; i += 4) {
        const pixelIndex = (i / 4) | 0;
        const row = (pixelIndex / w) | 0;
        const scanlineFactor = (row % 2 === 0) ? 1.0 : 0.5;

        const v = (Math.random() * 255 * currentIntensity * scanlineFactor) | 0;
        data[i]     = v * 0.5;
        data[i + 1] = v * 0.85;
        data[i + 2] = v * 0.4;
        data[i + 3] = 255;
      }

      screenCtx.putImageData(screenImageData, 0, 0);

      // Random bright horizontal lines (interference)
      if (Math.random() < 0.3) {
        const lineY = Math.random() * screenCanvas.height;
        screenCtx.fillStyle = `rgba(180, 255, 160, ${Math.random() * 0.3})`;
        screenCtx.fillRect(0, lineY, screenCanvas.width, 2);
      }

      frame_count++;
      screenFrame = requestAnimationFrame(frame);
    }

    screenFrame = requestAnimationFrame(frame);
  }

  function stopScreenStatic() {
    if (screenFrame) {
      cancelAnimationFrame(screenFrame);
      screenFrame = null;
    }
    if (screenCtx && screenCanvas) {
      screenCtx.clearRect(0, 0, screenCanvas.width, screenCanvas.height);
    }
  }

  // ============================================================
  // INTERFERENCE LINES SWEEP (horizontal bars during channel switch)
  // ============================================================

  function createInterferenceLine(container) {
    const line = document.createElement('div');
    line.className = 'screen-sweep-line';
    line.style.top = '-10px';
    container.appendChild(line);

    // Stagger multiple lines
    const count = 2 + Math.random() * 3 | 0;
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const l = document.createElement('div');
        l.className = 'screen-sweep-line animate';
        l.style.top = (Math.random() * 30) + 'px';
        l.style.height = (2 + Math.random() * 8) + 'px';
        l.style.opacity = (0.2 + Math.random() * 0.5).toString();
        container.appendChild(l);
        setTimeout(() => l.remove(), 600);
      }, i * 80);
    }

    return line;
  }

  // ============================================================
  // VHS TRACKING LINES (Boot sequence sweep)
  // ============================================================

  function animateTrackingBars(container, count = 3) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const bar = document.createElement('div');
        bar.className = 'tracking-bar sweep';
        bar.style.top = (Math.random() * 100) + '%';
        bar.style.height = (4 + Math.random() * 10) + 'px';
        bar.style.opacity = (0.3 + Math.random() * 0.5).toString();
        container.appendChild(bar);
        setTimeout(() => bar.remove(), 1400);
      }, i * 200 + Math.random() * 100);
    }
  }

  // ============================================================
  // SIGNAL DEGRADATION (antenna click easter egg)
  // ============================================================

  let degradeActive = false;
  let degradeFrame = null;

  function startSignalDegrade(screenEl, intensity = 0.5, duration = 3000) {
    if (degradeActive) return;
    degradeActive = true;

    const start = performance.now();
    const originalFilter = screenEl.style.filter;

    function frame(now) {
      const elapsed = now - start;
      if (elapsed >= duration) {
        screenEl.style.filter = originalFilter;
        screenEl.style.transform = '';
        degradeActive = false;
        return;
      }

      const progress = elapsed / duration;
      const fade = 1 - progress;

      // Wobble effect
      const wobble = Math.sin(elapsed * 0.05) * 3 * intensity * fade;
      const bright = 0.7 + Math.random() * 0.4 * fade;

      screenEl.style.filter = `brightness(${bright}) hue-rotate(${wobble}deg)`;
      screenEl.style.transform = `perspective(600px) rotateX(0.5deg) translateX(${wobble * 0.5}px)`;

      degradeFrame = requestAnimationFrame(frame);
    }

    degradeFrame = requestAnimationFrame(frame);
  }

  // ============================================================
  // IDLE SUBTLE STATIC (very faint grain on screen when idle)
  // ============================================================

  let idleCanvas = null;
  let idleCtx = null;
  let idleFrame = null;

  function initIdleStatic(canvasEl) {
    idleCanvas = canvasEl;
    idleCtx = canvasEl.getContext('2d', { alpha: true });
  }

  function startIdleStatic() {
    if (!idleCanvas || !idleCtx) return;

    function frame() {
      idleCanvas.width = idleCanvas.offsetWidth;
      idleCanvas.height = idleCanvas.offsetHeight;

      const w = idleCanvas.width;
      const h = idleCanvas.height;
      const imgData = idleCtx.createImageData(w, h);
      const data = imgData.data;

      for (let i = 0; i < data.length; i += 4) {
        const v = Math.random() < 0.03 ? 180 : 0;
        data[i] = v * 0.5;
        data[i + 1] = v;
        data[i + 2] = v * 0.4;
        data[i + 3] = v > 0 ? 80 : 0;
      }

      idleCtx.putImageData(imgData, 0, 0);
      idleFrame = requestAnimationFrame(frame);
    }

    frame();
  }

  function stopIdleStatic() {
    if (idleFrame) {
      cancelAnimationFrame(idleFrame);
      idleFrame = null;
    }
  }

  // Public API
  return {
    initBoot,
    startBootStatic,
    stopBootStatic,
    initScreen,
    startScreenStatic,
    stopScreenStatic,
    createInterferenceLine,
    animateTrackingBars,
    startSignalDegrade,
    initIdleStatic,
    startIdleStatic,
    stopIdleStatic,
  };

})();

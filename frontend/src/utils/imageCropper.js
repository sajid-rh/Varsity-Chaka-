/**
 * Varsity Chaka - Modern Interactive Image Cropper
 * High-performance, zero-dependency HTML5 Canvas image cropper for
 * Avatars (1:1 circular/square) and Documents (ID Card, 4:3, 16:9, Freeform).
 */

const PRESETS = {
  avatar: { ratio: 1, label: "Square (1:1)", shape: "circle" },
  "id-card": { ratio: 85.6 / 53.98, label: "ID Card (85:54)", shape: "rect" },
  "4:3": { ratio: 4 / 3, label: "Standard (4:3)", shape: "rect" },
  "16:9": { ratio: 16 / 9, label: "Wide (16:9)", shape: "rect" },
  "1:1": { ratio: 1, label: "Square (1:1)", shape: "rect" },
};

/**
 * Opens an interactive image cropper modal.
 * Returns a Promise that resolves with { dataUrl, blob, file } or null if canceled.
 */
export function cropImage(fileOrUrl, options = {}) {
  return new Promise((resolve) => {
    openImageCropper({
      file: fileOrUrl,
      ...options,
      onCrop: (result) => resolve(result),
      onCancel: () => resolve(null),
    });
  });
}

export function openImageCropper({
  file,
  mode = "avatar", // "avatar" | "document"
  title = mode === "avatar" ? "Crop Profile Picture" : "Frame & Crop Document",
  subtitle = mode === "avatar"
    ? "Drag to position, scroll to zoom, and frame your photo."
    : "Straighten, rotate, and frame your document clearly.",
  defaultPreset = mode === "avatar" ? "avatar" : "id-card",
  onCrop,
  onCancel,
}) {
  // Remove any existing cropper modal
  const existingModal = document.getElementById("varsity-cropper-modal");
  if (existingModal) existingModal.remove();

  // Load image
  const img = new Image();
  img.crossOrigin = "anonymous";

  const reader = new FileReader();
  if (file instanceof Blob || file instanceof File) {
    reader.onload = (e) => {
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  } else if (typeof file === "string") {
    img.src = file;
  } else {
    console.error("Invalid file passed to imageCropper");
    if (onCancel) onCancel();
    return;
  }

  // Create Modal Element
  const modal = document.createElement("div");
  modal.id = "varsity-cropper-modal";
  modal.className = "vc-cropper-backdrop";
  modal.innerHTML = `
    <div class="vc-cropper-card" role="dialog" aria-modal="true" aria-labelledby="vc-crop-title">
      <!-- Header -->
      <div class="vc-cropper-header">
        <div class="vc-cropper-title-wrap">
          <div class="vc-cropper-badge-icon">
            ${mode === "avatar"
              ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`
              : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="M7 15h0M2 9.5h20"></path></svg>`
            }
          </div>
          <div>
            <h3 id="vc-crop-title" class="vc-cropper-title">${title}</h3>
            <p class="vc-cropper-subtitle">${subtitle}</p>
          </div>
        </div>
        <button type="button" class="vc-cropper-close-btn" id="vc-crop-close-btn" aria-label="Close"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
      </div>

      <!-- Document Presets Bar (Shown in document mode) -->
      ${mode === "document" ? `
        <div class="vc-cropper-presets-bar">
          <span class="vc-presets-label">Aspect Ratio:</span>
          <div class="vc-presets-pills">
            <button type="button" class="vc-preset-btn ${defaultPreset === 'id-card' ? 'active' : ''}" data-preset="id-card">
              ID Card
            </button>
            <button type="button" class="vc-preset-btn ${defaultPreset === '4:3' ? 'active' : ''}" data-preset="4:3">
              4:3 Standard
            </button>
            <button type="button" class="vc-preset-btn ${defaultPreset === '16:9' ? 'active' : ''}" data-preset="16:9">
              16:9 Wide
            </button>
            <button type="button" class="vc-preset-btn ${defaultPreset === '1:1' ? 'active' : ''}" data-preset="1:1">
              1:1 Square
            </button>
          </div>
        </div>
      ` : ""}

      <!-- Interactive Canvas Viewport -->
      <div class="vc-cropper-viewport" id="vc-crop-viewport">
        <canvas id="vc-crop-canvas" class="vc-cropper-canvas"></canvas>
        <div class="vc-viewport-loader" id="vc-crop-loader">
          <div class="vc-spinner"></div>
          <span>Loading image...</span>
        </div>
      </div>

      <!-- Controls Toolbar -->
      <div class="vc-cropper-toolbar">
        <!-- Zoom Controller -->
        <div class="vc-toolbar-group vc-zoom-group">
          <button type="button" class="vc-tool-btn" id="vc-zoom-out-btn" title="Zoom Out">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          </button>
          <input type="range" id="vc-zoom-slider" class="vc-zoom-slider" min="1" max="4" step="0.01" value="1" aria-label="Zoom Level">
          <button type="button" class="vc-tool-btn" id="vc-zoom-in-btn" title="Zoom In">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          </button>
        </div>

        <!-- Rotate & Reset Group -->
        <div class="vc-toolbar-group">
          <button type="button" class="vc-tool-action-btn" id="vc-rotate-btn" title="Rotate 90 degrees">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>
            <span>Rotate 90°</span>
          </button>
          <button type="button" class="vc-tool-action-btn" id="vc-reset-btn" title="Reset adjustments">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>
            <span>Reset</span>
          </button>
        </div>
      </div>

      <!-- Footer Buttons -->
      <div class="vc-cropper-footer">
        <button type="button" class="vc-btn-cancel" id="vc-crop-cancel-btn">
          Cancel
        </button>
        <button type="button" class="vc-btn-apply" id="vc-crop-apply-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
          <span>${mode === "avatar" ? "Save & Apply Avatar" : "Crop & Attach Document"}</span>
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // References
  const canvas = modal.querySelector("#vc-crop-canvas");
  const ctx = canvas.getContext("2d");
  const viewport = modal.querySelector("#vc-crop-viewport");
  const loader = modal.querySelector("#vc-crop-loader");
  const zoomSlider = modal.querySelector("#vc-zoom-slider");
  const zoomInBtn = modal.querySelector("#vc-zoom-in-btn");
  const zoomOutBtn = modal.querySelector("#vc-zoom-out-btn");
  const rotateBtn = modal.querySelector("#vc-rotate-btn");
  const resetBtn = modal.querySelector("#vc-reset-btn");
  const closeBtn = modal.querySelector("#vc-crop-close-btn");
  const cancelBtn = modal.querySelector("#vc-crop-cancel-btn");
  const applyBtn = modal.querySelector("#vc-crop-apply-btn");
  const presetBtns = modal.querySelectorAll(".vc-preset-btn");

  // State
  let currentPresetKey = mode === "avatar" ? "avatar" : defaultPreset;
  let currentPreset = PRESETS[currentPresetKey] || PRESETS.avatar;

  let baseFitScale = 1;
  let userScale = 1; // 1.0 to 4.0
  let rotation = 0; // 0, 90, 180, 270
  let offsetX = 0;
  let offsetY = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let startOffsetX = 0;
  let startOffsetY = 0;

  let viewportW = 0;
  let viewportH = 0;
  let cropW = 0;
  let cropH = 0;
  let centerX = 0;
  let centerY = 0;

  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function updateDimensions() {
    const rect = viewport.getBoundingClientRect();
    viewportW = Math.floor(rect.width) || 480;
    viewportH = Math.floor(rect.height) || 360;

    // Retina / DPI scaling
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(viewportW * dpr);
    canvas.height = Math.floor(viewportH * dpr);
    canvas.style.width = viewportW + "px";
    canvas.style.height = viewportH + "px";

    centerX = viewportW / 2;
    centerY = viewportH / 2;

    // Calculate crop boundary based on preset aspect ratio
    const margin = 28;
    const maxBoxW = viewportW - margin * 2;
    const maxBoxH = viewportH - margin * 2;

    const targetRatio = currentPreset.ratio;
    if (maxBoxW / maxBoxH > targetRatio) {
      cropH = maxBoxH;
      cropW = cropH * targetRatio;
    } else {
      cropW = maxBoxW;
      cropH = cropW / targetRatio;
    }

    if (mode === "avatar") {
      const minDim = Math.min(maxBoxW, maxBoxH, 280);
      cropW = minDim;
      cropH = minDim;
    }
  }

  function getEffectiveDimensions() {
    const isSideways = rotation === 90 || rotation === 270;
    const effectiveW = isSideways ? img.naturalHeight : img.naturalWidth;
    const effectiveH = isSideways ? img.naturalWidth : img.naturalHeight;
    return { effectiveW, effectiveH };
  }

  function calculateBaseScale() {
    const { effectiveW, effectiveH } = getEffectiveDimensions();
    if (!effectiveW || !effectiveH) return 1;
    // Cover the crop box completely
    return Math.max(cropW / effectiveW, cropH / effectiveH);
  }

  function clampOffsets() {
    const { effectiveW, effectiveH } = getEffectiveDimensions();
    const currentScale = baseFitScale * userScale;
    const renderW = effectiveW * currentScale;
    const renderH = effectiveH * currentScale;

    const maxOffsetX = Math.max(0, (renderW - cropW) / 2);
    const maxOffsetY = Math.max(0, (renderH - cropH) / 2);

    offsetX = Math.max(-maxOffsetX, Math.min(maxOffsetX, offsetX));
    offsetY = Math.max(-maxOffsetY, Math.min(maxOffsetY, offsetY));
  }

  function render() {
    // Reset transform to physical Retina pixels and clear
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewportW, viewportH);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    if (!img.complete || !img.naturalWidth) return;

    const currentScale = baseFitScale * userScale;

    // 1. Draw transformed image in full brightness & native sharpness
    ctx.save();
    ctx.translate(centerX + offsetX, centerY + offsetY);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(currentScale, currentScale);
    ctx.drawImage(
      img,
      -img.naturalWidth / 2,
      -img.naturalHeight / 2,
      img.naturalWidth,
      img.naturalHeight
    );
    ctx.restore();

    // 2. Draw Dark Scrim ONLY outside crop frame using evenodd rule (Leaves inside 100% bright & crisp!)
    ctx.save();
    ctx.fillStyle = "rgba(10, 15, 29, 0.65)";
    ctx.beginPath();
    ctx.rect(0, 0, viewportW, viewportH);
    if (currentPreset.shape === "circle") {
      ctx.arc(centerX, centerY, cropW / 2, 0, Math.PI * 2);
    } else {
      ctx.roundRect(centerX - cropW / 2, centerY - cropH / 2, cropW, cropH, 12);
    }
    ctx.fill("evenodd");
    ctx.restore();

    // 3. Draw High-Precision Viewfinder & Rule of Thirds
    ctx.save();
    const boxX = centerX - cropW / 2;
    const boxY = centerY - cropH / 2;

    if (currentPreset.shape === "circle") {
      // Circular glow guide
      ctx.beginPath();
      ctx.arc(centerX, centerY, cropW / 2, 0, Math.PI * 2);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#38b6ff";
      ctx.shadowColor = "rgba(56, 182, 255, 0.4)";
      ctx.shadowBlur = 6;
      ctx.stroke();

      // Subtle center crosshairs when dragging
      if (isDragging) {
        ctx.beginPath();
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
        ctx.moveTo(centerX - cropW / 2 + 15, centerY);
        ctx.lineTo(centerX + cropW / 2 - 15, centerY);
        ctx.moveTo(centerX, centerY - cropH / 2 + 15);
        ctx.lineTo(centerX, centerY + cropH / 2 - 15);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    } else {
      // Rounded Rectangle viewfinder
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, cropW, cropH, 12);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(56, 182, 255, 0.85)";
      ctx.stroke();

      // Rule of Thirds Grid (subtle dashed lines)
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";

      // Vertical thirds
      ctx.moveTo(boxX + cropW / 3, boxY);
      ctx.lineTo(boxX + cropW / 3, boxY + cropH);
      ctx.moveTo(boxX + (2 * cropW) / 3, boxY);
      ctx.lineTo(boxX + (2 * cropW) / 3, boxY + cropH);

      // Horizontal thirds
      ctx.moveTo(boxX, boxY + cropH / 3);
      ctx.lineTo(boxX + cropW, boxY + cropH / 3);
      ctx.moveTo(boxX, boxY + (2 * cropH) / 3);
      ctx.lineTo(boxX + cropW, boxY + (2 * cropH) / 3);
      ctx.stroke();
      ctx.setLineDash([]);

      // Corner Highlight Brackets (Camera viewfinder style)
      const bracketLen = 22;
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = "#38b6ff";

      // Top-Left
      ctx.beginPath();
      ctx.moveTo(boxX, boxY + bracketLen);
      ctx.lineTo(boxX, boxY + 6);
      ctx.quadraticCurveTo(boxX, boxY, boxX + 6, boxY);
      ctx.lineTo(boxX + bracketLen, boxY);
      ctx.stroke();

      // Top-Right
      ctx.beginPath();
      ctx.moveTo(boxX + cropW - bracketLen, boxY);
      ctx.lineTo(boxX + cropW - 6, boxY);
      ctx.quadraticCurveTo(boxX + cropW, boxY, boxX + cropW, boxY + 6);
      ctx.lineTo(boxX + cropW, boxY + bracketLen);
      ctx.stroke();

      // Bottom-Left
      ctx.beginPath();
      ctx.moveTo(boxX, boxY + cropH - bracketLen);
      ctx.lineTo(boxX, boxY + cropH - 6);
      ctx.quadraticCurveTo(boxX, boxY + cropH, boxX + 6, boxY + cropH);
      ctx.lineTo(boxX + bracketLen, boxY + cropH);
      ctx.stroke();

      // Bottom-Right
      ctx.beginPath();
      ctx.moveTo(boxX + cropW - bracketLen, boxY + cropH);
      ctx.lineTo(boxX + cropW - 6, boxY + cropH);
      ctx.quadraticCurveTo(boxX + cropW, boxY + cropH, boxX + cropW, boxY + cropH - 6);
      ctx.lineTo(boxX + cropW, boxY + cropH - bracketLen);
      ctx.stroke();
    }

    ctx.restore();
  }

  function resetAdjustments() {
    rotation = 0;
    userScale = 1;
    zoomSlider.value = "1";
    offsetX = 0;
    offsetY = 0;
    baseFitScale = calculateBaseScale();
    render();
  }

  function closeModal() {
    modal.classList.add("vc-closing");
    setTimeout(() => modal.remove(), 200);
  }

  // Generate Final Cropped Image with native sharpness
  function generateCroppedOutput() {
    const isSideways = rotation === 90 || rotation === 270;
    const currentScale = baseFitScale * userScale;

    // Determine target output resolution
    let targetW = 600;
    if (mode === "document") {
      targetW = 1280;
    }
    const targetH = Math.round(targetW / (cropW / cropH));

    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = targetW;
    exportCanvas.height = targetH;
    const eCtx = exportCanvas.getContext("2d");
    eCtx.imageSmoothingEnabled = true;
    eCtx.imageSmoothingQuality = "high";

    const exportRatio = targetW / cropW;

    eCtx.translate(targetW / 2, targetH / 2);
    eCtx.translate(offsetX * exportRatio, offsetY * exportRatio);
    eCtx.rotate((rotation * Math.PI) / 180);
    eCtx.scale(currentScale * exportRatio, currentScale * exportRatio);

    eCtx.drawImage(
      img,
      -img.naturalWidth / 2,
      -img.naturalHeight / 2,
      img.naturalWidth,
      img.naturalHeight
    );

    const quality = mode === "avatar" ? 0.9 : 0.88;
    const dataUrl = exportCanvas.toDataURL("image/jpeg", quality);

    exportCanvas.toBlob(
      (blob) => {
        const croppedFile = new File(
          [blob],
          (file && file.name ? file.name.replace(/\.[^/.]+$/, "") : "cropped") + ".jpg",
          { type: "image/jpeg", lastModified: Date.now() }
        );

        closeModal();
        if (onCrop) {
          onCrop({
            dataUrl,
            blob,
            file: croppedFile,
            width: targetW,
            height: targetH,
          });
        }
      },
      "image/jpeg",
      quality
    );
  }

  // Image Loaded Handler
  img.onload = () => {
    loader.style.display = "none";
    updateDimensions();
    baseFitScale = calculateBaseScale();
    render();
  };

  img.onerror = () => {
    loader.innerHTML = `
      <span style="color: #ef4444; font-weight: 700;">Failed to load image.</span>
      <button type="button" class="btn btn-sm btn-outline" style="margin-top: 0.5rem;" id="vc-err-close">Close</button>
    `;
    const errClose = modal.querySelector("#vc-err-close");
    if (errClose) errClose.addEventListener("click", closeModal);
  };

  // Dragging / Pan Interaction
  viewport.addEventListener("pointerdown", (e) => {
    isDragging = true;
    viewport.setPointerCapture(e.pointerId);
    viewport.classList.add("dragging");
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    startOffsetX = offsetX;
    startOffsetY = offsetY;
  });

  viewport.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    offsetX = startOffsetX + dx;
    offsetY = startOffsetY + dy;
    clampOffsets();
    render();
  });

  const stopDrag = (e) => {
    if (isDragging) {
      isDragging = false;
      viewport.classList.remove("dragging");
      try {
        viewport.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }
  };
  viewport.addEventListener("pointerup", stopDrag);
  viewport.addEventListener("pointercancel", stopDrag);

  // Mouse Wheel Zoom
  viewport.addEventListener("wheel", (e) => {
    e.preventDefault();
    const zoomDelta = e.deltaY < 0 ? 0.08 : -0.08;
    userScale = Math.max(1, Math.min(4, userScale + zoomDelta));
    zoomSlider.value = userScale.toString();
    clampOffsets();
    render();
  }, { passive: false });

  // Slider Zoom
  zoomSlider.addEventListener("input", (e) => {
    userScale = parseFloat(e.target.value);
    clampOffsets();
    render();
  });

  // Zoom Buttons
  zoomInBtn.addEventListener("click", () => {
    userScale = Math.min(4, userScale + 0.2);
    zoomSlider.value = userScale.toString();
    clampOffsets();
    render();
  });

  zoomOutBtn.addEventListener("click", () => {
    userScale = Math.max(1, userScale - 0.2);
    zoomSlider.value = userScale.toString();
    clampOffsets();
    render();
  });

  // Rotate 90°
  rotateBtn.addEventListener("click", () => {
    rotation = (rotation + 90) % 360;
    baseFitScale = calculateBaseScale();
    clampOffsets();
    render();
  });

  // Reset
  resetBtn.addEventListener("click", resetAdjustments);

  // Aspect Ratio Preset Buttons (Document Mode)
  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      presetBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentPresetKey = btn.dataset.preset;
      currentPreset = PRESETS[currentPresetKey] || PRESETS["id-card"];
      updateDimensions();
      baseFitScale = calculateBaseScale();
      clampOffsets();
      render();
    });
  });

  // Action Buttons
  closeBtn.addEventListener("click", () => {
    closeModal();
    if (onCancel) onCancel();
  });

  cancelBtn.addEventListener("click", () => {
    closeModal();
    if (onCancel) onCancel();
  });

  applyBtn.addEventListener("click", () => {
    applyBtn.disabled = true;
    applyBtn.innerHTML = `
      <div class="vc-spinner vc-spinner-sm"></div>
      <span>Processing...</span>
    `;
    generateCroppedOutput();
  });

  // Close on Escape Key
  const handleKeydown = (e) => {
    if (e.key === "Escape") {
      closeModal();
      if (onCancel) onCancel();
      window.removeEventListener("keydown", handleKeydown);
    }
  };
  window.addEventListener("keydown", handleKeydown);

  // Responsive resize
  window.addEventListener("resize", () => {
    if (!document.body.contains(modal)) return;
    updateDimensions();
    baseFitScale = calculateBaseScale();
    clampOffsets();
    render();
  });
}

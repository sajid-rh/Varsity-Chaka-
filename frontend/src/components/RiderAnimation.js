import "@lottiefiles/dotlottie-wc";
import "./RiderAnimation.css";

/**
 * RiderAnimation Component
 * Renders dotlottie motorcycle rider sliding across the welcome card.
 * - Sits behind card text and action button (z-index: 0, pointer-events: none)
 * - Autoplays once upon login, sliding across and stopping right before the action divider line
 * - Does not loop or repeat
 * - Respects prefers-reduced-motion
 */
export function renderRiderAnimation(isRiderMode = false) {
  const modeClass = isRiderMode ? "is-rider-mode" : "is-passenger-mode";
  const modeVal = isRiderMode ? "rider" : "passenger";
  return `
    <div class="dash-rider-lottie-wrap ${modeClass}" data-mode="${modeVal}" aria-hidden="true">
      <dotlottie-wc
        src="/animations/Rider.lottie"
        autoplay
        class="dash-rider-lottie-player"
      ></dotlottie-wc>
    </div>
  `;
}

let riderResizeObserver = null;

export function initRiderAnimation() {
  const card = document.querySelector(".dash-welcome-card");
  const wrap = document.querySelector(".dash-rider-lottie-wrap");
  const divider = document.querySelector(".dash-welcome-v-divider");
  const avatar = document.querySelector("#dash-avatar-trigger") || document.querySelector(".dash-avatar-wrapper");

  if (!card || !wrap) return;

  const isRiderMode = wrap.getAttribute("data-mode") === "rider" || wrap.classList.contains("is-rider-mode");

  const updatePositions = () => {
    const cardRect = card.getBoundingClientRect();
    const wrapWidth = wrap.offsetWidth || 170;
    const transparentEdgePad = Math.round(wrapWidth * 0.3);

    if (isRiderMode) {
      // Rider mode: start right at the Offer a Ride vertical divider and stop after user info block
      let startX;
      if (divider) {
        const divRect = divider.getBoundingClientRect();
        const dividerX = divRect.left - cardRect.left;
        startX = Math.round(dividerX - wrapWidth + transparentEdgePad);
      } else {
        startX = Math.round(cardRect.width - wrapWidth - 150);
      }

      if (startX > 0) {
        wrap.style.setProperty("--rider-start-x", `${startX}px`);
      } else {
        wrap.style.setProperty("--rider-start-x", "calc(100cqw - 340px)");
      }

      const infoBlock = avatar?.parentElement;
      let stopX;
      if (infoBlock) {
        const infoRect = infoBlock.getBoundingClientRect();
        const infoRightX = infoRect.right - cardRect.left;
        stopX = Math.max(10, Math.round(infoRightX - Math.round(wrapWidth * 0.24)));
      } else if (avatar) {
        const avatarRect = avatar.getBoundingClientRect();
        stopX = Math.max(10, Math.round(avatarRect.right - cardRect.left + 12));
      } else {
        stopX = 360;
      }

      if (startX > 0 && stopX > startX) {
        stopX = Math.max(10, startX - 8);
      }
      wrap.style.setProperty("--rider-stop-x", `${stopX}px`);
    } else {
      // Passenger mode: original left-to-right ride from profile icon to divider
      if (avatar) {
        const avatarRect = avatar.getBoundingClientRect();
        const avatarX = Math.max(10, Math.round(avatarRect.left - cardRect.left - 10));
        wrap.style.setProperty("--rider-start-x", `${avatarX}px`);
      } else {
        wrap.style.setProperty("--rider-start-x", "24px");
      }

      let stopX;
      if (divider) {
        const divRect = divider.getBoundingClientRect();
        const dividerX = divRect.left - cardRect.left;
        stopX = Math.round(dividerX - wrapWidth + 26);
      } else {
        stopX = Math.round(cardRect.width - wrapWidth - 180);
      }

      if (stopX > 0) {
        wrap.style.setProperty("--rider-stop-x", `${stopX}px`);
      } else {
        wrap.style.setProperty("--rider-stop-x", "calc(100cqw - 380px)");
      }
    }
  };

  updatePositions();

  const startSlide = () => {
    updatePositions();
    if (!wrap.classList.contains("is-animating")) {
      wrap.classList.add("is-animating");
    }
  };

  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(startSlide);
  } else {
    startSlide();
  }

  // Ensure dotlottie player plays only once and does not loop
  const player = wrap.querySelector("dotlottie-wc");
  if (player) {
    player.removeAttribute("loop");
    player.addEventListener("complete", () => {
      try {
        if (typeof player.pause === "function") player.pause();
      } catch (e) {}
    });
  }

  if (typeof ResizeObserver !== "undefined") {
    if (riderResizeObserver) {
      riderResizeObserver.disconnect();
    }
    riderResizeObserver = new ResizeObserver(() => {
      updatePositions();
    });
    riderResizeObserver.observe(card);
  }
}

export function destroyRiderAnimation() {
  if (riderResizeObserver) {
    riderResizeObserver.disconnect();
    riderResizeObserver = null;
  }
}


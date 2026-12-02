import { fetchWithAuth, setAuth, getUser } from "./auth.js";
import { showToast } from "./toast.js";
import { cropImage } from "./imageCropper.js";

/**
 * Resizes an image file using an offscreen canvas to create an optimized avatar data URI.
 */
function compressImage(file, maxDimension = 240, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Maintain aspect ratio and crop to center square
        const minSide = Math.min(width, height);
        const startX = (width - minSide) / 2;
        const startY = (height - minSide) / 2;

        const canvas = document.createElement("canvas");
        canvas.width = maxDimension;
        canvas.height = maxDimension;
        const ctx = canvas.getContext("2d");
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";

        ctx.drawImage(
          img,
          startX,
          startY,
          minSide,
          minSide,
          0,
          0,
          maxDimension,
          maxDimension
        );

        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Attaches a gallery/file upload trigger to any avatar container element.
 * Works universally for Passenger, Rider, and Super Admin.
 */
export function setupAvatarUpload({
  containerEl,
  fileInputEl,
  imgTargetEl,
  onSuccess,
}) {
  if (!containerEl || !fileInputEl) return;

  containerEl.style.cursor = "pointer";

  containerEl.addEventListener("click", () => {
    fileInputEl.click();
  });

  fileInputEl.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please choose an image file (PNG, JPG, WEBP)", "error");
      fileInputEl.value = "";
      return;
    }

    try {
      // 1. Open Modern Interactive Avatar Cropper (1:1 with circular preview guide)
      const cropResult = await cropImage(file, {
        mode: "avatar",
        title: "Crop Profile Picture",
        subtitle: "Drag to center your face, scroll to zoom, and frame your avatar.",
      });

      // If user canceled the cropper dialog, abort cleanly
      if (!cropResult) {
        fileInputEl.value = "";
        return;
      }

      showToast("Uploading profile picture...", "info", 1500);
      const base64Avatar = cropResult.dataUrl;

      const res = await fetchWithAuth("/api/v1/users/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile_photo: base64Avatar }),
      });

      if (res.ok) {
        const updatedUser = await res.json();
        setAuth(null, updatedUser);

        // Update target image element or replace inner HTML with image
        if (imgTargetEl) {
          if (imgTargetEl.tagName === "IMG") {
            imgTargetEl.src = base64Avatar;
          } else {
            imgTargetEl.innerHTML = `<img src="${base64Avatar}" alt="Avatar" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
          }
        }

        // Synchronize any other avatars on the page
        document.querySelectorAll(".global-user-avatar-img").forEach((el) => {
          if (el.tagName === "IMG") {
            el.src = base64Avatar;
          } else {
            el.innerHTML = `<img src="${base64Avatar}" alt="Avatar" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
          }
        });

        if (onSuccess) onSuccess(base64Avatar, updatedUser);
        showToast("Profile picture updated successfully!", "success");
      } else {
        const errData = await res.json().catch(() => ({}));
        showToast(errData.detail || "Failed to update profile picture", "error");
      }
    } catch (err) {
      console.error("Avatar upload error:", err);
      showToast("Could not upload image. Please try again.", "error");
    } finally {
      fileInputEl.value = "";
    }
  });
}

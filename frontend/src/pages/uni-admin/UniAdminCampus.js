import { renderUniAdminLayout, initUniAdminLayoutEvents } from "../../components/UniAdminLayout.js";
import { UniAdminService } from "../../services/uniAdminService.js";
import { showAdminToast } from "../../utils/adminToast.js";
import { getUser } from "../../utils/auth.js";

/**
 * University Admin - Campus & Corridors Management Page
 */
export function renderUniAdminCampusPage() {
  const user = getUser() || {};
  const uniName = user.university_name || (user.university && user.university.name) || "Daffodil International University";

  const content = `
    <!-- Top Action Toolbar -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.75rem;">
      <div>
        <h2 style="font-size: 1.25rem; font-weight: 800; color: var(--text-primary); margin: 0;">Campus & Route Corridors</h2>
        <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0.2rem 0 0 0;">Campus locations, gates, pickup zones & operating corridors for <strong>${uniName}</strong></p>
      </div>
      <div style="display: flex; gap: 0.5rem;">
        <button id="uni-campus-refresh-btn" class="btn btn-outline btn-sm" style="display: inline-flex; align-items: center; gap: 0.35rem;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
          Refresh Data
        </button>
      </div>
    </div>

    <!-- Campus Cards Grid -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 1.25rem; margin-bottom: 1.25rem;">
      <!-- University Profile & Address Card -->
      <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 1.25rem;">
        <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem;">
          <div style="width: 40px; height: 40px; border-radius: 8px; background: rgba(13, 148, 136, 0.15); color: var(--color-primary); display: flex; align-items: center; justify-content: center;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M3 7v14M21 7v14M6 21V11M18 21V11M9 21v-4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v4M12 3l9 4H3l9-4z"></path></svg>
          </div>
          <div>
            <h3 style="font-size: 1rem; font-weight: 700; color: var(--text-primary); margin: 0;" id="campus-name-heading">${uniName}</h3>
            <span class="badge" style="background: rgba(16, 185, 129, 0.1); color: #10b981; font-size: 0.68rem;" id="campus-status-badge">Active Institution</span>
          </div>
        </div>
        <div style="font-size: 0.8rem; color: var(--text-secondary); line-height: 1.6;">
          <div style="margin-bottom: 0.4rem;"><strong>Location:</strong> <span id="campus-address-val">Daffodil Smart City, Ashulia, Dhaka</span></div>
          <div style="margin-bottom: 0.4rem;"><strong>Official Domain:</strong> <span id="campus-domain-val" style="font-family: monospace; color: var(--color-primary);">diu.edu.bd</span></div>
          <div style="margin-bottom: 0.4rem;"><strong>Institutional Slug:</strong> <span id="campus-slug-val" style="font-family: monospace;">DIU</span></div>
          <div><strong>Support Desk:</strong> <span id="campus-support-val">support@diu.edu.bd</span></div>
        </div>
      </div>

      <!-- Designated Campus Gates & Parking Zones -->
      <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 1.25rem;">
        <h3 style="font-size: 0.95rem; font-weight: 700; color: var(--text-primary); margin-top: 0; margin-bottom: 0.75rem;">Designated Security Gates & Parking</h3>
        <ul style="font-size: 0.8rem; color: var(--text-secondary); line-height: 1.8; padding-left: 1.2rem; margin: 0;">
          <li><strong>Main Entrance Gate 1:</strong> Motorcycle checkpoint & helmet inspection</li>
          <li><strong>Gate 2 (Engineering Complex):</strong> Rider pickup bay & passenger shelter</li>
          <li><strong>Academic Building 4 Parking:</strong> Monitored motorcycle bay (Capacity: 350)</li>
          <li><strong>DSC Sports Complex Hub:</strong> Inter-campus express commuter drop-off</li>
        </ul>
      </div>
    </div>

    <!-- Operating Route Corridors Table -->
    <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 0; margin-bottom: 1.25rem;">
      <div style="padding: 1rem 1.25rem; border-bottom: 1px solid var(--border-color);">
        <h3 style="font-size: 0.95rem; font-weight: 700; color: var(--text-primary); margin: 0;">Campus Shuttle & Ride-Sharing Corridors</h3>
        <p style="font-size: 0.75rem; color: var(--text-muted); margin: 0.2rem 0 0 0;">Active student transit corridors linking campus with major city transit hubs</p>
      </div>
      <div class="table-responsive">
        <table class="table admin-table" style="width: 100%; font-size: 0.82rem; margin: 0;">
          <thead>
            <tr>
              <th>Corridor Name</th>
              <th>Connecting Transit Hubs</th>
              <th>Avg Travel Time</th>
              <th>Standard Fuel Share</th>
              <th>Corridor Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="font-weight: 700; color: var(--text-primary);">DSC ⇄ Birulia Bridge</td>
              <td>Daffodil Smart City ➔ Birulia ➔ Khagan</td>
              <td>12 - 15 Mins</td>
              <td style="font-weight: 700; color: #2dd4bf;">৳ 30</td>
              <td><span class="badge" style="background: rgba(16, 185, 129, 0.1); color: #10b981; font-size: 0.7rem;">High Demand</span></td>
            </tr>
            <tr>
              <td style="font-weight: 700; color: var(--text-primary);">DSC ⇄ Mirpur 1 / Sony Cinema</td>
              <td>Ashulia ➔ Beribadh ➔ Mirpur 1</td>
              <td>35 - 45 Mins</td>
              <td style="font-weight: 700; color: #2dd4bf;">৳ 60</td>
              <td><span class="badge" style="background: rgba(16, 185, 129, 0.1); color: #10b981; font-size: 0.7rem;">Active</span></td>
            </tr>
            <tr>
              <td style="font-weight: 700; color: var(--text-primary);">DSC ⇄ Uttara House Building</td>
              <td>Ashulia ➔ Abdullahpur ➔ Uttara Sec 7</td>
              <td>30 - 40 Mins</td>
              <td style="font-weight: 700; color: #2dd4bf;">৳ 50</td>
              <td><span class="badge" style="background: rgba(16, 185, 129, 0.1); color: #10b981; font-size: 0.7rem;">Active</span></td>
            </tr>
            <tr>
              <td style="font-weight: 700; color: var(--text-primary);">DSC ⇄ Savar Thana Bus Stand</td>
              <td>Khagan ➔ Savar Cantonment ➔ Thana Stand</td>
              <td>25 - 30 Mins</td>
              <td style="font-weight: 700; color: #2dd4bf;">৳ 45</td>
              <td><span class="badge" style="background: rgba(16, 185, 129, 0.1); color: #10b981; font-size: 0.7rem;">Active</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- UNIVERSITY-SPECIFIC LOGO & CAMPUS BRANDING (University Admin Scope) -->
    <div class="card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-surface); padding: 1.25rem;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; flex-wrap: wrap; gap: 0.5rem;">
        <div>
          <h3 style="font-size: 0.95rem; font-weight: 700; color: var(--text-primary); margin: 0;">University Campus Logo & Identity</h3>
          <p style="font-size: 0.76rem; color: var(--text-muted); margin: 0.2rem 0 0 0;">Upload or update ${uniName}'s authorized institutional crest/logo for campus-specific contexts.</p>
        </div>
        <span class="badge" style="background: rgba(13, 148, 136, 0.15); color: var(--color-primary); font-size: 0.7rem;">University Tenant Scope</span>
      </div>

      <div style="display: flex; gap: 1.5rem; align-items: center; flex-wrap: wrap;">
        <div style="width: 80px; height: 80px; border-radius: 12px; background: var(--bg-card); border: 1.5px solid var(--border-color); display: flex; align-items: center; justify-content: center; padding: 0.35rem; box-shadow: 0 2px 6px rgba(0,0,0,0.05);">
          <img id="uni-logo-preview" src="/assets/images/universities/diu-logo.svg" alt="University Logo" style="max-height: 100%; max-width: 100%; object-fit: contain;" />
        </div>

        <div style="flex: 1; min-width: 250px; display: flex; flex-direction: column; gap: 0.75rem;">
          <div style="display: flex; gap: 0.5rem;">
            <input type="text" id="uni-logo-url-input" class="form-input" style="flex: 1; font-size: 0.82rem;" placeholder="University logo URL or choose image file" />
            <label class="btn btn-outline btn-sm" style="cursor: pointer; display: inline-flex; align-items: center;">
              <span>Choose File</span>
              <input type="file" id="uni-logo-file-input" accept="image/svg+xml,image/png,image/jpeg,image/webp" style="display: none;" />
            </label>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
            <span style="font-size: 0.72rem; color: var(--text-muted);">Controlled strictly by ${uniName}'s authorized administrator. Never overwrites the global Varsity Chaka logo.</span>
            <button id="save-uni-logo-btn" class="btn btn-primary btn-sm">Update University Logo</button>
          </div>
        </div>
      </div>
    </div>
  `;

  return renderUniAdminLayout("uni-campus", content, "Campus & Corridors | University Admin");
}

export function initUniAdminCampusEvents() {
  initUniAdminLayoutEvents();

  async function loadCampusData() {
    try {
      const data = await UniAdminService.getCampus();
      if (!data) return;
      const nameHeading = document.getElementById("campus-name-heading");
      const addressVal = document.getElementById("campus-address-val");
      const domainVal = document.getElementById("campus-domain-val");
      const slugVal = document.getElementById("campus-slug-val");
      const logoPreview = document.getElementById("uni-logo-preview");
      const logoInput = document.getElementById("uni-logo-url-input");

      if (nameHeading && data.name) nameHeading.textContent = data.name;
      if (addressVal && data.address) addressVal.textContent = data.address;
      if (domainVal && data.domain) domainVal.textContent = data.domain;
      if (slugVal && data.slug) slugVal.textContent = data.slug;
      if (data.logo_url) {
        if (logoPreview) logoPreview.src = data.logo_url;
        if (logoInput) logoInput.value = data.logo_url;
      }
    } catch (err) {
      console.error(err);
    }
  }

  // University Logo Management Event Handlers
  const logoInput = document.getElementById("uni-logo-url-input");
  const logoFileInput = document.getElementById("uni-logo-file-input");
  const logoPreview = document.getElementById("uni-logo-preview");
  const saveLogoBtn = document.getElementById("save-uni-logo-btn");

  if (logoInput && logoPreview) {
    logoInput.addEventListener("input", (e) => {
      const val = e.target.value.trim();
      if (val) logoPreview.src = val;
    });
  }

  if (logoFileInput && logoPreview && logoInput) {
    logoFileInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (file) {
        if (file.size > 2 * 1024 * 1024) {
          showAdminToast("Logo file size must be less than 2MB.", "error");
          return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
          logoPreview.src = reader.result;
          logoInput.value = reader.result;
        };
        reader.readAsDataURL(file);
      }
    });
  }

  if (saveLogoBtn && logoInput) {
    saveLogoBtn.addEventListener("click", async () => {
      const newLogo = logoInput.value.trim();
      if (!newLogo) {
        showAdminToast("Please provide a valid image URL or choose a file.", "error");
        return;
      }
      try {
        saveLogoBtn.disabled = true;
        saveLogoBtn.textContent = "Updating...";
        await UniAdminService.updateCampusProfile({ logo_url: newLogo });
        showAdminToast("University logo updated successfully!", "success");
      } catch (err) {
        showAdminToast(err.message || "Failed to update university logo.", "error");
      } finally {
        saveLogoBtn.disabled = false;
        saveLogoBtn.textContent = "Update University Logo";
      }
    });
  }

  const refreshBtn = document.getElementById("uni-campus-refresh-btn");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      loadCampusData();
      showAdminToast("Refreshing campus details...", "info");
    });
  }

  loadCampusData();
}

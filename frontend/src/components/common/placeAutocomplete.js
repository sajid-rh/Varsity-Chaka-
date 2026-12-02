/**
 * ============================================================================
 * Place Autocomplete Utility (placeAutocomplete.js)
 * ----------------------------------------------------------------------------
 * Dynamic, high-accuracy place search & autocomplete powered by:
 * 1. Curated University Campuses & Commuter Corridors (Instant Priority)
 * 2. Mapbox Places Geocoding API (Any place, road, union, district in Bangladesh)
 * 3. OpenStreetMap Nominatim Geocoder (Graceful network fallback)
 *
 * Supports keyboard navigation, click outside, clear events, and instant search.
 * ============================================================================
 */

export const POPULAR_CAMPUS_PLACES = [
  {
    name: "DIU Smart City, Ashulia",
    address: "Daffodil Smart City, Ashulia, Savar",
    isCampus: true,
    coordinates: [90.3204, 23.8767],
  },
  {
    name: "DIU Knowledge Tower",
    address: "Academic Complex, Ashulia Campus, Savar",
    isCampus: true,
    coordinates: [90.3188, 23.8785],
  },
  {
    name: "DSC Gate 1",
    address: "Main Entrance, Daffodil Smart City, Ashulia",
    isCampus: true,
    coordinates: [90.3201, 23.8762],
  },
  {
    name: "Jahangirnagar University (Dairy Gate)",
    address: "Main Gate, Dhaka - Aricha Highway, Savar",
    isCampus: true,
    coordinates: [90.2671, 23.8817],
  },
  {
    name: "Jahangirnagar University (Prantik Gate)",
    address: "Prantik Gate Road, Savar",
    isCampus: true,
    coordinates: [90.2725, 23.8732],
  },
  {
    name: "BRACU Merul Badda",
    address: "Merul Badda, Pragati Sarani, Dhaka",
    isCampus: true,
    coordinates: [90.4258, 23.7744],
  },
  {
    name: "NSU Bashundhara",
    address: "Plot 15, Block B, Bashundhara R/A, Dhaka",
    isCampus: true,
    coordinates: [90.4255, 23.8151],
  },
  {
    name: "IUB Bashundhara",
    address: "Plot 16, Block B, Bashundhara R/A, Dhaka",
    isCampus: true,
    coordinates: [90.4262, 23.8160],
  },
  {
    name: "DU TSC",
    address: "Teacher-Student Centre, University of Dhaka, Nilkhet",
    isCampus: true,
    coordinates: [90.3957, 23.7328],
  },
  {
    name: "BUET Palashi Campus",
    address: "Palashi, Dhaka 1000",
    isCampus: true,
    coordinates: [90.3927, 23.7262],
  },
  {
    name: "AIUB Kuratoli",
    address: "408/1, Kuratoli, Khilkhet, Dhaka",
    isCampus: true,
    coordinates: [90.4208, 23.8223],
  },
  {
    name: "UIU Madani Avenue",
    address: "United City, Madani Avenue, Badda, Dhaka",
    isCampus: true,
    coordinates: [90.4497, 23.7977],
  },
];

export const POPULAR_CORRIDOR_HUBS = [
  {
    name: "Gazipur",
    address: "Gazipur Chowrasta / Joydebpur, Dhaka Division",
    isCampus: false,
    coordinates: [90.3982, 23.9985],
  },
  {
    name: "Gazipur Chowrasta",
    address: "Intersection of Dhaka - Mymensingh Highway, Gazipur",
    isCampus: false,
    coordinates: [90.3982, 23.9985],
  },
  {
    name: "Board Bazar",
    address: "Dhaka - Mymensingh Highway, Gazipur",
    isCampus: false,
    coordinates: [90.3845, 23.9482],
  },
  {
    name: "Tongi Station Road",
    address: "Tongi, Gazipur, Dhaka Division",
    isCampus: false,
    coordinates: [90.4012, 23.8967],
  },
  {
    name: "Konabari",
    address: "Gazipur, Dhaka Division",
    isCampus: false,
    coordinates: [90.3150, 24.0150],
  },
  {
    name: "Uttara Sector 7",
    address: "House Building / Rabindra Sarani, Uttara, Dhaka",
    isCampus: false,
    coordinates: [90.3860, 23.8710],
  },
  {
    name: "Uttara Sector 3",
    address: "Rajlakshmi / Azampur, Uttara, Dhaka",
    isCampus: false,
    coordinates: [90.3995, 23.8640],
  },
  {
    name: "Uttara Diabari",
    address: "Metro Rail Station (MRT Line 6), Uttara, Dhaka",
    isCampus: false,
    coordinates: [90.3665, 23.8755],
  },
  {
    name: "Mirpur 10",
    address: "Mirpur 10 Roundabout & Metro Station, Dhaka",
    isCampus: false,
    coordinates: [90.3685, 23.8070],
  },
  {
    name: "Mirpur 1",
    address: "Mirpur 1 Circle / Sony Cinema Hall, Dhaka",
    isCampus: false,
    coordinates: [90.3540, 23.7955],
  },
  {
    name: "Mirpur 12",
    address: "Mirpur 12 Bus Stand & Metro Terminal, Dhaka",
    isCampus: false,
    coordinates: [90.3635, 23.8240],
  },
  {
    name: "Dhanmondi 27",
    address: "Sobhanbag, Dhanmondi, Dhaka",
    isCampus: false,
    coordinates: [90.3755, 23.7540],
  },
  {
    name: "Dhanmondi 32",
    address: "Mirpur Road, Dhanmondi, Dhaka",
    isCampus: false,
    coordinates: [90.3780, 23.7510],
  },
  {
    name: "Science Lab",
    address: "Elephant Road & Mirpur Road Intersection, Dhaka",
    isCampus: false,
    coordinates: [90.3835, 23.7395],
  },
  {
    name: "Mohakhali",
    address: "Mohakhali Wireless Gate / Amtoli, Dhaka",
    isCampus: false,
    coordinates: [90.4035, 23.7778],
  },
  {
    name: "Banani",
    address: "Road 11 / Kamal Ataturk Avenue, Banani, Dhaka",
    isCampus: false,
    coordinates: [90.4045, 23.7940],
  },
  {
    name: "Gulshan",
    address: "Gulshan 1 & 2 Circle, Dhaka",
    isCampus: false,
    coordinates: [90.4165, 23.7890],
  },
  {
    name: "Farmgate",
    address: "Ananda Cinema / Khamarbari, Farmgate, Dhaka",
    isCampus: false,
    coordinates: [90.3880, 23.7570],
  },
  {
    name: "Shahbagh",
    address: "Shahbagh Intersection / BSMMU, Dhaka",
    isCampus: false,
    coordinates: [90.3960, 23.7385],
  },
  {
    name: "Savar Thana Stand",
    address: "Savar Bazar / City Center, Dhaka",
    isCampus: false,
    coordinates: [90.2580, 23.8440],
  },
  {
    name: "Baipayl",
    address: "Baipayl Intersection / EPZ Hub, Ashulia, Savar",
    isCampus: false,
    coordinates: [90.2745, 23.9312],
  },
  {
    name: "Ashulia Bazar",
    address: "Ashulia Bus Stand, Ashulia, Savar",
    isCampus: false,
    coordinates: [90.3340, 23.8960],
  },
  {
    name: "Nabinagar",
    address: "National Memorial / Highway Hub, Savar",
    isCampus: false,
    coordinates: [90.2540, 23.9110],
  },
  {
    name: "Badda",
    address: "Badda Link Road / Middle Badda, Dhaka",
    isCampus: false,
    coordinates: [90.4270, 23.7790],
  },
  {
    name: "Rampura",
    address: "Rampura Bridge / Hatirjheel, Dhaka",
    isCampus: false,
    coordinates: [90.4230, 23.7620],
  },
  {
    name: "Khilgaon",
    address: "Khilgaon Taltola / Rail Gate, Dhaka",
    isCampus: false,
    coordinates: [90.4260, 23.7510],
  },
  {
    name: "Motijheel",
    address: "Shapla Chottor, Motijheel Commercial Area, Dhaka",
    isCampus: false,
    coordinates: [90.4180, 23.7330],
  },
  {
    name: "Jatrabari",
    address: "Jatrabari Flyover / Bus Stand, Dhaka",
    isCampus: false,
    coordinates: [90.4350, 23.7090],
  },
  {
    name: "Chittagong",
    address: "GEC Circle / Agrabad, Chattogram",
    isCampus: false,
    coordinates: [91.8123, 22.3569],
  },
  {
    name: "Sylhet",
    address: "Zindabazar / Ambarkhana, Sylhet",
    isCampus: false,
    coordinates: [91.8687, 24.8949],
  },
  {
    name: "Rajshahi",
    address: "Zero Point / Shaheb Bazar, Rajshahi",
    isCampus: false,
    coordinates: [88.6042, 24.3745],
  },
  {
    name: "Cumilla",
    address: "Kandirpar / Tomchom Bridge, Cumilla",
    isCampus: false,
    coordinates: [91.1809, 23.4607],
  },
];

const ALL_LOCAL_POINTS = [...POPULAR_CAMPUS_PLACES, ...POPULAR_CORRIDOR_HUBS];

/**
 * Searches places combining nationwide Web Geocoding (Mapbox & OpenStreetMap) with local campus hub knowledge.
 * @param {string} query
 * @param {object} [options]
 * @returns {Promise<Array<{name: string, address: string, isCampus: boolean, coordinates: number[]}>>}
 */
export async function searchPlaces(query, options = {}) {
  const trimmed = (query || "").trim().toLowerCase();
  const preferCampus = options.preferCampus === true;

  // 1. If query is empty, return curated recommendations as quick starters
  if (!trimmed) {
    if (preferCampus) {
      return [...POPULAR_CAMPUS_PLACES, ...POPULAR_CORRIDOR_HUBS.slice(0, 4)];
    }
    return [...POPULAR_CORRIDOR_HUBS.slice(0, 8), ...POPULAR_CAMPUS_PLACES.slice(0, 4)];
  }

  // 2. Fetch live web results in parallel from Mapbox & OpenStreetMap (Photon)
  const mapboxToken = import.meta.env.VITE_MAPBOX_TOKEN;
  const webPromises = [];

  // Source A: Mapbox Geocoding across all of Bangladesh (no restrictive local proximity lock)
  if (mapboxToken) {
    const mapboxUrl = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query.trim())}.json?country=bd&bbox=88.01,20.74,92.68,26.64&access_token=${mapboxToken.trim()}&autocomplete=true&limit=8`;
    webPromises.push(
      fetch(mapboxUrl)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!data || !Array.isArray(data.features)) return [];
          return data.features.map((f) => {
            const parts = (f.place_name || "").split(",").map((s) => s.trim());
            let primaryName = f.text || parts[0] || "";
            if (parts.length > 1 && parts[0] !== parts[1] && !parts[1].toLowerCase().includes("division") && !parts[1].toLowerCase().includes("bangladesh")) {
              primaryName = `${parts[0]}, ${parts[1]}`;
            }

            const fullAddress = f.place_name || "";
            const isCampusMatch =
              primaryName.toLowerCase().includes("university") ||
              primaryName.toLowerCase().includes("campus") ||
              primaryName.toLowerCase().includes("college") ||
              primaryName.toLowerCase().includes("varsity") ||
              fullAddress.toLowerCase().includes("university");

            return {
              name: primaryName,
              address: fullAddress,
              isCampus: isCampusMatch,
              coordinates: f.center || null,
            };
          });
        })
        .catch(() => [])
    );
  }

  // Source B: OpenStreetMap Web Geocoder (Photon) for granular roads, localities, bazaars & towns in BD
  const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(query.trim())}&limit=8&bbox=88.01,20.74,92.68,26.64`;
  webPromises.push(
    fetch(photonUrl)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !Array.isArray(data.features)) return [];
        return data.features.map((f) => {
          const props = f.properties || {};
          const primaryName = props.name || props.street || props.locality || props.city || "";
          
          const addrParts = [];
          if (props.street && props.street !== primaryName) addrParts.push(props.street);
          if (props.locality && props.locality !== primaryName) addrParts.push(props.locality);
          if (props.district) addrParts.push(props.district);
          if (props.city && props.city !== primaryName) addrParts.push(props.city);
          if (props.state) addrParts.push(props.state);
          addrParts.push("Bangladesh");

          const fullAddress = addrParts.join(", ");
          const isCampusMatch =
            primaryName.toLowerCase().includes("university") ||
            primaryName.toLowerCase().includes("campus") ||
            primaryName.toLowerCase().includes("college") ||
            primaryName.toLowerCase().includes("varsity");

          return {
            name: primaryName || (props.city || "Location"),
            address: fullAddress,
            isCampus: isCampusMatch,
            coordinates: f.geometry?.coordinates || null,
          };
        });
      })
      .catch(() => [])
  );

  // Await web sources
  const [mapboxMatches = [], photonMatches = []] = await Promise.all(webPromises);

  // 3. Local curated dataset matches
  const localMatches = ALL_LOCAL_POINTS.filter((p) => {
    const nameMatch = p.name.toLowerCase().includes(trimmed);
    const addrMatch = p.address.toLowerCase().includes(trimmed);
    return nameMatch || addrMatch;
  }).map((p) => ({
    name: p.name,
    address: p.address,
    isCampus: !!p.isCampus,
    coordinates: p.coordinates || null,
  }));

  // 4. Fallback to OpenStreetMap Nominatim if web yielded very few matches
  let nominatimMatches = [];
  if (mapboxMatches.length === 0 && photonMatches.length === 0 && localMatches.length < 2) {
    try {
      const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query.trim())}&countrycodes=bd&limit=6&addressdetails=1`;
      const nomRes = await fetch(nomUrl, {
        headers: { "Accept-Language": "en" },
      });
      if (nomRes.ok) {
        const nomData = await nomRes.json();
        if (Array.isArray(nomData)) {
          nominatimMatches = nomData.map((item) => ({
            name: item.name || item.display_name.split(",")[0].trim(),
            address: item.display_name,
            isCampus: false,
            coordinates: [parseFloat(item.lon), parseFloat(item.lat)],
          }));
        }
      }
    } catch (e) {
      // Ignore network errors
    }
  }

  // 5. Combine and prioritize: Web matches first, followed by curated campus points and fallbacks
  const combined = [...photonMatches, ...mapboxMatches, ...localMatches, ...nominatimMatches];
  const seen = new Set();
  const deduplicated = [];

  for (const item of combined) {
    if (!item.name || !item.name.trim()) continue;
    const key = item.name.toLowerCase().trim();
    if (!seen.has(key)) {
      seen.add(key);
      deduplicated.push(item);
    }
    if (deduplicated.length >= 10) break;
  }

  return deduplicated;
}

/**
 * Ensures shared CSS styles for the place autocomplete dropdown are injected once into the page.
 */
function ensureAutocompleteStyles() {
  if (document.getElementById("place-autocomplete-styles")) return;

  const style = document.createElement("style");
  style.id = "place-autocomplete-styles";
  style.textContent = `
    .place-autocomplete-dropdown {
      position: absolute;
      top: calc(100% + 6px);
      left: 0;
      right: 0;
      background: var(--bg-card, #ffffff);
      border: 1px solid var(--border-subtle, #e2e8f0);
      border-radius: 14px;
      box-shadow: 0 14px 34px -4px rgba(15, 23, 42, 0.14), 0 4px 12px -2px rgba(15, 23, 42, 0.05);
      max-height: 400px;
      overflow-y: auto;
      z-index: 99999;
      padding: 6px;
      margin: 0;
      list-style: none;
      box-sizing: border-box;
      animation: placeDropFade 0.16s ease-out;
      scrollbar-width: thin;
    }
    @keyframes placeDropFade {
      from { opacity: 0; transform: translateY(-4px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .place-autocomplete-header {
      padding: 6px 12px 4px 12px;
      font-size: 10.5px;
      font-weight: 700;
      color: var(--text-muted, #94a3b8);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      border-bottom: 1px solid var(--border-subtle, #f1f5f9);
      margin-bottom: 4px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .place-autocomplete-header span.badge {
      font-size: 9.5px;
      color: #0284c7;
      background: rgba(2, 132, 199, 0.08);
      padding: 1px 5px;
      border-radius: 4px;
      text-transform: none;
      font-weight: 600;
    }
    .place-suggestion-item {
      display: flex;
      align-items: flex-start;
      gap: 9px;
      padding: 8px 10px;
      border-radius: 9px;
      cursor: pointer;
      transition: background-color 0.12s ease, transform 0.12s ease;
      user-select: none;
    }
    .place-suggestion-item:hover,
    .place-suggestion-item.is-selected {
      background: var(--bg-subtle, #f1f5f9);
    }
    .place-suggestion-icon {
      width: 26px;
      height: 26px;
      border-radius: 7px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 2px;
      background: rgba(85, 180, 240, 0.12);
      color: #0284c7;
    }
    .place-suggestion-icon.is-campus {
      background: rgba(16, 185, 129, 0.12);
      color: #10b981;
    }
    .place-suggestion-content {
      flex: 1;
      min-width: 0;
    }
    .place-suggestion-title {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--text-main, #0f172a);
      display: flex;
      align-items: center;
      gap: 6px;
      line-height: 1.3;
    }
    .place-badge-campus {
      font-size: 9.5px;
      font-weight: 700;
      padding: 1.5px 5.5px;
      border-radius: 4px;
      background: rgba(16, 185, 129, 0.12);
      color: #10b981;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    .place-suggestion-address {
      font-size: 11px;
      color: var(--text-muted, #64748b);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin-top: 2px;
      line-height: 1.3;
    }
    .place-autocomplete-empty {
      padding: 14px 12px;
      text-align: center;
      font-size: 12.5px;
      color: var(--text-muted, #64748b);
    }
    /* Dark Mode Theme Adaptation */
    [data-theme="dark"] .place-autocomplete-dropdown,
    .dark .place-autocomplete-dropdown {
      background: #171B23;
      border-color: #2D333F;
      box-shadow: 0 16px 36px -4px rgba(0, 0, 0, 0.55);
    }
    [data-theme="dark"] .place-autocomplete-header,
    .dark .place-autocomplete-header {
      border-bottom-color: #262C38;
      color: #8E98A8;
    }
    [data-theme="dark"] .place-suggestion-item:hover,
    [data-theme="dark"] .place-suggestion-item.is-selected,
    .dark .place-suggestion-item:hover,
    .dark .place-suggestion-item.is-selected {
      background: #222734;
    }
    [data-theme="dark"] .place-suggestion-title,
    .dark .place-suggestion-title {
      color: #F3F4F6;
    }
    [data-theme="dark"] .place-suggestion-address,
    .dark .place-suggestion-address {
      color: #9CA3AF;
    }
  `;
  document.head.appendChild(style);
}

/**
 * Attaches real-time place autocomplete to an input element.
 *
 * @param {HTMLInputElement|string} inputOrId
 * @param {object} [options]
 * @param {function} [options.onSelect]
 * @param {boolean} [options.preferCampus]
 * @param {string} [options.theme] 'passenger' | 'rider'
 * @param {HTMLElement} [options.chevronEl]
 * @returns {object} Controller with { close, destroy }
 */
export function attachPlaceAutocomplete(inputOrId, options = {}) {
  ensureAutocompleteStyles();

  const input = typeof inputOrId === "string" ? document.getElementById(inputOrId) : inputOrId;
  if (!input) return null;

  // Ensure input does not use browser native datalist popup
  input.removeAttribute("list");
  input.setAttribute("autocomplete", "off");
  input.setAttribute("spellcheck", "false");

  // Determine wrapper container
  let wrap = input.closest(".ride-filter-input-wrap") || input.closest(".offer-field-group") || input.parentElement;
  if (wrap) {
    const computedPosition = window.getComputedStyle(wrap).position;
    if (computedPosition === "static") {
      wrap.style.position = "relative";
    }
  }

  // Create dropdown element
  let dropdown = wrap ? wrap.querySelector(".place-autocomplete-dropdown") : null;
  if (!dropdown) {
    dropdown = document.createElement("ul");
    dropdown.className = "place-autocomplete-dropdown";
    dropdown.style.display = "none";
    if (wrap) {
      wrap.appendChild(dropdown);
    } else {
      input.insertAdjacentElement("afterend", dropdown);
    }
  }

  let debounceTimer = null;
  let activeIndex = -1;
  let currentResults = [];
  let isFetching = false;
  let isSelecting = false;

  const pinSvg = `
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path>
      <circle cx="12" cy="10" r="3"></circle>
    </svg>
  `;

  const campusSvg = `
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
      <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
    </svg>
  `;

  const renderDropdown = (results, query) => {
    currentResults = results;
    activeIndex = -1;

    if (!results || results.length === 0) {
      dropdown.innerHTML = `
        <li class="place-autocomplete-empty">
          No matching places found for "<strong>${escapeHtml(query)}</strong>"
        </li>
      `;
      dropdown.style.display = "block";
      return;
    }

    const headerLabel = query.trim()
      ? `Matches for "${escapeHtml(query.trim())}"`
      : options.preferCampus
      ? "Popular Campus Stops & Corridors"
      : "Popular Places & University Hubs";

    const itemsHtml = results
      .map((item, idx) => {
        return `
          <li class="place-suggestion-item" data-index="${idx}">
            <div class="place-suggestion-icon ${item.isCampus ? "is-campus" : ""}">
              ${item.isCampus ? campusSvg : pinSvg}
            </div>
            <div class="place-suggestion-content">
              <div class="place-suggestion-title">
                <span>${escapeHtml(item.name)}</span>
                ${item.isCampus ? '<span class="place-badge-campus">Campus</span>' : ""}
              </div>
              ${item.address ? `<div class="place-suggestion-address">${escapeHtml(item.address)}</div>` : ""}
            </div>
          </li>
        `;
      })
      .join("");

    dropdown.innerHTML = itemsHtml;

    dropdown.style.display = "block";

    // Bind click events on items
    dropdown.querySelectorAll(".place-suggestion-item").forEach((el) => {
      el.addEventListener("mousedown", (e) => {
        // Use mousedown to execute before input blur
        e.preventDefault();
        const idx = parseInt(el.getAttribute("data-index"), 10);
        selectItem(idx);
      });
    });
  };

  const selectItem = (index) => {
    const item = currentResults[index];
    if (!item) return;

    isSelecting = true;
    input.value = item.name;

    closeDropdown();

    // Dispatch native input & change events for form validation and reactive watchers
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));

    setTimeout(() => {
      isSelecting = false;
    }, 150);

    if (typeof options.onSelect === "function") {
      options.onSelect(item);
    }
  };

  const closeDropdown = () => {
    dropdown.style.display = "none";
    dropdown.innerHTML = "";
    activeIndex = -1;
  };

  const triggerSearch = async (query) => {
    if (isSelecting) return;
    if (!query || !query.trim()) {
      closeDropdown();
      return;
    }
    isFetching = true;
    const results = await searchPlaces(query, { preferCampus: options.preferCampus });
    isFetching = false;
    if (!input.value || !input.value.trim()) {
      closeDropdown();
      return;
    }
    renderDropdown(results, query);
  };

  const scheduleSearch = (query) => {
    if (isSelecting) return;
    clearTimeout(debounceTimer);
    if (!query || !query.trim()) {
      closeDropdown();
      return;
    }
    debounceTimer = setTimeout(() => {
      triggerSearch(query);
    }, 220);
  };

  // Event Listeners on Input
  input.addEventListener("focus", () => {
    if (isSelecting) return;
    if (input.value && input.value.trim()) {
      triggerSearch(input.value);
    } else {
      closeDropdown();
    }
  });

  input.addEventListener("click", () => {
    if (isSelecting) return;
    if (dropdown.style.display !== "block" && input.value && input.value.trim()) {
      triggerSearch(input.value);
    }
  });

  input.addEventListener("input", () => {
    if (isSelecting) return;
    scheduleSearch(input.value);
  });

  input.addEventListener("keydown", (e) => {
    if (dropdown.style.display !== "block") {
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && input.value && input.value.trim()) {
        triggerSearch(input.value);
        e.preventDefault();
      }
      return;
    }

    const items = dropdown.querySelectorAll(".place-suggestion-item");
    if (items.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % items.length;
      updateActiveHighlight(items);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      activeIndex = (activeIndex - 1 + items.length) % items.length;
      updateActiveHighlight(items);
    } else if (e.key === "Enter") {
      if (activeIndex >= 0 && activeIndex < items.length) {
        e.preventDefault();
        e.stopPropagation();
        selectItem(activeIndex);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeDropdown();
    }
  });

  const updateActiveHighlight = (items) => {
    items.forEach((item, idx) => {
      if (idx === activeIndex) {
        item.classList.add("is-selected");
        item.scrollIntoView({ block: "nearest", behavior: "smooth" });
      } else {
        item.classList.remove("is-selected");
      }
    });
  };

  // Click outside listener
  const onDocClick = (e) => {
    if (!wrap.contains(e.target) && !dropdown.contains(e.target)) {
      closeDropdown();
    }
  };
  document.addEventListener("click", onDocClick);

  // Chevron click handler
  const chevron = options.chevronEl || wrap?.querySelector(".ride-filter-icon") || wrap?.querySelector(".place-dropdown-chevron");
  if (chevron) {
    chevron.style.cursor = "pointer";
    chevron.style.pointerEvents = "auto";
    chevron.addEventListener("mousedown", (e) => {
      // Prevent focus-blur jitter
      e.preventDefault();
    });
    chevron.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (dropdown.style.display === "block") {
        closeDropdown();
      } else {
        input.focus();
        if (input.value && input.value.trim()) {
          triggerSearch(input.value);
        }
      }
    });
  }

  return {
    close: closeDropdown,
    destroy: () => {
      document.removeEventListener("click", onDocClick);
      dropdown.remove();
    },
  };
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

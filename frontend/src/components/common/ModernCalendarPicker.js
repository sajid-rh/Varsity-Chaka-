import "./ModernCalendarPicker.css";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const WEEKDAY_NAMES = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const COMMON_TIME_PRESETS = [
  { label: "07:30 AM", value: "07:30" },
  { label: "08:30 AM", value: "08:30" },
  { label: "10:00 AM", value: "10:00" },
  { label: "01:30 PM", value: "13:30" },
  { label: "04:30 PM", value: "16:30" },
  { label: "05:30 PM", value: "17:30" },
];

function padZero(num) {
  return String(num).padStart(2, "0");
}

export function formatDateToIso(date) {
  const y = date.getFullYear();
  const m = padZero(date.getMonth() + 1);
  const d = padZero(date.getDate());
  return `${y}-${m}-${d}`;
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return "Select Date";
  try {
    const parts = dateStr.split("-").map(Number);
    if (parts.length < 3) return dateStr;
    const d = new Date(parts[0], parts[1] - 1, parts[2]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const target = new Date(d);
    target.setHours(0, 0, 0, 0);

    const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));

    const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
    const monthName = d.toLocaleDateString("en-US", { month: "short" });
    const dayNum = d.getDate();
    const year = d.getFullYear();

    if (diffDays === 0) return `Today, ${dayNum} ${monthName}`;
    if (diffDays === 1) return `Tomorrow, ${dayNum} ${monthName}`;
    return `${dayName}, ${dayNum} ${monthName} ${year}`;
  } catch (e) {
    return dateStr;
  }
}

export function formatDisplayTime(timeStr) {
  if (!timeStr) return "Select Time";
  try {
    const [hStr, mStr] = timeStr.split(":");
    let hours = parseInt(hStr, 10);
    const minutes = mStr || "00";
    if (isNaN(hours)) return timeStr;

    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    if (hours === 0) hours = 12;

    return `${String(hours).padStart(2, "0")}:${minutes} ${ampm}`;
  } catch (e) {
    return timeStr;
  }
}

/**
 * Initializes a modern floating calendar & time picker on an existing form field
 */
export function initModernCalendarPicker({
  containerId,
  dateInputId,
  timeInputId = null,
  theme = "passenger",
  label = "Departure Date",
  minDate = null,
  onSelect = null,
}) {
  const container = document.getElementById(containerId);
  const dateInput = document.getElementById(dateInputId);
  const timeInput = timeInputId ? document.getElementById(timeInputId) : null;

  if (!container || !dateInput) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let selectedDate = dateInput.value ? dateInput.value : formatDateToIso(today);
  let selectedTime = timeInput && timeInput.value ? timeInput.value : "08:30";

  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();

  if (selectedDate) {
    const [y, m] = selectedDate.split("-").map(Number);
    if (y && m) {
      viewYear = y;
      viewMonth = m - 1;
    }
  }

  // Parse minDate constraint
  let minDateObj = today;
  if (minDate) {
    const parts = minDate.split("-").map(Number);
    if (parts.length >= 3) {
      minDateObj = new Date(parts[0], parts[1] - 1, parts[2]);
      minDateObj.setHours(0, 0, 0, 0);
    }
  } else if (dateInput.min) {
    const parts = dateInput.min.split("-").map(Number);
    if (parts.length >= 3) {
      minDateObj = new Date(parts[0], parts[1] - 1, parts[2]);
      minDateObj.setHours(0, 0, 0, 0);
    }
  }

  // Hide the native date and time inputs visually but keep them functional in the DOM
  dateInput.style.position = "absolute";
  dateInput.style.opacity = "0";
  dateInput.style.pointerEvents = "none";
  dateInput.style.width = "0";
  dateInput.style.height = "0";

  if (timeInput) {
    timeInput.style.position = "absolute";
    timeInput.style.opacity = "0";
    timeInput.style.pointerEvents = "none";
    timeInput.style.width = "0";
    timeInput.style.height = "0";
  }

  // Create UI Structure
  const pickerWrap = document.createElement("div");
  pickerWrap.className = `modern-picker-container theme-${theme}`;

  pickerWrap.innerHTML = `
    <button type="button" class="modern-picker-trigger" aria-haspopup="dialog" aria-expanded="false">
      <div class="modern-picker-trigger-left">
        <div class="modern-picker-icon-badge">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
        </div>
        <div class="modern-picker-text-group">
          <span class="modern-picker-label">${label}</span>
          <span class="modern-picker-value" id="${containerId}-display-val">
            ${formatDisplayDate(selectedDate)}${timeInput ? ` • ${formatDisplayTime(selectedTime)}` : ""}
          </span>
        </div>
      </div>
      <svg class="modern-picker-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
        <polyline points="6 9 12 15 18 9"></polyline>
      </svg>
    </button>

    <div class="modern-calendar-popover" role="dialog" aria-modal="true">
      <!-- Month Header -->
      <div class="modern-cal-header">
        <span class="modern-cal-title" id="${containerId}-month-title"></span>
        <div class="modern-cal-nav">
          <button type="button" class="modern-cal-nav-btn prev-month" aria-label="Previous Month">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"></polyline></svg>
          </button>
          <button type="button" class="modern-cal-nav-btn next-month" aria-label="Next Month">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </button>
        </div>
      </div>

      <!-- Weekdays -->
      <div class="modern-cal-weekdays">
        ${WEEKDAY_NAMES.map((w) => `<div class="modern-cal-weekday">${w}</div>`).join("")}
      </div>

      <!-- Days Grid -->
      <div class="modern-cal-days" id="${containerId}-days-grid"></div>

      ${timeInput ? `
        <!-- Optional Integrated Time Picker Section -->
        <div class="modern-time-section">
          <div class="modern-time-label-row">
            <span class="modern-time-label">Departure Time</span>
            <span style="font-size: 0.8rem; font-weight: 700; color: var(--picker-accent);" id="${containerId}-time-val-badge">
              ${formatDisplayTime(selectedTime)}
            </span>
          </div>
          <div class="modern-time-presets">
            ${COMMON_TIME_PRESETS.map((t) => `
              <button type="button" class="modern-time-preset-chip ${t.value === selectedTime ? "active" : ""}" data-time="${t.value}">
                ${t.label}
              </button>
            `).join("")}
          </div>
          <div class="modern-time-custom-row">
            <input type="number" class="modern-time-spin-input hour-spin" min="1" max="12" value="08" aria-label="Hour">
            <span class="modern-time-colon">:</span>
            <input type="number" class="modern-time-spin-input min-spin" min="0" max="59" step="5" value="30" aria-label="Minute">
            <div class="modern-ampm-switch">
              <button type="button" class="modern-ampm-btn am-btn active">AM</button>
              <button type="button" class="modern-ampm-btn pm-btn">PM</button>
            </div>
          </div>
        </div>
      ` : ""}

      <!-- Footer Buttons -->
      <div class="modern-cal-footer">
        <button type="button" class="modern-cal-footer-btn clear">Clear</button>
        <button type="button" class="modern-cal-footer-btn apply">Done</button>
      </div>
    </div>
  `;

  // Insert before or replace inside container
  container.appendChild(pickerWrap);

  const triggerBtn = pickerWrap.querySelector(".modern-picker-trigger");
  const popover = pickerWrap.querySelector(".modern-calendar-popover");
  const displayVal = pickerWrap.querySelector(`#${containerId}-display-val`);
  const monthTitle = pickerWrap.querySelector(`#${containerId}-month-title`);
  const daysGrid = pickerWrap.querySelector(`#${containerId}-days-grid`);

  // Popover State
  let isOpen = false;
  const openPopover = () => {
    isOpen = true;
    popover.classList.add("open");
    triggerBtn.classList.add("active");
    triggerBtn.setAttribute("aria-expanded", "true");
    renderCalendarDays();
  };

  const closePopover = () => {
    isOpen = false;
    popover.classList.remove("open");
    triggerBtn.classList.remove("active");
    triggerBtn.setAttribute("aria-expanded", "false");
  };

  triggerBtn.addEventListener("click", (e) => {
    e.preventDefault();
    if (isOpen) closePopover();
    else openPopover();
  });

  // Light dismiss on outside click
  document.addEventListener("click", (e) => {
    if (isOpen && !pickerWrap.contains(e.target)) {
      closePopover();
    }
  });

  // Escape key closes
  document.addEventListener("keydown", (e) => {
    if (isOpen && e.key === "Escape") {
      closePopover();
    }
  });

  // Month navigation
  pickerWrap.querySelector(".prev-month")?.addEventListener("click", (e) => {
    e.preventDefault();
    viewMonth--;
    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear--;
    }
    renderCalendarDays();
  });

  pickerWrap.querySelector(".next-month")?.addEventListener("click", (e) => {
    e.preventDefault();
    viewMonth++;
    if (viewMonth > 11) {
      viewMonth = 0;
      viewYear++;
    }
    renderCalendarDays();
  });

  // Render Calendar Days
  const renderCalendarDays = () => {
    if (!monthTitle || !daysGrid) return;

    monthTitle.textContent = `${MONTH_NAMES[viewMonth]} ${viewYear}`;

    const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    let daysHtml = "";

    // Prev month padding
    for (let i = firstDayIndex; i > 0; i--) {
      const prevDay = daysInPrevMonth - i + 1;
      daysHtml += `<button type="button" class="modern-cal-day overflow disabled" disabled>${prevDay}</button>`;
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const thisDate = new Date(viewYear, viewMonth, day);
      thisDate.setHours(0, 0, 0, 0);

      const isoStr = formatDateToIso(thisDate);
      const isPast = thisDate < minDateObj;
      const isSelected = isoStr === selectedDate;
      const isToday = thisDate.getTime() === today.getTime();

      const classes = [
        "modern-cal-day",
        isPast ? "disabled" : "",
        isSelected ? "selected" : "",
        isToday ? "today" : "",
      ]
        .filter(Boolean)
        .join(" ");

      daysHtml += `
        <button
          type="button"
          class="${classes}"
          data-date="${isoStr}"
          ${isPast ? 'disabled aria-disabled="true"' : ""}
        >
          ${day}
        </button>
      `;
    }

    daysGrid.innerHTML = daysHtml;

    // Attach click listeners to day buttons
    daysGrid.querySelectorAll(".modern-cal-day:not(.disabled)").forEach((dayBtn) => {
      dayBtn.addEventListener("click", (e) => {
        e.preventDefault();
        selectedDate = dayBtn.getAttribute("data-date");
        commitValues();
        renderCalendarDays();
        if (!timeInput) {
          // If date-only picker, close immediately on day pick
          setTimeout(closePopover, 120);
        }
      });
    });
  };

  // Time controls
  if (timeInput) {
    const timeValBadge = pickerWrap.querySelector(`#${containerId}-time-val-badge`);
    const hourSpin = pickerWrap.querySelector(".hour-spin");
    const minSpin = pickerWrap.querySelector(".min-spin");
    const amBtn = pickerWrap.querySelector(".am-btn");
    const pmBtn = pickerWrap.querySelector(".pm-btn");

    const updateTimeFromInputs = () => {
      let h = parseInt(hourSpin.value, 10) || 8;
      let m = parseInt(minSpin.value, 10) || 0;
      const isPm = pmBtn.classList.contains("active");

      if (h < 1) h = 1;
      if (h > 12) h = 12;
      if (m < 0) m = 0;
      if (m > 59) m = 59;

      let h24 = h;
      if (isPm && h < 12) h24 = h + 12;
      if (!isPm && h === 12) h24 = 0;

      selectedTime = `${padZero(h24)}:${padZero(m)}`;
      if (timeValBadge) timeValBadge.textContent = formatDisplayTime(selectedTime);
      commitValues();
    };

    // Preset chips
    pickerWrap.querySelectorAll(".modern-time-preset-chip").forEach((chip) => {
      chip.addEventListener("click", (e) => {
        e.preventDefault();
        pickerWrap.querySelectorAll(".modern-time-preset-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        selectedTime = chip.getAttribute("data-time");
        if (timeValBadge) timeValBadge.textContent = formatDisplayTime(selectedTime);

        // Sync spinners
        const [h24, m] = selectedTime.split(":").map(Number);
        let h12 = h24 % 12;
        if (h12 === 0) h12 = 12;
        hourSpin.value = padZero(h12);
        minSpin.value = padZero(m);
        if (h24 >= 12) {
          pmBtn.classList.add("active");
          amBtn.classList.remove("active");
        } else {
          amBtn.classList.add("active");
          pmBtn.classList.remove("active");
        }
        commitValues();
      });
    });

    hourSpin?.addEventListener("change", updateTimeFromInputs);
    minSpin?.addEventListener("change", updateTimeFromInputs);

    amBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      amBtn.classList.add("active");
      pmBtn.classList.remove("active");
      updateTimeFromInputs();
    });

    pmBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      pmBtn.classList.add("active");
      amBtn.classList.remove("active");
      updateTimeFromInputs();
    });
  }

  // Footer Buttons
  pickerWrap.querySelector(".clear")?.addEventListener("click", (e) => {
    e.preventDefault();
    selectedDate = formatDateToIso(today);
    selectedTime = "08:30";
    commitValues();
    renderCalendarDays();
  });

  pickerWrap.querySelector(".apply")?.addEventListener("click", (e) => {
    e.preventDefault();
    commitValues();
    closePopover();
  });

  // Commit function updates underlying HTML inputs and dispatches events
  const commitValues = () => {
    if (dateInput) {
      dateInput.value = selectedDate;
      dateInput.dispatchEvent(new Event("input", { bubbles: true }));
      dateInput.dispatchEvent(new Event("change", { bubbles: true }));
    }

    if (timeInput) {
      timeInput.value = selectedTime;
      timeInput.dispatchEvent(new Event("input", { bubbles: true }));
      timeInput.dispatchEvent(new Event("change", { bubbles: true }));
    }

    if (displayVal) {
      displayVal.textContent = `${formatDisplayDate(selectedDate)}${timeInput ? ` • ${formatDisplayTime(selectedTime)}` : ""}`;
    }

    if (typeof onSelect === "function") {
      onSelect({ date: selectedDate, time: selectedTime });
    }
  };

  // Initial sync
  commitValues();
}

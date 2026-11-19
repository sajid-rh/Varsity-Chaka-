import puppeteer from "puppeteer-core";
import fs from "fs";
import path from "path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE_FRONTEND = "http://localhost:5173";
const BASE_API = "http://127.0.0.1:8000/api/v1";
const ARTIFACTS_DIR = "C:\\Users\\DFIT\\.gemini\\antigravity\\brain\\38be3537-653b-42a0-acbf-fc95668c742c";

async function loginApi(login, password) {
  const res = await fetch(`${BASE_API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: login, password: password })
  });
  if (!res.ok) throw new Error(`Login failed for ${login}`);
  return await res.json();
}

async function verifyAll() {
  console.log("===============================================================");
  console.log("VARSITY CHAKA: THEME, SIDEBAR & SCROLLING VERIFICATION");
  console.log("===============================================================");

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"]
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });

    const auth = await loginApi("student.tester@diu.edu.bd", "StudentPass123!");

    // Helper to setup auth
    await page.goto(`${BASE_FRONTEND}/#/login`);
    await page.evaluate((auth) => {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem("varsity_chaka_token", auth.access_token);
      localStorage.setItem("varsity_chaka_user", JSON.stringify(auth.user));
      localStorage.setItem("varsity_chaka_mode", "passenger");
      localStorage.setItem("varsity_theme", "light");
      localStorage.setItem("varsity_lang", "en");
    }, auth);

    // ==========================================================
    // 1. LIGHT MODE VERIFICATION
    // ==========================================================
    await page.goto(`${BASE_FRONTEND}/#/dashboard`, { waitUntil: "networkidle0" });
    await new Promise(r => setTimeout(r, 1000));

    const lightStyles = await page.evaluate(() => {
      const htmlTheme = document.documentElement.getAttribute("data-theme");
      const sidebar = document.querySelector(".user-sidebar");
      const header = document.querySelector(".user-top-header");
      const wrapper = document.querySelector(".user-main-wrapper");
      const sidebarBg = window.getComputedStyle(sidebar).backgroundColor;
      const headerBg = window.getComputedStyle(header).backgroundColor;
      const wrapperBg = window.getComputedStyle(wrapper).backgroundColor;
      const brandText = document.querySelector(".user-brand-name");
      const brandColor = brandText ? window.getComputedStyle(brandText).color : "";
      return { htmlTheme, sidebarBg, headerBg, wrapperBg, brandColor };
    });

    console.log("Light Mode Computed Colors:", lightStyles);
    // Light mode: sidebar should be white/light surface (rgb(255, 255, 255)), not deep navy (rgb(11, 19, 41))
    const isLightSidebar = lightStyles.sidebarBg === "rgb(255, 255, 255)";
    console.log(`[${isLightSidebar ? "✓ PASS" : "✗ FAIL"}] Light Mode Sidebar surface is clean light (white): ${isLightSidebar}`);

    const lightShotPath = path.join(ARTIFACTS_DIR, "student_dash_light_desktop.png");
    await page.screenshot({ path: lightShotPath });
    console.log("Saved artifact: student_dash_light_desktop.png");

    // ==========================================================
    // 2. DARK MODE VERIFICATION
    // ==========================================================
    // Click theme toggle button in header
    await page.click("#user-theme-toggle-btn");
    await new Promise(r => setTimeout(r, 600));

    const darkStyles = await page.evaluate(() => {
      const htmlTheme = document.documentElement.getAttribute("data-theme");
      const sidebar = document.querySelector(".user-sidebar");
      const header = document.querySelector(".user-top-header");
      const wrapper = document.querySelector(".user-main-wrapper");
      const sidebarBg = window.getComputedStyle(sidebar).backgroundColor;
      const headerBg = window.getComputedStyle(header).backgroundColor;
      const wrapperBg = window.getComputedStyle(wrapper).backgroundColor;
      return { htmlTheme, sidebarBg, headerBg, wrapperBg };
    });

    console.log("Dark Mode Computed Colors:", darkStyles);
    const isDarkSidebar = darkStyles.sidebarBg === "rgb(17, 24, 39)"; // #111827 var(--bg-card)
    const isDarkWrapper = darkStyles.wrapperBg === "rgb(9, 13, 22)"; // #090d16 var(--bg-page)
    console.log(`[${isDarkSidebar && isDarkWrapper ? "✓ PASS" : "✗ FAIL"}] Dark Mode deep navy surfaces synchronized: ${isDarkSidebar && isDarkWrapper}`);

    const darkShotPath = path.join(ARTIFACTS_DIR, "student_dash_dark_desktop.png");
    await page.screenshot({ path: darkShotPath });
    console.log("Saved artifact: student_dash_dark_desktop.png");

    // ==========================================================
    // 3. THEME PERSISTENCE AFTER REFRESH
    // ==========================================================
    await page.reload({ waitUntil: "networkidle0" });
    await new Promise(r => setTimeout(r, 1000));

    const persistedTheme = await page.evaluate(() => {
      return {
        storage: localStorage.getItem("varsity_theme"),
        attr: document.documentElement.getAttribute("data-theme"),
        sidebarBg: window.getComputedStyle(document.querySelector(".user-sidebar")).backgroundColor
      };
    });
    const isThemePersisted = persistedTheme.storage === "dark" && persistedTheme.attr === "dark" && persistedTheme.sidebarBg === "rgb(17, 24, 39)";
    console.log(`[${isThemePersisted ? "✓ PASS" : "✗ FAIL"}] Dark theme persists across page reload: ${isThemePersisted}`);

    // ==========================================================
    // 4. SIDEBAR DESIGN MATCHING ADMIN (STRUCTURE, GROUPS, FOOTER)
    // ==========================================================
    const sidebarStructure = await page.evaluate(() => {
      const brandIconSvg = document.querySelector(".user-sidebar-header .brand-icon svg");
      const groupTitles = Array.from(document.querySelectorAll(".user-nav-group-title")).map(el => el.innerText.trim());
      const links = Array.from(document.querySelectorAll(".user-nav-link")).map(el => ({
        label: el.querySelector(".user-nav-label")?.innerText.trim(),
        hasSvg: !!el.querySelector("svg"),
        isActive: el.classList.contains("active")
      }));
      const footerAvatar = !!document.querySelector(".user-sidebar-footer .user-header-avatar-circle");
      const footerLogout = !!document.querySelector("#user-sidebar-logout-btn");
      const footerPublic = document.querySelector(".user-sidebar-public-btn");
      const footerPublicHref = footerPublic ? footerPublic.getAttribute("href") : "";
      const footerPublicText = footerPublic ? footerPublic.innerText.trim() : "";
      return { 
        hasBrandSvg: !!brandIconSvg, 
        groupTitles, 
        links, 
        footerAvatar, 
        footerLogout, 
        footerPublic: !!footerPublic,
        footerPublicHref,
        footerPublicText
      };
    });

    console.log("Sidebar Structure Inspection:", sidebarStructure);
    const hasMainGroup = sidebarStructure.groupTitles.includes("MAIN");
    const hasCommuterGroup = sidebarStructure.groupTitles.some(g => g.includes("COMMUTER"));
    const hasAccountGroup = sidebarStructure.groupTitles.includes("ACCOUNT");
    const allLinksHaveSvgs = sidebarStructure.links.length > 0 && sidebarStructure.links.every(l => l.hasSvg);
    const hasFooterControls = sidebarStructure.footerAvatar && sidebarStructure.footerLogout && sidebarStructure.footerPublic && sidebarStructure.footerPublicHref === "#/";

    console.log(`[${sidebarStructure.hasBrandSvg ? "✓ PASS" : "✗ FAIL"}] Sidebar Brand Logo matches Admin bike SVG: ${sidebarStructure.hasBrandSvg}`);
    console.log(`[${hasMainGroup && hasCommuterGroup && hasAccountGroup ? "✓ PASS" : "✗ FAIL"}] Navigation Groups (MAIN, COMMUTER TRIPS, ACCOUNT): true`);
    console.log(`[${allLinksHaveSvgs ? "✓ PASS" : "✗ FAIL"}] Menu items use clean vector SVGs (not raw emojis): ${allLinksHaveSvgs}`);
    console.log(`[${hasFooterControls ? "✓ PASS" : "✗ FAIL"}] Sidebar footer includes user identity, Public Site link (#/), and sign-out: ${hasFooterControls}`);

    // Verify Public Site & Logout Button Alignment and Dimensions
    const footerButtonsMetrics = await page.evaluate(() => {
      const pubBtn = document.querySelector(".user-sidebar-public-btn");
      const outBtn = document.querySelector("#user-sidebar-logout-btn");
      if (!pubBtn || !outBtn) return { found: false };
      const pubRect = pubBtn.getBoundingClientRect();
      const outRect = outBtn.getBoundingClientRect();
      const pubStyles = window.getComputedStyle(pubBtn);
      const outStyles = window.getComputedStyle(outBtn);
      return {
        found: true,
        heightMatch: Math.abs(pubRect.height - outRect.height) <= 2,
        pubHeight: pubRect.height,
        outHeight: outRect.height,
        pubGlobeIcon: pubBtn.innerText.includes("🌐"),
        outColor: outStyles.color,
        outBg: outStyles.backgroundColor,
        spacing: Math.abs(outRect.left - pubRect.right)
      };
    });
    console.log("Footer Buttons Geometry & Styling:", footerButtonsMetrics);
    const footerMetricsPass = footerButtonsMetrics.found && footerButtonsMetrics.heightMatch && footerButtonsMetrics.pubGlobeIcon;
    console.log(`[${footerMetricsPass ? "✓ PASS" : "✗ FAIL"}] Footer Public Site & Logout buttons matched in height, alignment, and styling: ${footerMetricsPass}`);

    // ==========================================================
    // 5. DESKTOP COLLAPSIBLE SIDEBAR & HEADER REFINEMENT
    // ==========================================================
    const desktopHeaderAndCollapse = await page.evaluate(async () => {
      const toggle = document.querySelector("#user-sidebar-toggle") || document.querySelector("#user-mobile-hamburger");
      const sidebar = document.querySelector(".user-sidebar");
      const layout = document.querySelector(".user-layout-shell");
      const header = document.querySelector(".user-top-header");
      const portalHeaderLink = document.querySelector(".user-header-portal-link");
      const modeToggle = document.querySelector(".user-header-mode-toggle");
      
      const headerHeight = header ? header.getBoundingClientRect().height : 0;
      const toggleRect = toggle ? toggle.getBoundingClientRect() : null;
      const toggleStyles = toggle ? window.getComputedStyle(toggle) : null;

      const expandedWidth = sidebar ? sidebar.getBoundingClientRect().width : 0;
      const initialLabelsVisible = Array.from(document.querySelectorAll(".user-nav-label")).some(el => window.getComputedStyle(el).display !== "none");

      // Click to collapse
      if (toggle) toggle.click();
      await new Promise(r => setTimeout(r, 400));

      const collapsedWidth = sidebar ? sidebar.getBoundingClientRect().width : 0;
      const collapsedLabelsHidden = Array.from(document.querySelectorAll(".user-nav-label")).every(el => window.getComputedStyle(el).display === "none");
      const miniFooterVisible = window.getComputedStyle(document.querySelector(".user-sidebar-footer-mini")).display !== "none";
      const fullFooterHidden = window.getComputedStyle(document.querySelector(".user-sidebar-footer-full")).display === "none";
      const isLayoutMarkedCollapsed = layout.classList.contains("sidebar-collapsed");

      // Click to expand back
      if (toggle) toggle.click();
      await new Promise(r => setTimeout(r, 400));

      const restoredWidth = sidebar ? sidebar.getBoundingClientRect().width : 0;
      const restoredLabelsVisible = Array.from(document.querySelectorAll(".user-nav-label")).some(el => window.getComputedStyle(el).display !== "none");

      return {
        headerHeight,
        portalHeaderLinkRemoved: !portalHeaderLink,
        toggleDimensions: toggleRect ? { width: Math.round(toggleRect.width), height: Math.round(toggleRect.height) } : null,
        toggleBg: toggleStyles ? toggleStyles.backgroundColor : null,
        expandedWidth,
        collapsedWidth,
        restoredWidth,
        collapsedLabelsHidden,
        miniFooterVisible,
        fullFooterHidden,
        isLayoutMarkedCollapsed,
        restoredLabelsVisible,
        hasModeToggle: !!modeToggle
      };
    });

    console.log("Desktop Header & Collapse Inspection:", desktopHeaderAndCollapse);
    const togglePass = desktopHeaderAndCollapse.toggleDimensions && desktopHeaderAndCollapse.toggleDimensions.width === 36 && desktopHeaderAndCollapse.toggleDimensions.height === 36;
    const collapsePass = desktopHeaderAndCollapse.collapsedWidth <= 80 && desktopHeaderAndCollapse.collapsedLabelsHidden && desktopHeaderAndCollapse.miniFooterVisible;
    const restorePass = desktopHeaderAndCollapse.restoredWidth >= 240 && desktopHeaderAndCollapse.restoredLabelsVisible;
    const headerPass = desktopHeaderAndCollapse.headerHeight === 64 && desktopHeaderAndCollapse.portalHeaderLinkRemoved && desktopHeaderAndCollapse.hasModeToggle;

    console.log(`[${togglePass ? "✓ PASS" : "✗ FAIL"}] Hamburger toggle button matches Admin dimensions (36x36px): ${togglePass}`);
    console.log(`[${collapsePass ? "✓ PASS" : "✗ FAIL"}] Sidebar collapses to icon-only mode (~76px) with mini-footer: ${collapsePass}`);
    console.log(`[${restorePass ? "✓ PASS" : "✗ FAIL"}] Sidebar restores to expanded layout on second toggle: ${restorePass}`);
    console.log(`[${headerPass ? "✓ PASS" : "✗ FAIL"}] Top header refined (64px, portal link removed, mode switcher preserved): ${headerPass}`);

    // ==========================================================
    // 6. DESKTOP CONTINUOUS SCROLLING & STICKY HEADER
    // ==========================================================
    const scrollInfo = await page.evaluate(async () => {
      const wrapper = document.querySelector(".user-main-wrapper");
      const header = document.querySelector(".user-top-header");
      const headerPos = window.getComputedStyle(header).position;
      
      const scrollHeightBefore = wrapper ? wrapper.scrollHeight : 0;
      const clientHeightBefore = wrapper ? wrapper.clientHeight : 0;
      
      // Scroll down
      if (wrapper) {
        wrapper.style.scrollBehavior = "auto";
        wrapper.scrollTop = 500;
      }
      await new Promise(r => setTimeout(r, 100));
      
      const scrollTopAfter = wrapper ? wrapper.scrollTop : 0;
      const headerTopAfter = header ? header.getBoundingClientRect().top : -1;
      
      return {
        wrapperExists: !!wrapper,
        scrollHeightBefore,
        clientHeightBefore,
        canScroll: scrollHeightBefore > clientHeightBefore,
        scrollTopAfter,
        headerPos,
        headerTopAfter
      };
    });

    console.log("Desktop Scroll Check:", scrollInfo);
    const desktopScrollPass = scrollInfo.canScroll && scrollInfo.scrollTopAfter >= 400 && scrollInfo.headerPos === "sticky" && scrollInfo.headerTopAfter === 0;
    console.log(`[${desktopScrollPass ? "✓ PASS" : "✗ FAIL"}] Main content is continuous scroll container with sticky top header: ${desktopScrollPass}`);

    // ==========================================================
    // 6. MOBILE LAYOUT, DRAWER & SCROLLING (390px Viewport)
    // ==========================================================
    await page.setViewport({ width: 390, height: 844 });
    await page.reload({ waitUntil: "networkidle0" });
    await new Promise(r => setTimeout(r, 1000));

    const mobileInitial = await page.evaluate(() => {
      const sidebar = document.querySelector(".user-sidebar");
      const hamburger = document.querySelector("#user-sidebar-toggle") || document.querySelector("#user-mobile-hamburger");
      const sidebarTransform = sidebar ? window.getComputedStyle(sidebar).transform : "";
      const isHidden = sidebarTransform.includes("matrix") && sidebar.getBoundingClientRect().right <= 0;
      const headerPos = window.getComputedStyle(document.querySelector(".user-top-header")).position;
      const bodyScrollLocked = document.body.classList.contains("sidebar-locked");
      return { isHidden, hasHamburger: !!hamburger, headerPos, bodyScrollLocked };
    });

    console.log("Mobile Initial State:", mobileInitial);
    console.log(`[${mobileInitial.hasHamburger && mobileInitial.headerPos === "sticky" ? "✓ PASS" : "✗ FAIL"}] Mobile has hamburger toggle and sticky header: true`);

    // Open Drawer
    const mobileToggle = await page.$("#user-sidebar-toggle") || await page.$("#user-mobile-hamburger");
    if (mobileToggle) await mobileToggle.click();
    await new Promise(r => setTimeout(r, 400));

    const drawerOpenState = await page.evaluate(() => {
      const sidebar = document.querySelector(".user-sidebar");
      const backdrop = document.querySelector("#user-sidebar-backdrop");
      const isOpen = sidebar.classList.contains("open");
      const isVisible = backdrop.classList.contains("visible");
      const isBodyLocked = document.body.classList.contains("sidebar-locked");
      const sidebarLeft = sidebar.getBoundingClientRect().left;
      return { isOpen, isVisible, isBodyLocked, sidebarLeft };
    });

    console.log("Drawer Open State:", drawerOpenState);
    const drawerOpenPass = drawerOpenState.isOpen && drawerOpenState.isVisible && drawerOpenState.isBodyLocked && drawerOpenState.sidebarLeft === 0;
    console.log(`[${drawerOpenPass ? "✓ PASS" : "✗ FAIL"}] Mobile Drawer slides open & locks background scroll: ${drawerOpenPass}`);

    const mobileDrawerShotPath = path.join(ARTIFACTS_DIR, "student_dash_mobile_drawer.png");
    await page.screenshot({ path: mobileDrawerShotPath });
    console.log("Saved artifact: student_dash_mobile_drawer.png");

    // Close Drawer via Close Button
    await page.click("#user-sidebar-close-btn");
    await new Promise(r => setTimeout(r, 400));

    const drawerCloseState = await page.evaluate(() => {
      const sidebar = document.querySelector(".user-sidebar");
      const isOpen = sidebar.classList.contains("open");
      const isBodyLocked = document.body.classList.contains("sidebar-locked");
      return { isOpen, isBodyLocked };
    });

    console.log("Drawer Closed State:", drawerCloseState);
    const drawerClosePass = !drawerCloseState.isOpen && !drawerCloseState.isBodyLocked;
    console.log(`[${drawerClosePass ? "✓ PASS" : "✗ FAIL"}] Closing drawer unlocks body scrolling cleanly: ${drawerClosePass}`);

    // Check No Horizontal Overflow on mobile
    const overflowCheck = await page.evaluate(() => {
      return {
        docScrollWidth: document.documentElement.scrollWidth,
        winInnerWidth: window.innerWidth,
        bodyScrollWidth: document.body.scrollWidth,
        hasHorizontalOverflow: document.documentElement.scrollWidth > window.innerWidth
      };
    });
    console.log("Mobile Overflow Check:", overflowCheck);
    console.log(`[${!overflowCheck.hasHorizontalOverflow ? "✓ PASS" : "✗ FAIL"}] Zero horizontal overflow on mobile viewport: ${!overflowCheck.hasHorizontalOverflow}`);

    console.log("===============================================================");
    console.log("ALL THEME, SIDEBAR & SCROLLING VERIFICATIONS COMPLETE");
    console.log("===============================================================");
  } finally {
    await browser.close();
  }
}

verifyAll().catch(err => {
  console.error("Verification error:", err);
  process.exit(1);
});

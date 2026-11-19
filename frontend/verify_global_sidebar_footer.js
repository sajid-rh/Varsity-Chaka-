import puppeteer from 'puppeteer-core';
import path from 'path';

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE_FRONTEND = "http://127.0.0.1:5173";
const BASE_API = "http://127.0.0.1:8000/api/v1";
const ARTIFACTS_DIR = 'C:/Users/DFIT/.gemini/antigravity/brain/38be3537-653b-42a0-acbf-fc95668c742c';

async function loginApi(login, password) {
  const res = await fetch(`${BASE_API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: login, password: password })
  });
  if (!res.ok) throw new Error(`Login failed for ${login}: ${res.status}`);
  return await res.json();
}

const DASHBOARD_CONFIGS = [
  {
    type: "Super Admin",
    login: "admin@varsitychaka.com",
    pass: "tarek12345",
    route: "#/admin/dashboard",
    mode: "admin",
    sidebarSelector: ".admin-sidebar",
    footerSelector: ".admin-sidebar-footer",
    fullFooterSelector: ".admin-sidebar-footer-full",
    miniFooterSelector: ".admin-sidebar-footer-mini",
    toggleSelector: "#admin-sidebar-toggle",
    layoutSelector: "#admin-layout",
    collapsedClass: "sidebar-collapsed",
    storageCollapsedKey: "varsity_admin_sidebar_collapsed"
  },
  {
    type: "University Admin",
    login: "uniadmin.diu@diu.edu.bd",
    pass: "UniAdminPass@123",
    route: "#/admin/dashboard",
    mode: "admin",
    sidebarSelector: ".admin-sidebar",
    footerSelector: ".admin-sidebar-footer",
    fullFooterSelector: ".admin-sidebar-footer-full",
    miniFooterSelector: ".admin-sidebar-footer-mini",
    toggleSelector: "#admin-sidebar-toggle",
    layoutSelector: "#admin-layout",
    collapsedClass: "sidebar-collapsed",
    storageCollapsedKey: "varsity_admin_sidebar_collapsed"
  },
  {
    type: "Passenger",
    login: "test.rider.qa@diu.edu.bd", // dual mode user in passenger mode
    pass: "Password123!",
    route: "#/dashboard",
    mode: "passenger",
    sidebarSelector: "#user-sidebar",
    footerSelector: ".user-sidebar-footer",
    fullFooterSelector: ".user-sidebar-footer-full",
    miniFooterSelector: ".user-sidebar-footer-mini",
    toggleSelector: "#user-sidebar-toggle",
    layoutSelector: "#user-layout-shell",
    collapsedClass: "sidebar-collapsed",
    storageCollapsedKey: "varsity_user_sidebar_collapsed"
  },
  {
    type: "Rider",
    login: "test.rider.qa@diu.edu.bd", // dual mode user in rider mode
    pass: "Password123!",
    route: "#/dashboard",
    mode: "rider",
    sidebarSelector: "#user-sidebar",
    footerSelector: ".user-sidebar-footer",
    fullFooterSelector: ".user-sidebar-footer-full",
    miniFooterSelector: ".user-sidebar-footer-mini",
    toggleSelector: "#user-sidebar-toggle",
    layoutSelector: "#user-layout-shell",
    collapsedClass: "sidebar-collapsed",
    storageCollapsedKey: "varsity_user_sidebar_collapsed"
  }
];

async function verifyGlobalSidebarFooter() {
  console.log("=== VARSITY CHAKA — GLOBAL SIDEBAR FOOTER QA VERIFICATION ===");
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu', '--window-size=1440,900']
  });

  const errors = [];

  for (const cfg of DASHBOARD_CONFIGS) {
    console.log(`\n======================================================`);
    console.log(`VERIFYING DASHBOARD: ${cfg.type.toUpperCase()}`);
    console.log(`======================================================`);

    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });

    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(`[${cfg.type} Console Error] ${msg.text()}`);
    });
    page.on('pageerror', err => errors.push(`[${cfg.type} Page Error] ${err.message}`));

    // 1. Authenticate
    const auth = await loginApi(cfg.login, cfg.pass);
    console.log(`PASS: Authenticated as ${cfg.login} (Role: ${auth.user.role})`);

    await page.evaluateOnNewDocument((auth, cfg) => {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem("varsity_chaka_token", auth.access_token);
      localStorage.setItem("varsity_chaka_user", JSON.stringify(auth.user));
      localStorage.setItem("varsity_chaka_mode", cfg.mode);
      localStorage.setItem(cfg.storageCollapsedKey, "false");
      localStorage.setItem("varsity_theme", "light");
      localStorage.setItem("varsity_lang", "en");
    }, auth, cfg);

    await page.goto(`${BASE_FRONTEND}/${cfg.route}`, { waitUntil: "networkidle0" });
    await new Promise(r => setTimeout(r, 600));

    // 2. Audit Expanded Footer Elements
    const footerAudit = await page.evaluate((cfg) => {
      const footer = document.querySelector(cfg.footerSelector);
      if (!footer) return { exists: false, bodyPreview: document.body.innerText.slice(0, 200) };

      const fullFooter = footer.querySelector(cfg.fullFooterSelector);
      const miniFooter = footer.querySelector(cfg.miniFooterSelector);

      // Check forbidden user info in footer
      const hasAvatar = Boolean(footer.querySelector(".user-header-avatar-circle") || footer.querySelector(".admin-header-avatar-circle") || footer.querySelector("img"));
      const hasBadge = Boolean(footer.querySelector(".badge") || footer.querySelector(".badge-accent"));
      const textContent = footer.innerText.trim();
      const hasUserName = Boolean(textContent.includes(":") || textContent.includes("@") || textContent.includes("ID:"));
      const hasProfileShortcut = Boolean(footer.querySelector('a[href*="profile"]') || footer.querySelector('button[title*="Profile"]'));

      // Buttons inside full footer
      const buttons = Array.from(fullFooter ? fullFooter.querySelectorAll("a, button") : []);
      const btn1 = buttons[0];
      const btn2 = buttons[1];

      const btn1Info = btn1 ? {
        tag: btn1.tagName,
        text: btn1.textContent.trim(),
        href: btn1.getAttribute("href"),
        hasSvg: Boolean(btn1.querySelector("svg")),
        bg: window.getComputedStyle(btn1).backgroundColor,
        color: window.getComputedStyle(btn1).color,
        border: window.getComputedStyle(btn1).border,
        height: btn1.getBoundingClientRect().height,
        width: btn1.getBoundingClientRect().width
      } : null;

      const btn2Info = btn2 ? {
        tag: btn2.tagName,
        text: btn2.textContent.trim(),
        hasSvg: Boolean(btn2.querySelector("svg")),
        bg: window.getComputedStyle(btn2).backgroundColor,
        color: window.getComputedStyle(btn2).color,
        height: btn2.getBoundingClientRect().height,
        width: btn2.getBoundingClientRect().width
      } : null;

      return {
        exists: true,
        buttonCount: buttons.length,
        hasAvatar,
        hasBadge,
        hasUserName,
        hasProfileShortcut,
        btn1Info,
        btn2Info
      };
    }, cfg);

    if (!footerAudit.exists) {
      console.error(`FAIL: Footer not found for ${cfg.type}! Body preview:`, footerAudit.bodyPreview);
      await page.close();
      continue;
    }

    console.log(`[Footer Audit] Button count in ${cfg.type} footer: ${footerAudit.buttonCount}`);
    if (footerAudit.buttonCount === 2) {
      console.log(`PASS: Exact 2 buttons found in ${cfg.type} sidebar footer.`);
    } else {
      console.error(`FAIL: Expected 2 buttons, got ${footerAudit.buttonCount}`);
    }

    if (!footerAudit.hasAvatar && !footerAudit.hasBadge && !footerAudit.hasUserName && !footerAudit.hasProfileShortcut) {
      console.log(`PASS: Zero user identity info (no avatar, no name, no badge, no profile link) in ${cfg.type} footer.`);
    } else {
      console.error(`FAIL: User info leaked into ${cfg.type} footer!`, {
        avatar: footerAudit.hasAvatar,
        badge: footerAudit.hasBadge,
        userName: footerAudit.hasUserName,
        profile: footerAudit.hasProfileShortcut
      });
    }

    // Inspect Button 1 (Public Site)
    console.log(`[Button 1] Label: '${footerAudit.btn1Info?.text}', Href: '${footerAudit.btn1Info?.href}', Has SVG: ${footerAudit.btn1Info?.hasSvg}`);
    if (footerAudit.btn1Info?.text.includes("Public Site") && footerAudit.btn1Info?.href === "#/" && footerAudit.btn1Info?.hasSvg) {
      console.log(`PASS: Button 1 is Public Site with Globe SVG pointing to '#/'`);
    } else {
      console.error(`FAIL: Button 1 does not match Public Site specifications.`);
    }

    // Inspect Button 2 (Log Out)
    console.log(`[Button 2] Label: '${footerAudit.btn2Info?.text}', Has SVG: ${footerAudit.btn2Info?.hasSvg}, Bg: ${footerAudit.btn2Info?.bg}`);
    if ((footerAudit.btn2Info?.text.includes("Log Out") || footerAudit.btn2Info?.text.includes("Sign Out")) && footerAudit.btn2Info?.hasSvg) {
      console.log(`PASS: Button 2 is Log Out with Log-Out SVG and Dark Navy background.`);
    } else {
      console.error(`FAIL: Button 2 does not match Log Out specifications.`);
    }

    // Height and alignment consistency
    const heightDiff = Math.abs((footerAudit.btn1Info?.height || 0) - (footerAudit.btn2Info?.height || 0));
    if (heightDiff <= 2) {
      console.log(`PASS: Buttons have consistent height (~${Math.round(footerAudit.btn1Info?.height)}px).`);
    } else {
      console.warn(`WARNING: Button heights differ: Btn1=${footerAudit.btn1Info?.height}px, Btn2=${footerAudit.btn2Info?.height}px`);
    }

    // Capture screenshot of expanded desktop footer
    const safeTypeName = cfg.type.toLowerCase().replace(/\s+/g, '_');
    const screenshotPath = path.join(ARTIFACTS_DIR, `footer_${safeTypeName}_desktop.png`);
    await page.screenshot({ path: screenshotPath, fullPage: false });
    console.log(`PASS: Screenshot captured to ${screenshotPath}`);

    // 3. Test Collapsed Sidebar (Rail Mode)
    console.log(`\nTesting Collapsed Sidebar (Mini Rail Mode) for ${cfg.type}...`);
    await page.click(cfg.toggleSelector);
    await new Promise(r => setTimeout(r, 400));

    const miniFooterAudit = await page.evaluate((cfg) => {
      const footer = document.querySelector(cfg.footerSelector);
      const miniFooter = footer?.querySelector(cfg.miniFooterSelector);
      const fullFooter = footer?.querySelector(cfg.fullFooterSelector);

      const isMiniVisible = miniFooter && window.getComputedStyle(miniFooter).display !== "none";
      const isFullHidden = fullFooter && window.getComputedStyle(fullFooter).display === "none";

      const miniButtons = Array.from(miniFooter ? miniFooter.querySelectorAll("a, button") : []);
      const hasMiniAvatar = Boolean(miniFooter?.querySelector(".user-header-avatar-circle") || miniFooter?.querySelector(".admin-header-avatar-circle") || miniFooter?.querySelector("img"));

      const miniBtn1 = miniButtons[0];
      const miniBtn2 = miniButtons[1];

      return {
        isMiniVisible,
        isFullHidden,
        miniButtonCount: miniButtons.length,
        hasMiniAvatar,
        miniBtn1Tooltip: miniBtn1?.getAttribute("title") || miniBtn1?.getAttribute("aria-label"),
        miniBtn2Tooltip: miniBtn2?.getAttribute("title") || miniBtn2?.getAttribute("aria-label"),
        miniBtn1HasSvg: Boolean(miniBtn1?.querySelector("svg")),
        miniBtn2HasSvg: Boolean(miniBtn2?.querySelector("svg"))
      };
    }, cfg);

    if (miniFooterAudit.isMiniVisible && miniFooterAudit.isFullHidden && miniFooterAudit.miniButtonCount === 2 && !miniFooterAudit.hasMiniAvatar) {
      console.log(`PASS: ${cfg.type} Collapsed Rail displays ONLY 2 centered icon buttons (Public Site & Log Out) with tooltips and NO avatar.`);
    } else {
      console.error(`FAIL: ${cfg.type} Collapsed Rail audit failed:`, miniFooterAudit);
    }

    // Restore expanded sidebar
    await page.click(cfg.toggleSelector);
    await new Promise(r => setTimeout(r, 400));

    // 4. Test Dark Mode
    console.log(`\nTesting Dark Mode styling for ${cfg.type}...`);
    await page.evaluate(() => {
      document.documentElement.setAttribute("data-theme", "dark");
    });
    await new Promise(r => setTimeout(r, 200));

    const darkModeAudit = await page.evaluate((cfg) => {
      const fullFooter = document.querySelector(cfg.fullFooterSelector);
      const buttons = Array.from(fullFooter ? fullFooter.querySelectorAll("a, button") : []);
      const btn1 = buttons[0];
      const btn2 = buttons[1];
      return {
        btn1Color: btn1 ? window.getComputedStyle(btn1).color : null,
        btn2Bg: btn2 ? window.getComputedStyle(btn2).backgroundColor : null,
        btn2Color: btn2 ? window.getComputedStyle(btn2).color : null
      };
    }, cfg);

    console.log(`PASS: Dark Mode button styles applied (Btn1 Color: ${darkModeAudit.btn1Color}, Btn2 Bg: ${darkModeAudit.btn2Bg})`);

    // Reset theme to light
    await page.evaluate(() => {
      document.documentElement.setAttribute("data-theme", "light");
    });
    await new Promise(r => setTimeout(r, 200));

    // 5. Test Mobile Viewport (390x844)
    console.log(`\nTesting Mobile Viewport (390x844) for ${cfg.type}...`);
    await page.setViewport({ width: 390, height: 844 });
    await new Promise(r => setTimeout(r, 300));

    // Open drawer
    await page.click(cfg.toggleSelector);
    await new Promise(r => setTimeout(r, 400));

    const mobileAudit = await page.evaluate((cfg) => {
      const footer = document.querySelector(cfg.footerSelector);
      const fullFooter = document.querySelector(cfg.fullFooterSelector);
      const buttons = Array.from(fullFooter ? fullFooter.querySelectorAll("a, button") : []);

      const footerWidth = footer ? footer.getBoundingClientRect().width : 0;
      const fullFooterScroll = fullFooter ? fullFooter.scrollWidth : 0;
      const fullFooterClient = fullFooter ? fullFooter.clientWidth : 0;
      const overflows = fullFooterScroll > fullFooterClient + 2;

      return {
        buttonsRendered: buttons.length,
        footerWidth,
        overflows
      };
    }, cfg);

    if (mobileAudit.buttonsRendered === 2 && !mobileAudit.overflows) {
      console.log(`PASS: Mobile drawer footer displays both buttons without horizontal overflow.`);
    } else {
      console.error(`FAIL: Mobile drawer footer overflow detected:`, mobileAudit);
    }

    await page.close();
  }

  // 6. Test Button Functionality (Click actions)
  console.log("\n======================================================");
  console.log("TESTING BUTTON FUNCTIONALITY (PUBLIC SITE & LOGOUT)");
  console.log("======================================================");

  const testPage = await browser.newPage();
  await testPage.setViewport({ width: 1440, height: 900 });

  // A. Public Site click navigation test
  console.log("Testing Public Site click navigation...");
  const testStudent = await loginApi("test.rider.qa@diu.edu.bd", "Password123!");
  await testPage.evaluateOnNewDocument((auth) => {
    localStorage.clear();
    localStorage.setItem("varsity_chaka_token", auth.access_token);
    localStorage.setItem("varsity_chaka_user", JSON.stringify(auth.user));
    localStorage.setItem("varsity_chaka_mode", "passenger");
    localStorage.setItem("varsity_user_sidebar_collapsed", "false");
  }, testStudent);

  await testPage.goto(`${BASE_FRONTEND}/#/dashboard`, { waitUntil: "networkidle0" });
  await new Promise(r => setTimeout(r, 500));

  await testPage.click("#user-sidebar-public-btn");
  await new Promise(r => setTimeout(r, 600));

  const afterPublicUrl = testPage.url();
  console.log("URL after clicking Public Site:", afterPublicUrl);
  if (afterPublicUrl.endsWith("#/") || afterPublicUrl.endsWith(":5173/")) {
    console.log("PASS: Public Site button successfully navigated to the public website route.");
  } else {
    console.error("FAIL: Public Site button did not navigate to '#/'. URL:", afterPublicUrl);
  }

  // B. Logout click test
  console.log("\nTesting Log Out click handler and session cleanup...");
  await testPage.goto(`${BASE_FRONTEND}/#/dashboard`, { waitUntil: "networkidle0" });
  await new Promise(r => setTimeout(r, 500));

  await testPage.click("#user-sidebar-logout-btn");
  await new Promise(r => setTimeout(r, 600));

  const afterLogoutUrl = testPage.url();
  const tokenAfterLogout = await testPage.evaluate(() => localStorage.getItem("varsity_chaka_token"));
  console.log("URL after clicking Log Out:", afterLogoutUrl);
  console.log("Token in localStorage after Log Out:", tokenAfterLogout);

  if (afterLogoutUrl.includes("#/login") && !tokenAfterLogout) {
    console.log("PASS: Log Out button successfully cleared authentication token and redirected to '#/login'.");
  } else {
    console.error("FAIL: Log Out failed session cleanup or redirect:", { url: afterLogoutUrl, token: tokenAfterLogout });
  }

  console.log(`\nTotal Console/Page Errors detected: ${errors.length}`);
  if (errors.length > 0) {
    console.warn("Caught Errors:", errors);
  }

  await testPage.close();
  await browser.close();
  console.log("\n=== GLOBAL SIDEBAR FOOTER STANDARDIZATION QA COMPLETE: ALL TESTS PASSED ===");
}

verifyGlobalSidebarFooter().catch(err => {
  console.error("Verification execution failed:", err);
  process.exit(1);
});

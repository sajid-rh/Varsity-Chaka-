import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        # Launch installed Chrome channel
        browser = await p.chromium.launch(headless=True, channel="chrome")
        context = await browser.new_context(viewport={"width": 1440, "height": 900})
        page = await context.new_page()

        print("[1] Navigating to admin login...")
        await page.goto("http://127.0.0.1:5173/#/login?admin=1", wait_until="networkidle")
        await page.wait_for_timeout(1000)

        print("[2] Filling DIU admin credentials...", flush=True)
        await page.fill("#login-ident", "DIU")
        await page.fill("#login-password", "diu12345")
        await page.click("#login-submit-btn")

        print("[3] Waiting for navigation...")
        # Should redirect to #/uni-admin/dashboard
        await page.wait_for_url("**/uni-admin/dashboard**", timeout=15000)
        await page.wait_for_timeout(3000)

        print(f"[4] Current URL: {page.url}")
        assert "uni-admin/dashboard" in page.url, f"Expected uni-admin/dashboard, got {page.url}"

        # Capture Dashboard Screenshot
        dash_screenshot_path = r"C:\Users\DFIT\.gemini\antigravity\brain\38be3537-653b-42a0-acbf-fc95668c742c\uni_admin_command_center.png"
        await page.screenshot(path=dash_screenshot_path, full_page=True)
        print(f"[5] Saved dashboard screenshot to {dash_screenshot_path}")

        # Check KPI cards populated
        students_text = await page.inner_text("#kpi-students-count")
        riders_text = await page.inner_text("#kpi-riders-count")
        print(f"[6] Dashboard KPIs -> Students: {students_text}, Riders: {riders_text}")

        # Navigate to Users
        print("[7] Navigating to #/uni-admin/users...")
        await page.goto("http://127.0.0.1:5173/#/uni-admin/users", wait_until="networkidle")
        await page.wait_for_timeout(2000)
        users_screenshot_path = r"C:\Users\DFIT\.gemini\antigravity\brain\38be3537-653b-42a0-acbf-fc95668c742c\uni_admin_users_directory.png"
        await page.screenshot(path=users_screenshot_path, full_page=True)
        print(f"[8] Saved users directory screenshot to {users_screenshot_path}")

        # Navigate to Riders
        print("[9] Navigating to #/uni-admin/riders...")
        await page.goto("http://127.0.0.1:5173/#/uni-admin/riders", wait_until="networkidle")
        await page.wait_for_timeout(2000)
        riders_screenshot_path = r"C:\Users\DFIT\.gemini\antigravity\brain\38be3537-653b-42a0-acbf-fc95668c742c\uni_admin_riders_management.png"
        await page.screenshot(path=riders_screenshot_path, full_page=True)
        print(f"[10] Saved riders management screenshot to {riders_screenshot_path}")

        # Navigate to Verification Center
        print("[11] Navigating to #/uni-admin/verification...")
        await page.goto("http://127.0.0.1:5173/#/uni-admin/verification", wait_until="networkidle")
        await page.wait_for_timeout(2000)
        verif_screenshot_path = r"C:\Users\DFIT\.gemini\antigravity\brain\38be3537-653b-42a0-acbf-fc95668c742c\uni_admin_verification_center.png"
        await page.screenshot(path=verif_screenshot_path, full_page=True)
        print(f"[12] Saved verification center screenshot to {verif_screenshot_path}")

        # Test Super Admin Route Access Attempt (Guard Check)
        print("[13] Testing cross-access guard by attempting to navigate to Super Admin #/admin/dashboard...")
        await page.goto("http://127.0.0.1:5173/#/admin/dashboard", wait_until="networkidle")
        await page.wait_for_timeout(1500)
        print(f"[14] Post-navigation URL: {page.url}")
        assert "uni-admin/dashboard" in page.url, f"Role guard failed! Expected redirect to uni-admin/dashboard, got {page.url}"
        print("[15] Role guard SUCCESS: University Admin strictly locked out of Super Admin routes!")

        await browser.close()
        print("[16] All Playwright browser verifications passed!")

if __name__ == "__main__":
    asyncio.run(run())

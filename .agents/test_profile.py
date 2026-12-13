"""Run with Python and Playwright against the local server described in README.md."""

from playwright.sync_api import sync_playwright


def test_reflection(browser):
    page = browser.new_page(viewport={"width": 1366, "height": 768})
    page.goto("http://localhost:8000/", wait_until="domcontentloaded")
    page.click("#gate-enter-muted")
    cursor = page.locator(".avatar").evaluate("e => getComputedStyle(e).cursor")
    assert "webbed-foot.svg" in cursor and cursor.endswith("2 2, pointer")
    for selector in [".bio", "#m-vol", "#m-scrub"]:
        assert "webbed-foot" not in page.locator(selector).evaluate("e => getComputedStyle(e).cursor")
    sheet = page.locator(".profile-sheet")
    sheet.hover()
    page.wait_for_selector(".profile-sheet.reflecting")
    assert sheet.evaluate("s => getComputedStyle(s, '::before').pointerEvents") == "none"

    # A burst should only draw at the last coordinate, without an idle loop.
    assert sheet.evaluate("""async s => {
        const rect = s.getBoundingClientRect();
        const mutations = [];
        const observer = new MutationObserver(records => mutations.push(...records));
        observer.observe(s, { attributes: true, attributeFilter: ['style'] });
        const tick = () => new Promise(resolve => requestAnimationFrame(resolve));
        for (let x = 10; x <= 30; x++) {
            s.dispatchEvent(new PointerEvent('pointermove', {
                pointerType: 'mouse', clientX: rect.left + x, clientY: rect.top + 20
            }));
        }
        await tick();
        await tick();
        observer.disconnect();
        return mutations.length === 1 && s.style.getPropertyValue('--reflection') === '30px 20px';
    }""")
    page.keyboard.press("Tab")
    assert not page.locator(".reflecting").count()
    page.hover(".profile-socials a:first-child")
    page.wait_for_selector(".reflecting")
    page.mouse.move(1, 1)
    assert not page.locator(".reflecting").count()

    page.hover(".avatar")
    page.wait_for_selector(".reflecting")
    page.emulate_media(reduced_motion="reduce")
    page.wait_for_selector(".reflecting", state="detached")
    assert not sheet.evaluate("s => s.style.getPropertyValue('--reflection')")
    page.hover(".profile-work a:first-child")
    assert not page.locator(".reflecting").count()
    assert page.locator(".profile-work .i").first.evaluate("i => getComputedStyle(i).transform") == "none"
    page.emulate_media(reduced_motion="no-preference")
    page.click(".profile-work a:first-child")
    page.wait_for_selector("#greenville")
    page.go_back()
    page.hover(".avatar")
    page.wait_for_selector(".reflecting")
    page.close()


def test_touch(browser):
    page = browser.new_page(has_touch=True, viewport={"width": 390, "height": 844})
    page.goto("http://localhost:8000/", wait_until="domcontentloaded")
    page.tap("#gate-enter-muted")
    assert "webbed-foot" not in page.locator(".avatar").evaluate("e => getComputedStyle(e).cursor")
    page.tap(".avatar")
    assert "quack" in page.inner_text(".toast")
    assert not page.locator(".reflecting").count()
    page.close()


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        try:
            test_reflection(browser)
            test_touch(browser)
        finally:
            browser.close()

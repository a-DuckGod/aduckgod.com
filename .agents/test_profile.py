"""Run with Python and Playwright against the local server described in README.md."""

from playwright.sync_api import sync_playwright


def test_reflection(browser):
    page = browser.new_page(viewport={"width": 1366, "height": 768})
    page.goto("http://localhost:8000/", wait_until="domcontentloaded")
    page.click("#gate-enter-muted")
    for selector in [".avatar", ".tabs a:last-child", ".profile-work a:first-child"]:
        assert page.locator(selector).evaluate("e => getComputedStyle(e).cursor") == "pointer"
    for selector in [".bio", "#m-vol", "#m-scrub"]:
        assert "url(" not in page.locator(selector).evaluate("e => getComputedStyle(e).cursor")
    assert page.locator(".bio").evaluate("e => getComputedStyle(e).userSelect") == "none"
    assert page.locator(".dc-prof-handle").evaluate("e => getComputedStyle(e).userSelect") == "text"
    sheet = page.locator(".profile-sheet")
    sheet.hover()
    page.wait_for_selector(".profile-sheet.reflecting")
    assert sheet.evaluate("s => getComputedStyle(s, '::before').pointerEvents") == "none"

    # A burst should only draw at the last coordinate, without an idle loop.
    assert sheet.evaluate("""async s => {
        const stage = s.closest('.profile-stage');
        const rect = stage.getBoundingClientRect();
        const mutations = [];
        const observer = new MutationObserver(records => mutations.push(...records));
        observer.observe(s, { attributes: true, attributeFilter: ['style'] });
        const tick = () => new Promise(resolve => requestAnimationFrame(resolve));
        for (let x = 10; x <= 30; x++) {
            stage.dispatchEvent(new PointerEvent('pointermove', {
                pointerType: 'mouse', clientX: rect.left + x, clientY: rect.top + 20
            }));
        }
        await tick();
        const firstFrame = mutations.length;
        await tick();
        observer.disconnect();
        const point = s.style.getPropertyValue('--reflection').split(' ');
        const matches = (value, expected) =>
            value.endsWith('%') && Math.abs(parseFloat(value) - expected) < .01;
        // One draw writes a reflection point, pitch and yaw, then stops.
        return firstFrame === 3 && mutations.length === firstFrame &&
            matches(point[0], 3000 / rect.width) && matches(point[1], 2000 / rect.height);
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
    assert page.locator(".avatar").evaluate("e => getComputedStyle(e).cursor") == "pointer"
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

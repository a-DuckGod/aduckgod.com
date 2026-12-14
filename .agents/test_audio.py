"""Run with the README's local server: python .agents/test_audio.py [webkit].

Use BASE_URL to test local Wrangler instead. The player uses real WebM files;
only visibility transitions and explicit browser denials are simulated.
"""

import os
import sys

from playwright.sync_api import sync_playwright


def open_gate(browser, *, hold_requests=None):
    page = browser.new_page(viewport={"width": 414, "height": 896}, has_touch=True,
                            is_mobile=True, reduced_motion="reduce")
    page.route("https://**", lambda route: route.abort())
    page.route_web_socket("wss://**", lambda socket: None)
    if hold_requests is not None:
        page.route("**/assets/music/*", lambda route: hold_requests.append(route))
    page.add_init_script("""
        window.plays = [];
        const NativeAudio = window.Audio;
        window.Audio = function () {
            const a = window.track = new NativeAudio();
            const play = a.play.bind(a);
            a.play = () => {
                plays.push({ hidden: document.hidden, active: navigator.userActivation.isActive,
                             muted: a.muted, volume: a.volume });
                if (window.denyPlay) return Promise.reject(new DOMException('blocked', 'NotAllowedError'));
                return play();
            };
            return a;
        };
        window.visibility = hidden => {
            Object.defineProperties(document, {
                hidden: { configurable: true, value: hidden },
                visibilityState: { configurable: true, value: hidden ? 'hidden' : 'visible' }
            });
            document.dispatchEvent(new Event('visibilitychange'));
        };
        window.transition = type => dispatchEvent(new PageTransitionEvent(type, { persisted: true }));
    """)
    page.goto(os.getenv("BASE_URL", "http://localhost:8000/"), wait_until="domcontentloaded")
    return page


def expect_playing(page):
    page.wait_for_selector(".music-dock.is-playing", timeout=8000)
    assert page.evaluate("!track.paused && !track.muted && track.volume > 0")
    assert page.get_attribute("#m-play", "aria-label") == "Pause music"


def expect_stopped(page):
    assert page.evaluate("track.paused && track.muted")
    assert not page.locator(".music-dock.is-playing").count()
    assert page.get_attribute("#m-play", "aria-label") == "Play music"


def test_playing_then_hidden(browser):
    page = open_gate(browser)
    page.tap("#gate-enter")
    expect_playing(page)
    assert page.evaluate("plays[0].active && !plays[0].muted && plays[0].volume > 0")
    page.tap(".tabs a:last-child")
    page.wait_for_selector("#greenville")
    page.go_back()
    page.wait_for_selector("#profile-title")
    assert page.evaluate("plays.length === 1 && track.currentTime > 0")
    page.evaluate("visibility(true); transition('pagehide')")
    expect_stopped(page)
    before = page.evaluate("track.currentTime")
    page.evaluate("""visibility(false); track.dispatchEvent(new Event('ended'));
                      document.querySelector('#m-next').click()""")
    expect_stopped(page)  # visibility alone must not undo pagehide
    assert page.evaluate("track.currentTime") == before
    assert page.evaluate("plays.length") == 1
    page.evaluate("transition('pageshow'); visibility(false)")
    expect_playing(page)
    assert page.evaluate("plays.length === 2 && !plays[1].hidden")
    page.tap("#m-art-btn")
    page.tap("#m-play")
    page.evaluate("visibility(true); visibility(false)")
    expect_stopped(page)
    assert page.evaluate("plays.length") == 2
    page.close()


def test_pending_start(browser):
    held = []
    page = open_gate(browser, hold_requests=held)
    page.tap("#gate-enter")
    # Native play has fired but not a byte of the track has arrived.
    assert page.evaluate("!track.paused && track.readyState === 0 && plays.length === 1")
    assert not page.locator(".music-dock.is-playing").count()
    page.evaluate("visibility(true)")
    expect_stopped(page)
    page.unroute("**/assets/music/*")
    for route in held:
        route.continue_()
    page.evaluate("visibility(false); transition('pageshow')")
    expect_stopped(page)
    assert page.evaluate("plays.length") == 1
    assert page.is_visible("#m-play")
    page.tap("#m-play")
    expect_playing(page)
    assert page.evaluate("plays.length") == 2
    page.close()


def test_blocked_then_retry(browser):
    page = open_gate(browser)
    page.evaluate("window.denyPlay = true")
    page.tap("#gate-enter")
    page.wait_for_selector("#m-play")
    expect_stopped(page)
    assert "Play" in page.inner_text(".toast")
    page.evaluate("window.denyPlay = false")
    page.tap("#m-play")
    expect_playing(page)
    page.evaluate("visibility(true); window.denyPlay = true; visibility(false)")
    expect_stopped(page)
    page.evaluate("visibility(false); transition('pageshow')")
    assert page.evaluate("plays.length") == 3
    page.evaluate("window.denyPlay = false")
    page.tap("#m-play")
    expect_playing(page)
    page.close()


def test_enter_muted(browser):
    page = open_gate(browser)
    page.tap("#gate-enter-muted")
    page.evaluate("visibility(true); visibility(false); transition('pageshow')")
    expect_stopped(page)
    assert page.evaluate("plays.length") == 0
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        engine = sys.argv[1] if len(sys.argv) > 1 else "chromium"
        browser = getattr(pw, engine).launch()
        try:
            test_playing_then_hidden(browser)
            test_pending_start(browser)
            test_blocked_then_retry(browser)
            test_enter_muted(browser)
        finally:
            browser.close()

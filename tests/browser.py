"""Local, headless Playwright checks. Run from the project folder."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
URL = (ROOT / "index.html").as_uri()


def check_accessibility(page):
    # Optional extra check using a local axe-core file, without a CDN at runtime.
    axe = ROOT / ".test-work" / "axe.min.js"
    if axe.exists():
        if not page.evaluate("Boolean(window.axe)"):
            page.evaluate(axe.read_text(encoding="utf-8"))
        violations = page.evaluate("""async () => {
          const result = await axe.run({
            preload: false, runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa']
          });
          return result.violations.map(v => [v.id, v.nodes.map(n => n.target)]);
        }""")
        assert not violations, violations
        print("axe-core checks passed")


def check_layout(page):
    for width in [320, 390, 768, 1024, 1440]:
        page.set_viewport_size({"width": width, "height": 800})
        assert page.evaluate("document.body.scrollWidth <= innerWidth"), width
        page.locator("header .book").click()
        expect(page.get_by_role("dialog")).to_be_visible()
        assert page.locator("dialog").evaluate("el => el.scrollWidth <= el.clientWidth"), width
        page.keyboard.press("Escape")
        expect(page.locator("header .book")).to_be_focused()
    page.set_viewport_size({"width": 390, "height": 844})
    page.locator("#menu").focus()
    page.keyboard.press("Enter")
    expect(page.get_by_role("link", name="Home")).to_be_focused()
    page.keyboard.press("Escape")
    expect(page.locator("#menu")).to_be_focused()
    page.locator("#menu").click()
    page.get_by_role("link", name="Services", exact=True).click()
    expect(page.locator("nav")).to_be_hidden()
    assert page.url.endswith("#services")
    page.locator("#previous").click()
    expect(page.locator("#current")).to_have_text("03")
    page.locator("#next").click()
    expect(page.locator("#current")).to_have_text("01")
    print("Responsive layout, keyboard, mobile menu and carousel passed")


def check_form(page):
    loc = page.locator
    expect(loc("#hours dt")).to_have_count(7)
    expect(loc(".service:visible")).to_have_count(4)
    loc("#expand").click()
    expect(loc(".service:visible")).to_have_count(6)
    loc(".service").nth(4).click()
    expect(loc("#service")).to_have_value("4")
    expect(loc("#notice")).to_contain_text("won’t send or store")
    expect(loc("#time")).to_be_disabled()
    loc("form button").click()
    expect(loc("form")).to_be_visible()
    check_accessibility(page)
    # Monday morning in New York. The visitor is in a different calendar day.
    expect(loc("#date")).to_have_attribute("min", "2026-06-15")
    loc("#date").fill("2026-06-13")
    assert not loc("#date").evaluate("e => e.validity.valid")
    loc("#date").fill("2026-06-21")
    expect(loc("#schedule-hint")).to_contain_text("closed")
    expect(loc("#time")).to_be_disabled()
    loc("#date").fill("2026-06-15")
    expect(loc("#time option").nth(1)).to_have_attribute("value", "615")  # 10:15
    expect(loc("#time option").last).to_have_attribute("value", "1050")   # 17:30
    loc("#time").select_option("1050")
    loc("#service").select_option("3")
    expect(loc("#time")).to_have_value("")
    expect(loc("#time option").last).to_have_attribute("value", "1020")   # 17:00 + 60 min
    loc("#time").select_option("1020")
    loc("#customer").fill("  ")
    loc("#email").fill("invalid")
    assert not loc("#customer").evaluate("e => e.validity.valid")
    assert not loc("#email").evaluate("e => e.validity.valid")
    loc("#customer").fill("Sample Guest")
    loc("#email").fill("guest@example.com")
    loc("form button").click()
    expect(loc("#dialog-title")).to_be_focused()
    expect(loc("#preview")).to_contain_text("Nothing was sent or saved")
    expect(loc("#preview")).to_contain_text("guest@example.com")
    expect(loc("#preview")).to_contain_text("Cut & beard trim")
    check_accessibility(page)
    loc("#edit").click()
    expect(loc("#service")).to_be_focused()
    expect(loc("#time")).to_have_value("1020")
    loc("form button").click()
    loc("#done").click()
    expect(loc("#customer")).to_have_value("")
    expect(loc("#email")).to_have_value("")
    expect(loc("#preview dl")).to_be_empty()
    expect(loc(".service").nth(4)).to_be_focused()
    loc("#expand").click()
    expect(loc(".service:visible")).to_have_count(4)
    page.clock.set_fixed_time("2026-06-15T21:59:00Z")
    loc("header .book").click()
    loc("#date").fill("2026-06-15")
    expect(loc("#time")).to_be_disabled()
    expect(loc("#schedule-hint")).to_contain_text("No times fit")
    loc("#close").click()
    print("Service selection, time rules, validation, preview, edit and clearing passed")


def check_configuration(page):
    # Substitute a test configuration in memory. Keep the project's files untouched.
    config = (ROOT / "config.js").read_text(encoding="utf-8") + """
      shop.hours.Tuesday = ["13:00", "14:00"];
      shop.services = [{name: "Demo", price: 12.5, minutes: 40}];
      shop.intervalMinutes = 10;
    """
    page.route("**/config.js", lambda route: route.fulfill(body=config, content_type="text/javascript"))
    page.reload(wait_until="networkidle")
    expect(page.locator(".service")).to_have_count(1)
    expect(page.locator("#expand")).to_be_hidden()
    expect(page.locator(".price")).to_have_text("$12.50")
    expect(page.locator("#hours dd").nth(1)).to_contain_text("1:00 PM")
    page.locator(".service").click()
    page.locator("#date").fill("2026-06-16")
    expect(page.locator("#time option")).to_have_count(4)
    expect(page.locator("#time option").last).to_have_attribute("value", "800")
    print("Alternate price, duration, hours and interval passed")


def run():
    with TemporaryDirectory(dir=ROOT) as tmp:
        os.environ.update(TEMP=tmp, TMP=tmp, TMPDIR=tmp)
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=True)
            try:
                page = browser.new_page(timezone_id="Australia/Sydney", reduced_motion="reduce")
                page.set_default_timeout(4000)
                errors, requests = [], []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
                page.on("request", lambda req: requests.append(req.url))
                page.clock.set_fixed_time("2026-06-15T14:07:00Z")
                page.goto(URL, wait_until="networkidle")
                page.evaluate("document.fonts.ready")
                assert all(url.startswith(ROOT.as_uri() + "/") for url in requests)
                assert page.evaluate("Array.from(document.images).every(img => img.naturalWidth > 0)")
                check_accessibility(page)
                check_layout(page)
                requests.clear()
                check_form(page)
                assert not requests, requests
                assert page.evaluate("localStorage.length + sessionStorage.length") == 0
                assert page.evaluate("indexedDB.databases().then(dbs => dbs.length)") == 0
                assert not page.context.cookies()
                assert page.url == URL + "#services"
                print("No requests, navigation or browser storage writes detected during preview")
                check_configuration(page)
                assert not errors, errors
            finally:
                browser.close()


if __name__ == "__main__":
    run()

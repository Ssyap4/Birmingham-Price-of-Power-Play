"""Shared assertions for the current ten-attempt criminal chronicle contract."""
def assert_chronicle(page, touch):
    root = page.locator("#criminalScreen")
    assert root.locator(".cr-archive-overview > div").first.inner_text().split() == ["10", "Попыток"]
    assert root.locator(".cr-archive-count").inner_text() == "Показано 1–10 из 10"
    assert root.locator(".cr-epilogue-compact").count() == 10
    assert root.locator(".cr-record").count() == 10
    touch(page, '[data-archive-mission="CR01"]')
    assert root.locator(".cr-record").count() == 2
    assert root.locator(".cr-archive-count").inner_text() == "Показано 1–2 из 2"
    assert root.locator('[data-archive-mission="CR01"]').get_attribute("aria-pressed") == "true"
    assert root.locator('[data-archive-mission="CR01"]').evaluate("e=>document.activeElement===e")
    touch(page, '[data-archive-mission="all"]')
    assert root.locator(".cr-record").count() == 10
    assert root.locator('[data-action="archiveNext"]').is_disabled()
    touch(page, ".cr-record-body > summary")
    touch(page, ".cr-record-body[open] .cr-epilogue-compact > summary")
    assert root.locator(".cr-epilogue-compact[open]").count() == 1

def assert_common_rewards(page):
    root = page.locator("#campaignCriminalAchievements")
    assert root.locator(".campaign-criminal-intro").first.inner_text().startswith("10 завершённых попыток · 10 / 40 уникальных знаков ·")
    assert root.locator(".campaign-criminal-seal.earned").count() == 10

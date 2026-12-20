"""Optional local browser check. Start preview.py first."""
from playwright.sync_api import sync_playwright

base = 'http://127.0.0.1:3000/Knowledge_repo_test/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    page = browser.new_page()
    page.set_default_timeout(4000)
    page.on('pageerror', lambda err: print(err))
    page.goto(base)
    page.locator('article a[href*="throughput"]').first.click()
    page.wait_for_selector('article mjx-container svg')
    for slug, number in [('umap', '00861'), ('hdbscan', '00205')]:
        page.locator(f'article a[href$="/{slug}"]').first.click()
        page.wait_for_url(base+'papers/'+slug)
        assert page.locator(f'article a[href$="joss.{number}.pdf"]').count() == 1
        page.locator('article a[href$="/throughput"]').first.click()
        page.wait_for_url(base+'concepts/throughput')
    page.locator('.search-button:visible').first.click()
    page.locator('.search-bar:visible').first.fill('UMAP')
    page.wait_for_selector('.search-container a[href*="papers/umap"]')
    print('Nested links, originals, math and search passed')
    browser.close()

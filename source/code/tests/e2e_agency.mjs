import { chromium } from 'playwright';

const BASE = process.env.E2E_URL || 'http://127.0.0.1:4329';

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  // 1. Landing page /
  const resp = await page.goto(BASE, { waitUntil: 'networkidle' });
  if (!resp || resp.status() !== 200) throw new Error(`GET / returned ${resp?.status()}`);
  const h1 = await page.locator('h1').textContent();
  if (!h1?.includes('Design that answers the call.')) {
    throw new Error(`Unexpected H1: ${h1}`);
  }

  // 2. Trilingual dropdown switcher (EN -> HT -> EN)
  await page.getByRole('button', { name: 'Select language' }).click();
  await page.getByRole('button', { name: /Kreyòl Ayisyen/i }).click();
  const htH1 = await page.locator('h1').textContent();
  if (!htH1?.includes('reponn apèl la')) {
    throw new Error(`Kreyòl switch failed: ${htH1}`);
  }
  await page.getByRole('button', { name: 'Select language' }).click();
  await page.getByRole('button', { name: /English/i }).click();

  // 3. Work filter
  await page.getByRole('button', { name: 'humanitarian', exact: true }).click();
  await page.getByRole('button', { name: 'all', exact: true }).click();

  // 4. Subroutes & isolated account route (no public case management)
  for (const route of ['/work', '/works', '/blog', '/team', '/website', '/newsletter', '/atlas', '/services', '/lexicon', '/pricing', '/legal', '/humanitarian', '/account', '/dashboard', '/store', '/store/pod', '/store/swarm', '/store/sourcing', '/store/marketing', '/store/guardrails']) {
    const r = await page.goto(`${BASE}${route}`, { waitUntil: 'domcontentloaded' });
    if (!r || r.status() !== 200) throw new Error(`GET ${route} returned ${r?.status()}`);
  }

  // 5. Verify /store interactive storefront & desktop header Store link + subroutes dropdown
  await page.goto(`${BASE}/store`, { waitUntil: 'networkidle' });
  const storeH1 = await page.locator('h1').textContent();
  if (!storeH1?.includes('The Sovereign Store')) {
    throw new Error(`Unexpected /store H1: ${storeH1}`);
  }
  const desktopStoreVisible = await page.locator('header nav a[href="/store"]').first().isVisible();
  if (!desktopStoreVisible) {
    throw new Error('Desktop header Store link is not visible');
  }
  await page.getByRole('button', { name: 'Toggle store subroutes' }).click();
  const subPodVisible = await page.locator('header nav a[href="/store/pod"]').first().isVisible();
  if (!subPodVisible) {
    throw new Error('Desktop Store subroutes dropdown did not show /store/pod');
  }

  // 6. Verify mobile left-aligned sidebar drawer
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Toggle navigation menu' }).click();
  const drawer = page.locator('aside[aria-label="Mobile navigation drawer"]');
  await drawer.waitFor({ state: 'visible' });
  const box = await drawer.boundingBox();
  if (!box || box.x > 5) {
    throw new Error(`Mobile drawer expected on left edge (x <= 5), got x=${box?.x}`);
  }
  const mobileStoreVisible = await drawer.locator('a[href="/store"]').isVisible();
  if (!mobileStoreVisible) {
    throw new Error('Mobile drawer missing /store link');
  }

  await browser.close();
  if (errors.length > 0) {
    throw new Error(`Page errors: ${errors.join('; ')}`);
  }
  console.log('E2E PASS: /, trilingual i18n, filters, /work, /works, /blog, /team, /website, /newsletter, /atlas, /services, /lexicon, /pricing, /legal, /humanitarian, /account, /dashboard, /store/*');
}

main().catch((err) => {
  console.error('E2E FAIL:', err);
  process.exit(1);
});

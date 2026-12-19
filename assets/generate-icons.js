// Regenerates the app icon PNGs in this folder: node assets/generate-icons.js (uses Playwright/Chromium).
const { chromium } = require('playwright');
const OUT = __dirname + '/';
const GREEN = '#1B4332', GREEN2 = '#2D6A4F', GOLD = '#D4AF37', CREAM = '#FFF8E7', RED = '#C41E3A';

// Coin (denari) emblem centred at 0,0 with radius r
const coin = (r) => {
  let petals = '';
  for (let i = 0; i < 8; i++)
    petals += `<ellipse cx="0" cy="${-r * 0.42}" rx="${r * 0.13}" ry="${r * 0.3}" fill="${RED}" transform="rotate(${i * 45})"/>`;
  return `<circle r="${r}" fill="${GOLD}" stroke="#9C7A1E" stroke-width="${r * 0.08}"/>
    <circle r="${r * 0.82}" fill="none" stroke="#9C7A1E" stroke-width="${r * 0.04}"/>
    ${petals}<circle r="${r * 0.16}" fill="${GOLD}" stroke="#9C7A1E" stroke-width="${r * 0.04}"/>`;
};

// Two fanned cards; coordinates in a 1000x1000 box centred on 500,500, scaled by s.
const cards = (s = 1, mono = false) => {
  const W = 300, H = 440, R = 30;
  const back = mono
    ? `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="${R}" fill="#fff" opacity="0.55"/>`
    : `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="${R}" fill="${GREEN2}" stroke="${GOLD}" stroke-width="12"/>
       <rect x="${-W/2+30}" y="${-H/2+30}" width="${W-60}" height="${H-60}" rx="14" fill="none" stroke="${GOLD}" stroke-width="5"/>
       <path d="M0 -110 L80 0 L0 110 L-80 0 Z" fill="none" stroke="${GOLD}" stroke-width="6"/>
       <path d="M0 -60 L44 0 L0 60 L-44 0 Z" fill="${GOLD}"/>`;
  const front = mono
    ? `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="${R}" fill="#fff"/>
       <circle r="78" fill="#000"/><text x="${-W/2+28}" y="${-H/2+92}" font-family="Georgia, serif" font-weight="bold" font-size="90" fill="#000">7</text>`
    : `<rect x="${-W/2}" y="${-H/2}" width="${W}" height="${H}" rx="${R}" fill="${CREAM}" stroke="${GOLD}" stroke-width="12"/>
       <rect x="${-W/2+22}" y="${-H/2+22}" width="${W-44}" height="${H-44}" rx="16" fill="none" stroke="${GOLD}" stroke-width="3"/>
       <g transform="translate(0,20)">${coin(82)}</g>
       <text x="${-W/2+36}" y="${-H/2+100}" font-family="Georgia, 'DejaVu Serif', serif" font-weight="bold" font-size="88" fill="${RED}">7</text>
       <text x="${W/2-36}" y="${H/2-40}" font-family="Georgia, 'DejaVu Serif', serif" font-weight="bold" font-size="88" fill="${RED}" text-anchor="end" transform="rotate(180 ${W/2-60} ${H/2-70})">7</text>`;
  const shadow = mono ? '' : 'filter="url(#sh)"';
  return `<g transform="translate(500 500) scale(${s})">
    <g transform="translate(-70 10) rotate(-14)" ${shadow}>${back}</g>
    <g transform="translate(70 -5) rotate(10)" ${shadow}>${front}</g></g>`;
};

const defs = `<defs>
  <radialGradient id="felt" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="${GREEN2}"/><stop offset="1" stop-color="#0F2A1E"/></radialGradient>
  <filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#000" flood-opacity="0.45"/></filter></defs>`;
const svg = (inner, bg = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">${defs}${bg}${inner}</svg>`;
const feltBg = `<rect width="1000" height="1000" fill="url(#felt)"/>`;

const jobs = [
  ['icon.png', 1024, svg(cards(1.05), feltBg), false],
  ['android-icon-background.png', 512, svg('', feltBg), false],
  // adaptive foreground: keep inside the ~66% safe zone
  ['android-icon-foreground.png', 512, svg(cards(1.0)), true],
  ['android-icon-monochrome.png', 432, svg(cards(1.0, true)), true],
  ['splash-icon.png', 1024, svg(cards(0.8)), true],
  ['favicon.png', 48, svg(cards(1.1), feltBg), false],
];

(async () => {
  const browser = await chromium.launch();
  for (const [name, size, markup, transparent] of jobs) {
    const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    await page.setContent(`<html><body style="margin:0;background:transparent">${markup.replace('width="1000" height="1000"', `width="${size}" height="${size}"`)}</body></html>`);
    await page.screenshot({ path: OUT + name, omitBackground: transparent, clip: { x: 0, y: 0, width: size, height: size } });
    await page.close();
  }
  await browser.close();
})();

import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const fail = [];
const vercel = JSON.parse(read('vercel.json'));
const sitemap = read('sitemap.xml');
const resourcesData = read('resources-data.js');
function listHtmlFiles(dir = root, prefix = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    const rel = path.join(prefix, entry.name).replace(/\\/g, '/');
    if (entry.isDirectory()) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'components') return [];
      return listHtmlFiles(full, rel);
    }
    return entry.isFile() && entry.name.endsWith('.html') ? [rel] : [];
  });
}
const htmlFiles = listHtmlFiles();
const routes = new Map();
for (const file of htmlFiles) routes.set('/' + file.replace(/\.html$/, '').replace(/^index$/, ''), file);
routes.set('/', 'index.html');
for (const rewrite of vercel.rewrites || []) {
  const destination = rewrite.destination?.replace(/^\//, '');
  if (!destination || !fs.existsSync(path.join(root, destination))) fail.push('Missing rewrite destination: ' + rewrite.source + ' -> ' + rewrite.destination);
  routes.set(rewrite.source, destination);
}
const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
for (const loc of locs) {
  if (!loc.startsWith('https://www.vols4vets.com/')) fail.push('Bad sitemap host: ' + loc);
  const route = loc.replace('https://www.vols4vets.com', '') || '/';
  if (!routes.has(route)) fail.push('Sitemap route has no HTML or clean route: ' + route);
}
for (const file of htmlFiles) {
  const html = read(file);
  if (!html.includes('href="tel:988"') || !html.includes('href="sms:838255"') || !html.includes('href="tel:911"')) fail.push('Missing crisis bar: ' + file);
  if (!/<nav\b[^>]*aria-label="[^"]+"/.test(html)) fail.push('Missing main nav: ' + file);
  if (!/<footer\b[^>]*class="[^"]*\bsite-footer\b[^"]*"/.test(html)) fail.push('Missing footer: ' + file);
  const homeLanguage = file.match(/^(es|de|pt-br|fr)\.html$/)?.[1];
  const localizedGuide = /^(es|de|pt-br|fr)\/get-the-guide\.html$/.test(file);
  const localizedResource = file.match(/^(es|de|pt-br|fr)\/(?:dfas-mypay-retired-pay-and-account-access|knox-county-veteran-service-office-guide)\.html$/)?.[1];
  const localizedBlog = /^es\/blog(?:\/uss-swordfish)?\.html$/.test(file) ? "es" : undefined;
  const guideLanguage = homeLanguage || localizedResource || localizedBlog;
  const guidePath = (guideLanguage ? '/' + guideLanguage : '') + '/get-the-guide';
  if (localizedGuide) {
    if (!html.includes('href="/downloads/vols4vets-quick-help.pdf?v=field-guide" download')) fail.push('Missing direct PDF download: ' + file);
    if (html.includes('/api/free-guide')) fail.push('Unexpected form on a localized free guide: ' + file);
  } else if (html.split('href="' + guidePath + '"').length - 1 < 2) fail.push('Missing Free resources navigation or footer: ' + file);
}
const utilityPatterns = ['screen-flashlight','dvd-screensaver','glitch-screen','dead-pixel','best-screen-colors','backlight-bleed'];
for (const pattern of utilityPatterns) {
  if (sitemap.includes(pattern)) fail.push('Removed utility URL found in sitemap: ' + pattern);
}
vm.runInNewContext(resourcesData, { window: {} });
const required = ['/toolkits','/va-claim-starter-checklist','/housing-risk-action-checklist','/veteran-job-search-starter-kit','/dd214-replacement-checklist','/vso-appointment-packet','/mountain-home-va-appointment-prep','/legal-aid-deadline-checklist','/women-veterans-official-support-checklist','/family-caregiver-support-checklist','/tennessee-benefits-checklist','/county-office-call-script','/after-you-get-your-next-steps','/weekly-update-signup','/site-map','/feedback-guidelines'];
for (const route of required) {
  if (!routes.has(route)) fail.push('Missing clean route: ' + route);
  if (!sitemap.includes('https://www.vols4vets.com' + route)) fail.push('Missing sitemap URL: ' + route);
  if (!resourcesData.includes("url:'" + route + "'") && !resourcesData.includes('url:"' + route + '"')) fail.push('Missing search index entry: ' + route);
}
if (fail.length) {
  console.error(fail.join('\n'));
  process.exit(1);
}
console.log('validate-site ok: ' + htmlFiles.length + ' HTML files, ' + locs.length + ' sitemap URLs');

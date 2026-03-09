#!/usr/bin/env node
/**
 * Download City Images Script
 *
 * Downloads city images from the cityImages.ts database.
 * Cities with verified Unsplash URLs are downloaded directly.
 * Cities without URLs use Unsplash Search API (requires UNSPLASH_ACCESS_KEY).
 *
 * Usage:
 *   node scripts/downloadCityImages.js
 *
 * Options:
 *   --output <dir>     Output directory (default: ./public/city_images)
 *   --delay <ms>       Delay between downloads in ms (default: 300)
 *   --dry-run          Only list files, don't download
 *   --region <name>    Only download specific region
 *   --verified-only    Only download cities with verified URLs (no API key needed)
 *   --unverified-only  Only download cities WITHOUT verified URLs (requires API key)
 *   --limit <n>        Max number of cities to process
 *
 * Environment:
 *   UNSPLASH_ACCESS_KEY  Required for cities without pre-set URLs
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

// ==================== PARSE CITY DATA FROM TS FILE ====================

function loadCityData() {
  const tsPath = path.join(__dirname, '..', 'FlightmanagerPro-main', 'src', 'app', 'data', 'cityImages.ts');
  const altTsPath = path.join(__dirname, '..', 'src', 'app', 'data', 'cityImages.ts');

  if (!fs.existsSync(tsPath) && !fs.existsSync(altTsPath)) {
    console.error('cityImages.ts not found at:', tsPath);
    console.error('cityImages.ts alternative path not found at:', altTsPath);
    process.exit(1);
  }

  const existingTsPath = fs.existsSync(tsPath) ? tsPath : altTsPath;
  const content = fs.readFileSync(existingTsPath, 'utf8');

  // Extract all v() calls - verified entries
  const vRegex = /v\('([^']+)','([^']+)','([^']+)','([^']+)'\)/g;
  const cities = [];
  let match;

  while ((match = vRegex.exec(content)) !== null) {
    cities.push({
      city: match[1],
      country: match[2],
      region: match[3],
      url: match[4],
      searchQuery: `${match[1]} city ${match[2]} skyline`,
      filename: match[1].toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/_+$/, '') + '.jpg',
    });
  }

  // Extract spread arrays with e() or map() patterns for unverified cities
  // Pattern: ...['City1','City2',...].map(c => e(c,'Country','Region'))
  const spreadRegex = /\.\.\.\[([^\]]+)\]\.map\(c\s*=>\s*e\(c,'([^']+)','([^']+)'\)\)/g;
  while ((match = spreadRegex.exec(content)) !== null) {
    const cityList = match[1].match(/'([^']+)'/g);
    if (cityList) {
      cityList.forEach(c => {
        const cityName = c.replace(/'/g, '');
        cities.push({
          city: cityName,
          country: match[2],
          region: match[3],
          url: null,
          searchQuery: `${cityName} city ${match[2]} skyline`,
          filename: cityName.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/_+$/, '') + '.jpg',
        });
      });
    }
  }

  return cities;
}

// ==================== CLI ARGS ====================

const args = process.argv.slice(2);
const getArg = (name) => {
  const idx = args.indexOf(name);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : null;
};

const OUTPUT_DIR = getArg('--output') || './FlightmanagerPro-main/public/city_images';
const DELAY_MS = parseInt(getArg('--delay') || '300', 10);
const DRY_RUN = args.includes('--dry-run');
const REGION_FILTER = getArg('--region');
const VERIFIED_ONLY = args.includes('--verified-only');
const UNVERIFIED_ONLY = args.includes('--unverified-only');
const LIMIT = getArg('--limit') ? parseInt(getArg('--limit'), 10) : Infinity;
const UNSPLASH_KEY = process.env.UNSPLASH_ACCESS_KEY || '';

// ==================== DOWNLOAD FUNCTIONS ====================

function downloadFile(url, filepath) {
  return new Promise((resolve, reject) => {
    const request = (currentUrl, redirectCount = 0) => {
      if (redirectCount > 5) return reject(new Error('Too many redirects'));
      const proto = currentUrl.startsWith('https') ? https : http;
      proto.get(currentUrl, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return request(res.headers.location, redirectCount + 1);
        }
        if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`));
        const stream = fs.createWriteStream(filepath);
        res.pipe(stream);
        stream.on('finish', () => { stream.close(); resolve(fs.statSync(filepath).size); });
        stream.on('error', (err) => { fs.unlink(filepath, () => {}); reject(err); });
      }).on('error', reject);
    };
    request(url);
  });
}

function buildSearchQueries(img) {
  const city = img.city;
  const country = img.country;
  const base = img.searchQuery || `${city} city ${country} skyline`;

  const candidates = [
    base,
    `${city} ${country} city center`,
    `${city} ${country} landmark`,
    `${city} ${country} architecture`,
    `${city} ${country} downtown`,
    `${city} ${country} aerial city`,
    `${city} ${country}`,
  ];

  const uniq = [];
  const seen = new Set();
  for (const q of candidates) {
    const key = q.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    uniq.push(q.trim());
  }
  return uniq;
}

function chooseBestUnsplashResult(results) {
  if (!Array.isArray(results) || results.length === 0) return null;

  const scored = results
    .map((r) => {
      const w = Number(r.width || 0);
      const h = Number(r.height || 0);
      const ratio = h > 0 ? w / h : 0;
      const likes = Number(r.likes || 0);
      const score =
        (w >= 1920 ? 3 : 0) +
        (h >= 1080 ? 2 : 0) +
        (ratio >= 1.6 && ratio <= 2.1 ? 3 : 0) +
        Math.min(5, Math.floor(likes / 25));

      return { r, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored[0]?.r || null;
}

function searchUnsplash(img) {
  return new Promise((resolve, reject) => {
    const queries = buildSearchQueries(img);
    let idx = 0;

    const attempt = () => {
      if (idx >= queries.length) {
        reject(new Error('No results'));
        return;
      }

      const q = queries[idx++];
      const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(q)}&per_page=8&orientation=landscape`;

      https.get(url, {
        headers: { Authorization: `Client-ID ${UNSPLASH_KEY}` },
      }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          if (res.statusCode === 429 || /rate limit exceeded/i.test(data)) {
            reject(new Error('Rate limit exceeded'));
            return;
          }

          if (res.statusCode && res.statusCode >= 400) {
            reject(new Error(`HTTP ${res.statusCode}`));
            return;
          }

          let json;
          try {
            json = JSON.parse(data);
          } catch (e) {
            reject(new Error(`Parse error: ${e.message}`));
            return;
          }

          const best = chooseBestUnsplashResult(json.results || []);
          if (best?.urls?.regular) {
            resolve(best.urls.regular);
            return;
          }

          attempt();
        });
      }).on('error', reject);
    };

    attempt();
  });
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
function formatBytes(b) {
  if (b < 1024) return b + ' B';
  if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
  return (b / 1048576).toFixed(1) + ' MB';
}

// ==================== MAIN ====================

async function main() {
  let images = loadCityData();

  if (REGION_FILTER) images = images.filter(i => i.region.toLowerCase() === REGION_FILTER.toLowerCase());
  if (VERIFIED_ONLY) images = images.filter(i => i.url !== null);
  if (UNVERIFIED_ONLY) images = images.filter(i => i.url === null);
  if (images.length > LIMIT) images = images.slice(0, LIMIT);

  const needsApi = images.some(i => !i.url);

  console.log('=========================================');
  console.log('  City Images Downloader');
  console.log('=========================================');
  console.log(`  Total images:   ${images.length}`);
  console.log(`  With URL:       ${images.filter(i => i.url).length}`);
  console.log(`  Need API:       ${images.filter(i => !i.url).length}`);
  console.log(`  Output dir:     ${path.resolve(OUTPUT_DIR)}`);
  console.log(`  Delay:          ${DELAY_MS}ms`);
  if (REGION_FILTER) console.log(`  Region:         ${REGION_FILTER}`);
  if (DRY_RUN) console.log('  MODE:           DRY RUN');
  if (needsApi && !UNSPLASH_KEY) {
    console.log('\n  WARNING: Some cities need Unsplash API but UNSPLASH_ACCESS_KEY is not set.');
    console.log('  Those cities will be skipped. Set env var or use --verified-only.');
  }
  console.log('=========================================\n');

  // Region summary
  const regionCount = {};
  images.forEach(i => regionCount[i.region] = (regionCount[i.region] || 0) + 1);
  console.log('By region:');
  Object.entries(regionCount).forEach(([r, c]) => console.log(`  ${r}: ${c} cities`));
  console.log('');

  if (DRY_RUN) {
    images.forEach((img, i) => {
      const status = img.url ? 'URL' : 'API';
      console.log(`  [${i + 1}] [${status}] ${img.city}, ${img.country} -> ${img.region}/${img.filename}`);
    });
    console.log(`\nDry run complete. ${images.length} images would be downloaded.`);
    return;
  }

  // Create directories
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  [...new Set(images.map(i => i.region))].forEach(r => {
    fs.mkdirSync(path.join(OUTPUT_DIR, r.toLowerCase()), { recursive: true });
  });

  let downloaded = 0, failed = 0, skipped = 0, apiSearched = 0, totalBytes = 0;
  const failures = [];

  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    const regionDir = img.region.toLowerCase();
    const filepath = path.join(OUTPUT_DIR, regionDir, img.filename);

    // Skip existing
    if (fs.existsSync(filepath) && fs.statSync(filepath).size > 1000) {
      skipped++;
      continue;
    }

    let downloadUrl = img.url;

    // If no URL, try Unsplash API
    if (!downloadUrl) {
      if (!UNSPLASH_KEY) { skipped++; continue; }
      try {
        process.stdout.write(`  [${i + 1}/${images.length}] Searching "${img.searchQuery}"... `);
        downloadUrl = await searchUnsplash(img);
        apiSearched++;
        console.log('found');
        await sleep(100); // rate limit for search
      } catch (err) {
        failed++;
        failures.push({ city: img.city, error: `Search: ${err.message}` });
        console.log(`not found`);
        continue;
      }
    }

    try {
      process.stdout.write(`  [${i + 1}/${images.length}] ${img.city}, ${img.country}... `);
      const size = await downloadFile(downloadUrl, filepath);
      totalBytes += size;
      downloaded++;
      console.log(`OK (${formatBytes(size)})`);
    } catch (err) {
      failed++;
      failures.push({ city: img.city, error: err.message });
      console.log(`FAIL: ${err.message}`);
    }

    if (i < images.length - 1) await sleep(DELAY_MS);
  }

  console.log('\n=========================================');
  console.log('  DOWNLOAD COMPLETE');
  console.log('=========================================');
  console.log(`  Downloaded:    ${downloaded} (${formatBytes(totalBytes)})`);
  console.log(`  API searches:  ${apiSearched}`);
  console.log(`  Skipped:       ${skipped}`);
  console.log(`  Failed:        ${failed}`);
  console.log(`  Output:        ${path.resolve(OUTPUT_DIR)}`);

  if (failures.length > 0) {
    console.log('\n  Failed:');
    failures.forEach(f => console.log(`    - ${f.city}: ${f.error}`));
  }

  // Write index
  const indexPath = path.join(OUTPUT_DIR, 'index.json');
  fs.writeFileSync(indexPath, JSON.stringify(images.map(i => ({
    city: i.city, country: i.country, region: i.region,
    filename: `${i.region.toLowerCase()}/${i.filename}`,
    hasUrl: !!i.url,
  })), null, 2));
  console.log(`\n  Index: ${indexPath}`);
  console.log('=========================================');
}

main().catch(err => { console.error('Fatal:', err); process.exit(1); });

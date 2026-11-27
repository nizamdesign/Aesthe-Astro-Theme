#!/usr/bin/env node
/**
 * Seed the Aesthe demo content (blog categories, projects, services, blog posts) into Strapi.
 *
 *   npm run seed
 *
 * Entries are written through the Strapi MCP server (/mcp) with its generated
 * list_* / create_* / update_* / publish_* tools. The MCP server cannot upload
 * files, so images are uploaded first through the admin upload endpoint and
 * then referenced by id (media fields) or by URL (images inside rich text).
 *
 * Re-running is safe: entries are matched by slug and updated, and images
 * already in the Media Library (same file name) are reused.
 *
 * Environment (read from the shell, then from strapi/.env and strapi/.admin-credentials):
 *   STRAPI_URL             default http://localhost:<PORT from .env>
 *   STRAPI_MCP_TOKEN       Admin token for the MCP server (or strapi/.mcp-token)
 *   STRAPI_ADMIN_EMAIL     admin login, used only to upload images
 *   STRAPI_ADMIN_PASSWORD
 */
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const seedDir = path.join(root, 'data', 'seed');

async function readEnvFile(file) {
  if (!existsSync(file)) return {};
  const out = {};
  for (const line of (await readFile(file, 'utf8')).split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
  return out;
}

const fileEnv = {
  ...(await readEnvFile(path.join(root, '.env'))),
  ...(await readEnvFile(path.join(root, '.admin-credentials'))),
};
const env = (key, fallback) => process.env[key] || fileEnv[key] || fallback;

const STRAPI_URL = env('STRAPI_URL', `http://localhost:${env('PORT', '1365')}`).replace(/\/+$/, '');
const tokenFile = path.join(root, '.mcp-token');
const MCP_TOKEN = env('STRAPI_MCP_TOKEN') ?? (existsSync(tokenFile) ? (await readFile(tokenFile, 'utf8')).trim() : undefined);
const ADMIN_EMAIL = env('STRAPI_ADMIN_EMAIL');
const ADMIN_PASSWORD = env('STRAPI_ADMIN_PASSWORD');

function fail(msg) {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
}

if (!MCP_TOKEN) fail('Missing STRAPI_MCP_TOKEN (an Admin token for the MCP server). See strapi/README.md.');
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) fail('Missing STRAPI_ADMIN_EMAIL / STRAPI_ADMIN_PASSWORD (needed to upload images).');

// ------------------------------------------------------------------ MCP client
let rpcId = 0;
async function mcp(name, args = {}) {
  const res = await fetch(`${STRAPI_URL}/mcp`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${MCP_TOKEN}`,
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: ++rpcId, method: 'tools/call', params: { name, arguments: args } }),
  });
  const text = await res.text();
  if (!res.ok) fail(`MCP ${name} failed (${res.status}): ${text.slice(0, 500)}`);
  // Streamable HTTP may answer as an SSE stream or as plain JSON.
  const payload = /^\s*(event|data):/m.test(text)
    ? text.split('\n').filter((l) => l.startsWith('data:')).map((l) => l.slice(5).trim()).join('')
    : text;
  const msg = JSON.parse(payload);
  if (msg.error) fail(`MCP ${name} error: ${JSON.stringify(msg.error)}`);
  const result = msg.result;
  if (result?.isError) fail(`MCP ${name} returned an error: ${result.content?.map((c) => c.text).join(' ')}`);
  return result?.structuredContent ?? JSON.parse(result?.content?.[0]?.text ?? 'null');
}

// ------------------------------------------------------------------ media
async function adminJwt() {
  const res = await fetch(`${STRAPI_URL}/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  });
  if (!res.ok) fail(`Admin login failed (${res.status}). Check STRAPI_ADMIN_EMAIL / STRAPI_ADMIN_PASSWORD.`);
  return (await res.json()).data.token;
}

async function existingMedia() {
  const byName = new Map();
  for (let page = 1; ; page++) {
    const { results, pagination } = await mcp('media_list_assets', { page, pageSize: 100 });
    for (const f of results ?? []) byName.set(f.name, f);
    if (!pagination || page >= pagination.pageCount) break;
  }
  return byName;
}

const MIME = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };

async function uploadAll() {
  const jwt = await adminJwt();
  const have = await existingMedia();
  const files = (await readdir(path.join(seedDir, 'images'))).filter((f) => !f.startsWith('.'));
  const media = new Map();
  for (const name of files) {
    if (have.has(name)) {
      media.set(name, have.get(name));
      continue;
    }
    const buf = await readFile(path.join(seedDir, 'images', name));
    const form = new FormData();
    form.append('files', new Blob([buf], { type: MIME[path.extname(name).toLowerCase()] ?? 'application/octet-stream' }), name);
    form.append('fileInfo', JSON.stringify({ name, alternativeText: '' }));
    const res = await fetch(`${STRAPI_URL}/upload`, { method: 'POST', headers: { Authorization: `Bearer ${jwt}` }, body: form });
    if (!res.ok) fail(`Upload of ${name} failed (${res.status}): ${(await res.text()).slice(0, 300)}`);
    const [file] = await res.json();
    media.set(name, file);
    console.log(`  ↑ ${name}`);
  }
  return media;
}

// ------------------------------------------------------------------ entries
async function upsert(type, slug, data) {
  const found = await mcp(`list_${type}`, { filters: { slug: { $eq: slug } }, status: 'draft', pageSize: 1 });
  const current = found?.results?.[0];
  const doc = current
    ? await mcp(`update_${type}`, { documentId: current.documentId, data })
    : await mcp(`create_${type}`, { data });
  const documentId = doc?.documentId ?? doc?.data?.documentId ?? current?.documentId;
  if (!documentId) fail(`Could not read documentId for ${type} ${slug}: ${JSON.stringify(doc).slice(0, 300)}`);
  await mcp(`publish_${type}`, { documentId });
  return documentId;
}

const seed = JSON.parse(await readFile(path.join(seedDir, 'content.json'), 'utf8'));

console.log(`Seeding ${STRAPI_URL}`);
console.log('Media');
const media = await uploadAll();
const file = (name) => {
  const f = media.get(name);
  if (!f) fail(`Seed image not found: ${name}`);
  return f;
};
const mediaId = (name) => (name ? file(name).id : null);
// Rich text references seed images as "media:<file name>"; store the uploaded file's URL.
const richText = (html) => html.replace(/media:([\w.-]+)/g, (_, name) => file(name).url);

// content.json lists entries oldest first, so Strapi's createdAt keeps the
// original newest-first order of services, blog posts and categories.
console.log('Blog categories');
const categoryIds = new Map();
for (const c of seed.blogCategories) {
  // MCP tool names use the content type's singular name as is: list_blog-category, create_blog-category, ...
  categoryIds.set(c.slug, await upsert('blog-category', c.slug, { name: c.name, slug: c.slug }));
  console.log(`  ✓ ${c.slug}`);
}

console.log('Projects');
for (const p of seed.projects) {
  await upsert('project', p.slug, {
    title: p.title,
    slug: p.slug,
    summary: p.summary,
    image: mediaId(p.image),
    date: p.date,
    order: p.order,
    details: richText(p.details),
  });
  console.log(`  ✓ ${p.slug}`);
}

console.log('Services');
for (const s of seed.services) {
  await upsert('service', s.slug, {
    title: s.title,
    slug: s.slug,
    summary: s.summary,
    image: mediaId(s.image),
    details: richText(s.details),
  });
  console.log(`  ✓ ${s.slug}`);
}

console.log('Blogs');
for (const b of seed.blogs) {
  const category = categoryIds.get(b.category);
  if (!category) fail(`Unknown blog category "${b.category}" for ${b.slug}`);
  await upsert('blog', b.slug, {
    title: b.title,
    slug: b.slug,
    category,
    image: mediaId(b.image),
    detailsImage: mediaId(b.detailsImage),
    readingTime: b.readingTime,
    date: b.date,
    content: richText(b.content),
  });
  console.log(`  ✓ ${b.slug}`);
}

console.log('\nDone.');

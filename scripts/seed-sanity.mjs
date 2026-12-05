/**
 * One-time seed script to upload existing static projects & public/assets images into Sanity.
 *
 * Usage:
 *   SANITY_PROJECT_ID=xxx SANITY_API_TOKEN=xxx node scripts/seed-sanity.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@sanity/client';

const projectId = process.env.SANITY_PROJECT_ID || process.env.VITE_SANITY_PROJECT_ID;
const dataset = process.env.SANITY_DATASET || process.env.VITE_SANITY_DATASET || 'production';
const token = process.env.SANITY_API_TOKEN;

if (!projectId || !token) {
  console.error('Missing SANITY_PROJECT_ID or SANITY_API_TOKEN environment variables.');
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: '2025-01-01',
  token,
  useCdn: false,
});

// Load projects array from src/data/projects.ts using simple TS-to-JS strip
const projectsFile = fs.readFileSync(path.resolve('src/data/projects.ts'), 'utf8');
const stripped = projectsFile
  .replace(/^import .*?;\r?\n/gm, '')
  .replace('export const projects: Project[] =', 'return');
const projects = new Function(stripped)();

const uploadedAssets = new Map();

async function uploadLocalImage(publicPath) {
  if (uploadedAssets.has(publicPath)) {
    return uploadedAssets.get(publicPath);
  }
  const absPath = path.resolve('public', publicPath.replace(/^\//, ''));
  if (!fs.existsSync(absPath)) {
    throw new Error(`Missing local asset: ${absPath}`);
  }
  const stream = fs.createReadStream(absPath);
  const asset = await client.assets.upload('image', stream, {
    filename: path.basename(absPath),
  });
  const ref = {
    _type: 'image',
    asset: { _type: 'reference', _ref: asset._id },
  };
  uploadedAssets.set(publicPath, ref);
  return ref;
}

async function seed() {
  console.log(`Seeding ${projects.length} projects into Sanity (${projectId}/${dataset})...`);

  for (let i = 0; i < projects.length; i++) {
    const p = projects[i];
    console.log(`[${i + 1}/${projects.length}] Uploading assets for ${p.title}...`);

    const coverImage = await uploadLocalImage(p.coverImage);
    const gallery = [];
    for (let g = 0; g < p.gallery.length; g++) {
      const imgRef = await uploadLocalImage(p.gallery[g]);
      gallery.push({ ...imgRef, _key: `gallery-${g}` });
    }

    const orderRank = `0|${String(i + 1).padStart(6, '0')}:`;

    await client.createOrReplace({
      _id: `project-${p.id}`,
      _type: 'project',
      orderRank,
      title: p.title,
      slug: { _type: 'slug', current: p.id },
      subtitle: p.subtitle,
      category: p.category,
      location: p.location,
      year: p.year,
      coverImage,
      gallery,
      description: p.description,
      scope: p.scope,
      specs: p.specs,
    });
    console.log(`  ✓ Saved ${p.id}`);
  }

  console.log('Done! All projects seeded.');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

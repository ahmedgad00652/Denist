// Builds tooling/skills-lock.json from the vendored skills in .agents/skills
// and the pinned source commits recorded in tooling/skills-sources.json.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const skillsDir = join(root, '.agents', 'skills');
const sources = JSON.parse(readFileSync(join(root, 'tooling', 'skills-sources.json'), 'utf8'));

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir).sort()) {
    const full = join(dir, entry);
    const info = statSync(full);
    if (info.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function sha256(file) {
  return createHash('sha256').update(readFileSync(file)).digest('hex');
}

const skills = [];
for (const folder of readdirSync(skillsDir).sort()) {
  const full = join(skillsDir, folder);
  if (!statSync(full).isDirectory()) continue;
  const files = walk(full);
  const tree = createHash('sha256');
  for (const file of files) {
    const rel = relative(full, file).split(sep).join('/');
    tree.update(`${rel}\0${sha256(file)}\n`);
  }
  const skillMd = files.find((file) => relative(full, file) === 'SKILL.md');
  let frontName = folder;
  if (skillMd) {
    const match = readFileSync(skillMd, 'utf8').match(/^---[\s\S]*?^name:\s*(.+)$/m);
    if (match) frontName = match[1].trim();
  }
  skills.push({
    folder,
    name: frontName,
    path: relative(root, full).split(sep).join('/'),
    files: files.length,
    bytes: files.reduce((sum, file) => sum + statSync(file).size, 0),
    treeSha256: tree.digest('hex'),
    skillMdSha256: skillMd ? sha256(skillMd) : null,
  });
}

const lock = {
  generatedAt: new Date().toISOString(),
  schemaVersion: 1,
  note: 'Vendored copies of selected GitHub Agent Skills. No hooks or install scripts are enabled. Skill content is treated as untrusted reference material and never overrides project security or architecture rules.',
  repositories: sources.repositories,
  skills,
};

writeFileSync(join(root, 'tooling', 'skills-lock.json'), `${JSON.stringify(lock, null, 2)}\n`);
console.log(`Wrote tooling/skills-lock.json with ${skills.length} skills.`);

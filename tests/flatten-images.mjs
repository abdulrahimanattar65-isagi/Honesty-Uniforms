import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const workspace = fs.realpathSync('.');
const imageRoot = fs.realpathSync('assets/images');
if (!imageRoot.startsWith(workspace + path.sep)) throw new Error('Images must be inside the workspace');
const files = [];
const directories = [];
function collect(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.resolve(directory, entry.name);
    if (!target.startsWith(imageRoot + path.sep) || entry.isSymbolicLink()) throw new Error(`Unsafe image path: ${target}`);
    if (entry.isDirectory()) { directories.push(target); collect(target); }
    else if (entry.isFile()) files.push(target);
  }
}
collect(imageRoot);
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const prefix = directory => path.relative(imageRoot, directory).split(path.sep).map(part => part.replaceAll(' ', '-')).join('-') + '-';
const manifest = files.map(from => ({
  from,
  to: path.resolve(imageRoot, path.dirname(from) === imageRoot ? path.basename(from) : prefix(path.dirname(from)) + path.basename(from)),
  hash: hash(from),
}));
const names = new Set();
for (const item of manifest) {
  if (!item.to.startsWith(imageRoot + path.sep)) throw new Error('Destination outside images');
  const name = item.to.toLowerCase();
  if (names.has(name)) throw new Error(`Filename collision: ${item.to}`);
  names.add(name);
}

// Update directory prefixes, including template strings used by galleries.
const replacements = directories.map(directory => {
  const relative = path.relative(imageRoot, directory).split(path.sep).join('/');
  return [relative + '/', prefix(directory)];
}).sort((a, b) => b[0].length - a[0].length);
const textFiles = [];
function collectText(directory, recursive = true) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory() && recursive) collectText(target);
    else if (entry.isFile() && /\.(tsx?|jsx?|css|json|html|mjs|cjs|md)$/.test(entry.name)) textFiles.push(target);
  }
}
collectText('src');
collectText('tests');
collectText('.', false);
let updated = 0;
for (const file of textFiles) {
  if (path.resolve(file) === path.resolve('tests/flatten-images.mjs')) continue;
  const original = fs.readFileSync(file, 'utf8');
  let text = original;
  for (const [from, to] of replacements) {
    text = text.replaceAll('assets/images/' + from, 'assets/images/' + to);
    text = text.replaceAll('assets/images/' + from.replaceAll(' ', '%20'), 'assets/images/' + to);
  }
  if (text !== original) { fs.writeFileSync(file, text); updated++; }
}
for (const item of manifest) if (item.from !== item.to) fs.renameSync(item.from, item.to);
for (const item of manifest) if (hash(item.to) !== item.hash) throw new Error(`Image changed: ${item.to}`);
// Only remove verified, empty directories, deepest first.
for (const directory of directories.sort((a, b) => b.length - a.length)) {
  if (!directory.startsWith(imageRoot + path.sep)) throw new Error('Directory outside images');
  fs.rmdirSync(directory);
}
if (fs.readdirSync(imageRoot).length !== files.length) throw new Error('Image count changed');
fs.mkdirSync('.tools', { recursive: true });
fs.writeFileSync('.tools/image-flatten-manifest.json', JSON.stringify(manifest, null, 2));
console.log(`Preserved ${files.length} images with matching SHA-256 hashes; removed ${directories.length} empty folders; updated ${updated} source/reference files.`);

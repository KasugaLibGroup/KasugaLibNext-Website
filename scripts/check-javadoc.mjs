import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2] ?? 'public/javadoc';
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const index = read('index.json');
assert(Array.isArray(index) && index.length, 'Empty Javadoc index');
const packages = Map.groupBy(index, entry => `${entry.module}/${entry.pkg}.json`);
const expected = new Set(['index.json', ...packages.keys()]);
for (const file of fs.readdirSync(root, {recursive: true, withFileTypes: true})) {
  if (file.isDirectory()) continue;
  const relative = path.relative(root, path.join(file.parentPath, file.name)).split(path.sep).join('/');
  assert(file.isFile() && expected.has(relative), `Unexpected snapshot entry: ${relative}`);
}
let members = 0;
for (const [file, entries] of packages) {
  assert.match(file, /^[\w-]+\/[\w$]+(?:\.[\w$]+)*\.json$/);
  const types = read(file);
  assert.equal(types.length, entries.length, file);
  for (const [i, type] of types.entries()) {
    const {module, pkg, name, kind} = type;
    assert(type.signature && typeof type.doc === 'string', `${file}: ${name}`);
    const names = new Set();
    for (const member of type.members) {
      assert(member.name && member.signature && typeof member.doc === 'string', `${file}: ${name}`);
      names.add(member.name);
      members++;
    }
    assert.deepEqual(entries[i], {module, pkg, name, kind, names: [...names]}, file);
  }
}
assert(members > 0, 'No API members');
console.log(`Verified ${index.length} types and ${members} members in ${packages.size} package files`);

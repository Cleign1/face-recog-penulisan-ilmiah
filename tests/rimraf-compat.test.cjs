const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { promisify } = require('node:util');
const rimraf = require('../patches/rimraf-compat');

const makeTree = () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'face-rimraf-test-'));
  fs.mkdirSync(path.join(directory, 'nested/deeper'), { recursive: true });
  fs.writeFileSync(path.join(directory, 'nested/deeper/file.txt'), 'fixture');
  return directory;
};

test('rimraf stand-in removes a tree with the callback API used by node-pre-gyp', async () => {
  const directory = makeTree();
  await new Promise((resolve, reject) => rimraf(directory, (error) => (error ? reject(error) : resolve())));
  assert.equal(fs.existsSync(directory), false);
});

test('rimraf stand-in works through util.promisify as the TensorFlow installer uses it', async () => {
  const directory = makeTree();
  await promisify(rimraf)(directory);
  assert.equal(fs.existsSync(directory), false);
  await promisify(rimraf)(directory);
});

test('rimraf stand-in sync API accepts options as flat-cache passes them', () => {
  const directory = makeTree();
  rimraf.sync(directory, { glob: false });
  assert.equal(fs.existsSync(directory), false);
  rimraf.sync(directory);
});

test('rimraf stand-in treats glob characters as literal path text', () => {
  const directory = makeTree();
  fs.mkdirSync(path.join(directory, 'keep'));
  rimraf.sync(path.join(directory, '*'));
  assert(fs.existsSync(path.join(directory, 'keep')));
  rimraf.sync(directory);
});

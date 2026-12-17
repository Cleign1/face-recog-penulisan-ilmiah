'use strict';
// Stand-in for rimraf 2/3, used by @tensorflow/tfjs-node, @mapbox/node-pre-gyp
// and flat-cache. They only pass literal paths, so glob matching is not needed.
const fs = require('node:fs');

const options = { recursive: true, force: true, maxRetries: 3 };

function rimraf(path, opts, callback) {
  if (typeof opts === 'function') callback = opts;
  if (typeof callback !== 'function') throw new TypeError('rimraf: callback function required');
  fs.rm(path, options, (error) => callback(error || null));
}

rimraf.sync = function rimrafSync(path) {
  fs.rmSync(path, options);
};

module.exports = rimraf;

'use strict';
// Thin adapter exposing `crc32(input, initialState)` of @node-rs/crc32 (the subset yauzl-promise uses).
// The real module loads a native .node binding that cannot be committed in dist/, so this shim
// replaces it via an npm override and delegates to Node's built-in zlib.crc32 (Node >= 22.2 / 20.15).
const zlib = require('zlib');
function crc32(input, initialState) {
    const data = typeof input === 'string' || ArrayBuffer.isView(input) ? input : Buffer.from(input);
    return zlib.crc32(data, initialState || 0);
}
module.exports = { crc32 };

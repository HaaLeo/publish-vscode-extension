'use strict';
// Pure JS IEEE CRC-32 compatible with `crc32(input, initialState)` of @node-rs/crc32.
// The real module loads a native .node binding that cannot be committed in dist/.
const TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
        c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    }
    TABLE[n] = c >>> 0;
}

function crc32(input, initialState) {
    const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
    let crc = ~(initialState || 0) >>> 0;
    for (let i = 0; i < buf.length; i++) {
        crc = TABLE[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
    }
    return ~crc >>> 0;
}

module.exports = { crc32 };

'use strict';
/* eslint-disable no-bitwise */
import * as crypto from 'crypto';
import { expect } from 'chai';
import { crc32 } from '@node-rs/crc32';
describe('crc32 shim', () => {
    it('should match known IEEE vectors.', () => {
        expect(crc32('')).to.equal(0);
        expect(crc32('123456789')).to.equal(0xCBF43926);
        expect(crc32('The quick brown fox jumps over the lazy dog')).to.equal(0x414FA339);
        expect(crc32(Buffer.from('a'))).to.equal(0xE8B7BE43);
    });
    it('should support incremental computation.', () => {
        const data = crypto.randomBytes(5000);
        let state = 0;
        for (let i = 0; i < data.length; i += 777) {
            state = crc32(data.subarray(i, i + 777), state);
        }
        expect(state).to.equal(crc32(data));
    });
    it('should hash strings as utf8.', () => {
        expect(crc32('äö/ü.txt')).to.equal(crc32(Buffer.from('äö/ü.txt', 'utf8')));
    });
    it('should match an independent table-based reference for random buffers.', () => {
        const table = new Uint32Array(256);
        for (let n = 0; n < 256; n++) {
            let c = n;
            for (let k = 0; k < 8; k++) {
                c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
            }
            table[n] = c >>> 0;
        }
        const reference = (buf: Uint8Array, init: number): number => {
            let crc = ~init >>> 0;
            for (const byte of buf) {
                crc = table[(crc ^ byte) & 0xFF] ^ (crc >>> 8);
            }
            return ~crc >>> 0;
        };
        for (let i = 0; i < 50; i++) {
            const data = crypto.randomBytes(Math.floor(Math.random() * 20000));
            const init = Math.floor(Math.random() * 0xFFFFFFFF);
            expect(crc32(data)).to.equal(reference(data, 0));
            expect(crc32(data, init)).to.equal(reference(data, init));
        }
    });
});

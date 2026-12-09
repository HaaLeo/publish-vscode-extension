'use strict';
// Runs the BUILT bundle (dist/index.js) the way the GitHub runtime does, against a copy of the fixture extension.
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const root = path.resolve(__dirname, '..');
const tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'smoke-')));
const extensionDir = path.join(tmp, 'extension');
fs.cpSync(path.join(__dirname, 'fixtures', 'extension'), extensionDir, { recursive: true });
const outputFile = path.join(tmp, 'output');
fs.writeFileSync(outputFile, '');

const result = spawnSync(process.execPath, [path.join(root, 'dist', 'index.js')], {
    stdio: 'inherit',
    env: {
        ...process.env,
        INPUT_PAT: 'dummy',
        INPUT_DRYRUN: 'true',
        INPUT_PACKAGEPATH: extensionDir,
        INPUT_REGISTRYURL: 'https://open-vsx.org',
        INPUT_DEPENDENCIES: 'true',
        GITHUB_OUTPUT: outputFile,
    },
});

const vsixPath = path.join(extensionDir, 'smoke-test-extension-0.0.1.vsix');
const output = fs.readFileSync(outputFile, 'utf8');
const ok = result.status === 0 && fs.existsSync(vsixPath) && output.includes(vsixPath);
fs.rmSync(tmp, { recursive: true, force: true });
if (!ok) {
    console.error(`Smoke test failed (exit code ${result.status}).`);
    process.exit(1);
}
console.log('Smoke test passed.');

const { spawnSync } = require('node:child_process');
const { copyFileSync, existsSync, mkdtempSync, realpathSync, rmSync, statSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { dirname, join, resolve } = require('node:path');
const { pathToFileURL } = require('node:url');

const root = resolve(__dirname,'../..');
const output = join(root,'renpho-style-guide.pdf');
const installedChrome = process.platform === 'win32'
  ? join(process.env.ProgramFiles ?? 'C:/Program Files','Google/Chrome/Application/chrome.exe')
  : '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const chrome = process.env.CHROME_PATH ?? (existsSync(installedChrome) ? installedChrome : 'google-chrome');
const tempRoot = realpathSync(tmpdir());
const profile = mkdtempSync(join(tempRoot,'renpho-pdf-'));
const generated = join(profile,'renpho-style-guide.pdf');

try {
  const result = spawnSync(chrome,[
    '--headless',
    '--no-first-run',
    '--generate-pdf-document-outline',
    '--no-pdf-header-footer',
    '--user-data-dir=' + profile,
    '--print-to-pdf=' + generated,
    pathToFileURL(join(root,'index.html')).href
  ],{ stdio:'inherit',timeout:60000 });

  if (result.error) throw result.error;
  if (result.status !== 0 || !existsSync(generated) || !statSync(generated).size) {
    throw new Error('Chrome did not export the Style Guide PDF.');
  }
  copyFileSync(generated,output);
} finally {
  if (dirname(realpathSync(profile)) === tempRoot) {
    rmSync(profile,{recursive:true,force:true,maxRetries:3});
  }
}

// The native Astro compiler binding (@astrojs/compiler-binding-linux-x64-gnu)
// is built for x86-64-v3 (AVX2) and crashes with SIGILL on older CPUs (e.g.
// pre-Haswell Intel). Astro supports a WASI fallback via NAPI_RS_FORCE_WASI,
// but npm silently skips the wasm32 binding package on x64 machines, so it is
// force-installed here when missing. The fallback is only a few MB and is
// ignored on machines where the native binding works.
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

try {
  const { version } = JSON.parse(
    readFileSync(
      new URL(
        '../node_modules/@astrojs/compiler-binding/package.json',
        import.meta.url
      ),
      'utf8'
    )
  );

  let installed = false;
  try {
    require.resolve('@astrojs/compiler-binding-wasm32-wasi/package.json');
    installed = true;
  } catch {
    installed = false;
  }

  if (!installed) {
    console.log(`Installing Astro compiler WASI fallback v${version}...`);
    execSync(
      `npm install --no-save --force --ignore-scripts @astrojs/compiler-binding-wasm32-wasi@${version}`,
      { stdio: 'inherit' }
    );
  }
} catch (err) {
  console.warn(
    `Could not install the Astro compiler WASI fallback (${err.message}). ` +
      'If npm run dev fails with an illegal instruction error, run: ' +
      'npm install --no-save --force @astrojs/compiler-binding-wasm32-wasi'
  );
}

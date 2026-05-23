const esbuild = require('esbuild');
const path = require('path');

(async () => {
  try {
    const result = await esbuild.build({
      entryPoints: [path.join(__dirname, 'app.js')],
      bundle: true,
      platform: 'node',
      target: 'node18',
      outfile: path.join(__dirname, 'bundle.js'),
      external: [
        // Keep these as external dependencies (don't bundle them)
        'express',
        'cors',
        'xlsx',
        'chokidar'
      ],
      minify: false,
      sourcemap: true,
      logLevel: 'info',
    });

    console.log('Build completed successfully!');
    console.log('Bundle created at: bundle.js');
    console.log('Source map created at: bundle.js.map');
  } catch (error) {
    console.error('Build failed:', error);
    process.exit(1);
  }
})();

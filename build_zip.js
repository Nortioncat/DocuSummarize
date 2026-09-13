import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const archiver = require('archiver');

const output = fs.createWriteStream(path.join(process.cwd(), 'docusummarize-frontend.zip'));
const archive = archiver('zip', {
  zlib: { level: 9 } // Sets the compression level.
});

output.on('close', function() {
  console.log(archive.pointer() + ' total bytes');
  console.log('Archiver has been finalized and the output file descriptor has closed.');
});

archive.on('warning', function(err) {
  if (err.code === 'ENOENT') {
    console.warn(err);
  } else {
    throw err;
  }
});

archive.on('error', function(err) {
  throw err;
});

archive.pipe(output);

// append files from a sub-directory and naming it `new-subdir` within the archive
archive.directory('src/', 'src');
archive.directory('public/', 'public');
archive.file('index.html', { name: 'index.html' });
archive.file('package.json', { name: 'package.json' });
archive.file('vite.config.js', { name: 'vite.config.js' });
archive.file('README.md', { name: 'README.md' });
// if there is package-lock.json
if (fs.existsSync('package-lock.json')) {
    archive.file('package-lock.json', { name: 'package-lock.json' });
}

archive.finalize();

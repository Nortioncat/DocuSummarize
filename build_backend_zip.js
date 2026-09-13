import fs from 'fs';
import path from 'path';
import archiver from 'archiver';

const output = fs.createWriteStream(path.join(process.cwd(), 'docu-summarize-backend.zip'));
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

// append files from backend directory to the root of the archive
archive.directory('backend/models/', 'models');
archive.directory('backend/routes/', 'routes');
archive.directory('backend/middleware/', 'middleware');
archive.directory('backend/tests/', 'tests');
archive.file('backend/app.js', { name: 'app.js' });
archive.file('backend/server.js', { name: 'server.js' });
archive.file('backend/package.json', { name: 'package.json' });
archive.file('backend/README.md', { name: 'README.md' });
archive.file('backend/api-documentation.md', { name: 'api-documentation.md' });
archive.file('backend/.env', { name: '.env' });
archive.file('backend/.gitignore', { name: '.gitignore' });

// if there is package-lock.json
if (fs.existsSync('backend/package-lock.json')) {
    archive.file('backend/package-lock.json', { name: 'package-lock.json' });
}

archive.finalize();

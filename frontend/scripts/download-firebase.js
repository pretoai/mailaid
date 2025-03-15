const https = require('https');
const fs = require('fs');
const path = require('path');

const FIREBASE_VERSION = '9.22.0';
const FILES = [
  'firebase-app-compat.js',
  'firebase-auth-compat.js'
];

const downloadFile = (filename) => {
  const url = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/${filename}`;
  const filePath = path.join(__dirname, '../public/firebase', filename);

  https.get(url, (response) => {
    if (response.statusCode === 302 || response.statusCode === 301) {
      // Handle redirect
      https.get(response.headers.location, (redirectResponse) => {
        const file = fs.createWriteStream(filePath);
        redirectResponse.pipe(file);

        file.on('finish', () => {
          file.close();
          console.log(`Downloaded ${filename}`);
        });
      }).on('error', handleError);
    } else {
      const file = fs.createWriteStream(filePath);
      response.pipe(file);

      file.on('finish', () => {
        file.close();
        console.log(`Downloaded ${filename}`);
      });
    }
  }).on('error', handleError);

  function handleError(err) {
    fs.unlink(filePath, () => {});
    console.error(`Error downloading ${filename}:`, err.message);
  }
};

// Create firebase directory if it doesn't exist
const firebaseDir = path.join(__dirname, '../public/firebase');
if (!fs.existsSync(firebaseDir)) {
  fs.mkdirSync(firebaseDir, { recursive: true });
}

// Download all files
FILES.forEach(downloadFile); 
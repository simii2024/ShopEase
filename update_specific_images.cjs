const https = require('https');
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'public', 'images');

const images = [
    { name: 'power-bank.jpg', url: 'https://unsplash.com/photos/H79p3D7P4zE/download?force=true&w=800' }
];

async function downloadImage(image) {
    return new Promise((resolve, reject) => {
        const filePath = path.join(dir, image.name);
        const file = fs.createWriteStream(filePath);

        function request(url) {
            https.get(url, (response) => {
                if (response.statusCode === 301 || response.statusCode === 302) {
                    request(response.headers.location);
                } else {
                    response.pipe(file);
                    file.on('finish', () => {
                        file.close(resolve);
                    });
                }
            }).on('error', (err) => {
                fs.unlink(filePath, () => reject(err));
            });
        }
        request(image.url);
    });
}

async function main() {
    console.log('Downloading specific image...');
    const promises = images.map(img => downloadImage(img).then(() => console.log(`Downloaded ${img.name}`)).catch(e => console.error(`Failed to download ${img.name}`, e)));
    await Promise.all(promises);
    console.log('All downloads complete.');
}

main();

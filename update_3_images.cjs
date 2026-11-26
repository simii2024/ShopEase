const https = require('https');
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'public', 'images');

const images = [
    { name: 'coffee-maker.jpg', url: 'https://images.pexels.com/photos/11206191/pexels-photo-11206191.jpeg?auto=compress&cs=tinysrgb&w=800' },
    { name: 'electric-kettle.jpg', url: 'https://unsplash.com/photos/pVD5AIpHNhU/download?force=true&w=800' },
    { name: 'dumbbells.jpg', url: 'https://unsplash.com/photos/WvDYdXDzkhs/download?force=true&w=800' }
];

async function downloadImage(image) {
    return new Promise((resolve, reject) => {
        const filePath = path.join(dir, image.name);
        const file = fs.createWriteStream(filePath);

        function request(url) {
            https.get(url, (response) => {
                if (response.statusCode === 301 || response.statusCode === 302 || response.statusCode === 307 || response.statusCode === 308) {
                    request(response.headers.location);
                } else if (response.statusCode === 200) {
                    response.pipe(file);
                    file.on('finish', () => {
                        file.close(resolve);
                    });
                } else {
                    fs.unlink(filePath, () => reject(new Error(`Failed with status code: ${response.statusCode}`)));
                }
            }).on('error', (err) => {
                fs.unlink(filePath, () => reject(err));
            });
        }
        request(image.url);
    });
}

async function main() {
    console.log('Downloading specific images...');
    const promises = images.map(img => downloadImage(img).then(() => console.log(`Downloaded ${img.name}`)).catch(e => console.error(`Failed to download ${img.name}`, e)));
    await Promise.all(promises);
    console.log('All downloads complete.');
}

main();

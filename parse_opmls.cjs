const fs = require('fs');
const path = require('path');
const xml2js = require('xml2js');

const opmlDir = './opmls';
const outputFile = './src/data/feeds.json';

// Ensure directory exists
if (!fs.existsSync('./src/data')) {
    fs.mkdirSync('./src/data', { recursive: true });
}

const parser = new xml2js.Parser();

async function parseOpml(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const result = await parser.parseStringPromise(content);
    const categoryName = path.basename(filePath, '.opml').replace('_', ' ').toUpperCase();
    
    // Extract outlines
    const body = result.opml.body[0];
    const topOutline = body.outline[0];
    const feeds = topOutline.outline.map(f => ({
        name: f.$.text || f.$.title,
        url: f.$.xmlUrl
    }));

    return {
        id: path.basename(filePath, '.opml'),
        name: categoryName,
        feeds: feeds
    };
}

async function main() {
    const files = fs.readdirSync(opmlDir).filter(f => f.endsWith('.opml'));
    const categories = [];

    for (const file of files) {
        try {
            const category = await parseOpml(path.join(opmlDir, file));
            categories.push(category);
        } catch (err) {
            console.error(`Error parsing ${file}:`, err);
        }
    }

    fs.writeFileSync(outputFile, JSON.stringify(categories, null, 2));
    console.log(`Generated ${outputFile} with ${categories.length} categories.`);
}

main();

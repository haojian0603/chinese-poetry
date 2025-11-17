import fs from 'fs/promises';
import path from 'path';

const POETRY_DIRS = [
  '五代诗词',
  '元曲',
  '全唐诗',
  '四书五经',
  '宋词',
  '幽梦影',
  '御定全唐詩',
  '曹操诗集',
  '楚辞',
  '水墨唐诗',
  '纳兰性德',
  '蒙学',
  '论语',
  '诗经'
];

const TARGET_FILE = path.resolve(process.cwd(), 'public/poetry.json');

async function consolidatePoetry() {
  let allParagraphs = [];

  console.log('Starting poetry consolidation...');

  for (const dir of POETRY_DIRS) {
    try {
      const fullPath = path.resolve(process.cwd(), '../', dir);
      const files = await fs.readdir(fullPath);
      console.log(`Reading directory: ${fullPath}`);

      for (const file of files) {
        if (path.extname(file) === '.json') {
          const filePath = path.join(fullPath, file);
          const content = await fs.readFile(filePath, 'utf-8');
          const poems = JSON.parse(content);

          if (Array.isArray(poems)) {
            for (const poem of poems) {
              if (poem.paragraphs && Array.isArray(poem.paragraphs)) {
                // Remove empty paragraphs and join with a standard separator
                const cleanedParagraphs = poem.paragraphs
                  .map(p => p.trim())
                  .filter(p => p.length > 0)
                  .join('。'); // Using '。' to join paragraphs into a single entry
                if (cleanedParagraphs) {
                   allParagraphs.push(cleanedParagraphs);
                }
              }
            }
          }
        }
      }
    } catch (error) {
      console.warn(`Could not process directory ${dir}: ${error.message}`);
    }
  }

  try {
    // Ensure the public directory exists
    await fs.mkdir(path.dirname(TARGET_FILE), { recursive: true });
    // Write the consolidated data to the target file
    await fs.writeFile(TARGET_FILE, JSON.stringify(allParagraphs, null, 2), 'utf-8');
    console.log(`Successfully consolidated ${allParagraphs.length} entries into ${TARGET_FILE}`);
  } catch (error) {
    console.error(`Failed to write consolidated file: ${error.message}`);
  }
}

consolidatePoetry();

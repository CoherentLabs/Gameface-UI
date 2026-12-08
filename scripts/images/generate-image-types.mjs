// Writes the `Image.<folder>.<image>` types without starting Vite - for a fresh
// clone or a type check. While the dev server runs, the images plugin keeps them
// up to date on its own.
import { scanImages, writeImageTypes } from './image-types.mjs';
import { projectRoots } from '../vite/project-roots.mjs';

// Keep in sync with the `gamefaceImages` options in vite.config.mts.
const { assets } = projectRoots(process.cwd());
const TYPES_FILE = 'src/components/Media/Image/ImageTypes.ts';

writeImageTypes(scanImages(assets), TYPES_FILE);
console.log(`✅ Image types generated at ${TYPES_FILE}`);

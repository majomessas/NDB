import {mkdir,writeFile} from 'node:fs/promises';
import {page} from './src/game.mjs';
await mkdir(new URL('./public/',import.meta.url),{recursive:true});
await writeFile(new URL('./public/index.html',import.meta.url),page);
console.log('Noche de Bardo está listo para publicar.');

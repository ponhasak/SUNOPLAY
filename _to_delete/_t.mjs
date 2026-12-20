import { parseFile, selectCover } from 'music-metadata';
import fs from 'fs';
const dir = process.argv[2];
const f = dir + '/' + fs.readdirSync(dir).find(n=>n.endsWith('.mp3'));
try { const mm = await parseFile(f,{duration:true}); console.log('ok', mm.common.title, mm.common.picture?.length, mm.common.picture?.[0]?.format, mm.common.picture?.[0]?.data?.length, mm.format.duration);
 console.log(selectCover(mm.common.picture)?.format);
} catch(e){ console.log('ERR', e.message, e.stack); }

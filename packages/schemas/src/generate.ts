import { z } from 'zod';
import { mkdirSync, writeFileSync } from 'node:fs';
import { Request, Result } from './index.js';
const directory = new URL('../json-schema/',import.meta.url);
mkdirSync(directory,{recursive:true});
for (const [name,schema] of [['request',Request],['result',Result]] as const) {
  writeFileSync(new URL(name + '.schema.json',directory),JSON.stringify(z.toJSONSchema(schema,{target:'draft-2020-12',io:'input'}),null,2)+'\n');
}

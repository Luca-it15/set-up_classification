import type { Fields } from "../../src/domain.ts";
import fs from 'node:fs';
import { validateAwdfFile } from '../validate-awdf.mts';

export function writeDescription(document: Fields, output: string, companion?: { filename: string; render: () => string }) {
  const temporary = `${output}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(temporary, JSON.stringify(document, null, 2) + '\n');
    const errors = validateAwdfFile(temporary);
    if (errors.length) throw Error(errors.join('; '));
    if (companion) publishPair(temporary, output, companion);
    else fs.renameSync(temporary, output);
  } finally {
    if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
  }
}

function publishPair(temporary: string, output: string, { filename, render }: { filename: string; render: ()=>string }) {
  const lock = `${output}.lock`;
  const descriptor = fs.openSync(lock, 'wx');
  const htmlTemporary = `${temporary}.html`;
  const backup = `${htmlTemporary}.bak`;
  try {
    for (const file of [output, filename]) {
      const state = fs.lstatSync(file, { throwIfNoEntry: false });
      if (state && !state.isFile()) throw Error(`Output non sostituibile: ${file}`);
    }
    fs.writeFileSync(htmlTemporary, render());
    const hadHtml = fs.existsSync(filename);
    if (hadHtml) fs.copyFileSync(filename, backup);
    fs.renameSync(htmlTemporary, filename);
    try {
      fs.renameSync(temporary, output);
    } catch (error) {
      if (hadHtml) fs.renameSync(backup, filename);
      else fs.unlinkSync(filename);
      throw error;
    }
  } finally {
    fs.closeSync(descriptor);
    for (const file of [htmlTemporary, backup, lock]) {
      if (fs.existsSync(file)) fs.unlinkSync(file);
    }
  }
}

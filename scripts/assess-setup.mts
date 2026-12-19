import fs from 'node:fs';
import { validateAwdfFile } from './validate-awdf.mts';
import { createAssessment, assessmentMarkdown } from '../src/evaluator/assessment.ts';
const [setupFile,draftFile,output='setup-evaluation.json']=process.argv.slice(2);
try {
  const errors=validateAwdfFile(setupFile);if(errors.length)throw Error(errors.join('; '));
  const assessment=createAssessment(JSON.parse(fs.readFileSync(setupFile, 'utf8')),JSON.parse(fs.readFileSync(draftFile, 'utf8')));
  fs.writeFileSync(output,JSON.stringify(assessment,null,2)+'\n');
  fs.writeFileSync(output.replace(/\.json$/,'')+'.md',assessmentMarkdown(assessment));
  console.log(`Valutazione salvata: ${output}`);
} catch(cause){ const error = cause instanceof Error ? cause : new Error(String(cause)); console.error(error.message);process.exitCode=1;}

import { checkModels, listModels } from '../src/check.ts';

const problems = await checkModels();
for (const problem of problems) console.error(problem);
if (problems.length > 0) process.exitCode = 1;
console.log(`${listModels().length} models, ${problems.length} problems`);

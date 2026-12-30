import { createStudioRuntime } from '../server/index.mjs';

const args = process.argv.slice(2);
const getArg = (prefix, fallback) => {
  const hit = args.find((a) => a.startsWith(`--${prefix}=`));
  return hit ? hit.slice(prefix.length + 3) : fallback;
};

const brief = getArg('brief', getArg('title', 'Artisanal Specialty Coffee Roastery & Sensory Bean Club'));
const projectType = getArg('type', 'consumer_web');
const repoPath = getArg('repo', undefined);

const runtime = await createStudioRuntime({});
await runtime.openStudio({ brief, title: brief, projectType, repoPath });
const info = runtime.getBridgeInfo();

console.log(`Design Copilot v2 Studio running on loopback:`);
console.log(`  Studio URL: ${info.previewUrl}`);
console.log(`  Live SSE:   ${info.sseUrl}`);
console.log(`Press Ctrl+C to stop.`);

process.on('SIGINT', async () => {
  await runtime.close();
  process.exit(0);
});

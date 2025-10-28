export const runtime = 'nodejs';

// ugly because of next.js default edge functions features
export function register() {
  import('./scripts/cronWorker').then(({ runCronWorker }) => runCronWorker());
}
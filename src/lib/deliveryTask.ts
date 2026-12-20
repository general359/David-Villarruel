// Generation and persistence have separate retry boundaries. Keep the result
// and the same save callback (including its document ID) across save retries.
export type Phase = 'idle' | 'generating' | 'saving' | 'saved' | 'generateError' | 'saveError';
export function deliveryTask<T>(
  generate: () => Promise<T>,
  save: (result: T) => Promise<void>,
  publish: (phase: Phase, result?: T) => void,
) {
  let busy = false;
  let done = false;
  let preview: T | undefined;
  return {
    cancel() { done = true; },
    async run() {
      if (done || busy) return;
      busy = true;
      try {
        if (preview === undefined) {
          publish('generating');
          preview = await generate();
        }
        if (done) return;
        publish('saving', preview);
        await save(preview);
        if (!done) {
          done = true;
          publish('saved', preview);
        }
      } catch {
        if (!done) publish(preview === undefined ? 'generateError' : 'saveError', preview);
      } finally {
        busy = false;
      }
    },
  };
}

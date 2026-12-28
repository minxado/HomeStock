import { useState } from 'react';

export function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (task: () => Promise<unknown>) => {
    setBusy(true); setError('');
    try { await task(); } catch (e) { setError((e as Error).message); return (e as { code?: string }).code; }
    finally { setBusy(false); }
    return null;
  };
  return { busy, error, run };
}

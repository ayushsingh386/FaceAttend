import { describe, expect, it, vi } from 'vitest';
import { initializeFaceRuntime } from '@/lib/face-runtime';

describe('Recognition runtime startup', () => {
  it('waits for graphics initialization before allowing inference', async () => {
    const calls: string[] = [];
    await initializeFaceRuntime({
      setBackend: async name => { calls.push(name); return true; },
      ready: async () => { calls.push('ready'); },
    });
    expect(calls).toEqual(['webgl', 'ready']);
  });
  it('uses CPU when graphics acceleration is unavailable, never missing WASM binaries', async () => {
    const calls: string[] = [];
    await initializeFaceRuntime({
      setBackend: async name => { calls.push(name); return name === 'cpu'; },
      ready: async () => { calls.push('ready'); },
    });
    expect(calls).toEqual(['webgl', 'cpu', 'ready']);
  });
  it('falls back when graphics initialization throws', async () => {
    const setBackend = vi.fn(async (name: string) => {
      if (name === 'webgl') throw new Error('WebGL is not supported on this device');
      return true;
    });
    const ready = vi.fn(async () => {});
    await initializeFaceRuntime({ setBackend, ready });
    expect(setBackend.mock.calls).toEqual([['webgl'], ['cpu']]);
    expect(ready).toHaveBeenCalledOnce();
  });
  it('does not proceed with inference if no runtime can initialize', async () => {
    const ready = vi.fn(async () => {});
    await expect(initializeFaceRuntime({ setBackend: async () => false, ready })).rejects.toThrow('Recognition could not initialize');
    expect(ready).not.toHaveBeenCalled();
  });
});
import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};
export function useWebGL() {
  return useSyncExternalStore(subscribe, supports3D, () => false);
}

let supported: boolean | undefined;

export function supports3D(): boolean {
  if (supported === undefined) {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      supported = Boolean(gl);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      supported = false;
    }
  }
  return supported;
}

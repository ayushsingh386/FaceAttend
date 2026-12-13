// face-api bundles these TensorFlow APIs but omits them from its declarations.
export interface FaceRuntime {
  setBackend(name: 'webgl' | 'cpu'): Promise<boolean>;
  ready(): Promise<void>;
}

export async function initializeFaceRuntime(tf: FaceRuntime) {
  // Select a backend explicitly before any tensors are decoded. Automatic
  // selection can choose WASM, whose binaries are not shipped by face-api.
  try {
    if (await tf.setBackend('webgl')) {
      await tf.ready();
      return;
    }
  } catch {
    // Devices without WebGL still support real inference on the bundled CPU.
  }
  if (!await tf.setBackend('cpu')) {
    throw new Error('Recognition could not initialize on this device. Please retry or use another browser.');
  }
  await tf.ready();
}
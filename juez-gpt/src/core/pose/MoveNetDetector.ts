import * as posedetection from '@tensorflow-models/pose-detection'
import * as tf from '@tensorflow/tfjs'
import '@tensorflow/tfjs-backend-webgl'
import '@tensorflow/tfjs-backend-webgpu'
import { BackendError, type PoseDetectorFactory } from './PoseDetector'

async function selectBackend(signal: AbortSignal) {
  for (const name of ['webgpu', 'webgl']) {
    signal.throwIfAborted()
    try {
      if (await tf.setBackend(name)) {
        await tf.ready()
        return name
      }
    } catch (error) {
      console.warn('Backend no disponible', name, error)
    }
  }
  signal.throwIfAborted()
  throw new BackendError('No se pudo iniciar WebGPU ni WebGL.')
}

export const createMoveNetDetector: PoseDetectorFactory = async (signal) => {
  const backend = await selectBackend(signal)
  signal.throwIfAborted()
  const model = await posedetection.createDetector(posedetection.SupportedModels.MoveNet, {
    modelType: posedetection.movenet.modelType.SINGLEPOSE_LIGHTNING,
  })
  if (signal.aborted) {
    model.dispose()
    signal.throwIfAborted()
  }
  return {
    model: 'MoveNet Lightning',
    backend,
    async estimate(video) {
      const poses = await model.estimatePoses(video)
      return poses[0]?.keypoints ?? []
    },
    tensorCount: () => tf.memory().numTensors,
    dispose: () => model.dispose(),
  }
}

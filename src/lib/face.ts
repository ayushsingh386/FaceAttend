import detector from '@/assets/models/tiny_face_detector.asset.json';
import detectorWeights from '@/assets/models/tiny_face_detector.weights.json';
import landmarks from '@/assets/models/face_landmark_68.asset.json';
import landmarkWeights from '@/assets/models/face_landmark_68.weights.json';
import recognition from '@/assets/models/face_recognition.asset.json';
import recognitionWeights from '@/assets/models/face_recognition.weights.json';
import { initializeFaceRuntime, type FaceRuntime } from '@/lib/face-runtime';
let loading: Promise<typeof import('@vladmandic/face-api')> | null = null;
export function loadFaceModels(){
 if(!loading)loading=(async()=>{const api=await import('@vladmandic/face-api/dist/face-api.esm.js');
 await initializeFaceRuntime(api.tf as typeof api.tf & FaceRuntime);
 for(const [net,asset,manifest] of [[api.nets.tinyFaceDetector,detector,detectorWeights],[api.nets.faceLandmark68Net,landmarks,landmarkWeights],[api.nets.faceRecognitionNet,recognition,recognitionWeights]] as const){const response=await fetch(asset.url);if(!response.ok)throw new Error('Face models could not be downloaded. Check your connection and retry.');const tensors=api.tf.io.decodeWeights(await response.arrayBuffer(),manifest.flatMap(group=>group.weights) as Parameters<typeof api.tf.io.decodeWeights>[1]);net.loadFromWeightMap(tensors);}
 return api;})().catch(error=>{loading=null;throw error;});return loading;
}
export async function detectFace(video:HTMLVideoElement){const api=await loadFaceModels();return api.detectAllFaces(video,new api.TinyFaceDetectorOptions({inputSize:416,scoreThreshold:0.6})).withFaceLandmarks().withFaceDescriptors();}

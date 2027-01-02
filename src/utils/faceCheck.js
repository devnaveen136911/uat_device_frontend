/**
 * Finds the face in the camera picture, on the phone itself. Nothing is sent anywhere.
 * It only decides WHEN to take the selfie. Whether the person is real and the same as on the Aadhaar is decided by the server.
 */
const MODELS = '/face'; // public/face, served by our own site
const WIDTH = 320;

let loading = null;

/** Loads the face finder once (about 0.5 MB). Rejects when the phone or network cannot load it. */
export function loadFaceFinder() {
  if (!loading) {
    loading = (async () => {
      const api = await import('@vladmandic/face-api');
      await api.tf.ready();
      await Promise.all([api.nets.tinyFaceDetector.loadFromUri(MODELS), api.nets.faceLandmark68TinyNet.loadFromUri(MODELS)]);
      const canvas = document.createElement('canvas');
      const options = new api.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.4 });
      // The first run prepares the phone's graphics and is slow, so do it now and not in front of the camera
      canvas.width = WIDTH;
      canvas.height = WIDTH;
      canvas.getContext('2d', { willReadFrequently: true }).fillRect(0, 0, WIDTH, WIDTH);
      await api.detectAllFaces(canvas, options);
      await api.nets.faceLandmark68TinyNet.detectLandmarks(canvas);
      return { api, canvas, options };
    })().catch((err) => {
      loading = null; // the next try loads again
      throw err;
    });
  }
  return loading;
}

/** Faces in the part of the video the person sees. Positions are 0 to 1 of that view. */
export async function findFaces(finder, video) {
  const { api, canvas, options } = finder;
  const view = video.clientWidth / video.clientHeight;
  const { videoWidth: vw, videoHeight: vh } = video;
  if (!vw || !vh || !(view > 0)) return null;
  // the same cut as object-fit: cover
  const sw = Math.min(vw, vh * view);
  const sh = Math.min(vh, vw / view);
  canvas.width = WIDTH;
  canvas.height = Math.round(WIDTH / view);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, canvas.width, canvas.height);

  const found = await api.detectAllFaces(canvas, options).withFaceLandmarks(true);
  const faces = found
    .map(({ detection: { box, score }, landmarks: { positions: p } }) => ({
      x: (box.x + box.width / 2) / canvas.width,
      y: (box.y + box.height / 2) / canvas.height,
      w: box.width / canvas.width,
      h: box.height / canvas.height,
      nose: (p[30].x - p[36].x) / (p[45].x - p[36].x || 1), // 0.5 = looking straight
      score,
      box,
    }))
    .sort((a, b) => b.w * b.h - a.w * a.h);
  return { faces, view, light: faces[0] ? brightness(ctx, faces[0].box, canvas) : null };
}

/** Average brightness of the face, 0 to 255. */
function brightness(ctx, box, canvas) {
  const x = Math.max(0, Math.floor(box.x));
  const y = Math.max(0, Math.floor(box.y));
  const w = Math.min(canvas.width - x, Math.floor(box.width));
  const h = Math.min(canvas.height - y, Math.floor(box.height));
  if (w < 1 || h < 1) return null;
  const { data } = ctx.getImageData(x, y, w, h);
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  return sum / (data.length / 4);
}

/** The guide on the screen: 64% of the width, 3:4 (camera.css .cam-guide--circle). */
const GUIDE_WIDTH = 0.64;

/** { ok, found, text }: is this one clear, straight face inside the circle? */
export function judgeFace({ faces, view, light }) {
  const no = (text, found = true) => ({ ok: false, found, text });
  const [face, ...others] = faces;
  if (!face) return no('Bring your face into the circle', false);
  const guideHeight = (GUIDE_WIDTH * view * 4) / 3;
  const size = face.h / guideHeight;
  if (size < 0.42) return no('Come closer');
  // Clothes or a poster behind can look a little like a face, so only a clear and large one counts
  if (others.some((o) => o.score > 0.6 && o.w * o.h > face.w * face.h * 0.3)) return no('Only one person, please');
  if (size > 0.95) return no('Move back a little');
  const dx = (face.x - 0.5) / GUIDE_WIDTH;
  const dy = (face.y - 0.5) / guideHeight;
  if (Math.abs(dx) > 0.17 || dy < -0.17 || dy > 0.26) return no('Keep your face in the centre');
  if (face.nose < 0.3 || face.nose > 0.7) return no('Look straight at the camera');
  if (light != null && light < 50) return no('More light needed on your face');
  if (light != null && light > 238) return no('Too much light on your face');
  return { ok: true, found: true, text: 'Hold still...' };
}

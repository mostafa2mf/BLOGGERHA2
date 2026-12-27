import { useCallback, useEffect, useRef, useState } from 'react';

/** Any supported raster photo down to a light JPEG; metadata is not copied. */
const SOURCE_LIMIT = 20 * 1024 * 1024;
const JPEG_LIMIT = 5 * 1024 * 1024;
const RASTER = new Set(['image/jpeg','image/png','image/webp','image/gif','image/avif','image/heic','image/heif','image/bmp','image/tiff','image/x-ms-bmp','image/pjpeg']);
export async function smaller(file, side = 1600) {
  const type = typeof file?.type === 'string' ? file.type.toLowerCase() : null;
  // An empty MIME can be returned for photos on mobile; the real decoder still
  // needs to accept the bytes. Do not interpret SVG or documents as photos.
  if (!Number.isSafeInteger(file?.size) || file.size <= 0 || file.size > SOURCE_LIMIT ||
      type === null || (type !== '' && !RASTER.has(type)) ||
      !Number.isSafeInteger(side) || side < 1 || side > 1600) throw new Error('invalid image');
  const pic = await createImageBitmap(file, { imageOrientation: 'from-image' });
  try {
    const w = pic.width, h = pic.height;
    if (!Number.isSafeInteger(w) || !Number.isSafeInteger(h) || w<1 || h<1 ||
        w>16384 || h>16384 || w*h>50000000) throw new Error('image dimensions');
    const by = Math.min(1, side / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * by));
    canvas.height = Math.max(1, Math.round(h * by));
    const pen = canvas.getContext('2d');
    if (!pen) throw new Error('canvas unavailable');
    pen.fillStyle = '#fff';
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.drawImage(pic, 0, 0, canvas.width, canvas.height);
    return await new Promise((ok, no) => canvas.toBlob(b => {
      if (!b || b.type !== 'image/jpeg' || !b.size || b.size > JPEG_LIMIT) no(new Error('invalid JPEG'));
      else ok(b);
    }, 'image/jpeg', 0.82));
  } finally {
    pic.close();
  }
}

export const LONGEST = 120;
// AAC first: every phone can play it
const KINDS = ['audio/mp4;codecs=mp4a.40.2', 'audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4'];

/** Records one voice message of up to two minutes. */
export function useRecorder(onProblem) {
  const [state, setState] = useState('idle');
  const [seconds, setSeconds] = useState(0);
  const [levels, setLevels] = useState([]);
  const [clip, setClip] = useState(null);
  const tape = useRef(null);
  const tell = useRef(onProblem);
  tell.current = onProblem;

  const end = useCallback((keep) => {
    const x = tape.current;
    if (!x) return;
    x.keep = keep;
    clearInterval(x.timer);
    if (x.rec.state !== 'inactive') x.rec.stop();
  }, []);
  const drop = useCallback(() => {
    end(false);
    setClip((old) => {
      if (old) URL.revokeObjectURL(old.url);
      return null;
    });
    setState('idle');
  }, [end]);
  useEffect(() => () => end(false), [end]);

  const start = async () => {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
      return tell.current('ضبط صدا در این مرورگر ممکن نیست. با کروم یا سافاری تازه امتحان کن.');
    setState('ask');
    let mic;
    try {
      mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (e) {
      setState('idle');
      return tell.current(e.name === 'NotFoundError' ? 'میکروفونی پیدا نشد.' : 'اجازه میکروفون داده نشد. از تنظیمات مرورگر روشنش کن.');
    }
    const mimeType = KINDS.find((k) => MediaRecorder.isTypeSupported(k));
    const rec = new MediaRecorder(mic, { mimeType, audioBitsPerSecond: 32000 });
    const sound = new (window.AudioContext || window.webkitAudioContext)();
    const ear = sound.createAnalyser();
    ear.fftSize = 512;
    sound.createMediaStreamSource(mic).connect(ear);
    const wave = new Uint8Array(ear.fftSize);
    const parts = [];
    const began = Date.now();
    const x = { rec };
    tape.current = x;
    rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
    rec.onstop = () => {
      clearInterval(x.timer);
      mic.getTracks().forEach((track) => track.stop());
      sound.close();
      tape.current = null;
      if (!x.keep) return;
      const long = Math.min(LONGEST, Math.round((Date.now() - began) / 1000));
      const blob = new Blob(parts, { type: (rec.mimeType || mimeType).split(';')[0] });
      if (long < 1 || !blob.size) {
        setState('idle');
        tell.current('ویس خیلی کوتاه بود. دوباره ضبط کن.');
        return;
      }
      setClip({ blob, url: URL.createObjectURL(blob), seconds: long });
      setState('done');
    };
    x.timer = setInterval(() => {
      ear.getByteTimeDomainData(wave);
      const loud = Math.min(1, Math.max(...wave.map((v) => Math.abs(v - 128))) / 70);
      setLevels((old) => [...old.slice(-27), loud]);
      const s = (Date.now() - began) / 1000;
      setSeconds(Math.floor(s));
      if (s >= LONGEST) end(true);
    }, 100);
    rec.start(1000);
    setLevels([]);
    setSeconds(0);
    setState('on');
    return undefined;
  };
  return { state, seconds, levels, clip, start, stop: () => end(true), drop };
}

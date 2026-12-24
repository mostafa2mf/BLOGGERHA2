import { useCallback, useEffect, useRef, useState } from 'react';

/** Any photo down to a light JPEG. This also drops the place and time a phone hides in its photos. */
export async function smaller(file, side = 1600) {
  const pic = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const by = Math.min(1, side / Math.max(pic.width, pic.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(pic.width * by);
  canvas.height = Math.round(pic.height * by);
  const pen = canvas.getContext('2d');
  pen.fillStyle = '#fff';
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(pic, 0, 0, canvas.width, canvas.height);
  pic.close();
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('empty'))), 'image/jpeg', 0.82));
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

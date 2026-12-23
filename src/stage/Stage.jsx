import { useEffect, useRef } from 'react';
import { useApp } from '../lib/app.jsx';
import { fa } from '../lib/text.js';

const TINT = { blogger: { dark: '#e9bd6c', light: '#c99645' }, business: { dark: '#93d9ac', light: '#5aa87b' } };
const SAY = {
  blogger: {
    hello: 'سلام نیلوفر',
    head: 'سه دعوت تازه داری',
    title: 'تجربه منوی زمستانی',
    place: 'کافه باغ انار، تهران',
    list: [
      ['دو شب در لیان', 'سه‌شنبه ۸ دی'],
      ['کارگاه کیک ترمه', 'پنجشنبه ۱۷ دی'],
    ],
    go: 'درخواست بده',
    note: ['حضورت تأیید شد', 'فردا، ساعت ۱۸:۳۰'],
    big: '۴ از ۴',
    small: 'عکس رسید',
    part: 1,
  },
  business: {
    hello: 'سلام، باغ انار',
    head: 'چهار درخواست تازه',
    title: 'نیلوفر رستگار',
    place: 'غذا و کافه، تهران',
    list: [
      ['کیان مهرجو', 'سبک زندگی، ' + fa(120) + ' هزار'],
      ['بردیا کاوه', 'غذا، ' + fa(26) + ' هزار'],
    ],
    go: 'پذیرش',
    note: ['کمپین تأیید شد', 'بلاگرها آن را می‌بینند'],
    big: '۵ از ۸',
    small: 'صندلی پر شد',
    part: 5 / 8,
  },
};

/**
 * The phone in three dimensions. On the landing page it fills the window behind the text and keeps to the space
 * above `words`. With `boxed` it stays in its own frame. Without WebGL the still backdrop from the styles remains.
 */
export default function Stage({ side, words, boxed }) {
  const { t, lang, theme } = useApp();
  const canvas = useRef(null);
  const live = useRef(null);
  const now = useRef({});
  now.current = { side, theme, lang, t };

  useEffect(() => {
    const el = canvas.current;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    let [gone, raf, seen, turn, speed, deep, last] = [false, 0, true, 0, 0, 0, null];
    const undo = [];
    const on = (target, name, fn) => {
      target.addEventListener(name, fn, { passive: true });
      undo.push(() => target.removeEventListener(name, fn));
    };
    (async () => {
      const [T, { default: phone }] = await Promise.all([import('three'), import('./scene.js')]);
      await document.fonts?.load?.('700 40px "Vazirmatn Variable"', 'سلام').catch(() => {});
      if (gone) return;
      let renderer;
      try {
        renderer = new T.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' });
      } catch {
        return;
      }
      undo.push(() => renderer.dispose());
      renderer.toneMapping = T.NeutralToneMapping;
      renderer.transmissionResolutionScale = 0.7;
      const cam = new T.PerspectiveCamera(38, 1, 0.1, 60);
      const tint = {
        dark: { value: new T.Color(TINT[now.current.side].dark) },
        light: { value: new T.Color(TINT[now.current.side].light) },
      };
      const goal = new T.Color();
      const made = {};
      const text = (x) => (Array.isArray(x) ? x.map(text) : typeof x === 'string' ? now.current.t(x) : x);
      const write = (mode) => {
        const s = now.current;
        const say = Object.fromEntries(Object.entries(SAY[s.side]).map(([k, v]) => [k, text(v)]));
        made[mode].write({ rtl: s.lang === 'fa', accent: TINT[s.side][mode], t: { ...say, tag: '', rows: [] } });
      };
      const frame = (time) => {
        const { theme: mode, side: who } = now.current;
        if (!made[mode]) {
          made[mode] = phone(renderer, tint[mode], mode === 'light');
          write(mode);
        }
        const [w, h] = [el.clientWidth, el.clientHeight];
        if (!w || !h) return;
        if (el.dataset.at !== w + 'x' + h) {
          el.dataset.at = w + 'x' + h;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio, w < 700 ? 2 : 1.5));
          renderer.setSize(w, h, false);
          cam.aspect = w / h;
        }
        const wide = !boxed && cam.aspect > 1.1;
        const free = boxed ? h + 30 : (words?.current?.offsetTop ?? h * 0.48);
        const view = boxed ? h : window.innerHeight;
        deep += ((boxed ? 0 : Math.min(1, window.scrollY / (view * 0.9))) - deep) * (calm.matches ? 1 : 0.12);
        speed *= 0.94;
        turn += speed;
        tint[mode].value.lerp(goal.set(TINT[who][mode]), calm.matches ? 1 : 0.06);
        const fit = wide ? 1 : Math.max(1, 0.65 / cam.aspect, ((0.465 * view) / Math.max(150, free - 62)) * (boxed ? 1.35 : 1.08));
        const shot = made[mode];
        cam.position.set(...shot.at).multiplyScalar(boxed ? fit * 0.8 : fit * (1 + deep * 0.1));
        cam.lookAt(0, 0, 0);
        const [vw, vh] = [1000 * cam.aspect, 1000];
        const start = document.documentElement.dir === 'rtl' ? 1 : -1;
        const up = boxed || wide ? 0 : (0.5 - (62 + free) / 2 / view) * (1 - deep);
        cam.setViewOffset(vw, vh, wide ? start * vw * 0.2 * (1 - deep) : 0, vh * up, vw, vh);
        cam.updateProjectionMatrix();
        el.style.opacity = (1 - deep * 0.7).toFixed(2);
        shot.tick(time, turn + (boxed ? 0 : window.scrollY * 0.0016));
        renderer.render(shot.scene, cam);
      };
      const begin = performance.now();
      const run = () => {
        cancelAnimationFrame(raf);
        raf = 0;
        if (calm.matches || window.__still) frame(6);
        else if (seen && !document.hidden) {
          const loop = (n) => {
            raf = requestAnimationFrame(loop);
            frame((n - begin) / 1000);
          };
          raf = requestAnimationFrame(loop);
        }
      };
      live.current = () => {
        Object.keys(made).forEach(write);
        if (!raf) for (let i = 0; i < 2; i += 1) frame(6);
      };
      const eye = new IntersectionObserver(([e]) => {
        seen = e.isIntersecting;
        run();
      });
      eye.observe(el);
      undo.push(() => eye.disconnect());
      on(document, 'visibilitychange', run);
      on(window, 'resize', () => !raf && frame(6));
      const area = boxed ? el : el.parentElement.querySelector('.hero');
      on(area, 'pointerdown', (e) => {
        if (!e.target.closest('button,a')) last = e.clientX;
      });
      on(window, 'pointermove', (e) => {
        if (last === null) return;
        speed = ((e.clientX - last) / window.innerWidth) * 0.5 + speed * 0.5;
        last = e.clientX;
      });
      ['pointerup', 'pointercancel'].forEach((n) =>
        on(window, n, () => {
          last = null;
        }),
      );
      run();
    })();
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      undo.forEach((f) => f());
    };
  }, [boxed, words]);

  useEffect(() => {
    live.current?.();
  }, [side, lang, theme]);
  return <canvas ref={canvas} className={boxed ? 'stage boxed' : 'stage'} aria-hidden="true" />;
}

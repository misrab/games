import type { Game } from '../../core/game';
import { t } from '../../core/i18n';
import { setShellBrief } from '../../core/shell';
import { loss } from './logic';
import './style.css';

let stop: (() => void) | null = null;

const game: Game = {
  mount(el) {
    el.innerHTML = `
      <section class="infl">
        <div class="card">
          <h3>${t('infl.heading')}</h3>
          <div class="sub">
            <span><span class="dot" style="background:var(--red)"></span>${t('infl.lost')}</span>
            <span><span class="dot" style="background:var(--green)"></span>${t('infl.remaining')}</span>
          </div>

          <div class="controls">
            <div class="ctl"><div class="top"><span>${t('infl.rate')}</span><span class="pill" data-rv></span></div>
              <input data-r type="range" min="0" max="30" step="0.5" value="8"></div>
            <div class="ctl"><div class="top"><span>${t('infl.years')}</span><span class="pill" data-nv></span></div>
              <input data-n type="range" min="1" max="50" step="1" value="5"></div>
          </div>

          <div class="chart" data-chart></div>
          <div class="axis" data-axis></div>
          <div class="formula">loss(n) = 1 − 1 / (1 + r)<sup>n</sup></div>
        </div>
      </section>
    `;

    const rEl = el.querySelector('[data-r]') as HTMLInputElement;
    const nEl = el.querySelector('[data-n]') as HTMLInputElement;
    const rv = el.querySelector('[data-rv]') as HTMLElement;
    const nv = el.querySelector('[data-nv]') as HTMLElement;
    const chart = el.querySelector('[data-chart]') as HTMLElement;
    const axis = el.querySelector('[data-axis]') as HTMLElement;

    function draw() {
      const r = Number(rEl.value) / 100;
      const N = Number(nEl.value);
      rv.textContent = rEl.value + '%';
      nv.textContent = String(N);
      chart.innerHTML = '';
      axis.innerHTML = '';
      const gap = N > 20 ? 2 : window.innerWidth < 520 ? 4 : 6;
      chart.style.gap = axis.style.gap = gap + 'px';
      const bw = (chart.clientWidth - gap * (N - 1)) / N; // bar width
      const mode = bw >= 40 ? 'h' : 'v'; // horizontal or vertical labels
      const k = mode === 'v' ? Math.ceil(14 / (bw + gap)) : 1; // label every k-th bar if too thin
      const h = chart.clientHeight - 22; // height of a bar
      const step = N > 25 ? 5 : 1;
      for (let n = 1; n <= N; n++) {
        const L = loss(r, n);
        const txt = (L * 100).toFixed(mode === 'h' ? 1 : 0) + '%';
        let cls = '';
        let pos = '';
        if (mode === 'h') cls = L * h >= 26 ? 'in' : 'above';
        if (mode === 'v') {
          if (L * h >= txt.length * 7 + 12) cls = 'v in';
          else {
            cls = 'v below';
            pos = `top:${L * h + 6}px`;
          }
        }
        const bar = document.createElement('div');
        bar.className = 'bar';
        bar.title = t('infl.tip', { n, pct: (L * 100).toFixed(1) });
        bar.innerHTML =
          `<div class="stack" style="border-radius:${Math.min(8, bw / 3)}px"><div class="red" style="height:${L * 100}%"></div><div class="green"></div></div>` +
          (n % k !== 0 ? '' : `<span class="lbl ${cls}" style="${pos}">${txt}</span>`);
        chart.appendChild(bar);
        const tick = document.createElement('div');
        tick.textContent = n % step === 0 || n === 1 ? String(n) : '';
        axis.appendChild(tick);
      }
    }

    rEl.addEventListener('input', draw);
    nEl.addEventListener('input', draw);
    window.addEventListener('resize', draw);
    draw();

    setShellBrief({ titleKey: 'infl.title', instructionsKey: 'infl.instructions', controlsKey: 'infl.controls' });

    stop = () => window.removeEventListener('resize', draw);
  },

  unmount() {
    stop?.();
    stop = null;
  },
};

export default game;

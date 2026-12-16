/** Typed publication adapter for the directly adopted Enrichr element. */
import { mount, type Study, type WaveOptions } from '../vendor/enrichr/particle-wave.js';
import { text } from './i18n';
export function initializeTerrain(study:Study) {
 const root = document.querySelector<HTMLElement>('#particle-wave-root');
 const canvas = root?.querySelector<HTMLCanvasElement>('canvas');
 const hero = root?.querySelector<HTMLElement>('.ef-pwave');
 const button = document.querySelector<HTMLButtonElement>('#motion-toggle');
 if (!root || !canvas || !hero || !button) return;
 const media = matchMedia('(prefers-reduced-motion: reduce)');
 let paused = false;
 const palette = () => document.documentElement.dataset.theme === 'dark'
  ? {background:'#211b18',deep:'#492b22',mid:'#995c38',crest:'#edc88a',accent:'#edc88a',blend:'additive' as const}
  : {background:'#f5f2ea',deep:'#c9bba6',mid:'#a77a59',crest:'#805135',accent:'#955c39',blend:'alpha' as const};
 const candlePalette = () => {
  const html = document.documentElement;
  const redUp = html.dataset.chartColours === 'red-up' || (html.dataset.chartColours !== 'green-up' && html.dataset.lang === 'zh');
  const dark = html.dataset.theme === 'dark';
  const red = dark ? '#c78c79' : '#a76c5c', green = dark ? '#a2b596' : '#758c70';
  return {up:redUp ? red : green,down:redUp ? green : red};
 };
 const options = (): WaveOptions => ({
  study,...palette(),...candlePalette(),preserveTitleMarkup:true,
  title1:text('coverLine1'),title2:text('coverLine2'),
  caption:text(!paused&&!media.matches&&canvas.style.display!=='none'&&(study==='A3'||study==='A5')?'waveTouch':'coverNote'),
  next:text(study==='A4'||study==='A5'?'waveRecovery':'exploreResearch'),
  labels:[text('waveDive'),text('waveGoing'),text('waveAlmost'),text('waveWelcome')]
 });
 root.dataset.waveStudy=study;
 const effect = mount(root, options());
 if(canvas.style.display==='none') effect.update(options());
 const controls = (): void => {
  const fallback=document.querySelector<HTMLElement>('#wave-fallback');
  if(fallback)fallback.hidden=canvas.style.display!=='none';
  button.hidden = media.matches || canvas.style.display === 'none';
  button.textContent = text(paused ? 'resumeMotion' : 'pauseMotion');
  button.setAttribute('aria-pressed', String(paused));
  hero.classList.toggle('motion-paused', paused || media.matches);
 };
 const motion = (): void => { effect.setMotion(paused,media.matches); effect.update(options()); controls(); };
 const toggle = (): void => { paused = !paused; motion(); };
 const refresh = (): void => {effect.update(options()); controls();};
 const themeObserver = new MutationObserver(() => effect.update(options()));
 themeObserver.observe(document.documentElement, {attributes:true,attributeFilter:['data-theme','data-chart-colours']});
 button.addEventListener('click',toggle);
 media.addEventListener('change',motion);
 document.addEventListener('research:locale',refresh);
 canvas.addEventListener('webglcontextlost',refresh);
 canvas.addEventListener('webglcontextrestored',refresh);
 controls();
 window.addEventListener('pagehide', (event: PageTransitionEvent) => {
  if (event.persisted) return;
  themeObserver.disconnect();
  effect.destroy();
  button.removeEventListener('click',toggle);
  media.removeEventListener('change',motion);
  document.removeEventListener('research:locale',refresh);
  canvas.removeEventListener('webglcontextlost',refresh);
  canvas.removeEventListener('webglcontextrestored',refresh);
 });
 return (next:Study)=>{study=next;root.dataset.waveStudy=study;effect.update(options());};
}

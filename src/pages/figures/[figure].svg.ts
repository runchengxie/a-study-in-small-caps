import type { APIRoute } from 'astro';
import ui from '../../data/ui.json';
import research from '../../data/research.json';
import evidence from '../../../public/evidence/execution-costs.json';
import {sellComparison, figurePages, figureId} from '../../lib/book-figures';

export function getStaticPaths() {
  return (['en','zh'] as const).flatMap(lang => figurePages.map((_,i) => ({
    params: {figure:figureId(lang,i+1)}, props:{lang,page:i+1}
  })));
}

const escape = (s:string) => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const iso = (date:number) => String(date).replace(/(\d{4})(\d{2})(\d{2})/,'$1-$2-$3');

export const GET: APIRoute = ({props}) => {
  const {lang,page} = props as {lang:'en'|'zh';page:number};
  const t = (key:keyof typeof ui) => ui[key][lang];
  const book = evidence.static;
  const rows = sellComparison(book);
  const source = research.sources.find(s=>s.id==='SRC-EXECUTION-COSTS')!;
  const locale = lang==='zh'?'zh-CN':'en-US';
  const percent = new Intl.NumberFormat(locale,{style:'percent',minimumFractionDigits:2,maximumFractionDigits:2});
  const paper='#faf6ed', red='#943e2c', ink='#352920';
  const dark = page===1;
  const foreground = dark?paper:ink;
  const accent = dark?paper:red;
  const line = (s:string,y:number,size:number,color=foreground,right=false,bold=false) =>
    `<text x="${right?1000:80}" y="${y}" font-size="${size}" font-weight="${bold?700:400}" text-anchor="${right?'end':'start'}" fill="${color}">${escape(s)}</text>`;
  const title = (a:string,b:string) => line(a,260,86,foreground,false,true)+line(b,368,86,foreground,false,true);
  const rule = (y:number) => `<path d="M80 ${y}H1000" stroke="${foreground}" stroke-width="2"/>`;
  const label = (index:number) => t(index===0?'bookOne':'bookTen');
  const sample = book.days.length+' '+t('bookDates')+'  ·  '+book.books.toLocaleString(locale)+' '+t('bookSamples');
  const dates = t('bookRange')+'  '+iso(Math.min(...book.days))+' – '+iso(Math.max(...book.days));
  let body = '';
  if (page===1) {
    body = title(t('bookLarge'),t('bookLargeEnd'))+
      line(t('bookSnapshot'),520,40)+line(t('bookSnapshotEnd'),585,40)+
      line(label(0),780,60)+rule(828)+line(label(1),934,60,accent,true);
  } else if (page===2) {
    body = title(t('bookEnough'),t('bookEnoughEnd')) + line(t('bookCoverage'),465,38);
    rows.forEach((r,i)=>{
      const y = 610+i*205;
      body += line(label(i),y,40)+line(percent.format(r.coverage),y,76,accent,true)+
        `<rect x="80" y="${y+35}" height="45" width="920" fill="#e3d9c9"/>
         <rect x="80" y="${y+35}" height="45" width="${920*r.coverage}" fill="url(#coverage-ink)"/>`;
    });
    body += line(t('bookCaution'),1000,32);
  } else {
    body = title(t('bookRisk'),t('bookRiskEnd'));
    const notes = [['bookWait','bookWaitBody'],['bookPrices','bookPricesBody'],['bookOther','bookOtherBody']] as const;
    notes.forEach(([heading,detail],i)=>{
      body += line('0'+(i+1)+'   '+t(heading),510+i*183,42,accent,false,true)+line(t(detail),576+i*183,37);
    });
  }
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350" lang="${locale}" font-family="Arial, sans-serif">
    <title>${escape(t('bookQuestion')+' · '+t(figurePages[page-1]))}</title>
    <metadata>SRC-EXECUTION-COSTS sha256:${source.sha256}</metadata>
    ${page===2?`<defs><pattern id="coverage-ink" patternUnits="userSpaceOnUse" width="10" height="10" patternTransform="rotate(45)">
      <rect width="10" height="10" fill="${red}"/><path d="M2 0V10" stroke="${paper}" stroke-width="3"/>
    </pattern></defs>`:''}
    <rect width="1080" height="1350" fill="${dark?red:paper}"/>
    ${line(t('brand')+'   /   '+t('bookFeature'),92,32)}${line('0'+page+'   /   03',92,32,foreground,true)}${rule(128)}
    ${body}${line(sample,1105,33)}${line(dates,1160,31)}${rule(1204)}
    ${line('INV-007   ·   '+t('methodsStage'),1272,29)}${line(t('bookReview')+'  '+evidence.reviewedOn,1272,29,foreground,true)}
  </svg>`,{headers:{'Content-Type':'image/svg+xml; charset=utf-8'}});
};

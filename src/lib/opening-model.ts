export const settings = [
 {key:'density',label:'labDensity',min:20,max:150,initial:90},
 {key:'speed',label:'labSpeed',min:0,max:180,initial:65},
 {key:'height',label:'labHeight',min:10,max:160,initial:85},
 {key:'camera',label:'labCamera',min:50,max:160,initial:100},
 {key:'ripple',label:'labRipple',min:0,max:180,initial:95}
] as const;
export type Knob = typeof settings[number]['key'];
export type Tuning = Record<Knob,number> & {color:string};
export function readSettings(params:URLSearchParams){
 const values={} as Tuning;
 for(const {key,min,max,initial} of settings){
  const value=Number(params.get(key) || initial);
  values[key]=Number.isInteger(value)&&value>=min&&value<=max?value:initial;
 }
 const color=params.get('color')??'';
 values.color=/^[a-f0-9]{6}$/i.test(color)?'#'+color:'#ae6137';
 return values;
}
// One continuous turn per UTC calendar year. Holidays leave gaps.
export function orbit(date:string,first:number,last:number){
 const time=Date.parse(date);
 const year=new Date(time).getUTCFullYear();
 const jan=Date.UTC(year,0,1);
 const fraction=(time-jan)/(Date.UTC(year+1,0,1)-jan);
 const angle=2*Math.PI*fraction;
 const radius=.19+.77*(year-first+fraction)/(last-first+1);
 return {year,x:radius*Math.sin(angle),y:-radius*Math.cos(angle)};
}

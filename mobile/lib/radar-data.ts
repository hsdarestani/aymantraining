export function radarPoints(keys:readonly string[],values:Record<string,number|null|undefined>,radius=112,cx=150,cy=150){
 return keys.map((key,i)=>{
  const value=values[key];if(typeof value!=="number"||!Number.isFinite(value))return null;
  const angle=-Math.PI/2+i*2*Math.PI/keys.length,r=radius*Math.max(0,Math.min(100,value))/100;
  return {x:cx+Math.cos(angle)*r,y:cy+Math.sin(angle)*r};
 });
}

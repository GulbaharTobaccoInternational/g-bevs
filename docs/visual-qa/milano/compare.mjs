// Offline image analysis only; screenshots come from the actual running browser.
import sharp from 'sharp';
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('./',import.meta.url));
const sections=['hero','classic','two-sides','motion'];
const metrics=[];
for(const [i,id] of sections.entries()) for(const [j,locale] of ['en','ps-AF'].entries()) {
 const page=i*2+j+1;
 const ref=`${root}reference-${page}.png`;
 for(const stage of ['before','after']) {
  const source=stage==='before'?`${root}before/${locale}-${id}.png`:`${root}after/${locale}-${id}.jpg`;
  try{await fs.access(source);}catch{continue;}
  const {data:r,info}=await sharp(ref).removeAlpha().raw().toBuffer({resolveWithObject:true});
  const s=await sharp(source).resize(info.width,info.height,{fit:'contain',background:'#000'}).removeAlpha().raw().toBuffer();
  const overlay=Buffer.alloc(r.length);const diff=Buffer.alloc(r.length);let sum=0;
  for(let k=0;k<r.length;k++){overlay[k]=Math.round((r[k]+s[k])/2);diff[k]=Math.abs(r[k]-s[k]);sum+=diff[k];}
  const opts={raw:{width:info.width,height:info.height,channels:3}};
  await sharp(overlay,opts).png().toFile(`${root}overlays/${stage}-${locale}-${id}.png`);
  await sharp(diff,opts).png().toFile(`${root}differences/${stage}-${locale}-${id}.png`);
  metrics.push({section:id,locale,stage,meanAbsoluteChannelDifference:sum/r.length});
 }
}
await fs.writeFile(`${root}image-difference-metrics.json`,JSON.stringify(metrics,null,2));
console.log(metrics);

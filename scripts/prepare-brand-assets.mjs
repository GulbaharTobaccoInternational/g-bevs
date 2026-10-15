import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
const root=path.resolve('../G bevs website elements/Website elements');
await fs.mkdir('public/assets/brands',{recursive:true});
const map={
 'milano-can':'Milano/Milano Can Interactive 1.png','milano-tilted':'Milano/Milano Can Interactive 2.png','milano-motion':'Milano/Milano Can Interactive 5.png',
 'chillup-can':'Chillup/Chillup 1 Can.png','chillup-upright':'Chillup/Chillup-h2-image.png','chillup-logo':'Chillup/Chillup Logo.png',
 'chillup-gathering':'Chillup/ChatGPT Image Sep 15, 2026, 05_43_03 PM (1).png','chillup-fresh':'Chillup/ChatGPT Image Sep 15, 2026, 05_43_04 PM (2).png','chillup-cool':'Chillup/ChatGPT Image Sep 15, 2026, 05_43_05 PM (3).png','chillup-together':'Chillup/ChatGPT Image Sep 15, 2026, 05_43_05 PM (4).png'
};
const manifest=[];
for(const [name,file] of Object.entries(map)){const input=path.join(root,file),output=`public/assets/brands/${name}.webp`;await sharp(input).resize({width:1600,height:1600,fit:'inside',withoutEnlargement:true}).webp({quality:94,alphaQuality:100}).toFile(output);const m=await sharp(output).metadata();manifest.push({name,source:input,output,width:m.width,height:m.height,alpha:m.hasAlpha,embeddedText:name.includes('logo')?'Brand logo':/gathering|fresh|cool|together/.test(name)?'Caption in lower portion; display photo region only with CSS clipping':'Product packaging',reconstruction:/gathering|fresh|cool|together/.test(name)?'Caption rendered as separate CMS text below photo-only viewport':'Packaging replacement requires editable packaging master'});}
await fs.writeFile('docs/brand-asset-manifest.json',JSON.stringify(manifest,null,2));

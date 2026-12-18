import sharp from 'sharp'
for(let i=0;i<3;i++)await sharp('scripts/sky-atlas.png').extract({left:0,top:418*i+2,width:1254,height:414}).webp({quality:94}).toFile('public/sky'+(i+1)+'.webp')
await sharp('scripts/station.png').webp({quality:91}).toFile('public/station.webp')
const pixel = (x,y,c)=>'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+c+'"/>'
let shape=''
for(let y=0;y<26;y++)for(let x=0;x<26;x++){
 const d=Math.hypot(x-11,y-13), cut=Math.hypot(x-17,y-8)
 if(d<10.85 && cut>9.25) shape+=pixel(x,y,d>10.2||y>21?'#9b7ce8':cut<10||y<9?'#fff1ff':y>18?'#b598fc':'#d6c0ff')
}
for(const [x,y,r] of [[19,5,3],[23,12,1],[13,10,1],[4,2,1]])for(let i=-r;i<=r;i++){
shape+=pixel(x+i,y,'#ffe4a4')+pixel(x,y+i,'#ffe4a4')
if(Math.abs(i)===1&&r>2)shape+=pixel(x+i,y-1,'#ffe4a4')+pixel(x+i,y+1,'#ffe4a4')
}
for(const [name,size] of [['moon',104],['apple-touch-icon',180],['icon-192',192],['icon-512',512]]){
 const logo=name==='moon'
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="'+(logo?'0 0 26 26':'-5 -5 36 36')+'">'+(logo?'':'<rect x="-5" y="-5" width="36" height="36" fill="#241d40"/>')+shape+'</svg>'
 await sharp(Buffer.from(svg)).png().toFile('public/'+name+'.png')
}

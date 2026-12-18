import {readFileSync,writeFileSync} from 'node:fs'
import {join,dirname} from 'node:path'
const read=f=>readFileSync(join('dist',f),'utf8')
const encode=f=>'data:'+({png:'image/png',webp:'image/webp',woff:'font/woff',woff2:'font/woff2'})[f.split('.').pop()]+';base64,'+readFileSync(join('dist',f)).toString('base64')
const source=read('index.html')
const html=source.replace(/<link rel="(manifest|preload)".*>/g,'')
 .replace(/(href|src)="([^"]+\.png)"/g,(_,attr,path)=>attr+'="'+encode(path)+'"')
 .replace(/<link rel="stylesheet".*href="(.*?)">/,(_,f)=>'<style>'+read(f).replace(/url\((.+?)\)/g,(_,asset)=>'url('+encode(join(dirname(f),asset))+')')+'</style>')
 .replace(/<script type="module".*src="(.*?)"><\/script>/,(_,f)=>'<script type="module">'+read(f).replaceAll('</script','<\\/script')+'</script>')
writeFileSync('6 Month.html',html+'\n<!--\n'+read('licenses.txt')+'\n-->')

const fs=require('fs'),p='work/build/',html=fs.readFileSync(p+'index.html','utf8')
let n=0
let js=fs.readFileSync(p+html.match(/src="([^"]+)"/)[1],'utf8').replace(/"(\/assets\/[^"]+?\.(jpg|ttf))"/g,(_,path,ext)=>{
 n++
 return '"data:'+(ext==='jpg'?'image/jpeg':'font/ttf')+';base64,'+fs.readFileSync(p+path).toString('base64')+'"'
})
if(n!==13)throw Error(n)
fs.writeFileSync('outputs/Vilka.html',html.replace('lang="en"','lang="ru"').replace(/<script src=.*?<\/script>/,()=>'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>'))

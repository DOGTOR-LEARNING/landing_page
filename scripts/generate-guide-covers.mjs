/**
 * Editorial and social artwork using DOGTOR's original illustrations, wordmarks
 * and real app screens. Run: node scripts/generate-guide-covers.mjs
 * Optional standalone 4:5 exports: DOGTOR_SOCIAL_OUTPUT=/path/to/exports node scripts/generate-guide-covers.mjs
 * Comparison icons: Apple App Store lookup; Fiveable and College Board official websites.
 * Taiwan app screenshots: official DOGTOR App Store listing (id6751773627, Dec 2026).
 * No mock app screens or fabricated competitor artwork.
 */
import sharp from 'sharp'
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
const root=fileURLToPath(new URL('../',import.meta.url)), pub=join(root,'public'), assets=join(root,'scripts/guide-cover-assets'), out=join(pub,'guide-covers')
const socialOut=process.env.DOGTOR_SOCIAL_OUTPUT
await mkdir(out,{recursive:true})
if(socialOut)await mkdir(socialOut,{recursive:true})
const colors={navy:'#183748',deep:'#102938',gold:'#ffb52a',cream:'#fff8e7',white:'#fdfcff',teal:'#69c6d4',muted:'#bfdae5',blue:'#146a91',ink:'#183748'}
const c=colors
const esc=v=>String(v).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]))
const rr=(x,y,w,h,fill,rx=0,stroke='none',sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
const tx=(x,y,v,size,options={})=>{
 const {fill=c.white,weight=800,align='start',en=false,heavy=false}=options
 return `<text x="${x}" y="${y}" font-family="${en?'Arial Rounded MT Bold, Arial Rounded, Arial, sans-serif':'PingFang TC, Heiti TC, Arial, sans-serif'}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${align}" ${heavy?`stroke="${fill}" stroke-width="1.3" stroke-linejoin="round" paint-order="stroke"`:''}>${esc(v)}</text>`
}
const center=(x,y,v,s,o={})=>tx(x,y,v,s,{...o,align:'middle'})
const uri=(b,m='png')=>`data:image/${m};base64,${b.toString('base64')}`
const loaded={}
async function load(key,file,opts={}){
 let s=sharp(file)
 if(opts.extract)s=s.extract(opts.extract)
 if(opts.trim)s=s.trim()
 if(opts.resize)s=s.resize(opts.resize)
 loaded[key]=uri(await s.png().toBuffer())
}
await Promise.all([
 load('mascot',join(pub,'question-corgi.png'),{trim:true,resize:{height:760}}),
 load('island',join(pub,'island_math.png'),{trim:true,resize:{width:760}}),
 load('grain',join(pub,'feature_1.png'),{extract:{left:20,top:20,width:260,height:160}}),
 load('ocean',join(pub,'home-background-sky.png'),{extract:{left:0,top:695,width:1024,height:329}}),
 load('battle',join(pub,'global/screen-battle.webp'),{resize:{height:1100}}),
 load('pet',join(pub,'global/screen-pet-nest.webp'),{resize:{height:1100}}),
 load('twBattle',join(assets,'dogtor-tw-battle.jpg')),
 load('twErrors',join(assets,'dogtor-tw-errors.jpg')),
 ...Object.entries({dogtor:join(pub,'app_icon.png'),quizlet:join(assets,'quizlet.jpg'),ypt:join(assets,'ypt.jpg'),forest:join(assets,'forest.jpg'),clear:join(assets,'clear.jpg'),anki:join(assets,'anki.jpg'),uworld:join(assets,'uworld.jpg'),fiveable:join(assets,'fiveable.png'),collegeboard:join(assets,'collegeboard.png')}).map(([k,p])=>load(k,p,{resize:{width:210,height:210,fit:'contain',background:'#ffffff'}}))
])
for(const [k,n] of [['logo','dogtor_eng_logo.svg'],['zhlogo','dogtor_logo.svg']]){
 const svg=(await readFile(join(pub,n),'utf8')).replaceAll('#231815','#ffffff')
 loaded[k]=uri(await sharp(Buffer.from(svg),{density:180}).png().toBuffer())
}
let uid=0
const img=(key,x,y,w,h,mode='xMidYMid meet')=>`<image x="${x}" y="${y}" width="${w}" height="${h}" href="${loaded[key]}" preserveAspectRatio="${mode}"/>`
const clipped=(key,x,y,w,h,r=20,mode='xMidYMid slice')=>{
 const id='clip'+(++uid)
 return `<defs><clipPath id="${id}">${rr(x,y,w,h,'white',r)}</clipPath></defs><g clip-path="url(#${id})">${img(key,x,y,w,h,mode)}</g>`
}
const logo=(x,y,tw=true,s=1)=>img('logo',x,y,164*s,30*s)+(tw?img('zhlogo',x+176*s,y-2*s,67*s,34*s):'')
const pill=(x,y,w,label,fill=c.gold,txt=c.ink,size=22)=>rr(x,y,w,42,fill,21)+center(x+w/2,y+29,label,size,{fill:txt})
const star=(x,y,s=12,fill=c.gold)=>`<path d="M ${x} ${y-s} Q ${x+2} ${y-2} ${x+s} ${y} Q ${x+2} ${y+2} ${x} ${y+s} Q ${x-2} ${y+2} ${x-s} ${y} Q ${x-2} ${y-2} ${x} ${y-s}" fill="${fill}"/>`
const phone=(key,x,y,w,h,angle=0)=>`<g transform="rotate(${angle} ${x+w/2} ${y+h/2})">${rr(x+7,y+12,w,h,'#0b2330',26)}${rr(x,y,w,h,'#101820',27,'#a1b7c0',2)}${clipped(key,x+6,y+6,w-12,h-12,21)}${rr(x,y,w,h,'none',27,'#c2d3d5',1.4)}</g>`
function bg(w,h){
 return rr(0,0,w,h,c.navy)+`<defs><pattern id="grain" patternUnits="userSpaceOnUse" width="460" height="285">${img('grain',0,0,460,285,'none')}</pattern><linearGradient id="fade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${c.navy}" stop-opacity="1"/><stop offset="1" stop-color="${c.navy}" stop-opacity="0"/></linearGradient><radialGradient id="spot"><stop stop-color="#2c667a" stop-opacity=".48"/><stop offset="1" stop-color="#183748" stop-opacity="0"/></radialGradient></defs>`+rr(0,0,w,h,'url(#grain)')+`<rect width="${w}" height="${h}" fill="#102c3b" opacity=".38"/><ellipse cx="${w*.74}" cy="${h*.43}" rx="${w*.5}" ry="${h*.6}" fill="url(#spot)"/>`+img('ocean',0,h-139,w,139,'xMidYMax slice')+rr(0,h-139,w,80,'url(#fade)')
}
const mark=(w,tw=true)=>logo(58,33,tw,1)+pill(w-174,30,116,'2027',c.gold,c.ink,24)
const mascot=(x,y,w,h)=>img('mascot',x,y,w,h)
const icon=(key,x,y,s)=>clipped(key,x,y,s,s,s*.23)+rr(x,y,s,s,'none',s*.23,'#f2f7f4',2)
const iconsTW=[['dogtor','Dogtor 逗課','多科闖關'],['quizlet','Quizlet','背單字'],['ypt','YPT','讀書計時'],['forest','Forest 專注森林','抗分心'],['clear','Clear','共享筆記']]
const iconsAP=[['collegeboard','AP Classroom','Official questions'],['fiveable','Fiveable','FRQ feedback'],['uworld','UWorld','Explanations'],['anki','Anki','Spaced repetition'],['quizlet','Quizlet','Flashcards'],['dogtor','Dogtor','Daily practice']]
function appStrip(items,w,y,h,en=false){
 const x0=54, ww=w-108, col=ww/items.length
 let b=rr(x0,y,ww,h,c.cream,24)
 for(let i=0;i<items.length;i++){
  const [key,n,p]=items[i], m=x0+col*(i+.5), s=en?70:77
  if(key==='dogtor')b+=rr(x0+i*col+6,y+7,col-12,h-14,'#fff0bd',19)
  b+=icon(key,m-s/2,y+15,s)+center(m,y+s+45,n,en?21:24,{fill:c.ink,en})+center(m,y+s+71,p,en?16:20,{fill:'#52717b',weight:700,en})
 }
 return b
}
const caption=(x,y,v)=>tx(x,y,v,23,{fill:c.muted,weight:600})
const chevron=(x,y,clr=c.gold)=>`<path d="M${x-9} ${y-7}l9 7-9 7" stroke="${clr}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
const title=(x,y,v,s,fill=c.white,en=false)=>tx(x,y,v,s,{fill,heavy:true,en})
async function save(slug,body,w=1280,h=720,social=false){
 if(social&&!socialOut)return
 const W=social?1080:w,H=social?1350:h
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${w} ${h}">${bg(w,h)}${body}</svg>`
 const p=join(social?socialOut:out,slug+'.jpg')
 await sharp(Buffer.from(svg)).jpeg({quality:92,mozjpeg:true}).toFile(p)
 console.log(p)
}
const twslug='gao-zhong-du-shu-bi-bei-5-ge-shi-yong-app',apslug='best-ap-psychology-apps',planslug='xue-ce-dao-shu-yi-ge-yue-du-shu-ji-hua',mathslug='xue-ce-shu-xue-zen-me-zhun-bei'
{
 let b=mark(1280)+title(63,156,'高中生必備',70)+title(61,247,'5 款讀書 App',86,c.gold)+title(63,323,'推薦比較',64)
 b+=caption(65,372,'刷題・單字・計時・專注・筆記')+rr(65,398,640,51,'#133142',25,'#4c91a4',1.5)+tx(85,431,'多科闖關 × 好友對戰 × AI 分析 × 小狗陪伴',25,{fill:c.white})
 b+=phone('twErrors',986,131,175,365,8)+phone('twBattle',793,108,184,384,-9)+mascot(1041,275,210,235)+star(755,148,15)+star(1203,123,14)
 b+=appStrip(iconsTW,1280,519,169)
 await save(twslug,b)
}
{
 let b=mark(1280,false)+title(62,155,'Best AP Psychology',62,c.white,true)+title(62,238,'Apps & Resources',73,c.gold,true)
 b+=title(65,310,'6 picks for exam prep',40,c.white,true)+caption(65,361,'Terms • practice questions • FRQs')+rr(64,388,613,49,'#133142',24,'#4c91a4',1.5)+tx(84,420,'Quiz battles, AI insights & a study buddy',24,{en:true})
 b+=phone('pet',993,122,167,362,8)+phone('battle',806,110,176,380,-9)+mascot(1047,275,200,232)+star(760,153,16)+star(1199,123,11)
 b+=appStrip(iconsAP,1280,519,169,true)
 await save(apslug,b)
}
const weeks=[['第 1 週','找弱點','診斷＋觀念'],['第 2 週','補起來','分類練習'],['第 3 週','練實戰','限時歷屆'],['第 4 週','穩狀態','錯題＋作息']]
function weekStrip(x,y,w,h,vertical=false){
 let b=''
 if(!vertical){const cw=w/4;for(let i=0;i<4;i++){let a=x+i*cw;b+=rr(a+5,y,cw-10,h,i===0?'#ffe19d':c.cream,22)+tx(a+22,y+36,weeks[i][0],21,{fill:'#487083'})+tx(a+22,y+80,weeks[i][1],33,{fill:c.ink,heavy:true})+tx(a+22,y+112,weeks[i][2],22,{fill:'#487083',weight:600});if(i<3)b+=chevron(a+cw+3,y+h/2,c.gold)}}
 else{const cw=w/2;for(let i=0;i<4;i++){let a=x+(i%2)*cw, yy=y+Math.floor(i/2)*(h+10);b+=rr(a+5,yy,cw-10,h,i===0?'#ffe19d':c.cream,20)+tx(a+23,yy+33,weeks[i][0],20,{fill:'#487083'})+tx(a+22,yy+70,weeks[i][1],31,{fill:c.ink,heavy:true})+tx(a+22,yy+100,weeks[i][2],21,{fill:'#487083',weight:600})}}
 return b
}
function ratio(x,y,w,h,parts,cols){
 let b='',offset=x;for(let i=0;i<parts.length;i++){let cw=w*parts[i][0];b+=rr(offset+2,y,cw-4,h,cols[i],13)+center(offset+cw/2,y+h*.65,parts[i][1],h*.46,{fill:i===0?c.ink:c.white});offset+=cw}
 return b
}
{
 let b=mark(1280)+title(61,160,'學測倒數',77)+title(57,337,'30',190,c.gold,true)+title(295,326,'天',94)+title(63,414,'讀書計畫這樣排！',58)
 b+=mascot(778,99,418,388)+star(766,164,20)+star(1174,154,17)+star(699,325,12)
 b+=rr(64,450,647,45,'#173447',22,'#609eaf',1.4)+tx(84,480,'前兩週時間：弱科 70%｜強科 20%｜緩衝 10%',24,{fill:c.white})
 b+=weekStrip(52,526,1176,144)
 await save(planslug,b)
}
const stepLabels=['找弱點','補觀念','訂正錯題','限時考古']
function stepLine(x,y,w){
 let b='',cw=w/4
 for(let i=0;i<4;i++){let a=x+i*cw;b+=rr(a+4,y,cw-8,67,i===0?c.gold:'#285568',18)+center(a+cw/2,y+43,stepLabels[i],26,{fill:i===0?c.ink:c.white});if(i<3)b+=chevron(a+cw+3,y+33)}
 return b
}
{
 let b=mark(1280)+title(61,159,'學測數學',78)+title(60,252,'怎麼讀才有效？',75,c.gold)+caption(63,305,'數 A / 數 B｜找對失分原因，比盲目刷題更重要')
 b+=stepLine(58,335,752)+img('island',880,80,361,255)+mascot(902,248,321,270)+star(862,292,16)+star(1204,203,15)
 b+=rr(57,512,1166,168,c.cream,24)+tx(81,549,'100 分鐘考場配速建議',26,{fill:c.ink})+ratio(78,566,1124,64,[[.4,'40 分鐘'],[.4,'40 分鐘'],[.2,'20 分鐘']],[c.gold,'#226f99','#176979'])+center(303,664,'基礎與中等題',23,{fill:c.ink})+center(753,664,'難題與多選題',23,{fill:c.ink})+center(1090,664,'檢查驗算',23,{fill:c.ink})
 await save(mathslug,b)
}
// Social-native 4:5 compositions, reflowed rather than cropped.
function portraitMark(tw=true){return logo(42,31,tw,.9)+pill(643,26,115,'2027',c.gold,c.ink,23)}
function portraitApps(items,en=false){
 const cols=3, x0=39, y0=674, width=722, cw=width/cols
 let b=rr(x0,y0,width,286,c.cream,24)
 items.forEach(([k,n,p],i)=>{let col=i%cols,row=Math.floor(i/cols),x=x0+cw*(col+.5),y=y0+row*140
 if(k==='dogtor')b+=rr(x-cw/2+7,y+6,cw-14,133,'#fff0bd',17)
 b+=icon(k,x-34,y+12,68)+center(x,y+103,n,en?20:23,{fill:c.ink,en})+center(x,y+126,p,en?16:18,{fill:'#52717b',en,weight:700})})
 if(items.length===5)b+=center(x0+cw*2.5,y0+206,'按需求選',26,{fill:c.ink})+center(x0+cw*2.5,y0+235,'不用全部下載',19,{fill:'#52717b'})
 return b
}
{
 let b=portraitMark()+title(43,151,'高中生必備',61)+title(41,231,'5 款讀書 App',78,c.gold)+title(43,295,'推薦比較',54)+tx(45,343,'刷題・單字・計時・專注・筆記',27,{fill:c.muted})
 b+=phone('twErrors',400,380,133,274,8)+phone('twBattle',250,359,145,299,-8)+mascot(513,430,246,230)+star(223,408,13)
 b+=tx(45,412,'可愛多科',24)+tx(45,446,'好友對戰',24)+tx(45,480,'AI 分析',24)+tx(45,514,'小狗陪伴',24)+portraitApps(iconsTW)
 await save(twslug,b,800,1000,true)
}
{
 let b=portraitMark(false)+title(42,142,'Best AP Psychology',48,c.white,true)+title(42,211,'Apps & Resources',55,c.gold,true)+title(43,270,'6 picks for exam prep',35,c.white,true)+tx(45,315,'Terms • practice questions • FRQs',25,{fill:c.muted,en:true})
 b+=phone('pet',402,363,132,286,7)+phone('battle',243,342,146,316,-7)+mascot(510,427,247,233)+star(209,390,13)
 b+=tx(44,400,'Daily quizzes',23,{en:true})+tx(44,433,'Friend battles',23,{en:true})+tx(44,466,'AI insights',23,{en:true})+tx(44,499,'Study buddy',23,{en:true})+portraitApps(iconsAP,true)
 await save(apslug,b,800,1000,true)
}
{
 let b=portraitMark()+title(44,154,'學測倒數',67)+title(43,334,'30',190,c.gold,true)+title(290,325,'天',88)+mascot(438,106,313,296)+title(44,406,'讀書計畫這樣排！',52)+tx(45,465,'前兩週讀書時間：7 : 2 : 1',27,{fill:c.muted})
 b+=ratio(42,486,716,66,[[.7,'弱科 70%'],[.2,'20%'],[.1,'10%']],[c.gold,'#1a7ca4','#16566b'])+tx(45,587,'70% 弱科　20% 強科　10% 緩衝',24,{fill:c.white})+weekStrip(36,639,728,145,true)
 await save(planslug,b,800,1000,true)
}
{
 let b=portraitMark()+title(43,155,'學測數學',71)+title(42,237,'怎麼讀才有效？',63,c.gold)+tx(45,289,'數 A / 數 B｜先找出真正失分的原因',25,{fill:c.muted})
 b+=img('island',412,314,320,225)+mascot(462,386,279,271)+star(418,365,15)
 stepLabels.forEach((s,i)=>{b+=rr(43,333+i*72,328,58,i===0?c.gold:'#285568',17)+tx(65,371+i*72,s,29,{fill:i===0?c.ink:c.white})})
 b+=rr(39,682,721,267,c.cream,24)+tx(62,725,'100 分鐘考場配速建議',27,{fill:c.ink})
 const labels=[['40 分鐘','基礎與中等題'],['40 分鐘','難題與多選題'],['20 分鐘','檢查驗算']]
 labels.forEach(([n,l],i)=>{b+=rr(60,744+i*62,190,52,i===0?c.gold:i===1?'#226f99':'#176979',12)+center(155,780+i*62,n,27,{fill:i===0?c.ink:c.white})+tx(271,780+i*62,l,27,{fill:c.ink})})
 await save(mathslug,b,800,1000,true)
}

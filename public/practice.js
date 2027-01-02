const $=id=>document.getElementById(id),key='pearPractice-v1',pad=n=>String(n).padStart(2,'0');try{localStorage.removeItem('fivePractice-v1')}catch{}
const today=()=>{let t=new Date();return Math.floor(Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/86400000)}
let db={levels:{},history:{},draft:{},passed:{}}
function warn(){$('notice').textContent='浏览器无法保存，当前进度可能在关闭页面后丢失。'}
try{Object.assign(db,JSON.parse(localStorage.getItem(key)||'{}'))}catch{warn()}
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{warn()}}
const lessonDates=days.map((_,i)=>Date.UTC(2027,0,1)/86400000+i+2*Math.floor(Math.max(0,i-3)/5))
const dailyIndex=()=>Math.max(0,lessonDates.findLastIndex(n=>n<=today()))
let day=dailyIndex(),index=0,mode=1,line=0,copy=true,ex=false,rate=1.1,repeat=false,hide=false,round=0,queue=false
const cid=()=>day+'-'+index,card=()=>days[day][index],sentence=()=>card()[line+1],base=()=> 'Day'+pad(day+1)+'-'+pad(index+1),modes=['精读跟读','盲听','角色扮演','中译英','迁移拓展','抄写默写'],levels=['未掌握','基本掌握','熟练掌握'],gaps=[1,3,7,14,30]
const labelDay=d=>'Day '+pad(d+1)
const mainIds=d=>[0,1]
const travel=(d,i)=>i===1
const currentIds=()=>mainIds(day)
const scenes=[["在酒店询问是否必须交押金。","Do we need to leave a deposit?","委婉向负责人建议放宽年限。","Would you be open to considering someone with less experience?","对方担心新人操作不熟，建议安排实操。","Could we ask them to do a practical test?","确认哪项技能可以上岗后再学。","Which skills could we teach them on the job?","换一种问法确认学历是否硬性要求。","Is a degree a must for this role?"],["餐厅账单好像多算了一杯茶。","I don't think we ordered a second pot of tea.","请收银员帮忙核对会员价。","Could you check whether the members' price has come up, please?","店员说优惠昨天结束了，请他核对仍挂着的标牌。","Would you mind checking the sign? It's still up.","帮朋友买礼物，想要不显示价格的小票。","Could I have a gift receipt for this, please?","换个说法询问屏幕上的价格是否已打折。","Is that the price before or after the discount?"],["请同事一起看报价，预计十分钟。","Could we find ten minutes to discuss the quote?","礼貌地请负责人一起审阅招聘启事。","Would you have time to look over the advert with me?","对方说没空，改问周四。","No worries. Would Thursday suit you better?","争取几分钟定下截止日期。","Can we set aside a few minutes to agree on a deadline?","不提时长，请对方挑时间讨论草稿。","When would be a good time to talk through the draft?"],["在餐厅点一份酱汁分开放的沙拉。","Could I have the dressing on the side, please?","帮同事点一杯低咖啡因的美式。","Could you make hers a decaf Americano?","没有豆奶了，改喝不加奶的茶。","In that case, I'll have a black tea, please.","想要咖啡不那么浓。","Could you make that with just one shot?","换个自然的开头，点外带小拿铁。","I'll have a small latte to go, please."],["确认是否还打算坐早班火车。","Are we still planning to take the early train?","请财务确认预算是否仍涵盖两个岗位。","Could you confirm whether both posts are still in the budget?","对方说只能招一人，追问优先招哪个岗位。","In that case, which role should we fill first?","确认是否还需要订会议室。","Do we still need to book a meeting room?","换个说法确认招聘人数。","Is the plan still to recruit two people?"],["在火车上想坐安静车厢。","Is there a seat in the quiet coach?","为同事订两间相邻的房间。","Could you put my colleagues in adjoining rooms?","只能临街，问有没有高楼层。","Do you have anything on a higher floor?","房间没好，想先寄存行李。","Could I leave my bags here until the room's ready?","换个说法，强调自己睡眠浅。","I'm a light sleeper. Is there somewhere quieter?"],["想听听朋友对旅行计划的意见。","Can I run our travel plans past you?","客气地请负责人点评方案。","Would you mind giving me your thoughts on my proposal?","对方没空听，改为发一份简短摘要。","Of course. I'll send you a short summary instead.","汇报前想核对几个数字。","Can I check a couple of figures with you?","换个说法请同事评价你的提议。","Could I get your take on what I'm proposing?"],["进博物馆之前问背包能否带进去。","Can I take my rucksack inside?","替同行者问能否把外套带上飞机。","Could my friend keep her coat with her?","小包也放不下电脑，请对方稍等。","Could you give me a moment to rearrange my things?","需要转机，确认包能否直挂。","Will my bag go straight through to Edinburgh?","不说 on board，改问包能否随身留着。","Is it all right if I keep this bag with me?"]]
const roles=[["人事负责人","研究组负责人"],["顾客","收银员"],["人事负责人","实验室负责人"],["顾客","咖啡师"],["人事负责人","实验室负责人"],["住客","酒店前台"],["人事负责人","实验室负责人"],["旅客","登机口工作人员"]]
let variation=0
const examplesAudio={},pendingAudio={}
function preloadExamples(id=base()){
 if(examplesAudio[id])return Promise.resolve()
 if(!pendingAudio[id])pendingAudio[id]=new Promise((resolve,reject)=>{
 let el=document.createElement('script')
 el.onload=()=>{delete pendingAudio[id];examplesAudio[id]?resolve():reject()}
 el.onerror=()=>{delete pendingAudio[id];reject()}
 el.src='speak-'+id+'.js?v=A1B2r1';document.head.appendChild(el)
 })
 return pendingAudio[id]
}
function moreButtons(n){
 return '<div class="mini clipbar extraSound" data-sentence="'+n+'">'+['▶ 英音','循环','跟读','慢速'].map((t,j)=>btn(t,'say('+n+','+j+',this,day,base(),true)')).join('')+'</div>'
}
function spokenRef(txt,n){return '<details class="box exampleRef"><summary>说完再看 · 参考表达与英音</summary><p lang=en-GB>'+txt+'</p>'+moreButtons(n)+'</details>'}
let compareMode=false;function transferUI(){
 const cards=scenes[days.slice(0,day).reduce((n,d)=>n+d.length,0)+index]
 let [e,c,x,y]=sentence()
 const n=cards?cards.length/2:3;variation%=n
 let task=cards?cards[variation*2]:y,ref=cards?cards[variation*2+1]:x
 let tabs='<div id=transfer><div class=choose>'+btn('情境迁移','compareMode=false;render()',!compareMode)+btn('逐句拓展','compareMode=true;render()',compareMode)+'</div>'
 if(compareMode)return tabs+'<h3>对照学 · 同一句式怎么变</h3>'+pager()+'<div class=original><small>原对话</small><div>'+e+'</div><div>'+c+'</div></div><div class=pair><small>拓展句</small><strong lang=en-GB>'+x+'</strong><div>'+y+'</div></div>'+moreButtons(line+3)+btn('默写拓展句','writeAt(line,false,true)')+'</div>'
 return tabs+'<h3>自己说 · 换个场景怎么接</h3><p class=muted>选一道挑战，先开口，再看参考。</p><div class=flex>'+['换场景','换对象','接着说','换目的','换说法'].slice(0,n).map((t,i)=>btn(t,'variation='+i+';render()',variation===i)).join('')+'</div><div class="box trial">'+task+'</div>'+spokenRef(ref,cards?[0,1,2,11,12][variation]:line+3)+'</div>'
}
function due(){return Object.keys(db.levels).filter(k=>db.levels[k].next<=today()).sort((a,b)=>db.levels[a].next-db.levels[b].next)}
function stamps(){
 db.stamps??={}
 return db.stamps
}
function checkToday(){
 let d=today(),s=stamps()
 if(s[d]){if(!confirm('撤销今天的打卡？学习记录和自评会保留。'))return;delete s[d]}
 else s[d]=true
 try{localStorage.setItem(key,JSON.stringify(db))}catch{if(s[d])delete s[d];else s[d]=true;warn();stats();return}
 if(s[d]){navigator.vibrate?.(35);$('finishDay').classList.remove('pop');void $('finishDay').offsetWidth;$('finishDay').classList.add('pop')}
 stats();footer();if(drawerName==='report')$('draw').innerHTML=report()
}
function stampButton(){return btn(stamps()[today()]?'✓ 今日已打卡':'完成学习，打卡','checkToday()',!!stamps()[today()])}
function stats(){
 $('finishDay').innerHTML=stamps()[today()]?'<button class="wide done" onclick="checkToday()">✓ 今日已打卡 · 已完成</button>':'<label class="checkin"><input type="checkbox" switch onchange="checkToday()">完成今日学习 · 打卡</label>'


 $('stats').innerHTML='<span>打卡 '+Object.keys(stamps()).length+' 天</span>'+btn('复习 '+due().length,'queue=!queue;stats()',queue)
 $('queue').innerHTML=queue?'<b>今日复习</b><p class=muted>点开用中文回忆英文，完成后重新自评。未掌握的明天再练，其余按第 1、3、7、14、30 天复习。</p>'+(due().map(k=>{let [d,i]=k.split('-').map(Number);return `<button onclick="go(${d},${i},3)">${labelDay(d)} · ${days[d][i][0][1]}　›</button>`}).join('')||'今天没有到期的卡片。'):''}
function grade(l){
 let t=today(),k=cid(),r=db.levels[k],start=!r||l===0?t:r.start
 let next=l===0?t+1:start+(gaps.find(g=>start+g>t)??(t-start+30))
 db.levels[k]={level:l,start,next}
 let h=db.history[t]??=[];if(!h.includes(k))h.push(k)
 save();stats();footer();tabs()
}
function footer(){
 let r=db.levels[cid()]
 $('grade').innerHTML='<details><summary>掌握程度 · '+(r?levels[r.level]:'自评可选')+'</summary><div class=flex>'+levels.map((l,i)=>btn(l,'grade('+i+')',r?.level===i)).join('')+'</div><small>仅用于安排复习</small></details><div class=row>'+btn(queue?'下一组复习':currentIds().at(-1)===index?'回到第一组':'下一组 →','nextCard()')+'</div>'
}
function nextCard(){if(queue&&due().length){let [d,i]=due()[0].split('-').map(Number);go(d,i,3)}else go(day,currentIds()[(currentIds().indexOf(index)+1)%currentIds().length],1)}
function btn(t,act,on=false){return `<button class="${on?'on':''}" onclick="${act}">${t}</button>`}
function reveal(t,label='显示参考英文'){return '<details class=box><summary>'+label+'</summary><p lang=en-GB>'+t+'</p></details>'}
function tabs(){
 $('pick').value=day
 const tabBtn=i=>btn(landscape(i)+'<span><small>'+(travel(day,i)?'LIFE':'WORK')+'</small>'+days[day][i][0][0]+'</span>','go('+day+','+i+',1,true)',i===index)
 $('cards').innerHTML=currentIds().map(tabBtn).join('')
 let extra=days[day].map((_,i)=>i).filter(i=>!currentIds().includes(i)&&!(day===0&&i===5))
 $('archive').innerHTML=extra.length?'<details '+(extra.includes(index)?'open':'')+'><summary>往期素材 · 按需复习</summary>'+extra.map(tabBtn).join('')+'</details>':''
 $('modes').innerHTML=[1,0,2,3,4,5].map(i=>btn(icon(['M12 6Q6 3 2 5v14q4-2 10 1 5-3 10-1V5q-5-2-10 1v14','M3 16v-4a9 9 0 0 1 18 0v4M3 12h4v8H3zM17 12h4v8h-4z','M3 4h14v10H8l-5 4zM17 9h4v12l-4-3h-6v-4','M3 7h17l-4-4M21 17H4l4 4','M3 4h7v7H3zM14 13h7v7h-7zM14 4h7v5M3 15v5h7','M3 21l1-6L17 2l5 5-13 13zM14 5l5 5M4 15l5 5'][i])+modes[i],'switchMode('+i+')',mode===i)).join('')
}
function go(d,i,m,stay=false){compareMode=false;dictating=false;quizOpen=false;day=d;index=i;variation=(today()+day+i)%(mainIds(d).includes(i)?5:3);mode=m;line=round=0;ex=false;render();if(!stay)$('panel').scrollIntoView()}
function switchMode(m){compareMode=false;dictating=false;quizOpen=false;mode=m;round=line=0;ex=false;render()}
function step(n){line=(n+8)%8;render();}
function pager(){return '<div class=row>'+btn('上一句','step(line-1)')+'<b>'+(line+1)+' / 8 · '+(line%2?'B':'A')+'</b>'+btn('下一句','step(line+1)')+'</div>'}
function icon(path){return '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>'}
function initDeck(){
 const a=$('audio');if(!a)return
 const b=$('playMain'),w=$('wave'),tm=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
 function refresh(){
 if(a!==$('audio'))return
 const len=Number.isFinite(a.duration)?a.duration:0
 w.max=len||1;w.value=a.currentTime;w.style.setProperty('--pos',100*a.currentTime/(len||1)+'%')
 $('elapsed').textContent=tm(a.currentTime);$('duration').textContent=tm(len)
 }
 function state(){b.innerHTML=a.paused?icon('M6 3L21 12 6 21Z'):icon('M8 4v16M16 4v16');b.setAttribute('aria-label',a.paused?'播放':'暂停')}
 for(let e of ['loadedmetadata','timeupdate','durationchange','seeked'])a.addEventListener(e,refresh)
 for(let e of ['play','pause','ended'])a.addEventListener(e,state)
 w.oninput=()=>{if(a.duration)a.currentTime=+w.value;refresh()}
 b.onclick=()=>{if(!a.paused)return a.pause();if(!a.src){$('mediaStatus').textContent='音频加载中，请稍后点播放';return}a.play().catch(()=>{if(a===$('audio')){a.style.display='block';$('deck').hidden=true;$('deck').style.display='none'}})}
 refresh();state()
}
function player(src,full=true){return `<aside><div class=deck id=deck><button id=playMain></button><div class=sound><input type=range id=wave step=0.01 aria-label="播放进度"><div><span id=elapsed></span><span id=duration></span></div></div></div><audio style="display:none" id=audio controls playsinline preload=metadata data-track="${src}"></audio><small style="display:block;color:#43552c;margin:4px 0">英音 · A1 女声 / B2 男声</small><div id=mediaStatus class=muted aria-live=polite></div><div class=row><select id=speed aria-label="语速" onchange="rate=+this.value;sync()">${[.75,.9,1,1.1,1.25].map(v=>'<option value="'+v+'">'+v+'×</option>').join('')}</select>${full?'<button id=loop onclick="repeat=!repeat;sync()">循环播放</button>':''}${mode===0?'<button id=cn onclick="hide=!hide;sync()"></button>':''}</div></aside>`}
function sync(){let a=$('audio');if(!a)return;a.preservesPitch=true;a.defaultPlaybackRate=a.playbackRate=rate;$('speed').value=rate;a.loop=mode!==2&&repeat;$('loop')?.classList.toggle('on',a.loop);$('app').classList.toggle('hide',mode===0&&hide);if($('cn'))$('cn').textContent=hide?'显示中文':'隐藏中文'}
function render(){stopClip();if([0,4,5].includes(mode))preloadExamples().catch(()=>{});
 $('audio')?.pause();if(lastURL)URL.revokeObjectURL(lastURL);lastURL=null;$('app').className='';tabs()
 let [[tab,title,tip,ipa,stress,words,task],...lines]=card(),[e,c,x,y]=sentence()
 let order=currentIds().indexOf(index)+1;let out=mode===1?'<b>盲听 · '+(order?'第 '+order+' 组':'往期素材')+'</b>':'<b>'+(order?'0'+order:'往期')+'　'+(travel(day,index)?'旅游':'工作')+' · '+title+'</b>'
 const people=roles[day*2+index]
 if(people&&mode<4)out+='<p class=muted>A · '+people[0]+'　 B · '+people[1]+'</p>'


 if(mode===0)out+=`<h2>${lines[0][0]}</h2><em>${lines[0][1]}</em><details><summary>英音发音练习</summary>/${ipa}/<p>${stress}</p></details>${player(base())}<div class=box><b>换个场景说</b><p>${lines[0][2]}</p><em>${lines[0][3]}</em>${moreButtons(3)}</div><b>四轮对话</b><section>${lines.map(([a,b,u,v],i)=>'<article><i>'+('AB'[i%2])+'</i><details><summary>'+a+'<em>'+b+'</em></summary><div class=box>'+u+'<em>'+v+'</em>'+moreButtons(i+3)+'</div>'+btn('练这句拼写','writeAt('+i+')')+'</details>'+clipButtons(i)+'</article>').join('')}</section><div class=tip><b>问答要点</b><p>${tip}</p></div><div class=box><b>重点词组</b><p>${wordButtons()}</p></div><b>脱稿挑战</b><p>${task}</p>`
 if(mode===1)out+='<h3>先听一遍，抓住三个信息</h3><span class=muted>谁在说话？有什么问题？怎么解决？</span>'+player(base())+quizUI()+btn('进入精读跟读 →','switchMode(0)',true)
 if(mode===2)out+=roleUI(lines)
 if(mode===3)out+='<h3>看中文，先自己说英文</h3>'+pager()+'<div class=box>'+c+'</div>'+reveal(e)+btn('默写这句','writeAt(line,false)')
 if(mode===4)out+=transferUI()
 if(mode===5)out+=writing()+(dictating?'':ex?moreButtons(line+3):clipButtons(line))
 $('app').innerHTML=out+'<footer id=grade></footer>';initDeck();sync();loadTrack();footer();if(mode===5){$('input').value=db.draft[did()]||'';$('input').oninput=()=>{db.draft[did()]=$('input').value;$('check').textContent='';save()}}
}
function reply(){stopClip();$('answer').hidden=false;if(deviceDay(day)&&!aHasAudio())return $('playMain').click();let a=$('audio');if(!a.src){$('mediaStatus').textContent='录音载入后请再点一次';return}a.currentTime=0;a.play().catch(()=>{$('answer').insertAdjacentHTML('afterbegin','<small>请点播放器重试</small>')})}
function writeAt(n,look=true,extra=false){dictating=false;mode=5;line=n;copy=look;ex=extra;render();$('panel').scrollIntoView()}
const did=()=>[cid(),line,+ex,dictating?2:+copy].join('.'),target=()=>sentence()[ex?2:0]
function writing(){
 return '<h3>句子拼写</h3>'+pager()+'<div class=flex style="margin-top:12px">'+btn('看着抄','dictating=false;copy=true;render()',copy)+btn('遮住默写','dictating=false;copy=false;render()',!copy&&!dictating)+btn('听写','dictating=true;copy=false;render()',dictating)+'</div><div class=row style="margin-top:10px"><b>'+(ex?'拓展句':line?'对话原句':'今日主句')+'</b>'+btn(ex?'切回原句':'练拓展句','dictating=false;ex=!ex;render()')+'</div><div class=box>'+(dictating?'先听原声，再写下完整句子。'+(ex?moreButtons(line+3):clipButtons(line)):sentence()[ex?3:1])+(copy?'<h3 lang=en-GB>'+target()+'</h3>':'')+'</div><textarea id=input aria-label="输入英文句子" lang=en-GB placeholder="在这里输入英文句子…" spellcheck=false autocomplete=off autocorrect=off autocapitalize=off maxlength=500></textarea><div class=row>'+btn('清空重写','clearDraft()')+btn('检查拼写','verify()',true)+'</div><div id=check aria-live=polite></div><p class=muted>按原句逐词检查，忽略大小写、标点和多余空格。缩写按原句拼写。草稿自动保存。</p>'+(!copy?reveal(target(),'需要提示？查看原句'):'')
}
function clearDraft(){$('input').value='';$('input').oninput();$('input').focus()}
const tokens=s=>s.replace(/[’‘]/g,"'").match(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu)||[]
function diff(src,dst){
 let a=tokens(src),b=tokens(dst),n=a.length,m=b.length,F=Array.from({length:n+1},(_,i)=>Array.from({length:m+1},(_,j)=>i+j)),eq=(i,j)=>a[i-1].toLowerCase()===b[j-1].toLowerCase()
 for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)F[i][j]=Math.min(F[i-1][j]+1,F[i][j-1]+1,F[i-1][j-1]+!eq(i,j))
 let errs=[]
 while(n||m){
 if(n&&m&&eq(n,m)){n--;m--}
 else if(n&&m&&F[n][m]===F[n-1][m-1]+1){errs.unshift('第 '+m+' 词　'+a[--n]+' → '+b[--m])}
 else if(m&&F[n][m]===F[n][m-1]+1){errs.unshift('第 '+m+' 词漏写　'+b[--m])}
 else errs.unshift('输入的第 '+n+' 词多写　'+a[--n])
 }return errs
}
function verify(){
 let s=$('input').value,res=$('check');if(!tokens(s).length){res.textContent='请先输入英文。';return}
 let err=diff(s,target());spellingLog(err,s)
 if(err.length)res.innerHTML='<div class="tip bad">'+err.join('<br>')+'</div><small>改好后再检查一次。</small>'
 else{db.passed[[cid(),line,+ex].join('.')]=true;save();stats();res.innerHTML='<p class=good>✓ 拼写正确！试着不看文字再说一遍。</p>'+btn(copy?'挑战默写':'下一句','copy?writeAt(line,false,ex):step(line+1)')}
}
$('pick').innerHTML=days.map((d,i)=>'<option value="'+i+'">'+labelDay(i)+'</option>').reverse().join('')
$('pick').onchange=()=>{queue=false;stats();go(+$('pick').value,0,1,true)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){stats();tabs();footer()}})


const packs={},waiting={}
let lastURL=null
function bundle(d){
 if(packs[d])return Promise.resolve()
 if(waiting[d])return waiting[d]
 return waiting[d]=new Promise((ok,fail)=>{
 const script=document.createElement('script')
 script.onload=()=>{delete waiting[d];packs[d]?ok():fail()}
 script.onerror=()=>{delete waiting[d];fail()}
 script.src='sounds'+d+'.js?v=A1B2r1';document.head.appendChild(script)
 })
}
function loadTrack(){
 const a=$('audio'),d=day
 if(!a)return
 const id=a.dataset.track,msg=$('mediaStatus')
 
 function use(){
 if(a!==$('audio'))return
 const encoded=packs[d][id]
 if(!encoded)return fallback()
 const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
 lastURL=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}))
 a.onerror=()=>{a.onerror=fallback;a.src='data:audio/mpeg;base64,'+encoded}
 msg.textContent='';a.src=lastURL;a.load();sync()
 }
 function fallback(){
 if(a!==$('audio'))return
 
 a.onerror=()=>{msg.innerHTML='录音加载失败 '+btn('重新加载','loadTrack()')}
 msg.textContent='';a.src=id+'.mp3?v=A1B2r1';a.load();sync()
 }
 if(packs[d])use()
 else{msg.textContent='正在载入本课录音…';bundle(d).then(use).catch(fallback)}
}
let dictating=false,drawerName='',quizOpen=false,role=0,hint=0,clip=null,gapTimer=0,clipToken=0,wordIndex=0
const vocab=(k=cid())=>byKey(k)[0][5].split(' / '),byKey=k=>{let [d,i]=k.split('-');return days[d]?.[i]},esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const wordParts=s=>[s.match(/^[^\u3400-\u9fff]+/)[0].trim(),s.replace(/^[^\u3400-\u9fff]+/,'')],question=()=>questions[days.slice(0,day).reduce((n,d)=>n+d.length,0)+index]
function initPlus(){
 for(let f of ['words','mistakes','journal','answers'])db[f]??={}


 document.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS'&&!e.target.open&&e.target.querySelector('.extraSound .on'))stopClip()},true);document.addEventListener('play',e=>{if(e.target.id==='audio')stopClip()},true)
}
function logDay(){return db.journal[today()]??={sec:0,heard:0,right:0,writes:0,correct:0}}
function quizUI(){
 let q=question();if(!q)return ''
 return '<div id=qbox class=paper>'+(quizOpen?quizBody():btn('听完了，开始答题','openQuiz()'))+'</div>'
}
function openQuiz(){quizOpen=true;$('qbox').innerHTML=quizBody()}
function quizBody(answer){
 let [q,opts,ok,n]=question(),done=answer!==undefined
 return '<b>听力小测</b><p>'+q+'</p>'+opts.split('|').map((x,i)=>'<button class="testopt '+(done&&i===ok?'on':'')+'" '+(done?'disabled':'onclick="answerQuiz('+i+')"')+'>'+'ABC'[i]+'　'+x+'</button>').join('')+(done?'<p class="'+(answer===ok?'good':'bad')+'">'+(answer===ok?'答对了':'正确答案是 '+'ABC'[ok])+'</p>'+card()[n][0]+'<em>'+card()[n][1]+'</em>'+btn('再听一次','listenAgain()'):'')
}
function listenAgain(){quizOpen=false;$('qbox').innerHTML=btn('听完了，开始答题','openQuiz()');if(deviceDay(day)&&!aHasAudio()){stopClip();$('playMain').click();return}let a=$('audio');a.currentTime=0;a.play().catch(()=>{})}
function answerQuiz(i){
 let ok=question()[2]===i,k=cid(),j=logDay()
 if(db.answers[k]!==today()){j.heard++;if(ok)j.right++;db.answers[k]=today()}
 record('q'+k,ok,'');$('qbox').innerHTML=quizBody(i)
}
function record(k,ok,value){
 let old=db.mistakes[k]
 if(!ok)db.mistakes[k]={num:(old?.num||0)+1,when:today(),next:today(),value,streak:0}
 else if(old&&old.when!==today()){
 old.when=today();old.streak++;old.next=today()+[1,3,7][old.streak-1];if(old.streak>=3)delete db.mistakes[k]
 }
 save()
}
function spellingLog(err,s){
 let j=logDay();if(!copy){j.writes++;if(!err.length)j.correct++}
 record('s'+cid()+'.'+line+'.'+Number(ex),!err.length,s)
}
function stopClip(){
 stopSpeech();clipToken++;clearTimeout(gapTimer)
 if(clip){clip.onended=null;clip.onerror=null;clip.pause();if(clip.src.startsWith('blob:'))URL.revokeObjectURL(clip.src);clip=null}
 document.querySelectorAll('.mini .on').forEach(x=>x.classList.remove('on'))
}
function clipButtons(i){return '<div class="mini clipbar">'+['▶ 单句','循环','跟读','慢速'].map((t,j)=>btn(t,'say('+i+','+j+',this)')).join('')+'</div>'}
function say(i,j,b,d=day,source=base(),extra=false){
 let was=b.classList.contains('on');stopClip();if(was)return
 $('audio')?.pause();let token=clipToken,id=extra?source+'-X'+i:source+'-'+('AB'[i%2])+(1+Math.floor(i/2))
 b.classList.add('on')
 function start(){
 if(token!==clipToken)return
 let code=extra?examplesAudio[source]?.[id]:packs[d]?.[id]
 clip=new Audio(code?'data:audio/mpeg;base64,'+code:id+'.mp3?v=A1B2r1')
 clip.preservesPitch=true;clip.playbackRate=j===3?.75:rate;clip.loop=j===1
 clip.onended=()=>{if(j===2){gapTimer=setTimeout(()=>{if(token===clipToken)clip.play().catch(stopClip)},Math.max(2200,clip.duration*1200))}else stopClip()}
 clip.onerror=()=>{stopClip();b.textContent='重试'}
 clip.play().catch(()=>{if(token===clipToken){stopClip();b.textContent='再点播放'}})
 }
 if(extra){if(examplesAudio[source])start();else preloadExamples(source).then(start).catch(start)}else if(packs[d])start();else bundle(d).then(start).catch(start)
}
function roleUI(lines){
 let i=round*2,me=lines[i+role],other=lines[i+1-role]
 let cue=hint===0?me[1]:hint===1?tokens(me[0]).filter(w=>w.length>3).slice(0,3).join(' · ')||tokens(me[0])[0]:'结合对话自由接话'
 let mine='<div class=box><b>'+('AB'[role])+'　轮到你</b><p>'+cue+'</p>'+reveal(me[0],'查看参考回答')+clipButtons(i+role)+'</div>'
 let theirs='<div id=answer '+(role?'':'hidden')+'>'+player(base()+'-'+('BA'[role])+(round+1),false)+reveal(other[0]+'<br>'+other[1],'查看对方台词')+'</div>'
 return '<h3>你演 '+('AB'[role])+'　·　第 '+(round+1)+' / 4 轮</h3><div class=flex>'+btn('我演 A','setRole(0)',!role)+btn('我演 B','setRole(1)',!!role)+btn('随机','setRole(Math.floor(Math.random()*2))')+'</div><p><select class=wide aria-label="角色提示" onchange="hint=+this.value;render()">'+['中文提示','关键词提示','自由对话'].map((x,i)=>'<option value="'+i+'" '+(i===hint?'selected':'')+'>'+x+'</option>').join('')+'</select></p><small>'+card()[0][6]+'</small>'+(role?btn('▶ 先听 A 提问','reply()',true)+theirs+mine:mine+btn('我说完了，听 B 回答','reply()',true)+theirs)+'<div class=row>'+btn('上一轮','round=Math.max(0,round-1);render()')+btn(round===3?'再练一遍':'下一轮 →','round=(round+1)%4;render()')+'</div>'
}
function setRole(r){role=r;round=0;render()}
function wordButtons(){return vocab().map((w,i)=>'<div class="row wordrow"><span>'+w+'</span>'+btn(db.words[cid()+'.'+i]?'已收藏':'＋ 收藏','star('+i+',this)')+'</div>').join('')}
function star(i,b){let k=cid()+'.'+i;if(db.words[k])delete db.words[k];else db.words[k]={next:today(),n:0};b.textContent=db.words[k]?'已收藏':'＋ 收藏';save()}
function entry(k){
 let [c,i]=k.split('.'),text=vocab(c)[i],[en,cn]=wordParts(text),root=en.toLowerCase().split(/[ …-]/)[0],rows=byKey(c).slice(1)
 let pos=rows.findIndex(r=>r[0].toLowerCase().includes(en.toLowerCase()))
 if(pos<0)pos=rows.findIndex(r=>r[0].toLowerCase().includes(root))
 return {en,cn,pos:Math.max(0,pos),row:rows[Math.max(0,pos)],c}
}
function openCard(k,m,l=0,x=false){
 let [d,i]=k.split('-').map(Number)
 closeDraw();dictating=false;day=d;index=i;variation=(today()+day+i)%(mainIds(d).includes(i)?5:3);mode=m;copy=false;line=l;ex=x;round=0;quizOpen=false;render();$('panel').scrollIntoView()
}
function closeDraw(){stopClip();drawerName='';$('draw').hidden=true;$('draw').innerHTML=''}
const wordList=()=>Object.keys(db.words).sort((a,b)=>db.words[a].next-db.words[b].next)
const errors=()=>Object.keys(db.mistakes).sort((a,b)=>db.mistakes[a].next-db.mistakes[b].next||db.mistakes[b].num-db.mistakes[a].num)
function drawer(name){
 stopClip();$('audio')?.pause()
 if(drawerName===name)return closeDraw()
 drawerName=name
 let title={words:'我的生词本',errors:'错题本',report:'学习统计与备份',review:'优先复习'}[name]
 let ui='<div class=row><h3>'+title+'</h3>'+btn('关闭','closeDraw()')+'</div>'
 if(name==='report')ui+=report()
 else{
 if(name!=='errors'){
 let list=wordList(),dueWords=list.filter(k=>db.words[k].next<=today())
 ui+='<h3>词组 '+list.length+' · 今天待练 '+dueWords.length+'</h3><p class=muted>精读页的重点词组可收藏。每日先练到期的 5 个，答错明天再练。</p>'
 if(list.length)ui+=btn('拼写练习','wordTest()',true)+'<div id=wtest></div>'
 if(name==='words')ui+=list.map(k=>{
 let {en,cn,row,c,pos}=entry(k)
 return '<div class=paper><b>'+en+'</b>　'+cn+'<p>'+row[0]+'</p><small>'+row[1]+'</small><div class=mini>'+btn('听原句','wordSound(\''+k+'\',this)')+btn('练这句','openCard(\''+c+'\',5,'+pos+')')+btn(db.words[k].n>=4?'重新复习':'标为掌握','master(\''+k+'\')')+btn('移除','removeWord(\''+k+'\')')+'</div></div>'
 }).join('')
 }
 if(name!=='words'){
 ui+='<h3>听力和拼写 · '+errors().length+' 题</h3><small>答错即收录，之后在三个不同日期答对自动移出。可以随时重练。</small>'
 ui+=errors().slice(0,name==='review'?5:undefined).map(k=>{
 let [c,l,x]=k.slice(1).split('.'),q=k[0]==='q',r=db.mistakes[k]
 return '<div class=paper><b>'+(q?'盲听':'拼写')+' · 错 '+r.num+' 次 · '+(r.next<=today()?'待练':'已练')+'</b><p>'+(q?byKey(c)[0][1]:byKey(c)[+l+1][+x?3:1])+'</p>'+(q?'':'<small>上次输入　'+esc(r.value)+'</small><br>')+btn('重新练习','openCard(\''+c+'\','+(q?'1':'5,'+l+','+x)+')')+'</div>'
 }).join('')
 }
 if(name==='review'){
 ui+='<h3>到期对话</h3>'+due().slice(0,5).map(k=>btn(byKey(k)[0][1],'openCard(\''+k+'\',3)')).join(' ')
 if(!due().length)ui+='<p>暂无到期卡片。可先回顾上节课的主句。</p>'+btn('回顾主句','openCard(\''+Math.max(0,day-1)+'-0\',3)')
 }
 }
 $('draw').innerHTML=ui;$('draw').hidden=false;$('draw').scrollTop=0;$('draw').scrollIntoView({block:'nearest'})
}
function refreshDrawer(){let n=drawerName;drawerName='';drawer(n)}
function master(k){let w=db.words[k];w.n=w.n>=4?0:4;w.next=today()+(w.n?30:0);save();refreshDrawer()}
function removeWord(k){delete db.words[k];save();refreshDrawer();render()}
function wordSound(k,b){
 let {c,pos}=entry(k),[d,i]=c.split('-').map(Number)
 say(pos,0,b,d,'Day'+pad(d+1)+'-'+pad(i+1))
}
let sessionWords=[],wi=0
function wordTest(){
 let list=wordList(),dueNow=list.filter(k=>db.words[k].next<=today())
 sessionWords=(dueNow.length?dueNow:list).slice(0,5);wi=0;oneWord()
}
function oneWord(){
 let k=sessionWords[wi]
 if(!k){$('wtest').innerHTML='<p class=good>本轮完成。</p>';return}
 let {cn}=entry(k)
 $('wtest').innerHTML='<div class=paper><b>'+(wi+1)+' / '+sessionWords.length+'　'+cn+'</b><input id=spell autocomplete=off autocorrect=off spellcheck=false placeholder="输入英文词组"><div id=wr></div>'+btn('检查','checkWord()',true)+btn('跳过','wi++;oneWord()')+'</div>'
}
function checkWord(){
 let k=sessionWords[wi],{en}=entry(k),v=$('spell').value,w=db.words[k]
 if(!v.trim()||$('spell').disabled)return
 let ok=!diff(v,en).length
 $('spell').disabled=true
 if(!ok){w.n=0;w.next=today()+1}else if(w.last!==today()){w.n=Math.min(4,w.n+1);w.next=today()+[0,1,3,7,30][w.n]}
 w.last=today();save()
 $('wr').innerHTML='<p class="'+(ok?'good':'bad')+'">'+(ok?'正确！':'参考拼写　')+en+'</p>'+btn('下一词','wi++;oneWord()',true)
}
function report(){
 let j=Object.values(db.journal),sum=f=>j.reduce((a,r)=>a+r[f],0),ratio=(x,y)=>y?Math.round(x*100/y)+'%（'+x+'/'+y+'）':'暂无记录'

 let split=[0,1].map(n=>{let ks=Object.keys(db.levels).filter(k=>Number(travel(...k.split('-').map(Number)))===n);return ks.filter(k=>db.levels[k].level===2).length+'/'+ks.length})
 return '<div class=paper><div class=metric>累计打卡 '+Object.keys(stamps()).length+' 天</div>已学 '+Object.keys(db.levels).length+' 组 · 拼对 '+Object.keys(db.passed).length+' 句</div><p>盲听正确率　'+ratio(sum('right'),sum('heard'))+'</p><p>默写正确率　'+ratio(sum('correct'),sum('writes'))+'</p><p>熟练 / 已学　工作 '+split[0]+'　旅游 '+split[1]+'</p><p>熟练词组　'+wordList().filter(k=>db.words[k].n>=4).length+' / '+wordList().length+'</p><small>盲听按每题每天首次作答，默写按每次提交。</small><h3>数据备份</h3><small>包含学习记录和输入草稿，仅在本机处理。恢复会替换本机进度，建议先导出。</small><div class=flex>'+btn('导出备份','backup()')+btn('恢复备份',"$('restore').click()")+'</div><input hidden type=file id=restore accept=".json,application/json" onchange="restoreFile(this)"><p id=restoreMsg></p>'
}
function backup(){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({type:'pear-v1',db})],{type:'application/json'}));a.download='English-'+new Date(today()*86400000).toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function restoreFile(input){
 try{
 let f=input.files[0];if(!f)return
 if(f.size>12000000)throw Error()
 let {type,db:d}=JSON.parse(await f.text())
 if(type!=='pear-v1')throw Error()
 let clean={},num=x=>Number.isSafeInteger(x)&&x>=0&&x<1e9
 for(let [field,pattern] of Object.entries({levels:/^\d+-\d+$/,history:/^\d+$/,passed:/^\d+-\d+\.[0-7]\.[01]$/,draft:/^\d+-\d+\.[0-7]\.[01]\.[012]$/,words:/^\d+-\d+\.[0-2]$/,mistakes:/^(q\d+-\d+|s\d+-\d+\.[0-7]\.[01])$/,journal:/^\d+$/,answers:/^\d+-\d+$/})){
 let obj=d[field];if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error()
 for(let [k,v] of Object.entries(obj)){
 if(!pattern.test(k))throw Error()
 if(k.includes('-')&&!byKey(k.replace(/^[qs]/,'').split('.')[0]))throw Error()
 if(field==='history'){if(!Array.isArray(v)||!v.every(z=>typeof z==='string'&&/^\d+-\d+$/.test(z)&&byKey(z)))throw Error()}
 else if(field==='draft'){if(typeof v!=='string')throw Error()}
 else if(field==='passed'){if(v!==true)throw Error()}
 else if(field==='answers'){if(!num(v))throw Error()}
 else{if(!v||typeof v!=='object'||!({levels:['level','start','next'],journal:['sec','heard','right','writes','correct'],mistakes:['num','next','when','streak'],words:['next','n']})[field].every(z=>num(v[z])))throw Error()}
 }
 clean[field]=obj
 }
 if(!confirm('恢复备份中的 '+Object.keys(clean.levels).length+' 组学习记录？将替换当前进度。'))return
 if(d.stamps){if(!Object.entries(d.stamps).every(([k,v])=>/^\d+$/.test(k)&&v===true))throw Error();clean.stamps=d.stamps}
 localStorage.setItem(key,JSON.stringify(clean));location.reload()
 }catch{$('restoreMsg').textContent='无法恢复。请确认文件为本网站导出的 JSON 且课程版本兼容。'}
}





















































function linkedLesson(){
 const match=location.hash.match(/^#day(\d+)(-life)?$/i)
 if(match&&days[Number(match[1])-1])return [Number(match[1])-1,match[2]?1:0]
 if(['#checkout','#shopping'].includes(location.hash))return [0,1]
 if(location.hash==='#start1')return [0,0]
 return [dailyIndex(),0]
}
;[day,index]=linkedLesson()







function landscape(i){
 const title=days[day][i][0][0],d=day%5
 const shirt=['#477c83','#537aa3','#487669','#685d9b','#37648a'][d]
 const cover=['#e36d51','#526d9c','#aa655b','#43847a','#e57543'][d]
 const plant='<path fill="#588a68" d="M108 59Q91 48 97 43Q105 42 108 54Q109 36 115 35Q121 40 111 55Q124 45 122 53Q119 58 108 59"/><path fill="#b06a4c" d="M102 58h14l-2 10h-10z"/>'
 const interview='<rect x="40" y="5" width="39" height="28" rx="3" fill="#fff4dc"/><path stroke="#d7aa83" stroke-width="2" d="M45 12h16M45 18h28M45 24h18"/><circle cx="67" cy="11" r="3" fill="#8ead81"/>'+plant+
 '<path fill="#393649" d="M8 44Q12 39 11 27Q9 9 25 11Q39 12 37 31L32 45Z"/><path fill="#ffbc8c" d="M20 38V25Q27 26 31 18L37 26V33Q36 37 29 35L29 42Z"/><path fill="'+shirt+'" d="M6 67Q5 42 19 36L29 42Q37 44 43 53L56 52V59H35V68Z"/><path fill="#ffbc8c" d="M45 53l8-7 5 2-8 7z"/><path fill="#fffefa" d="M49 33l17 5-5 19-17-5z"/><path stroke="#baa38a" stroke-width="2" d="M51 40l10 3m-11 2 8 2"/>'+
 '<path fill="#dc936d" d="M80 21h17v19H85v-5Q77 35 80 21"/><path fill="#303449" d="M77 22Q71 11 85 12Q103 9 97 32H92L89 22Z"/><path fill="'+cover+'" d="M87 36Q106 36 102 68H75L80 51 65 58 61 53Z"/><path fill="#845744" d="M30 57h63v5H30zM36 62h5v8h-5zm49 0h5v8h-5z"/><circle cx="33" cy="28" r="1.1"/><circle cx="82" cy="27" r="1.1"/>'
 const store='<rect x="38" y="14" width="69" height="54" rx="3" fill="#fff7e9"/><rect x="46" y="33" width="27" height="28" fill="#99c6cf"/><path fill="#487187" d="M79 33h20v35H79z"/><path stroke="#fff" stroke-width="2" d="M53 48l8-8m-5 14 11-11"/>'+Array.from({length:7},(_,k)=>'<path transform="translate('+(34+11*k)+' 0)" fill="'+(k%2?'#ffefd4':cover)+'" d="M0 22V16L3 8H12L11 22q-5 9-11 0"/>').join('')+plant+'<path d="M88 48v5" stroke="#fdc17b" stroke-width="3"/><path d="M16 46v-7a8 8 0 0 1 16 0v7" fill="none" stroke="#84472c" stroke-width="3"/><path fill="#f8a741" d="M9 43h29l4 25H5z"/><path fill="#ee7450" d="M29 50h19l2 18H27z"/><path fill="none" stroke="#fff2de" stroke-width="2" d="M33 55q6 15 11 0"/>'
 const meeting='<rect x="20" y="10" width="82" height="48" rx="5" fill="#fff8eb"/><path stroke="'+shirt+'" stroke-width="7" d="M32 46V35M45 46V25M58 46V18"/><circle cx="82" cy="33" r="11" fill="'+cover+'"/><path fill="#373546" d="M13 55h97l-6 7H20Z"/>'+plant
 const trip='<path fill="#fff" d="M6 27l30-6 18-18h9L52 20l20 1q12 4 0 7L49 30 63 46h-9L34 30H8Z"/><rect x="64" y="28" width="37" height="39" rx="7" fill="'+cover+'"/><path stroke="#39455b" stroke-width="3" fill="none" d="M76 28V16h13v12M73 34v25M92 34v25"/>'+plant
 const art={
 '咖啡':'<path d="M32 26h65v33Q96 68 78 68H51Q33 68 32 49Z" fill="#fff6e5"/><path d="M94 32q35-5 10 21l-10 1" fill="none" stroke="#ffefe1" stroke-width="7"/><ellipse cx="64" cy="27" rx="32" ry="8" fill="#f4d5aa"/><ellipse cx="64" cy="27" rx="28" ry="6" fill="#986044"/><path d="M65 31Q41 21 65 25Q88 21 65 31" fill="white"/><path d="M53 17Q43 10 54 4M72 18Q60 10 72 3" fill="none" stroke="white" stroke-width="3"/><path d="M34 40q14 15 49 19l-3 9H51Q33 65 34 40" fill="#efab6d"/>',
 '入住':'<rect x="29" y="10" width="64" height="59" rx="6" fill="#fff5df"/><path d="M24 17L61 1l37 16" fill="#395769"/><path d="M38 23h12v12H38zm18 0h12v12H56zm18 0h12v12H74zM53 46h18v23H53z" fill="#699aa4"/><path d="M33 40h57l5 7H28Z" fill="#fb9365"/><rect x="82" y="44" width="26" height="25" rx="6" fill="#e77853"/><path d="M89 44v-9h11v9M89 50v13m11-13v13" fill="none" stroke="#804732" stroke-width="3"/>',
 '约时间':'<rect x="24" y="12" width="77" height="55" rx="9" fill="#fffcf4"/><path d="M24 27V18q0-8 9-8h59q9 0 9 8v9" fill="#dc714b"/><path d="M41 4v14m43-14v14" stroke="#41455b" stroke-width="5"/><circle cx="48" cy="40" r="8" fill="#427374"/><path fill="#427374" d="M34 60q14-24 28 0Z"/><circle cx="91" cy="49" r="19" fill="#384f66"/><path d="M91 36v13l9 5" fill="none" stroke="white" stroke-width="3"/>',
 '预算':'<rect x="45" y="9" width="55" height="58" rx="5" fill="#fffcf0"/><rect x="58" y="4" width="28" height="10" rx="4" fill="#7b6254"/><path d="M56 24h33M56 34h33M56 44h33" stroke="#83aaa6" stroke-width="4"/><circle cx="38" cy="47" r="21" fill="#44666a"/><path d="M38 34v14l-10 5" fill="none" stroke="white" stroke-width="3"/><path d="M78 55l7 7 21-26" fill="none" stroke="#63852b" stroke-width="6"/>'
 }
 return '<svg class="scene" viewBox="0 0 124 72" aria-hidden="true"><ellipse cx="67" cy="68" rx="59" ry="3" fill="#3f324b" opacity=".1"/>'+(art[title]||(/购物|商店|买/.test(title)?store:/招聘|面试/.test(title)?interview:travel(day,i)?trip:meeting))+'</svg>'
}
function paintSky(){if($('cards').children.length)tabs()}

function aHasAudio(){return !!$('audio')?.src&&!$('audio')?.error}
function deviceDay(d){return false}
let speechJob=null
function stopSpeech(){
 if(!speechJob)return
 const prev=speechJob;speechJob=null;clearTimeout(prev.timer)
 window.speechSynthesis?.cancel()
 prev.finish()
}
function speakRows(rows,b,kind=0,progress=null,start=0){
 const engine=window.speechSynthesis
 const job=speechJob={finish:()=>{b.classList.remove('on');if(progress)progress(false)}}
 function fault(){
   if(job!==speechJob)return
   stopSpeech()
   const msg=$('mediaStatus')||$('notice')
   msg.textContent='设备朗读不可用，请在浏览器中启用英语语音后重试。'
 }
 if(!engine||!window.SpeechSynthesisUtterance)return fault()
 const uk=engine.getVoices().filter(v=>/^en[-_]GB/i.test(v.lang))
 const a=uk.find(v=>/Serena|Kate|Martha|Stephanie|Libby|Sonia|Hazel|Female|Flo|Shelley/i.test(v.name))||uk[0]
 const male=uk.find(v=>v!==a&&/Daniel|Oliver|Arthur|Eddy|Ryan|George|Reed|\bMale/i.test(v.name))||uk.find(v=>v!==a)
 function speak(i){
   if(job!==speechJob)return
   const [text,role]=rows[i],u=job.u=new SpeechSynthesisUtterance(text)
   u.lang='en-GB';const v=role?male:a;if(v)u.voice=v
   u.rate=kind===3?.75:rate
   if(progress)progress(true,i)
   u.onerror=fault
   u.onend=()=>{
    if(job!==speechJob)return
    const next=i+1<rows.length?i+1:kind===1||kind===2||progress&&repeat?0:-1
    if(next<0){speechJob=null;job.finish();return}
    job.timer=setTimeout(()=>speak(next),kind===2?Math.max(2400,text.split(' ').length*440):950)
   }
   engine.speak(u)
 }
 speak(start)
}
function speechDeck(id){
 const rows=card().slice(1).map((row,i)=>[row[0],i%2]),one=id.match(/-([AB])(\d)$/)
 const list=one?[rows[(+one[2]-1)*2+Number(one[1]==='B')]]:rows
 const b=$('playMain'),w=$('wave')
 let pos=0
 $('mediaStatus').textContent='设备朗读 · 优先使用英音'
 window.speechSynthesis?.getVoices()
 function show(playing,i=pos){
   pos=i;b.innerHTML=playing?icon('M8 4v16M16 4v16'):icon('M6 3L21 12 6 21Z')
   b.setAttribute('aria-label',playing?'暂停':'播放')
   w.min=1;w.max=list.length;w.step=1;w.value=i+1
   w.style.setProperty('--pos',100*(i+1)/list.length+'%')
   $('elapsed').textContent='第 '+(i+1)+' 句';$('duration').textContent='共 '+list.length+' 句'
 }
 const run=()=>speakRows(list,b,0,(playing,i)=>{show(playing,i);if(!playing&&pos===list.length-1)pos=0},pos)
 b.onclick=()=>{const playing=b.getAttribute('aria-label')==='暂停';stopClip();if(!playing)run()}
 w.oninput=()=>{let n=+w.value-1;const play=b.getAttribute('aria-label')==='暂停';stopClip();show(false,n);if(play)run()}
 show(false)
}
paintSky();window.addEventListener('pageshow',paintSky);document.addEventListener('visibilitychange',()=>{if(!document.hidden){paintSky();stats()}})
initPlus();stats();render()
window.addEventListener('hashchange',()=>go(...linkedLesson(),1,true))
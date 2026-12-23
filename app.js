const $=id=>document.getElementById(id),page=$('page'),modal=$('modal')
function landscape(){
 let seed=47
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const ink='#163d36',paper='#fff0cb'
 let s=''
 function line(d,c=ink,w=1,fill='none'){
  s+='<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+fill+'"/>'
 }
 // Cut branches and needles into a reusable fir silhouette.
 s+='<defs><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" stitchTiles="stitch"/></filter><g id="fir">'
 line('M0 0L3 150H-3Z',ink,1,ink)
 for(let y=5;y<139;y+=4){
  for(let dir of [-1,1]){
   const x=dir*(4+y*.22)*(.55+rand()*.6)
   line(`M0 ${y}Q${x*.7} ${y+11} ${x} ${y+10}L${x*.62} ${y+11}L${x} ${y+14}L0 ${y+8}Z`,ink,.9,ink)
   for(let j=1;j<8;j++){
    const a=x*j/8,b=y+5+j
    line(`M${a} ${b}l${dir*(3+rand()*4)} ${rand()*9-4}`,ink,1.2)
   }
   if(dir<0)line(`M0 ${y+3}q${x*.32} 5 ${x*.77} 7`,paper,.58)
  }
 }
 line('M-1 55L-1.4 149',paper,.7)
 s+='</g></defs>'
 // Radiating sun and fine parallel cuts in the sky.
 for(let i=0;i<180;i++){
  let t=i*Math.PI/180,dx=Math.cos(t),dy=-Math.sin(t),len=110+rand()*190
  line(`M${531+dx*47} ${239+dy*47}l${dx*len} ${dy*len}`,'#b4783a',i%4?.48:1.2)
 }
 for(let y=16;y<252;y+=4){
  let gap=Math.max(0,170-y*.97)
  for(let x=0;x<1000;x+=35+rand()*28){
   if(Math.abs(x-500)>gap+40)line(`M${x} ${y}q24 1 47 0`,'#986035',.38+rand()*.35)
  }
 }
 s+='<circle cx="531" cy="239" r="46" fill="#f3bc65" stroke="#a26034" stroke-width="1.5"/>'
 for(let y=0;y<44;y+=3){let dx=Math.sqrt(46*46-y*y);line(`M${531-dx} ${239+y}h${2*dx}`,'#ac572c',.9)}
 for(let j=0;j<3;j++){
  let ridge=[],d='M0 360'
  for(let x=0;x<=1000;x+=3){
   const y=255+j*28-Math.abs(500-x)*.211+Math.sin(x/51+j*3)*19+Math.sin(x/23+j)*8+rand()*5
   ridge.push([x,y]);d+='L'+x+' '+y
  }
  line(d+'L1000 360Z',ink,1.4,['#e6c796','#b2b293','#628574'][j])
  for(let [x,y] of ridge){
   const h=15+rand()*61
   line(`M${x} ${y+2}q-7 15 ${-h*.68} ${h}`,ink,.55+j*.29)
   if(j===2)line(`M${x} ${y-4-rand()*17}l-3 29h6Z`,ink,.8,ink)
  }
 }
 line('M0 320H1000V410H0Z',ink,1,paper)
 for(let y=322;y<410;y+=2){
  for(let x=257;x<745;x+=rand()*47+18){
   line(`M${x} ${y}q12 -1 ${10+rand()*43} 0`,Math.abs(x-520)<35?'#c68340':ink,.4+rand())
  }
 }
 for(let side of [-1,1]){
  s+='<g transform="translate(500 0) scale('+side+' 1)">'
  line('M-60 410L108 383 17 369 162 348 87 331 510 265V410Z',ink,1,ink)
  for(let y=335;y<410;y+=3)line(`M${139+rand()*74} ${y}l${rand()*90} -4`,paper,.75)
  for(let i=0;i<25;i++){
   const x=96+i*17,h=(x-53)*(.42+rand()*.78)
   s+='<use href="#fir" transform="translate('+x+' '+(351-h)+') scale('+h/150+')"/>'
  }
  s+='</g>'
 }
 for(let [x,y,k] of [[603,160,.63],[644,131,.93],[687,145,.45],[383,169,.53]]){
  s+='<path transform="translate('+x+' '+y+') scale('+k+')" fill="'+ink+'" d="M-22-8Q-6-6 0 0Q6-9 20-11Q7-5 0 6Q-8-2-22-8"/>'
 }
 $('art').innerHTML=s.replace(/(\d+\.\d{2})\d+/g,'$1')+'<rect width="100%" height="100%" filter="url(#grain)" opacity=".19" style="mix-blend-mode:multiply"/>'
}

landscape()
const cats=['Birds','Flowers & plants','Trees','Fungi','Insects','Tracks & signs','Mosses, lichens & ferns']
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const uid=()=>crypto.randomUUID(),load=(k,d)=>JSON.parse(localStorage.getItem('woods-'+k)||'null')??d
function put(k,v){localStorage.setItem('woods-'+k,JSON.stringify(v))}
let key=load('key',uid()),g=load('current',null),pals=load('friends',[]),historyList=load('history',[]),mode=0,minutes=60,names=[''],selected=0,offset=0,offline=false,busy=false
put('key',key)
const guides='<p><a target="_blank" rel="noopener" href="https://www.merlinbirds.org/">Merlin Bird ID</a> suggests birds from sounds or photos. <a target="_blank" rel="noopener" href="https://www.inaturalist.org/pages/seek_app">Seek by iNaturalist</a> helps identify plants and animals. Install these separately before your walk.</p><p>Compare features with a field guide or ask a naturalist. An app suggestion can be wrong. Never taste wild finds or use an app to decide what’s edible. <a href="https://www.nps.gov/gate/learn/nature/mushrooms.htm" target="_blank" rel="noopener">Park safety</a></p>'
function pop(title,body){modal.innerHTML='<div class="line"><h2>'+title+'</h2><button class="link" aria-label="Close" onclick="modal.close()">✕</button></div>'+body+'<div id="error" role="alert"></div>';modal.showModal();modal.scrollTop=0}
let timeout
function msg(s){if(modal.open){const alert=$('error');alert.textContent=s;alert.scrollIntoView({block:'center'});return}$('toast').textContent=s;clearTimeout(timeout);timeout=setTimeout(()=>$('toast').textContent='',4500)}
const hosted=location.protocol!=='file:'
const online=hosted&&document.currentScript?.dataset?.static!=='true'
const invite=()=>online&&/^#join=[A-Z2-9]{8}$/i.test(location.hash)?location.hash.slice(6).toUpperCase():''
let step=1,walkCode=invite()
mode=online?(walkCode?2:null):0
const accessNote=location.hostname?.endsWith('.chatgpt.site')?'<div class="notice"><b>Private preview</b><br>Only the owner can open this site right now. Friends need site access before a link or code will work. To play together today, choose <b>One phone</b>.</div>':''
let atIntro=!walkCode
function titleScreen(show){
 atIntro=show
 $('credits').hidden=$('hero').hidden=!show
 $('nav').hidden=page.hidden=show
 $('fresh').hidden=!g||!!g.code
 $('enter').textContent=g?(over()?'View results':'Resume walk'):'Get started'
}
function freshStart(){
 pop('Start a new walk?', '<p>Your current one-phone walk will end. Its finds will be saved in your journal.</p><button class=primary onclick="archive()">Save and start over</button><button class=link onclick="modal.close()">Keep current walk</button>')
}
function showIntro(){
 titleScreen(true)
 window.scrollTo(0,0)
}
function resumeWalk(){
 titleScreen(false)
 render()
 window.scrollTo(0,0)
}
function choose(next){
 if(g){
 pop('Walk in progress',`<p>Resume your current walk and finish it before starting another. Save your journal to return here.</p><button class=primary onclick="modal.close();resumeWalk()">Resume walk</button>`)
 return
 }
 step=1;mode=next
 if(next!==2){walkCode='';if(invite())history.replaceState(null,'',location.pathname)}
 home()
 window.scrollTo(0,0)
}
function modeHelp(){
 if(!online||!g||over())return ''
 if(!g.code&&online)return '<p class="notice"><b>One phone · no walk code</b><br>Pass this device to log finds. To host or join on separate phones, tap <b>Finish walk</b>, then <b>Finish now</b> and <b>Save journal &amp; return</b>.</p>'
 if(g.end)return '<p class="notice"><b>Group walk · joining closed</b><br>New players can join the next walk before the timer starts.</p>'
 return '<p class="notice">The timer hasn’t started. Only the host can start it.</p>'
}
async function copyInvite(){
 const url=location.origin+location.pathname+'#join='+g.code
 try{await navigator.clipboard.writeText(url);msg('Link copied. It fills in the walk code for players with access.')}
 catch{pop('Copy this link','<p>Only people with site access can use this link.</p><input readonly aria-label="Walk link" onclick="this.select()" value="'+esc(url)+'">')}
}
const hostHelp='Enter your nickname or team, choose a time and tap <b>Create walk code</b>. Give the eight-character code to your group. Wait for every name to appear before tapping <b>Start together</b>.'
const joinHelp='Ask the host for the eight-character code. Enter a unique nickname or team and the code, then tap <b>Join walk</b> before the timer starts.'
function rules(){pop('How to play',`${modeHelp()}<h3>One phone</h3><p>Add a name for each player or team. Choose 30, 60 or 90 minutes and tap <b>Start walk on this phone</b>. Pass the phone and select the right name for each find. No code needed.</p>
${online?`<h3>Separate phones</h3><p>Each phone needs internet and access to Spotted! A code connects players to one walk. It cannot unlock a private site.</p><p><b>Host a walk.</b> ${hostHelp}</p><p><b>Join by code.</b> ${joinHelp}</p><p>Friends saves nicknames on this device. It doesn’t send invitations.</p>`:''}
<h3>Find and score</h3><p>Look for a bird, plant, tree, fungus and insect. Tracks and mosses are optional. Photograph from a distance and leave everything in place.</p>
<p>Tap <b>Log a find</b>. Choose a category and enter a species or description. Save uncertain finds for zero points. Tap <b>Edit</b> before time runs out to update them.</p>
<p>Once you’ve checked the species, choose <b>Yes, I checked it</b>, enter your source and choose 1–10 points. Agree on points as a group. Count each species once per team, even under different names.</p>
<p>Highest score wins. Ties share the win. Tap <b>Save journal &amp; return</b> to keep the results on this device.</p>`+guides)}
function friends(){pop('Friends','<p>Save nicknames on this device. Adding a friend here does not invite them or grant site access.</p><form class="row" onsubmit="addFriend(event)"><input id="pal" aria-label="Nickname" placeholder="Nickname" maxlength=30 required><button class="active" style="flex:0">Add</button></form>'+pals.map((n,i)=>`<div class="line item"><b>${esc(n)}</b>${g||mode===null||step!==(mode===2?2:1)?'':`<button onclick="pick(${i})">Select</button>`}<button class="link" onclick="pals.splice(${i},1);put('friends',pals);friends()">Remove</button></div>`).join(''))}
function addFriend(e){e.preventDefault();let n=$('pal').value.trim();if(!n||pals.some(p=>p.toLowerCase()===n.toLowerCase()))return msg('Choose a new nickname.');pals.push(n);put('friends',pals);friends()}
function pick(i){if(mode)names[0]=pals[i];else if(!names.includes(pals[i])){let j=names.indexOf('');if(j<0)names.push(pals[i]);else names[j]=pals[i]}modal.close();home()}
const backButton=(fn,label='Back')=>`<button type="button" class="back-button" onclick="${fn}"><svg aria-hidden="true" focusable="false" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>${label}</button>`
const button=(title,fn,on=false)=>`<button type="button" class="${on?'active':''}" onclick="${fn}">${esc(title)}</button>`
function goStep(n){
 step=n
 home()
 window.scrollTo(0,0)
}
function advance(e){
 e.preventDefault()
 if(busy)return
 if(step===3)return begin(e)
 if(mode===2&&step===1){
 walkCode=walkCode.trim().toUpperCase()
 if(!/^[A-Z2-9]{8}$/.test(walkCode))return msg('Enter all eight characters from the host.')
 }else if(step===(mode===2?2:1)){
 const seen=new Set()
 for(const name of names.slice(0,mode?1:undefined)){
 const n=name.trim().replace(/\s+/g,' ').toLowerCase()
 if(!n||seen.has(n))return msg('Give each player or team a different name.')
 seen.add(n)
 }
 }
 goStep(step+1)
}
function home(){
 titleScreen(false)
 if(mode===null){
 page.innerHTML=`${atIntro?'<button class="choice orange" onclick="resumeWalk()"><strong>Resume walk</strong><span>The timer keeps running here. Return to the walk to finish or view results.</span></button>':''}<div class=tag>Step 1 · Choose how to play</div><h2>How are you playing?</h2>
 <button class="choice active" onclick="choose(0)"><strong>One phone</strong><span>Play solo or pass one phone around. No code needed.</span></button>
 <div class=tag>Separate phones · internet required</div>
 <button class=choice onclick="choose(1)"><strong>Host a walk</strong><span>Create a code and wait for everyone to join.</span></button>
 <button class=choice onclick="choose(2)"><strong>Join by code</strong><span>Enter the code from your host before the walk starts.</span></button>
 ${accessNote}`
 return
 }
 const joining=mode===2, host=mode===1, nameStep=joining?2:1
 const title=['One phone','Host a walk','Join by code'][mode]
 const players=names.slice(0,mode?1:undefined)
 let body,action
 if(step===nameStep){
 body=`<h2>${mode?'What’s your name?':'Who’s playing?'}</h2>
 <p>${mode?'Use a nickname or team name. Each phone gets one score.':'Add a name for each player or team. Everyone will use this phone.'}</p>
 ${players.map((n,i)=>`<div class=line><input aria-label="Player ${i+1}" value="${esc(n)}" oninput="names[${i}]=this.value" maxlength=30 placeholder="Player or team ${i+1}" required>${!mode&&names.length>1?button('Remove','names.splice('+i+',1);home()'):''}</div>`).join('')}
 ${!mode?button('＋ Add player or team',"names.push('');home()"):''}<button type=button class=link onclick="friends()">Saved names</button>
 ${host?accessNote:''}`
 action=joining?'Review walk':'Choose walk length'
 }else if(joining&&step===1){
 body=`<h2>What’s the walk code?</h2><p>${invite()?'Your invitation filled in the code. Check it below.':'Ask the host for the eight-character code. Join before the timer starts.'}</p>
 <label>Walk code<input id=code value="${esc(walkCode)}" oninput="walkCode=this.value" maxlength=8 minlength=8 required spellcheck=false placeholder="8 characters" autocapitalize=characters></label>${accessNote}`
 action='Enter your name'
 }else if(step===2){
 body=`<h2>How long will you walk?</h2><p>The timer starts only when you choose to begin.</p>
 ${[30,60,90].map(n=>`<button type=button aria-pressed="${minutes===n}" class="choice ${minutes===n?'active':''}" onclick="minutes=${n};home()">${n} minutes ${minutes===n?'✓':''}</button>`).join('')}`
 action='Review walk'
 }else{
 body=`<h2>${joining?'Ready to join?':host?'Ready to invite players?':'Ready to start?'}</h2><p class=item>${players.map(esc).join(' · ')}<br><b>${joining?'Walk code · '+esc(walkCode):minutes+' minutes'}</b></p>
 <p>${joining?'You’ll wait for the host to start the timer.':host?'Next, share your code and wait for everyone. Creating the code does not start the walk.':'Starting begins the timer. Tap a category like Birds to record your first find. Other phones cannot join.'}</p>
 ${mode?'<small>Only players with site access can join. Your group sees nicknames, finds and ID sources. Photos stay on your phone. Rooms expire after 24 hours.</small>':''}`
 action=['Start walk on this phone','Create walk code','Join walk'][mode]
 }
 page.innerHTML=`<div class=line>${step>1?backButton('goStep(step-1)'):online?backButton('choose(null)'):button('Home','showIntro()')}<b>${title}</b></div>
 <div class=tag>Step ${step+Number(online)} of ${3+Number(online)+Number(host)}</div>
 <form onsubmit="advance(event)">${body}<button class="primary orange">${action}</button></form>`
}
async function remote(action,extra={}){
 if(busy){msg('Sync in progress. Try again in a moment.');return false}
 busy=true
 try{
 let res=await fetch('/game',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,key,code:g?.code,...extra}),signal:AbortSignal.timeout(9000)})
 let data=await res.json()
 if(data.error){if(action!=='read')msg(data.error);return false}
 offset=data.now-Date.now();g=data;offline=false;selected=g.me;persist();return true
 }catch(e){offline=true;if(action!=='read')msg('Could not sync with the group. Check your connection and try again.');return false}finally{busy=false}
}
function persist(){put('current',g);render()}
async function begin(e){
 e.preventDefault()
 let teams=names.map(n=>n.trim().replace(/\s+/g,' '))
 if(!teams[0])return msg('Enter a nickname.')
 if(mode){
 if(await remote(mode===1?'host':'join',{minutes,name:teams[0],code:walkCode})){
 if(invite())history.replaceState(null,'',location.pathname)
 walkCode=''
 }
 return
 }
 if(teams.some(n=>!n)||new Set(teams.map(n=>n.toLowerCase())).size!==teams.length)return msg('Use a different name for each player.')
 g={teams,finds:[],minutes,end:Date.now()+minutes*60000,owner:true};selected=0;offset=0;persist()
}
const over=()=>g.end&&g.end<=Date.now()+offset
function clock(){if(atIntro){if(g&&over())$('enter').textContent='View results';return}if(!$('clock'))return;let t=Math.ceil((g.end-Date.now()-offset)/1000);if(t<=0)return render();$('clock').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function entries(list,edit=false){return list.map(f=>`<div class="line item">${load(f.id,'')?`<img class=photo alt="Find" src="${load(f.id,'')}">`:''}<div style="flex:1"><b>${esc(f.name)}</b><br><small>${esc(f.team??g.teams[f.i])} · ${cats[f.cat]}<br>${f.points?'Player checked · '+esc(f.source):'Needs ID'}</small></div><b>${f.points} ${f.points===1?'pt':'pts'}</b>${edit&&(!g.code||g.me===f.i)?button('Edit',"entry('"+f.id+"')"):''}</div>`).join('')||'<p>No discoveries yet.</p>'}
function journal(){pop('Field journal','<p>Discoveries saved in this browser. Clearing site data removes your collection.</p>'+entries([...(g?.finds||[]),...historyList]))}
function checklist(finds,player){
 const hits=cats.map((_,i)=>finds.some(f=>f.i===player&&f.cat===i&&f.points>0))
 return {hits,count:hits.slice(0,5).filter(Boolean).length}
}
function render(){
 if(atIntro)return titleScreen(true)
 if(!g)return home()
 titleScreen(false)
 $('hero').hidden=true
 const progress=checklist(g.finds,selected)
 let done=over(),rank=g.teams.map((n,i)=>({n,sum:g.finds.filter(f=>f.i===i).reduce((a,f)=>a+f.points,0)})).sort((a,b)=>b.sum-a.sum)
 let winners=rank.filter(t=>t.sum===rank[0].sum).map(t=>esc(t.n)).join(' &amp; ')
 page.innerHTML=`${g.code?`<div class=line><b>${g.owner?'Host':'Player'} · ${esc(g.teams[g.me])}</b><small id=sync>${offline?'Reconnecting…':'Group walk'}</small></div>`:''}
 ${!g.end?`${g.owner?'<div class=tag>Step 5 of 5 · Invite and start</div>':''}<h2 style="margin-top:20px">${g.owner?'Waiting for players':'You’re in!'}</h2>
 <p>${g.minutes} minutes · Timer hasn’t started</p>
 ${g.owner?`<p>Players can open the walk link or choose <b>Join by code</b> and type this code.</p><div class="center big">${g.code}</div><div class=center>${button('Copy walk link','copyInvite()')}</div>${accessNote}`:'<p>Stay on this page. Your timer starts automatically when the host taps <b>Start together</b>.</p>'}
 <h3>Joined (${g.teams.length})</h3>
 ${g.teams.map((n,i)=>`<div class=item>${esc(n)}${i===g.me?' (you)':''}${i===0?' · Host':''}</div>`).join('')}
 ${g.owner?`<p>Check that everyone is listed. <b>Starting locks the group.</b> Nobody can join later.</p><button class=primary onclick="confirmStart()">Start together</button>`:''}`
 :`${done?`<div class="badge center"><img alt="" src="spotted.svg"><div class=tag>Spotted!</div><h2>${rank[0].sum?'Trail champion':'Walk complete'}</h2><strong style="max-width:190px">${rank[0].sum?winners:'Field explorer'}</strong><b>${rank[0].sum} ${rank[0].sum===1?'point':'points'}</b></div><div class=center>${button('Print badge','window.print()')}</div>`:`<div class=line>${online&&!g.code?button('Home','showIntro()'):''}<div class=tag>${g.code?'Group walk · joining closed':'One phone · no walk code'}</div></div><small>${g.code?'New players can join the next walk.':'Pass this device to log finds. Other phones cannot join.'}</small>${online&&!g.code?button('How do I switch?','rules()'):''}<div class="line item"><span id=clock class=clock></span>${g.owner?button('Finish walk','finish()'):''}</div><h2 style="margin-top:18px">What did you spot?</h2><p>Tap a category below to add a find. You can add more than one species in each category.</p>`}
 <div class=tag>Discovery checklist</div>${g.teams.length>1&&!g.code?`<select aria-label="Checklist player" onchange="selected=+this.value;render()">${options(g.teams,selected)}</select>`:''}
 <p><b>${esc(g.teams[selected])} · ${progress.count} of 5 main categories</b></p>
 <div class=categories>${cats.map((n,i)=>{
 const hit=progress.hits[i]
 const label=(hit?'✓ ':'')+n+(i>4?' (optional)':'')
 return done?`<span class="chip ${hit?'done':''}">${label}</span>`:`<button class="${hit?'done':''}" onclick="entry(null,${i})"><span>${label}</span><b aria-hidden="true">＋</b></button>`
 }).join('')}</div>
 <p class=note>Scoring a find checks off its category. Highest score wins, even with an incomplete checklist.</p>
 <div class=tag>${done?'Final scores':'Leaderboard'}</div>
 ${rank.map(t=>`<div class="line item"><strong>${esc(t.n)}</strong><b>${t.sum} ${t.sum===1?'pt':'pts'}</b></div>`).join('')}
 <div class=tag>Field notes</div>${entries(g.finds,!done)}`}
 ${done||(g.code&&(!g.owner||!g.end))?button(done?'Save journal & return':'Leave walk','leave()'):''}`
 clock()
}
function options(list,value){return list.map((n,i)=>`<option value="${i}" ${value===i?'selected':''}>${esc(n)}</option>`).join('')}
function identificationTools(cat){
 const seek='<a href="https://www.inaturalist.org/pages/seek_app" target="_blank" rel="noopener">Seek by iNaturalist</a>'
 const plant='<a href="https://identify.plantnet.org/" target="_blank" rel="noopener">Identify a plant with Pl@ntNet</a>'
 const merlin='<a href="https://www.merlinbirds.org/" target="_blank" rel="noopener">Merlin Bird ID</a>'
 const text=cat===0?`Use ${merlin} for birdsong or a photo. Open the installed app to try Sound ID or Photo ID.`:
 [1,2,6].includes(cat)?`${plant}. Choose a plant photo on its website. You can also try ${seek}.`:
 cat===5?'For tracks, compare the shape and size with a local field guide or ask a naturalist.':
 `Try ${seek}. Open its camera and point it at your find from a safe distance.`
 return `<div class=notice>${text}<p class=note>These tools open separately. Check the suggestion, then return here to enter the name yourself. Never use a suggestion to decide what’s edible.</p></div>`
}
let shareFile
async function preparePhoto(id){
 shareFile=null
 $('shareArea').hidden=true
 const file=$('photo').files[0]
 try{
 const data=file?await photoData(file):load(id,'')
 if(!data)return
 $('preview').src=data
 $('shareArea').hidden=false
 const bytes=Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0))
 shareFile=new File([bytes],'spotted.jpg',{type:'image/jpeg'})
 $('sendPhoto').hidden=!(navigator.share&&navigator.canShare?.({files:[shareFile]}))
 }catch{msg('Unable to preview the photo. Try a smaller JPEG.')}
}
async function sharePhoto(){
 try{await navigator.share({files:[shareFile]})}
 catch(e){if(e.name!=='AbortError')msg('Open the identification tool separately and select your original photo.')}
}
const sources=['Merlin Bird ID','Seek by iNaturalist','Pl@ntNet','iNaturalist','Field guide','Naturalist']
function sourcePicker(saved=''){
 const custom=!!saved&&!sources.includes(saved)
 return `<label>Source you checked (required)
 <select aria-required="true" aria-describedby="sourceError" id=source onchange="changeSource()">
 <option value="">Choose a source</option>
 ${sources.map(n=>`<option value="${esc(n)}" ${n===saved?'selected':''}>${esc(n)}</option>`).join('')}
 <option value="other" ${custom?'selected':''}>Other</option></select></label>
 <div class=problem id=sourceError role=alert></div>
 <label id=customLabel ${custom?'':'hidden'}>Other source (required)
 <input id=customSource maxlength=80 aria-describedby="customSourceError" value="${custom?esc(saved):''}" oninput="clearField(this)" placeholder="Name the source you used"></label>
 <div class=problem id=customSourceError role=alert></div>`
}
function changeSource(){
 clearField($('source'))
 clearField($('customSource'))
 $('customLabel').hidden=$('source').value!=='other'
 if(!$('customLabel').hidden)$('customSource').focus()
}
function checkedSource(){
 return $('source').value==='other'?$('customSource').value.trim():$('source').value
}
function entry(id,category=0){
 if(over())return
 const f=g.finds.find(f=>f.id===id)||{id:uid(),i:selected,cat:category,points:0}
 pop(id?'Edit discovery':cats[category],`<form onsubmit="recordStep(event,'${f.id}')">
 <section id=describe><div class=tag>Step 1 of 2 · Describe</div>
 <label>Player or team<select id=who ${g.code?'disabled':''}>${options(g.teams,f.i)}</select></label>
 <label>Category<select id=cat onchange="hint();modal.querySelector('h2').textContent=cats[this.value]">${options(cats,f.cat)}</select></label>
 <label>What did you see?<input id=species required maxlength=40 value="${esc(f.name||'')}"></label>
 <small>Use the species name if you know it. Otherwise describe what you saw.</small>
 <label>Photo · optional, saved on this phone<input type=file accept="image/*" id=photo></label>
 <button type=submit class=primary>Next · Check identification</button></section>
 <section id=identify hidden><div class=tag>Step 2 of 2 · Identify</div>
 <p id=summary></p><div id=tools></div>
 <div id=shareArea hidden><img class=photo id=preview alt="Your find"><button hidden id=sendPhoto type=button onclick="sharePhoto()">Share photo with another app</button><p class=note>Photos stay on your device unless you choose to share. Available apps depend on your phone.</p></div>
 <h3>Did you check the species?</h3>
 <button type=button class="choice ${f.points?'':'active'}" id=later onclick="scoring(false)"><strong>Not yet</strong><span>Save for 0 points. Edit in Field notes before time runs out.</span></button>
 <button type=button class="choice ${f.points?'active':''}" id=verified onclick="scoring(true)"><strong>Yes, I checked it</strong><span>Enter the source and choose your points.</span></button>
 <input type=checkbox hidden id=checked ${f.points?'checked':''}>
 <div id=checks ${f.points?'':'hidden'}><label>Species name (required)<input aria-required="true" aria-describedby="confirmedError" oninput="clearField(this)" id=confirmed maxlength=40 value="${f.points?esc(f.name):''}" placeholder="Enter the name you checked"></label><div class=problem id=confirmedError role=alert></div>${sourcePicker(f.source)}<label>Family points<select id=pts>${options(Array.from({length:10},(_,i)=>i+1),f.points-1)}</select></label><small>Agree on points together. Score each species once per team.</small></div>
 <button id=saveFind class=primary type=submit>${f.points?'Save and score':'Save for later'}</button>
 ${backButton('describeAgain()','Back to description')}</section></form>`)
 hint()
}
function hint(){
 $('species').placeholder=['Small yellow bird','Purple flower','Tree with peeling bark','Orange mushroom','Blue butterfly','Paw prints','Fern by a rock'][+$('cat').value]
}
function clearField(input){
 input.removeAttribute('aria-invalid')
 $(input.id+'Error').textContent=''
}
function invalidField(id,text){
 const input=$(id)
 input.setAttribute('aria-invalid','true')
 $(id+'Error').textContent=text
 input.focus({preventScroll:true})
 input.scrollIntoView({block:'center'})
}
function scoring(checked){
 clearField($('source'))
 clearField($('confirmed'))
 clearField($('customSource'))
 $('error').textContent=''
 $('checked').checked=checked
 $('checks').hidden=!checked
 $('later').classList.toggle('active',!checked)
 $('verified').classList.toggle('active',checked)
 $('saveFind').textContent=checked?'Save and score':'Save for later'
}
function describeAgain(){
 $('describe').hidden=false;$('identify').hidden=true;$('error').textContent='';modal.scrollTop=0
}
function recordStep(e,id){
 e.preventDefault()
 if($('describe').hidden){
 const btn=$('saveFind')
 if(btn.disabled)return
 btn.disabled=true
 return save(e,id).catch(()=>msg('Could not complete this save. Check your entry and try again.')).finally(()=>{btn.disabled=false})
 }
 if(!$('species').value.trim())return msg('Add a name or description first.')
 $('tools').innerHTML=identificationTools(+$('cat').value)
 preparePhoto(id)
 if(!$('confirmed').value)$('confirmed').value=$('species').value.trim()
 $('summary').textContent=cats[+$('cat').value]+' · '+$('species').value.trim()
 $('describe').hidden=true;$('identify').hidden=false;$('error').textContent='';modal.scrollTop=0
}
async function photoData(file){
 const img=await createImageBitmap(file),canvas=document.createElement('canvas'),scale=Math.min(1,560/Math.max(img.width,img.height))
 canvas.width=img.width*scale;canvas.height=img.height*scale;canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);img.close();return canvas.toDataURL('image/jpeg',.72)
}
async function save(e,id){
 e.preventDefault()
 const f={id,i:+$('who').value,cat:+$('cat').value,name:$($('checked').checked?'confirmed':'species').value.trim().replace(/\s+/g,' '),points:$('checked').checked?1+Number($('pts').value):0,source:$('checked').checked?checkedSource():''}
 $('error').textContent=''
 if(over())return msg('Time is up. This find could not be scored.')
 if(!f.name)return invalidField('confirmed','Enter the species name you checked.')
 if(f.points&&!f.source&&$('source').value==='other')return invalidField('customSource','Name the source you used or choose one from the list.')
 if(f.points&&!f.source)return invalidField('source','Choose the app, guide or person you checked with. If you’re unsure, select “Not yet” to save for later.')
 if(f.points&&g.finds.some(x=>x.id!==id&&x.points&&x.i===f.i&&x.name.toLowerCase()===f.name.toLowerCase()))return invalidField('confirmed',f.name+' already scored for this team. Edit the original find in Field notes instead.')
 const file=$('photo').files[0]
 if(file)try{put(id,await photoData(file))}catch{return msg('Could not store this photo. Try a smaller JPEG or clear the photo selection.')}
 if(over())return msg('The walk has ended.')
 if(g.code){if(!await remote('save',f))return}
 else{
 const next={...g,finds:[f,...g.finds.filter(x=>x.id!==id)]}
 try{put('current',next)}catch{return msg('Storage is full. This find was not saved. Free up browser storage and try again.')}
 selected=f.i;g=next;render()
 }
 modal.close()
 msg(f.points?cats[f.cat]+' · Saved for '+f.points+(f.points===1?' point':' points'):'Saved for 0 points. Tap Edit in Field notes to identify it.')
}
function confirmStart(){
 if(g.teams.length>1)return remote('start')
 pop('Start without friends?',`<p>Only you have joined. If you start now, nobody else can join this walk.</p><button class=primary onclick="modal.close()">Keep waiting</button><button class=link onclick="modal.close();remote('start')">Start alone</button>`)
}
function finish(){pop('Finish this walk?','<p>Scoring will close for everyone.</p><button class=primary onclick="endGame()">Finish now</button>')}
async function endGame(){if(g.code){if(!await remote('finish'))return}else{g.end=Date.now();persist()}modal.close()}
function leave(){
 if(!over()&&g.owner&&g.end)return msg('Finish the group walk before leaving.')
 if(!over())return pop('Leave this walk?','<p>You may not be able to rejoin. If you are hosting, the group cannot start without you.</p><button class=primary onclick="archive()">Leave now</button>')
 archive()
}
function archive(){
 if(busy)return msg('Wait for sync to finish.')
 historyList=[...g.finds.map(f=>({...f,team:g.teams[f.i]})),...historyList];put('history',historyList);g=null;put('current',null);modal.close();step=1;walkCode=invite();mode=online?(walkCode?2:null):0;names=[''];home()
}
if(online)window.addEventListener('hashchange',()=>{
 if(!invite())return
 if(g)return msg('Finish or leave your current walk first.')
 walkCode=invite();choose(2)
})
render();setInterval(clock,1000)
async function poll(){if(g?.code&&!document.hidden&&!busy&&(!over()||!g.final)){
 if(await remote('read')){if(g.end&&g.now>=g.end)g.final=true}else if($('sync'))$('sync').textContent='Reconnecting…'
}}
setInterval(poll,5000);poll()
if(hosted&&'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})

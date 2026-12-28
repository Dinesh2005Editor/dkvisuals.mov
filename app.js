'use strict';
const $=q=>document.querySelector(q);
const topbar=$('#top'), page=$('#page'), modal=$('#modal');
let ta=false, identity=0, filter=0, volume=25, muted=true, sound, master, lastFocus, artIndex=0;
try{ta=localStorage.getItem('dk-lang')==='ta'}catch{}
const t=(e,a)=>Array.isArray(e)?e[ta?1:0]:ta&&a?a:e;
const img=(id,cls='')=>'<img class="'+cls+'" src="media/'+id+'.webp" alt="">';
const icon=(i,size=20)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+glyphs[i]+'</svg>';
const link=(url,body,cls='',attrs='')=>'<a href="'+url+'" class="'+cls+'" '+attrs+(/^https/.test(url)?' target="_blank" rel="noopener noreferrer"':'')+'>'+body+'</a>';
const act=(id,body,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-do="'+id+'" '+attrs+'>'+body+'</button>';
const labeled=(id,ic,label,cls='iconbtn',attrs='')=>act(id,icon(ic),cls,'aria-label="'+label+'" title="'+label+'" '+attrs);
const btn=(route,ic,txt,cls='red')=>link('#'+route,icon(ic,19)+txt,'btn '+cls);
const logo=()=>link('#home','<img alt="" src="media/dk.svg"><span>DKVisuals<b>.mov</b></span>','brand','aria-label="Dinesh Kumar S | DKVisuals.mov"');
const resume=()=>act('resume',icon('FileText',19)+t('View Resume','சுயவிவரம்'),'btn outline');
const socials=()=>Object.entries(social).map(([k,u])=>link(u,icon(k,20),'social','aria-label="'+(k==='Linkedin'?'LinkedIn':k)+'" title="'+(k==='Mail'?mail[0]:k)+'"')).join('');
const eyebrow=txt=>'<div class="eyebrow"><span></span>'+txt+'</div>';
const nav=[['home','Home','முகப்பு'],['projects','Projects','திட்டங்கள்'],['gallery','Gallery','காட்சியகம்'],['about','About','என்னைப் பற்றி']];
function locationParts(){return location.hash.slice(1).split('/')}
function header(route){
 let links=nav.map(([p,en,tm])=>link('#'+p,t(en,tm),'',p===route?'aria-current="page"':'')).join('');
 const volLabel=t('Volume','ஒலி அளவு');
 topbar.innerHTML='<div class="wrap bar">'+logo()+'<nav aria-label="'+t('Main navigation','முதன்மைப் பட்டி')+'">'+links+'</nav><div class="utilities">'+
 '<div class="control soundControl">'+act('audioPanel','<span class="wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>','mini audio','aria-expanded="false" aria-label="'+t('Sound settings','ஒலி அமைப்பு')+'" title="'+t('Sound settings','ஒலி அமைப்பு')+'"')+
 '<div id="audioPanel" class="popover" hidden><div class="soundTitle">'+t('Sound','ஒலி')+'<output for="level" id="pct">'+volume+'%</output></div>'+act('mute','','mute')+
 '<input id="level" min="0" max="100" step="1" type="range" aria-label="'+volLabel+'" value="'+volume+'"></div></div>'+
 '<div class="control language">'+act('langPanel',icon('Globe',18)+(ta?'தமிழ்':'EN')+icon('ChevronDown',14),'mini','aria-expanded="false" aria-label="'+t('Language','மொழி')+'"')+
 '<div class="popover" id="langPanel" hidden>'+act('en','English'+(!ta?icon('Check',16):''),'choice')+act('ta','தமிழ்'+(ta?icon('Check',16):''),'choice')+'</div></div>'+
 btn('contact','Mail',t('Contact','தொடர்பு'),'contactBtn')+
 labeled('menu','Menu',t('Menu','பட்டி'),'iconbtn menu','aria-expanded="false"')+'</div></div>'+
 '<nav class="mobileNav" id="menu" hidden>'+links+link('#contact',t('Contact','தொடர்பு'))+'</nav>';
 syncSound();
 $('#bottom').innerHTML='<div class="wrap foot">'+logo()+'<span>© '+new Date().getFullYear()+' Dinesh Kumar S</span><div class="socials">'+socials()+'</div></div>';
}
function startSound(){
 if(sound){sound.resume().catch(()=>{});return}
 const AudioEngine=window.AudioContext||window.webkitAudioContext;
 if(!AudioEngine) return;
 sound=new AudioEngine();master=sound.createGain();master.gain.value=0;master.connect(sound.destination);
 // Slowly evolving, low-volume suspended chord. The master also controls interaction cues.
 [55,82.41,110.1,164.81,220,277.18,329.63].forEach((f,i)=>{
  const osc=sound.createOscillator(),amp=sound.createGain(),lfo=sound.createOscillator(),depth=sound.createGain();
  osc.frequency.value=f;osc.type=i===1?'triangle':'sine';amp.gain.value=.057/(1+i*.22);
  lfo.frequency.value=.042+i*.009; depth.gain.value=amp.gain.value*.88;
  lfo.connect(depth).connect(amp.gain);osc.connect(amp).connect(master);lfo.start();osc.start();
 });
}
function syncSound(){
 let off=muted||volume===0;
 $('#pct').textContent=volume+'%';
 $('#level').value=volume;
 $('#level').style.setProperty('--value',volume+'%');
 $('.audio').classList.toggle('on',!off);
 $('.mute').innerHTML=icon(off?'VolumeX':'Volume2',19)+(off?t('Turn sound on','ஒலியை இயக்கு'):t('Mute sound','ஒலியை நிறுத்து'));
 if(master)master.gain.setTargetAtTime(off||document.hidden?0:volume/100,sound.currentTime,.07);
}
function cue(){
 if(muted||!master||!volume)return;
 const now=sound.currentTime, o=sound.createOscillator(), g=sound.createGain();
 o.frequency.setValueAtTime(510,now);o.frequency.exponentialRampToValueAtTime(270,now+.13);
 g.gain.setValueAtTime(.08,now);g.gain.exponentialRampToValueAtTime(.0001,now+.17);
 o.connect(g).connect(master);o.start();o.stop(now+.18);
}
document.addEventListener('visibilitychange',syncSound);
document.addEventListener('input',e=>{if(e.target.id==='level'){volume=+e.target.value;muted=!volume;if(volume)startSound();syncSound()}});
function home(){
 return '<div class="stage"><div class="hero">'+identities.map((v,i)=>'<div class="scene scene'+i+(i===identity?' current':'')+'">'+img(v.id)+'</div>').join('')+
 '<div class="wrap heroBody"><div id="intro" aria-live="polite"></div>'+
 '<div class="heroFloor"><div class="location">'+icon('MapPin',17)+t('Coimbatore, India','கோயம்புத்தூர், இந்தியா')+'</div><div class="socials">'+socials()+'</div>'+
 '<div class="switcher">'+labeled('prev','ChevronLeft',t('Previous focus','முந்தைய பகுதி'),'circle')+'<div class="meter"></div>'+labeled('next','ChevronRight',t('Next focus','அடுத்த பகுதி'),'circle')+'</div></div></div></div>'+
 '<div class="wrap tabs" role="group" aria-label="'+t('Portfolio focus','பிரிவுகள்')+'">'+identities.map((v,i)=>act('switch'+i,img(v.cover)+'<span class="tabCopy">'+icon(v.icon,27)+'<strong>'+t(v.title)+'</strong><small>'+t(v.desc)+'</small></span>','tab')).join('')+'</div></div><div class="wrap" id="featured"></div>';
}
function focusIdentity(n){
 identity=(n+3)%3;
 let d=identities[identity];
 document.querySelectorAll('.scene').forEach((s,i)=>s.classList.toggle('current',i===identity));
 document.querySelectorAll('.tab').forEach((s,i)=>s.setAttribute('aria-pressed',i===identity?'true':'false'));
 $('.meter').innerHTML='<b>0'+(identity+1)+'</b><span><i style="left:'+identity*100/3+'%"></i></span>03';
 const names=['<h1><img src="media/name.svg" alt="Dinesh Kumar S"></h1>','<h1 class="displayName">DKVisuals<span>.mov</span></h1>','<h1 class="author">Nobody Checks<br>On Him</h1>'];
 $('#intro').innerHTML='<div class="appear">'+eyebrow(t(d.role))+names[identity]+
 '<p class="tagline">'+(identity===2?t('A memoir series by Dinesh Kumar S.','தினேஷ் குமார் எஸ் எழுதிய நினைவுக் குறிப்புகள்.'):t('Designs with purpose. <em>Visuals with a story.</em>','நோக்கத்துடன் வடிவமைப்பு. <em>கதை சொல்லும் காட்சிகள்.</em>'))+'</p>'+
 '<div class="actions">'+btn(d.dest,d.symbol,t(d.cta))+(identity===0?resume():btn('contact','Mail',t('Get in touch','தொடர்பு கொள்ள'),'outline'))+'</div></div>';
 $('#featured').innerHTML=identity===0?sectionHead(t('Selected projects','தேர்ந்தெடுத்த திட்டங்கள்'),link('#projects',t('All projects','அனைத்துத் திட்டங்கள்'),'textLink'))+'<div class="grid">'+projects.slice(0,3).map(card).join('')+'</div>':identity===1?sectionHead(t('Visual studies','காட்சி வடிவங்கள்'),link('#gallery',t('Full gallery','முழுக் காட்சியகம்'),'textLink'))+galleryGrid(3):books();
 $('#featured').innerHTML+=invite();
}
const sectionHead=(heading,right='')=>'<div class="sectionHead"><h2>'+heading+'</h2>'+right+'</div>';
function card(p){
 return link('#projects/'+p.id,img(p.id)+'<div class="caption"><small>'+t(p.status)+'</small><h3>'+t(p.name)+'</h3></div>','project');
}
const title=(sub,heading,intro='')=>'<div class="pageTitle">'+eyebrow(sub)+'<h1>'+heading+'</h1>'+(intro?'<p>'+intro+'</p>':'')+'</div>';
function list(){
 return title(t('Mechanical engineering','இயந்திரப் பொறியியல்'),t('Projects','திட்டங்கள்'))+'<div class="filter">'+filters.map((f,i)=>act('filter'+i,t(f),'chip','aria-pressed="'+(i===filter)+'"')).join('')+'</div><div class="grid" id="results">'+cards()+'</div>'+invite();
}
const cards=()=>projects.filter(p=>!filter||p.type===filter).map(card).join('');
function detail(p){
 const l=p.lines;
 return '<div class="crumb">'+link('#projects',icon('LayoutGrid',17)+t('All projects','அனைத்துத் திட்டங்கள்'))+'</div><article class="detail"><div>'+title(t(p.status),t(p.name),t(p.intro))+'<div class="tags">'+p.tags.map(a=>'<span>'+a+'</span>').join('')+'</div></div><figure>'+img(p.id)+'<figcaption>'+t('AI-generated concept illustration','செயற்கை நுண்ணறிவில் உருவாக்கிய விளக்கப்படம்')+'</figcaption></figure></article><div class="notes">'+[0,2].map(i=>'<div><h2>'+t(l[i])+'</h2><p>'+t(l[i+1])+'</p></div>').join('')+'</div>'+sectionHead(t('More projects','மேலும் திட்டங்கள்'))+'<div class="grid">'+projects.filter(q=>q!==p).slice(0,3).map(card).join('')+'</div>'+invite();
}
const studies=[
 ['redline','gt','Midnight Redline',['Automotive poster','வாகனச் சுவரொட்டி'],'MIDNIGHT<br><b>REDLINE</b>'],
 ['cover','book','Nobody Checks On Him',['Cover study','அட்டை வடிவம்'],'Nobody<br>Checks<br>On Him'],
 ['film','camera','DKVisuals.mov',['Motion title','இயங்கும் தலைப்பு'],'DKVisuals<b>.mov</b>'],
 ['turn','kart','Apex',['Motorsport poster','பந்தயச் சுவரொட்டி'],'APEX'],
 ['steel','gear','Transmission',['Editorial layout','இதழ் வடிவம்'],'Trans<br>mission'],
 ['card','gt','DKVisuals.mov',['Business card','வணிக அட்டை'],'<img alt="DK" src="media/dk.svg">DKVisuals<b>.mov</b>']
];
function poster(i){
 const [kind,src,,,txt]=studies[i];
 return '<div class="poster '+kind+'">'+img(src)+'<strong>'+txt+'</strong><small>'+(i===1?'DINESH KUMAR S':i===2?'VISUALS WITH A STORY':i===3?'KARTING   /   VEHICLE DYNAMICS':i===4?'DESIGN OF TRANSMISSION SYSTEMS':i===5?mail[0]:'DKVISUALS.MOV &nbsp; / &nbsp; AUTOMOTIVE SERIES')+'</small></div>';
}
function galleryGrid(num=6){
 return '<div class="galleryGrid">'+studies.slice(0,num).map((s,i)=>act('art'+i,poster(i)+'<div class="caption"><small>'+t(s[3])+'</small><h3>'+s[2]+'</h3></div>','artTile')).join('')+'</div>';
}
function gallery(){return title('DKVisuals.mov',t('Gallery','காட்சியகம்'),t('Poster, identity and motion concepts created for this portfolio with AI-generated imagery. Find my design work and video edits on Instagram.','இந்தத் தளத்திற்காகச் செயற்கை நுண்ணறிவுப் படங்களுடன் உருவாக்கிய சுவரொட்டி, பிராண்ட் மற்றும் இயக்க வடிவங்கள். என் வடிவமைப்புகளையும் காணொளித் தொகுப்புகளையும் Instagram-ல் காணலாம்.'))+link(social.Instagram,icon('Instagram',19)+'@DKVisuals.mov','textLink')+galleryGrid()+invite()}
function books(){
 return '<div class="books">'+[0,1].map((i)=>'<section><small>'+ (i?t('Volume 2 · Announced','பாகம் 2 · அறிவிக்கப்பட்டது'):t('Volume 1 · Published','பாகம் 1 · வெளியானது'))+'</small><h2>'+(i?'The Good Son':'Nobody Checks On Him')+'</h2><p>'+(i?t('The second volume turns to family, sacrifice and the expectations that come with being the dependable son.','இரண்டாம் பாகம் குடும்பம், தியாகம், நம்பிக்கைக்குரிய மகனிடம் குடும்பம் எதிர்பார்ப்பவை பற்றியது.'):t('My first memoir asks what happens when a boy gets so good at hiding his pain that people stop asking how he is.','ஒரு சிறுவன் தன் வலியை மறைக்கப் பழகியதால் அவன் நலனைப் பற்றி யாரும் கேட்பதையே நிறுத்திவிட்டால் என்ன ஆகும்? இதுவே என் முதல் நூலின் மையம்.'))+'</p>'+(i?'':link('https://play.google.com/store/search?q=Nobody%20Checks%20On%20Him%20Dinesh%20Kumar&c=books',icon('BookOpen',18)+t('Find on Google Play Books','Google Play Books-இல் தேடுக'),'textLink'))+'</section>').join('')+'</div>';
}
function writing(){return title(t('Published author','நூலாசிரியர்'),'Nobody Checks On Him',t('A memoir series by Dinesh Kumar S','தினேஷ் குமார் எஸ் எழுதிய நினைவுக் குறிப்புகள்'))+img('book','bookBanner')+books()+invite()}
function experience(){return '<div class="timeline">'+work.map(([date,company,role,d])=>'<div><b>'+date+'</b><div><h3>'+company+'</h3><strong>'+t(role)+'</strong><p>'+t(d)+'</p></div></div>').join('')+'</div>'}
function skillList(){return '<div class="specs">'+skills.map(([a,b])=>'<div><h3>'+t(a)+'</h3><p>'+t(b)+'</p></div>').join('')+'</div>'}
function school(){return '<div class="specs">'+education.map(([a,b,c,d])=>'<div><h3>'+t(a)+'</h3><p>'+b+'<br>'+c+' · '+d+'</p></div>').join('')+'</div>'}
const achievements=()=>'<ul class="honors">'+honors.map(h=>'<li>'+t(h)+'</li>').join('')+'</ul>';
function about(){
 return '<article class="detail about"><div>'+title(t('About me','என்னைப் பற்றி'),'Dinesh Kumar S',t(bio))+'<p>'+t('I’m an automotive engineering enthusiast and a freelance design engineer. I also create posters and edit videos as DKVisuals.mov, and I write the memoir series Nobody Checks On Him.','நான் வாகனப் பொறியியல் ஆர்வலர். தனிப்பட்ட முறையில் இயந்திர வடிவமைப்புப் பணிகளைச் செய்கிறேன். DKVisuals.mov என்ற பெயரில் சுவரொட்டிகள், காணொளிகள் உருவாக்குகிறேன். Nobody Checks On Him என்ற நூல் தொடரையும் எழுதுகிறேன்.')+'</p><div class="actions">'+resume()+btn('writing','BookOpen',t('My books','என் நூல்கள்'),'outline')+'</div></div>'+img('kart')+'</article>'+
 sectionHead(t('Industry experience','தொழில்துறை அனுபவம்'))+experience()+sectionHead(t('Skills & software','திறன்கள் மற்றும் மென்பொருள்'))+skillList()+sectionHead(t('Education','கல்வி'))+school()+sectionHead(t('Achievements & activities','சாதனைகள் மற்றும் பங்கேற்புகள்'))+achievements()+invite();
}
function invite(){return '<section class="invite"><div><h2>'+t('Work with me','இணைந்து பணியாற்றலாம்')+'</h2><p>'+t('Open to internships, placement opportunities, design work and research collaborations.','பயிற்சி, வேலைவாய்ப்பு, வடிவமைப்பு மற்றும் ஆராய்ச்சிப் பணிகளுக்குத் தொடர்பு கொள்ளலாம்.')+'</p></div>'+btn('contact','Mail',t('Contact me','தொடர்பு கொள்ள'))+'</section>'}
function contact(){
 const labels=[t('Design & video','வடிவமைப்பு மற்றும் காணொளி'),t('Academic & research','கல்வி மற்றும் ஆராய்ச்சி'),t('Careers & general enquiries','வேலைவாய்ப்பு மற்றும் பிற தொடர்புகள்')];
 return title(t('Coimbatore, Tamil Nadu, India','கோயம்புத்தூர், தமிழ்நாடு, இந்தியா'),t('Get in touch','தொடர்பு கொள்ள'),t('For internships, placements, freelance design or research, reach me directly.','பயிற்சி, வேலைவாய்ப்பு, வடிவமைப்பு அல்லது ஆராய்ச்சி தொடர்பாக என்னை நேரடியாகத் தொடர்பு கொள்ளலாம்.'))+
 '<div class="contactGrid"><div>'+mail.map((m,i)=>link('mailto:'+m,'<small>'+labels[i]+'</small><strong>'+m+'</strong>','contactLine')).join('')+'</div><div>'+
 link('tel:+919080501347',icon('Phone')+'+91 90805 01347')+link(wa,icon('MessageCircle')+'WhatsApp')+link(social.Instagram,icon('Instagram')+'@DKVisuals.mov')+link(social.Linkedin,icon('Linkedin')+'LinkedIn')+'</div></div>'+resume();
}
function resumeBody(){
 const h=s=>'<h3 class="rTitle">'+s+'</h3>';
 return '<div class="paper"><h2>Dinesh Kumar S</h2><strong>'+t('Mechanical Design Engineer | Canva Designer','இயந்திர வடிவமைப்புப் பொறியாளர் | Canva வடிவமைப்பாளர்')+'</strong><p>'+t('Coimbatore, India','கோயம்புத்தூர், இந்தியா')+' · +91 90805 01347 · '+mail[2]+'</p>'+h(t('Profile','அறிமுகம்'))+'<p>'+t(bio)+'</p>'+h(t('Education','கல்வி'))+school()+h(t('Skills','திறன்கள்'))+skillList()+h(t('Experience','அனுபவம்'))+experience()+h(t('Projects & research','திட்டங்கள் மற்றும் ஆராய்ச்சி'))+projects.map((p,i)=>'<p><strong>'+t(p.name)+' · </strong>'+t(i===0?p.lines[1]:p.intro)+'</p>').join('')+h(t('Achievements','சாதனைகள்'))+achievements()+h(t('Publications','வெளியீடுகள்'))+'<p>Nobody Checks On Him · '+t('Volume 1 published on Google Play Books. Volume 2, The Good Son, announced.','முதல் பாகம் Google Play Books-இல் வெளியானது. இரண்டாம் பாகம் The Good Son அறிவிக்கப்பட்டுள்ளது.')+'</p></div>';
}
function showDialog(label,body,cls){
 if(!modal.open)lastFocus=document.activeElement;
 modal.className=cls;
 modal.innerHTML='<div class="dialogHeader"><h2 id="modalTitle">'+label+'</h2>'+labeled('close','X',t('Close','மூடு'))+'</div>'+body;
 modal.setAttribute('aria-labelledby','modalTitle');
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;modal.querySelector('button').focus({preventScroll:true});
}
function showResume(){
 showDialog(t('Resume preview','சுயவிவர முன்னோட்டம்'),resumeBody()+'<div class="dialogFooter">'+act('request',icon('Mail',18)+t('Request PDF download','PDF பெற அனுமதி கேட்க'),'btn red')+'</div>','resume');
}
function request(){
 const msg=encodeURIComponent(t('Hi Dinesh, I viewed your resume on your portfolio. Could you share the PDF with me? My name and reason for requesting it are ','வணக்கம் தினேஷ், உங்கள் சுயவிவரத்தைப் பார்த்தேன். PDF நகலைப் பகிர முடியுமா? என் பெயரும் கேட்கும் காரணமும் '));
 showDialog(t('Request resume PDF','சுயவிவர PDF கோரிக்கை'),'<div class="requestBody"><p>'+t('Choose email or WhatsApp to open a draft. Add your name and reason, then send it. I’ll review your request and share the PDF directly if approved.','மின்னஞ்சல் அல்லது WhatsApp-ஐத் தேர்ந்தெடுங்கள். உங்கள் பெயர் மற்றும் காரணத்தைச் சேர்த்து அனுப்புங்கள். கோரிக்கையைப் பரிசீலித்து ஒப்புதல் அளித்தால் PDF நகலை நேரடியாகப் பகிர்கிறேன்.')+'</p><div class="actions">'+link('mailto:'+mail[2]+'?subject=Resume%20request&body='+msg,icon('Mail')+t('Email','மின்னஞ்சல்'),'btn red')+link(wa+'?text='+msg,icon('MessageCircle')+'WhatsApp','btn outline')+'</div>'+act('resume',t('Back to preview','முன்னோட்டம்'),'textLink')+'</div>','request');
}
function showArt(i){
 artIndex=(i+studies.length)%studies.length;
 const s=studies[artIndex];
 showDialog(s[2],'<div class="artPreview">'+poster(artIndex)+'</div><div class="artControls">'+labeled('prevArt','ChevronLeft',t('Previous work','முந்தைய படைப்பு'),'circle')+'<span>'+t(s[3])+' · '+(artIndex+1)+' / '+studies.length+'</span>'+labeled('nextArt','ChevronRight',t('Next work','அடுத்த படைப்பு'),'circle')+'</div>','lightbox');
}
function render(){
 const [route,slug]=locationParts(), p=projects.find(p=>p.id===slug);
 const views={projects:()=>p?detail(p):list(),gallery,about,contact,writing};
 const current=Object.hasOwn(views,route)?route:'home';
 document.documentElement.lang=ta?'ta':'en';
 if(modal.open)modal.close();
 header(current);
 page.className=current;
 page.innerHTML=current==='home'?home():'<div class="wrap inner appear">'+views[current]()+'</div>';
 if(current==='home')focusIdentity(identity);
 document.title=(current==='home'?'':(page.querySelector('h1')?.textContent||'')+' | ')+'Dinesh Kumar S | DKVisuals.mov';
}
function closePopovers(except=''){
 for(const el of document.querySelectorAll('.popover,.mobileNav')){
 if(el.id===except)continue;
 el.hidden=true;document.querySelector('[data-do="'+el.id+'"]').setAttribute('aria-expanded','false');
 }
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a'),button=e.target.closest('[data-do]'), key=button?.dataset.do||'';
 if(a||button)cue();
 if(!e.target.closest('.popover')&&!['langPanel','audioPanel','menu'].includes(key))closePopovers();
 if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}
 if(a&&a.hash&&a.hash===location.hash&&a.origin===location.origin){e.preventDefault();if(a.hash==='#home')focusIdentity(0);window.scrollTo({top:0,behavior:'smooth'})}
 if(!key)return;
 if(['audioPanel','langPanel','menu'].includes(key)){
  closePopovers(key);let el=document.getElementById(key);el.hidden=!el.hidden;
  button.setAttribute('aria-expanded',String(!el.hidden));return;
 }
 if(key==='en'||key==='ta'){ta=key==='ta';try{localStorage.setItem('dk-lang',key)}catch{}render();return}
 if(key==='mute'){if(!volume)volume=25; muted=!muted;if(!muted)startSound();syncSound();return}
 if(key.startsWith('switch')){let newId=Number(key.slice(6)); if(newId===identity)location.hash=identities[newId].dest;else focusIdentity(newId);return}
 if(key.startsWith('filter')){filter=+key.slice(6);document.querySelectorAll('.chip').forEach((c,i)=>c.setAttribute('aria-pressed',String(i===filter)));$('#results').innerHTML=cards();return}
 if(key.startsWith('art')){showArt(+key.slice(3));return}
 const action={prev:()=>focusIdentity(identity-1),next:()=>focusIdentity(identity+1),resume:showResume,close:()=>modal.close(),request,prevArt:()=>showArt(artIndex-1),nextArt:()=>showArt(artIndex+1)};
 action[key]?.();
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')closePopovers();
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 const dir=e.key==='ArrowLeft'?-1:1;
 if(modal.open&&modal.classList.contains('lightbox'))showArt(artIndex+dir);
 else if(!modal.open&&e.target.closest('.tab,.switcher')){focusIdentity(identity+dir);if(e.target.closest('.tab'))$('.tab[aria-pressed=true]').focus()}
});
modal.addEventListener('close',()=>lastFocus?.focus({preventScroll:true}));
window.addEventListener('hashchange',()=>{if(location.hash==='#home')identity=0;if(location.hash==='#projects'&&!history.state?.keepFilter)filter=0;render();page.focus({preventScroll:true});window.scrollTo(0,0)});
render();

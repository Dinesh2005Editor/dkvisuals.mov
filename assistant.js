'use strict';
// No API, remote models or visitor data transmission. Answers use the portfolio's own records.
(() => {
  const host = document.createElement('section');
  host.setAttribute('aria-label', 'Portfolio assistant');
  host.innerHTML = `<button type="button" class="assistant-launch" aria-expanded="false" aria-controls="dk-assistant"><span aria-hidden="true">✦</span><span id="assistant-label">Ask DK</span></button>
    <aside id="dk-assistant" class="assistant-panel" hidden aria-label="Portfolio knowledge assistant">
      <header class="assistant-head"><div><strong id="assistant-title">DK Portfolio Assistant</strong><small id="assistant-subtitle">Offline · based on portfolio information</small></div><button type="button" class="iconbtn" id="assistant-close" aria-label="Close assistant">×</button></header>
      <div class="assistant-log" role="log" aria-live="polite" aria-relevant="additions"></div>
      <div class="assistant-prompts"></div>
      <form class="assistant-form"><input autocomplete="off" aria-label="Ask a portfolio question" maxlength="300" placeholder="Ask about projects or skills…"><button type="submit" aria-label="Send question">Send</button></form>
    </aside>`;
  document.body.append(host);
  const find = s => host.querySelector(s);
  const panel = find('.assistant-panel'), launch = find('.assistant-launch'), input = find('input'), log = find('.assistant-log');
  const translate = (en, tamil) => document.documentElement.lang === 'ta' ? tamil : en;
  function message(value, isUser = false, route = null) {
    const element = document.createElement('div');
    element.className = 'assistant-msg' + (isUser ? ' user' : '');
    element.textContent = value;
    if (route) {
      const a = document.createElement('a');
      a.className = 'textLink'; a.href = '#' + route;
      a.textContent = translate('Explore this section', 'இந்தப் பகுதியைப் பார்க்கவும்');
      a.style.display = 'block'; a.style.marginTop = '8px';
      element.append(a);
    }
    log.append(element);
    log.scrollTop = log.scrollHeight;
  }
  function knowledge(q) {
    const normalized = q.toLowerCase().trim();
    const matches = re => re.test(normalized);
    const p = projects.find(v => {
      const tags = {kart:/kart|polaris|steering|chassis|கார்ட்/, fuel:/fuel|guardian|adulteration|எரிபொருள்/, ev:/\bev\b|range analyzer|electric vehicle|மின்சார வாகனம்/, brake:/brak|lidar|ultrasonic|sensor fusion|பிரேக்/,gear:/solidworks|flange|screw jack|assembly stud|சாலிட்வொர்க்ஸ்/};
      return tags[v.id].test(normalized) || v.name.some(n => normalized.includes(n.toLowerCase()));
    });
    if (p) return [t(p.name) + '\n' + t(p.intro) + '\n\n' + t(p.lines[1]), 'projects/'+p.id];
    if (matches(/contact|hire|internship|placement|collab|freelance|whatsapp|email|phone|தொடர்பு|வேலை|பயிற்சி/))
      return [translate('DK is open to internships, placements, freelance design and research collaborations. Contact: ', 'DK பயிற்சி, வேலைவாய்ப்பு, வடிவமைப்பு மற்றும் ஆராய்ச்சி வாய்ப்புகளை வரவேற்கிறார். தொடர்புக்கு: ') + mail[0], 'contact'];
    if (matches(/resume|cv|résumé|பயோடேட்டா|சுயவிவரம்/))
      return [translate('You can preview the resume on the About page and request a PDF through email or WhatsApp.', 'என்னைப் பற்றி பக்கத்தில் சுயவிவரத்தைப் பார்க்கலாம். PDF-ஐ மின்னஞ்சல் அல்லது WhatsApp மூலம் கோரலாம்.'), 'about'];
    if (matches(/skill|software|cad|canva|python|fea|tools|திறன்|மென்பொருள்/))
      return [skills.map(s => t(s[0]) + ': ' + t(s[1])).join('\n\n'), 'about'];
    if (matches(/education|college|cgpa|degree|diploma|கல்வி|கல்லூரி/))
      return [education.map(s => t(s[0]) + ' — '+s[1]+' ('+s[2]+'), '+s[3]).join('\n\n'),'about'];
    if (matches(/experience|industry|psa|work history|job|training|அனுபவம்/))
      return [work.map(s => s[1]+' — '+t(s[2])+' ('+s[0]+')').join('\n'),'about'];
    if (matches(/book|author|writing|memoir|nobody|good son|நூல்|புத்தகம்|எழுத்து/))
      return [translate('DK wrote Nobody Checks On Him, Volume 1, published on Google Play Books. Volume 2, The Good Son, has been announced.', 'DK எழுதிய Nobody Checks On Him முதல் தொகுதி Google Play Books-இல் வெளியிடப்பட்டது. இரண்டாம் தொகுதி The Good Son அறிவிக்கப்பட்டுள்ளது.'),'writing'];
    if (matches(/achievement|award|tnskills|competition|சாதனை|போட்டி/)) return [honors.map(t).join('\n\n'),'about'];
    if (matches(/gallery|poster|design work|creative|video|art|visual|காட்சி|வடிவமைப்பு/))
      return [translate('DKVisuals.mov covers poster design, branding, presentation design and motion concepts. The gallery shows portfolio studies; original posted work is linked on Instagram.', 'DKVisuals.mov சுவரொட்டி, பிராண்டிங், விளக்கக்காட்சி மற்றும் இயக்க வடிவமைப்புகளை உருவாக்குகிறது. கேலரியில் மாதிரி வடிவமைப்புகள் உள்ளன; Instagram-ல் வெளியிடப்பட்ட படைப்புகளையும் பார்க்கலாம்.'),'gallery'];
    if (matches(/project|prototype|research|engineering|திட்டம்|திட்டங்கள்|ஆராய்ச்சி|பொறியியல்/))
      return [translate('Explore these engineering projects:', 'பொறியியல் திட்டங்கள்:')+'\n'+projects.map(p=> '• '+t(p.name)).join('\n'),'projects'];
    if (matches(/who|about|dinesh|dk|hello|^hi$|வணக்கம்|யார்/)) return [t(bio),'about'];
    return [translate('I can answer questions about DK’s engineering projects, skills, education, work experience, publications and contact details. I don’t have information outside this portfolio.', 'DK-யின் திட்டங்கள், திறன்கள், கல்வி, அனுபவம், நூல்கள் மற்றும் தொடர்பு விவரங்கள் பற்றி கேட்கலாம். இந்தப் போர்ட்ஃபோலியோவைத் தவிர மற்ற தகவல்கள் என்னிடம் இல்லை.'),null];
  }
  function ask(value) {
    if(!value.trim()) return;
    const question = value.trim().slice(0,300);
    message(question,true); input.value='';
    const [answer,route] = knowledge(question);
    message(answer,false,route);
  }
  function refreshLanguage(){
    find('#assistant-label').textContent=translate('Ask DK','DK-யிடம் கேளுங்கள்');
    find('#assistant-title').textContent=translate('DK Portfolio Assistant','DK போர்ட்ஃபோலியோ உதவியாளர்');
    find('#assistant-subtitle').textContent=translate('Offline · portfolio information only','இணையமின்றி · போர்ட்ஃபோலியோ தகவல்கள்');
    input.placeholder=translate('Ask about projects or skills…','திட்டங்கள் அல்லது திறன்கள் பற்றி கேளுங்கள்…');
    find('.assistant-form button').textContent=translate('Send','அனுப்பு');
    const prompts=find('.assistant-prompts');
    prompts.replaceChildren();
    [translate('Projects','திட்டங்கள்'),translate('Skills','திறன்கள்'),translate('Resume','சுயவிவரம்'),translate('Contact','தொடர்பு')].forEach(q=>{
      const b=document.createElement('button');b.type='button';b.textContent=q;b.addEventListener('click',()=>ask(q));prompts.append(b);
    });
    log.replaceChildren();
    message(translate('Hi! I’m DK’s portfolio guide. Ask me about his engineering projects, creative work, resume or availability.','வணக்கம்! நான் DK-யின் போர்ட்ஃபோலியோ வழிகாட்டி. அவரின் திட்டங்கள், திறன்கள், சுயவிவரம் அல்லது தொடர்பு பற்றி கேளுங்கள்.'));
  }
  function toggle(open) {
    panel.hidden = !open; launch.setAttribute('aria-expanded',String(open));
    if(open) input.focus(); else launch.focus();
  }
  launch.addEventListener('click',()=>toggle(panel.hidden));
  find('#assistant-close').addEventListener('click',()=>toggle(false));
  find('form').addEventListener('submit',e=>{e.preventDefault();ask(input.value)});
  panel.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
  new MutationObserver(refreshLanguage).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  refreshLanguage();
})();

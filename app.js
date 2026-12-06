'use strict';
const domains = ['Discovery Pattern Design','Discovery Configuration','Configuration Management Database','Discovery Engagement Readiness'];
const weights = [35,35,15,15];
const main = document.querySelector('#main');
const key = 'cis-discovery-practice.v1';
let state = {answers:{}, drafts:{}, positions:{}, scope:'all'};
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved && typeof saved === 'object') Object.assign(state, saved);
} catch { /* An unavailable store still permits in-session practice. */ }
for (const field of ['answers','drafts','positions']) {
  if (!state[field] || typeof state[field] !== 'object') state[field] = {};
}
function save() {
  try { localStorage.setItem(key, JSON.stringify(state)); }
  catch { document.querySelector('#warning').textContent = 'Browser storage is unavailable. Progress will last for this session only.'; }
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
const answered = q => Array.isArray(state.answers[q.id]);
const correct = q => answered(q) && q.answer.length === state.answers[q.id].length && q.answer.every(i => state.answers[q.id].includes(i));
const pool = scope => scope === 'all' ? QUESTIONS : QUESTIONS.filter(q => q.domain === Number(scope));
function button(label, action, secondary = false) {
  return '<button data-action="'+action+'" class="'+(secondary?'quiet':'')+'">'+escapeHtml(label)+'</button>';
}
function overview() {
  const completed = QUESTIONS.filter(answered).length;
  const right = QUESTIONS.filter(correct).length;
  const continuing = Boolean(state.positions[state.scope]);
  main.innerHTML = '<section class="hero"><div><p class="eyebrow">Certified Implementation Specialist</p><h1>Discovery</h1><p>Practice 200 questions across four exam domains. Submit each answer to see the reasoning and open the source for that concept.</p>'+button(continuing?'Continue practice →':'Start practice →','continue')+'</div><aside class="stats"><small>Your progress</small><div class="big">'+completed+' <span style="font-size:.48em">/ 200</span></div><div class="bar"><span style="width:'+completed/2+'%"></span></div><div>'+right+' correct · '+(completed-right)+' incorrect</div></aside></section><div class="row"><h2>Study by domain</h2><span class="muted">Exam weight · Questions</span></div><section class="domains">'+domains.map((name,i)=>{
    const group=pool(i+1), done=group.filter(answered).length;
    return '<button class="domain" data-scope="'+(i+1)+'"><span class="num">0'+(i+1)+'</span><strong>'+name+'</strong><em>'+weights[i]+'% · '+group.length+' questions · '+done+' answered</em><span aria-hidden="true">→</span></button>';
  }).join('')+'</section><div class="actions">'+button('Practice all domains','all',true)+(completed?button('Review submitted answers','review',true):'')+'</div>'+lab();
}
const phases = [
  ['Port scanning','Find a responsive management protocol','A port probe responds on SSH.','If there is no response, inspect scope, routing and the service from the MID.'],
  ['Classification','Determine the device class','An authenticated probe returns OS information.','If credentials are rejected, verify the credential type and target access.'],
  ['Identification','Match the observed device to a CI','The pattern collects identifying attributes for IRE.','If a new CI appears unexpectedly, compare the payload with the class identifier.'],
  ['Exploration','Populate additional CI details','The pattern collects further inventory and relationships.','If a field is blank, follow the evidence from raw output through the pattern to the payload.']
];
function phaseDetails(index) {
  const [name,goal,evidence,diagnosis]=phases[index];
  return '<div class="phase-result" aria-live="polite"><small>'+name+'</small><h3>'+goal+'</h3><p>'+evidence+'</p><p>'+diagnosis+'</p></div>';
}
function lab() {
  return '<details><summary>Concept lab · Trace a horizontal Discovery run</summary><p>Select a phase to inspect the expected evidence and a troubleshooting check.</p><div class="phase-buttons">'+phases.map(([name],i)=>'<button data-phase="'+i+'" aria-pressed="'+(i===0)+'">'+name+'</button>').join('')+'</div><div id="phase-detail">'+phaseDetails(0)+'</div><a target="_blank" rel="noopener" href="'+SOURCES.proc0.url+'">Read the pattern-based process flow ↗</a></details>';
}
function start(scope) {
  const list = pool(scope);
  if (!list.length) return start('all');
  state.scope = scope;
  const saved = list.findIndex(q => q.id === state.positions[scope]);
  const first = list.findIndex(q => !answered(q));
  show(list, saved >= 0 ? saved : Math.max(0,first));
}
let activeList=[], activeIndex=0, reviewItems=[];
function show(list,index) {
  activeList=list; activeIndex=index;
  const q=list[index], locked=answered(q), selected=(locked?state.answers:state.drafts)[q.id] || [];
  state.positions[state.scope]=q.id; save();
  const source=SOURCES[q.source];
  const options=q.options.map((label,i)=>{
    const chosen=selected.includes(i), good=locked && q.answer.includes(i), bad=locked && chosen && !good;
    return '<label class="option '+(good?'good':bad?'bad':'')+'"><input name="choice" value="'+i+'" type="'+(q.answer.length>1?'checkbox':'radio')+'" '+(chosen?'checked ':'')+(locked?'disabled ':'')+'><span>'+escapeHtml(label)+'</span>'+(good||bad?'<span class="status">'+(good?'Correct choice':'Your choice')+'</span>':'')+'</label>';
  }).join('');
  main.innerHTML='<section class="study"><div class="row"><small>Domain '+q.domain+' · '+domains[q.domain-1]+'</small><span class="muted">Question '+(index+1)+' of '+list.length+'</span></div><article class="card"><div class="cue"><strong>Concept check</strong>'+escapeHtml(q.concept)+'</div><h2 tabindex="-1">'+escapeHtml(q.question)+'</h2><fieldset><legend>Select '+(q.answer.length===1?'one answer':q.answer.length+' answers')+'</legend>'+options+'</fieldset>'+(locked?'<div class="feedback" role="status"><h3 class="'+(correct(q)?'':'miss')+'">'+(correct(q)?'Correct':'Incorrect')+'</h3><p>'+escapeHtml(q.explanation)+'</p><a target="_blank" rel="noopener" href="'+escapeHtml(source.url)+'">'+escapeHtml(source.title)+' ↗</a></div>':'')+'<div class="actions">'+(index>0?button('← Previous','prev',true):'')+(locked?button(index===list.length-1?'View results':'Next question →','next'):'<button id="submit" data-action="submit" '+(selected.length===q.answer.length?'':'disabled')+'>Submit answer</button>')+'</div></article></section>';
}
function review(list=QUESTIONS.filter(answered)) {
  const items=list.filter(answered);
  reviewItems=items;
  main.innerHTML='<section class="study"><p class="eyebrow">Practice results</p><h1>Answer review</h1><p>'+items.filter(correct).length+' correct out of '+items.length+' submitted.</p>'+button('Study overview','home',true)+(items.length?' '+button('Practice these again','repeat',true):'')+items.map(q=>'<details><summary>'+escapeHtml(q.id.toUpperCase()+' · '+(correct(q)?'Correct':'Incorrect')+' · '+q.question)+'</summary><p><b>Your answer</b> · '+state.answers[q.id].map(i=>escapeHtml(q.options[i])).join(' / ')+'</p><p><b>Correct answer</b> · '+q.answer.map(i=>escapeHtml(q.options[i])).join(' / ')+'</p><p>'+escapeHtml(q.explanation)+'</p><a href="'+escapeHtml(SOURCES[q.source].url)+'" target="_blank" rel="noopener">Read documentation ↗</a></details>').join('')+'</section>';
}
function topOfPage() { window.scrollTo(0,0); }
document.querySelector('#home').onclick=()=>{overview();topOfPage();};
main.addEventListener('change', event=>{
  if(event.target.name!=='choice') return;
  const q=activeList[activeIndex];
  if(answered(q)) return;
  state.drafts[q.id]=Array.from(main.querySelectorAll('input:checked'), input=>Number(input.value));
  document.querySelector('#submit').disabled=state.drafts[q.id].length!==q.answer.length;
  save();
});
main.addEventListener('click', event=>{
  const target=event.target.closest('button');
  if(!target || target.disabled) return;
  if(target.dataset.phase !== undefined) {
    for(const step of main.querySelectorAll('[data-phase]')) step.setAttribute('aria-pressed', String(step === target));
    document.querySelector('#phase-detail').innerHTML=phaseDetails(Number(target.dataset.phase));
    return;
  }
  if(target.dataset.scope) {start(target.dataset.scope);topOfPage();return;}
  const q=activeList[activeIndex];
  switch(target.dataset.action) {
    case 'all': start('all'); break;
    case 'continue': start(state.scope); break;
    case 'home': overview(); break;
    case 'repeat':
      if(!window.confirm('Clear the saved answers for these '+reviewItems.length+' questions and start another attempt?')) return;
      for(const item of reviewItems) { delete state.answers[item.id]; delete state.drafts[item.id]; }
      state.scope=reviewItems.every(item=>item.domain===reviewItems[0].domain)?String(reviewItems[0].domain):'all';
      delete state.positions[state.scope]; save(); start(state.scope); break;
    case 'review': review(); break;
    case 'submit':
      if(answered(q) || state.drafts[q.id]?.length!==q.answer.length) return;
      state.answers[q.id]=state.drafts[q.id].slice();
      delete state.drafts[q.id]; show(activeList,activeIndex);
      main.querySelector('.feedback').scrollIntoView({block:'nearest'}); return;
    case 'prev': if(activeIndex>0) show(activeList,activeIndex-1); break;
    case 'next':
      if(!answered(q)) return;
      if(activeIndex+1<activeList.length) show(activeList,activeIndex+1);
      else review(activeList);
      break;
  }
  topOfPage();
  main.querySelector('h2[tabindex]')?.focus({preventScroll:true});
});
overview();

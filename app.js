const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const study = {
  sessions: [
    {id:'grammar-1', type:'GRAMMAR', title:'Present tenses with confidence', desc:'Use simple, continuous and perfect forms naturally.', time:'35 min'},
    {id:'reading-1', type:'READING', title:'Skim, scan, and find the answer', desc:'A short Academic reading practice with explanations.', time:'40 min'},
    {id:'vocab-1', type:'VOCABULARY', title:'Education: 12 useful collocations', desc:'Learn words that make writing sound precise.', time:'20 min'}
  ],
  library:[
    ['Grammar foundations','Tenses, sentence structure, articles and agreement.','12 lessons'],['Grammar for Band 7+','Complex clauses, emphasis, hedging and advanced accuracy.','18 lessons'],['Writing Task 1','Charts, maps, processes and high-scoring reports.','14 lessons'],['Writing Task 2','Ideas, structure, coherence and model essays.','16 lessons'],['Listening strategy','Predict answers, spot distractors and use transcripts.','10 lessons'],['Reading strategy','Fast location, paraphrase and question-type tactics.','11 lessons'],['Speaking confidence','Part 1, cue cards, Part 3 and natural fluency.','15 lessons'],['Vocabulary builder','Topic vocabulary, idioms and collocations in context.','20 sets']
  ],
  practice:[['🎧','Listening','Four mini tests with transcripts and answer notes.'],['📖','Reading','Academic passages with detailed explanations.'],['✍️','Writing','Task 1 and 2 prompts, planning frames and models.'],['🗣️','Speaking','Questions, cue cards and sample Band 7 answers.']]
};
const state = JSON.parse(localStorage.getItem('ielts-master-state') || '{"done":[],"scores":[],"day":1,"lastDate":"","streak":0}');
function save(){localStorage.setItem('ielts-master-state',JSON.stringify(state))}
function todayKey(){return new Date().toISOString().slice(0,10)}
function ensureStreak(){const t=todayKey();if(state.lastDate!==t){const yesterday=new Date(Date.now()-86400000).toISOString().slice(0,10);state.streak=state.lastDate===yesterday?state.streak+1:1;state.lastDate=t;save()}}
function toast(text){const el=$('#toast');el.textContent=text;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2400)}
function renderDashboard(){const done=state.done.length,total=18,pct=Math.round(done/total*100);$('#overallPercent').textContent=pct+'%';$('#overallRing').style.setProperty('--p',pct);$('#completedCount').textContent=done;$('#totalCount').textContent=total;$('#dayNumber').textContent=state.day;$('#streakCount').textContent=state.streak;$('#todayDate').textContent=new Intl.DateTimeFormat('en',{weekday:'long',month:'long',day:'numeric'}).format(new Date());$('#todaySessions').innerHTML=study.sessions.map((s,i)=>`<article class="session-card"><span class="tag">${s.type}</span><h3>${s.title}</h3><p>${s.desc}</p><div class="session-footer"><span>${s.time}</span><button class="complete-button ${state.done.includes(s.id)?'done':''}" data-session="${s.id}">${state.done.includes(s.id)?'✓ Done':'Mark done'}</button></div></article>`).join('');$('#skillBars').innerHTML=[['Listening',25],['Reading',state.done.includes('reading-1')?40:20],['Writing',15],['Speaking',20]].map(x=>`<div class="skill-row"><span>${x[0]}</span><div class="bar"><i style="width:${x[1]}%"></i></div><b>${x[1]}%</b></div>`).join('')}
function renderPlan(phase=1){const start=(phase-1)*30+1; $('#phaseLabel').textContent=['Foundation','Building','Band Push'][phase-1];$('#weekList').innerHTML=Array.from({length:5},(_,i)=>`<button class="week-button ${i===0?'active':''}" data-week="${i}">Week ${i+1}<small>Days ${start+i*6}–${Math.min(start+i*6+5,phase*30)}</small></button>`).join(''); renderDay(start);}
function renderDay(day){const subjects=day%3===1?['Grammar: present tenses','Reading: skimming & scanning','Vocabulary: education collocations']:day%3===2?['Listening: predicting answers','Writing Task 2: opinion essay','Speaking Part 1: hometown & work']:['Grammar: complex sentences','Reading: matching headings','Writing Task 1: line graph'];$('#dayDetail').innerHTML=`<p class="eyebrow">DAY ${day}</p><h3>Your focused study session</h3><p>Complete each small session. Quality matters more than speed.</p><div class="day-items">${subjects.map((s,i)=>`<label class="day-item"><input type="checkbox" data-plan="day-${day}-${i}" ${state.done.includes(`day-${day}-${i}`)?'checked':''}><b>${s}</b><span>${[35,40,25][i]} min</span></label>`).join('')}</div>`}
function renderLibrary(){$('#libraryGrid').innerHTML=study.library.map((x,i)=>`<article class="library-card"><span class="tag">${((window.courseModules||{})[x[0]]||[]).length || 20} MODULES</span><h3>${x[0]}</h3><p>${x[1]}</p><button class="text-button" data-library="${i}">View 20 modules →</button></article>`).join('')}
function renderPractice(){$('#practiceGrid').innerHTML=study.practice.map(x=>`<article class="practice-card"><span class="practice-icon">${x[0]}</span><h3>${x[1]}</h3><p>${x[2]}</p><button class="text-button" data-practice="${x[1]}">Start practice →</button></article>`).join('')}
function renderProgress(){$('#statSessions').textContent=state.done.length;$('#statStreak').textContent=state.streak;$('#mockScore').textContent=state.scores.length?state.scores.at(-1).score:'—';$('#scoreHistory').innerHTML=state.scores.length?state.scores.map(x=>`<span class="score-chip">${x.date}: Band ${x.score}</span>`).join(''):'<span>No mock scores yet.</span>'}
function switchView(id){$$('.view').forEach(v=>v.classList.toggle('active',v.id===id));$$('.nav-link').forEach(a=>a.classList.toggle('active',a.dataset.view===id));const names={dashboard:['YOUR PERSONAL SPACE','Good evening, Mahadi.'],plan:['YOUR ROADMAP','Your focused 90-day journey.'],learn:['LEARNING LIBRARY','Learn with intention.'],practice:['PRACTICE LAB','Practice like test day.'],progress:['YOUR MOMENTUM','See how far you’ve come.']};$('#pageKicker').textContent=names[id][0];$('#pageTitle').textContent=names[id][1];history.replaceState(null,'','#'+id);if(innerWidth<641) $('.sidebar').classList.remove('open')}
document.addEventListener('click',e=>{const target=e.target.closest('[data-view]');if(target){e.preventDefault();switchView(target.dataset.view)}const c=e.target.closest('[data-session]');if(c){const id=c.dataset.session;state.done.includes(id)?state.done=state.done.filter(x=>x!==id):state.done.push(id);save();renderDashboard();renderProgress();toast(state.done.includes(id)?'Session completed — great work.':'Session reopened.')}const week=e.target.closest('.week-button');if(week){$$('.week-button').forEach(x=>x.classList.remove('active'));week.classList.add('active');const phase=+$('.phase-tab.active').dataset.phase;renderDay((phase-1)*30+(+week.dataset.week)*6+1)}const phase=e.target.closest('.phase-tab');if(phase){$$('.phase-tab').forEach(x=>x.classList.remove('active'));phase.classList.add('active');renderPlan(+phase.dataset.phase)}if(e.target.closest('#showModel'))$('#modelAnswer').hidden=!$('#modelAnswer').hidden;if(e.target.closest('#startWriting')){toast('Timer started. Focus on planning first.');e.target.textContent='Timer running…'}if(e.target.closest('[data-library]'))toast('Lesson outline unlocked — choose a lesson to begin.');if(e.target.closest('[data-practice]'))toast('Practice set opened. Read the instructions carefully.')});
document.addEventListener('change',e=>{if(e.target.matches('[data-plan]')){const id=e.target.dataset.plan;e.target.checked?state.done.push(id):state.done=state.done.filter(x=>x!==id);save();renderDashboard();renderProgress();toast(e.target.checked?'Study item checked off.':'Study item unchecked.')}});
$('#scoreForm').addEventListener('submit',e=>{e.preventDefault();const score=+$('#scoreInput').value;state.scores.push({score:score.toFixed(1),date:new Intl.DateTimeFormat('en',{month:'short',day:'numeric'}).format(new Date())});save();$('#scoreInput').value='';renderProgress();toast('Mock score saved.')});
$('.menu-toggle').addEventListener('click',()=>$('.sidebar').classList.toggle('open'));ensureStreak();renderDashboard();renderPlan();renderLibrary();renderPractice();renderProgress();switchView(location.hash.slice(1)||'dashboard');if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');

// Lighthouse v1.1: self-contained Grammar Foundations course.
function grammarDone(){ return state.grammarCompleted || (state.grammarCompleted=[]); }
function renderGrammarCourse(){
  const course=$('#grammarCourse'), lessons=window.grammarLessons||[], completed=grammarDone();
  course.hidden=false;
  course.innerHTML=`<div class="grammar-course-head"><div><p class="eyebrow">VERSION 1.1 · GRAMMAR FOUNDATION</p><h2>Grammar Foundations</h2><p>Four short lessons, each ending with a quick accuracy check.</p></div><span class="course-progress">${completed.length}/${lessons.length} complete</span></div><div class="grammar-list">${lessons.map((lesson,i)=>`<button class="grammar-lesson ${completed.includes(lesson.id)?'complete':''}" data-grammar="${lesson.id}"><span>${String(i+1).padStart(2,'0')}</span><div><b>${lesson.title}</b><small>${lesson.duration} · Foundation</small></div><i>${completed.includes(lesson.id)?'Completed':'Start'}</i></button>`).join('')}</div><div class="lesson-stage" id="lessonStage"><p>Select a lesson to begin. Your completion is saved on this device.</p></div>`;
}
function openGrammarLesson(id){
  const lesson=(window.grammarLessons||[]).find(item=>item.id===id), stage=$('#lessonStage'); if(!lesson||!stage)return;
  stage.innerHTML=`<article class="lesson-content"><div class="lesson-title"><div><p class="eyebrow">FOUNDATION · ${lesson.duration}</p><h3>${lesson.title}</h3></div><button class="text-button" data-close-grammar>Close</button></div><p class="lesson-summary">${lesson.summary}</p><div class="lesson-sections">${lesson.sections.map(section=>`<div><h4>${section[0]}</h4><p>${section[1]}</p></div>`).join('')}</div><aside class="grammar-tip"><b>IELTS tip</b><p>${lesson.tip}</p></aside><form class="grammar-check" data-grammar-check="${lesson.id}"><p class="eyebrow">QUICK CHECK</p><h4>${lesson.question.prompt}</h4>${lesson.question.options.map((option,i)=>`<label><input type="radio" name="answer" value="${i}"> ${option}</label>`).join('')}<button class="button primary">Check answer</button><p class="check-feedback" aria-live="polite"></p></form></article>`;
  stage.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function checkGrammar(form){
  const lesson=(window.grammarLessons||[]).find(item=>item.id===form.dataset.grammarCheck), picked=form.querySelector('input[name="answer"]:checked'), feedback=form.querySelector('.check-feedback');
  if(!picked){feedback.textContent='Choose an answer first.';feedback.className='check-feedback incorrect';return;}
  const correct=+picked.value===lesson.question.answer;
  feedback.textContent=(correct?'Correct — ':'Not quite. ')+lesson.question.explanation;
  feedback.className='check-feedback '+(correct?'correct':'incorrect');
  if(correct&&!grammarDone().includes(lesson.id)){grammarDone().push(lesson.id);save();renderGrammarCourse();openGrammarLesson(lesson.id);toast('Grammar lesson completed. Great accuracy.');}
}
document.addEventListener('click',e=>{
  const library=e.target.closest('[data-library]');
  if(library&&+library.dataset.library===0){renderGrammarCourse();$('#grammarCourse').scrollIntoView({behavior:'smooth',block:'start'});}
  const grammar=e.target.closest('[data-grammar]'); if(grammar)openGrammarLesson(grammar.dataset.grammar);
  if(e.target.closest('[data-close-grammar]'))$('#lessonStage').innerHTML='<p>Select a lesson to begin. Your completion is saved on this device.</p>';
});
document.addEventListener('submit',e=>{if(e.target.matches('[data-grammar-check]')){e.preventDefault();checkGrammar(e.target);}});

// Version 1.1 course navigator: every library section has 20 clear modules.
function completedModules(){return state.courseModulesCompleted || (state.courseModulesCompleted=[]);}
function renderCourse(index){
  const course=study.library[index], modules=(window.courseModules||{})[course[0]]||[], container=$('#grammarCourse');
  if(!course)return; container.hidden=false;
  const complete=completedModules().filter(id=>id.startsWith(index+':')).length;
  container.innerHTML=`<div class="grammar-course-head"><div><p class="eyebrow">${course[0].toUpperCase()}</p><h2>${course[0]} — 20 modules</h2><p>${course[1]} Start with Module 1 and move forward at your own pace.</p></div><span class="course-progress">${complete}/20 complete</span></div><div class="module-grid">${modules.map((title,i)=>{const id=index+':'+i;return `<button class="module-card ${completedModules().includes(id)?'complete':''}" data-course-module="${id}" data-course-index="${index}" data-module-index="${i}"><span>Module ${String(i+1).padStart(2,'0')}</span><b>${title}</b><small>${completedModules().includes(id)?'Completed':'Open module'}</small></button>`}).join('')}</div><article class="module-stage" id="courseModuleStage"><p>Choose a module to see its learning focus and mark it complete when you finish.</p></article>`;
}
function openCourseModule(courseIndex,moduleIndex){
  const course=study.library[courseIndex], title=(window.courseModules||{})[course[0]]?.[moduleIndex], stage=$('#courseModuleStage'); if(!title||!stage)return;
  const grammar=(window.grammarLessons||[])[moduleIndex];
  const context=courseIndex===0&&grammar ? grammar.summary : `This focused module helps you build a practical ${course[0].toLowerCase()} skill for IELTS. Learn the pattern, make a few examples of your own, then use it in a practice answer.`;
  stage.innerHTML=`<div><p class="eyebrow">MODULE ${String(+moduleIndex+1).padStart(2,'0')} OF 20</p><h3>${title}</h3><p>${context}</p>${grammar?`<div class="module-notes">${grammar.sections.map(item=>`<p><b>${item[0]}:</b> ${item[1]}</p>`).join('')}<p><b>IELTS tip:</b> ${grammar.tip}</p></div>`:''}<button class="button primary" data-complete-module="${courseIndex}:${moduleIndex}">Mark module complete</button></div>`;
  stage.scrollIntoView({behavior:'smooth',block:'nearest'});
}
document.addEventListener('click',e=>{
  const library=e.target.closest('[data-library]'); if(library){renderCourse(+library.dataset.library);$('#grammarCourse').scrollIntoView({behavior:'smooth',block:'start'});}
  const module=e.target.closest('[data-course-module]'); if(module)openCourseModule(+module.dataset.courseIndex,+module.dataset.moduleIndex);
  const complete=e.target.closest('[data-complete-module]'); if(complete){const id=complete.dataset.completeModule;if(!completedModules().includes(id)){completedModules().push(id);save();toast('Module completed. Keep going.');}const [courseIndex,moduleIndex]=id.split(':').map(Number);renderCourse(courseIndex);openCourseModule(courseIndex,moduleIndex);}
});

// Keep the roadmap honest: only the four written Grammar lessons are available.
function renderCourse(index){
  const course=study.library[index], modules=(window.courseModules||{})[course[0]]||[], container=$('#grammarCourse');
  if(!course)return; container.hidden=false;
  const available=index===0?(window.grammarLessons||[]).length:0;
  const complete=completedModules().filter(id=>id.startsWith(index+':')).length;
  container.innerHTML=`<div class="grammar-course-head"><div><p class="eyebrow">${course[0].toUpperCase()}</p><h2>${course[0]} — 20 modules</h2><p>${available?'Four modules are ready to study now. The remaining modules are coming soon.':'This course outline is ready. Its lessons are coming soon.'}</p></div><span class="course-progress">${available?`${complete}/${available} complete`:'Coming soon'}</span></div><div class="module-grid">${modules.map((title,i)=>{const id=index+':'+i,ready=i<available,done=completedModules().includes(id);return `<button class="module-card ${done?'complete':''} ${ready?'available':'soon'}" data-course-module="${id}" data-course-index="${index}" data-module-index="${i}"><span>Module ${String(i+1).padStart(2,'0')}</span><b>${title}</b><small>${ready?(done?'Completed':'Available now'):'Coming soon'}</small></button>`}).join('')}</div><article class="module-stage" id="courseModuleStage"><p>Choose an available module to study. Modules marked “Coming soon” are not lessons yet.</p></article>`;
}
function openCourseModule(courseIndex,moduleIndex){
  const course=study.library[courseIndex],title=(window.courseModules||{})[course[0]]?.[moduleIndex],stage=$('#courseModuleStage'),grammar=(window.grammarLessons||[])[moduleIndex];
  if(!title||!stage)return;
  if(courseIndex!==0||!grammar){stage.innerHTML=`<div class="coming-soon"><p class="eyebrow">MODULE ${String(+moduleIndex+1).padStart(2,'0')} OF 20</p><h3>${title}</h3><p>This module is coming soon.</p></div>`;stage.scrollIntoView({behavior:'smooth',block:'nearest'});return;}
  stage.innerHTML=`<div><p class="eyebrow">MODULE ${String(+moduleIndex+1).padStart(2,'0')} OF 20 · AVAILABLE NOW</p><h3>${title}</h3><p>${grammar.summary}</p><div class="module-notes">${grammar.sections.map(item=>`<p><b>${item[0]}:</b> ${item[1]}</p>`).join('')}<p><b>IELTS tip:</b> ${grammar.tip}</p></div><button class="button primary" data-complete-module="${courseIndex}:${moduleIndex}">Mark module complete</button></div>`;
  stage.scrollIntoView({behavior:'smooth',block:'nearest'});
}

(function(){
  'use strict';

  const glossary=[
    ['triste','traurig'],['le champ de blé','das Weizenfeld'],['les cheveux','die Haare'],
    ['des choses toutes faites','fertige Dinge'],['le / la marchand(e)','der / die Händler(in)'],
    ["s’asseoir",'sich hinsetzen'],['du coin de l’œil','aus dem Augenwinkel'],['pleurer','weinen'],
    ['ne… que','nur'],['l’essentiel','das Wesentliche']
  ];
  const extras=[
    ['apprivoiser','vertraut machen; zähmen'],['créer des liens','Bindungen knüpfen'],
    ['ressembler à','jemandem ähnlich sehen'],['avoir besoin de','brauchen'],
    ['se souvenir de','sich erinnern an'],["la couleur d’or",'die goldene Farbe'],
    ['patient(e)','geduldig'],['un peu plus près','ein wenig näher'],
    ["l’heure du départ",'der Zeitpunkt des Aufbruchs'],['faire cadeau de','schenken'],
    ['invisible','unsichtbar'],["gagner / j’y gagne",'gewinnen / ich gewinne dadurch']
  ];

  const escapeHtml=(text)=>text.replace(/[&<>"']/g,(char)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  function renderWords(target,words){
    const list=document.getElementById(target);
    list.innerHTML=words.map(([fr,de])=>`<div class="word" data-search="${escapeHtml((fr+' '+de).toLocaleLowerCase('de'))}"><div><span class="fr" lang="fr">${escapeHtml(fr)}</span><span class="de">${escapeHtml(de)}</span></div><button class="speak" type="button" data-say="${escapeHtml(fr)}" aria-label="${escapeHtml(fr)} anhören">▶</button></div>`).join('');
  }
  renderWords('glossaryList',glossary);
  renderWords('extraWords',extras);

  const wordSearch=document.getElementById('wordSearch');
  const wordCount=document.getElementById('wordCount');
  function filterWords(){
    const query=wordSearch.value.trim().toLocaleLowerCase('de');
    const rows=[...document.querySelectorAll('.word')];
    let visible=0;
    rows.forEach((row)=>{const match=row.dataset.search.includes(query);row.hidden=!match;if(match)visible++;});
    wordCount.textContent=`${visible} / ${rows.length} Begriffe`;
  }
  wordSearch.addEventListener('input',filterWords);
  filterWords();

  function speak(text){
    if(!('speechSynthesis' in window)){document.getElementById('finalMessage').textContent='Die Vorlesefunktion ist in diesem Browser nicht verfügbar.';return;}
    window.speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(text);
    utterance.lang='fr-FR';
    utterance.rate=.88;
    const voices=window.speechSynthesis.getVoices();
    const french=voices.find((voice)=>voice.lang.toLowerCase().startsWith('fr'));
    if(french)utterance.voice=french;
    window.speechSynthesis.speak(utterance);
  }
  document.addEventListener('click',(event)=>{
    const button=event.target.closest('[data-say]');
    if(button)speak(button.dataset.say);
  });

  const scorm={api:null,initialized:false,terminated:false};
  function findApi(){
    let current=window;
    for(let depth=0;depth<500&&current;depth++){
      try{if(current.API)return current.API;if(current.parent===current)break;current=current.parent;}catch(_error){break;}
    }
    current=window;
    for(let depth=0;depth<500&&current;depth++){
      try{if(current.API_1484_11)return current.API_1484_11;if(current.parent===current)break;current=current.parent;}catch(_error){break;}
    }
    return null;
  }
  scorm.api=findApi();
  if(scorm.api&&typeof scorm.api.LMSInitialize==='function'){
    scorm.initialized=scorm.api.LMSInitialize('')==='true';
    if(scorm.initialized){
      const status=scorm.api.LMSGetValue('cmi.core.lesson_status');
      if(!status||status==='not attempted')scorm.api.LMSSetValue('cmi.core.lesson_status','incomplete');
      scorm.api.LMSSetValue('cmi.core.lesson_location','strategie');
      scorm.api.LMSCommit('');
    }
  }

  const scores={};
  function allQuestions(){return [...document.querySelectorAll('.question')];}
  function updateProgress(){
    const answered=allQuestions().filter((question)=>question.querySelector('input:checked')).length;
    const fill=document.getElementById('progressFill');
    fill.style.width=`${Math.round(answered/allQuestions().length*100)}%`;
    fill.parentElement.setAttribute('aria-valuenow',String(answered));
  }
  document.addEventListener('change',(event)=>{if(event.target.matches('.question input'))updateProgress();});

  function checkSection(section){
    const questions=[...document.querySelectorAll(`.task[data-section="${section}"] .question`)];
    let correct=0;
    let answered=0;
    questions.forEach((question)=>{
      const selected=question.querySelector('input:checked');
      question.classList.remove('correct','incorrect');
      if(!selected)return;
      answered++;
      if(selected.value===question.dataset.answer){correct++;question.classList.add('correct');}
      else question.classList.add('incorrect');
    });
    scores[section]={correct,total:questions.length};
    const output=document.getElementById(`result-${section}`);
    output.textContent=answered<questions.length?` ${answered} von ${questions.length} beantwortet · ${correct} richtig bisher.`:` ${correct} von ${questions.length} richtig.`;
    updateProgress();
  }
  document.querySelectorAll('[data-check]').forEach((button)=>button.addEventListener('click',()=>checkSection(button.dataset.check)));

  function finish(){
    const sections=['vocab','global','audio','detail'];
    sections.forEach(checkSection);
    const total=Object.values(scores).reduce((sum,result)=>sum+result.total,0);
    const points=Object.values(scores).reduce((sum,result)=>sum+result.correct,0);
    const percent=Math.round(points/total*100);
    const scoreboard=document.getElementById('scoreboard');
    document.getElementById('finalScore').textContent=`${points} / ${total} · ${percent} %`;
    document.getElementById('scoreAdvice').textContent=percent>=80?'Très bien ! Du findest den Sinn und kannst wichtige Details belegen.':percent>=60?'Gut gemacht. Lies die markierten Stellen noch einmal genau.':'Geh die Leseschritte noch einmal durch und suche die Belege im Text.';
    scoreboard.hidden=false;
    document.getElementById('finalMessage').textContent='Dein Lernstand wurde angezeigt.';
    if(scorm.initialized){
      scorm.api.LMSSetValue('cmi.core.score.raw',String(percent));
      scorm.api.LMSSetValue('cmi.core.score.min','0');
      scorm.api.LMSSetValue('cmi.core.score.max','100');
      scorm.api.LMSSetValue('cmi.core.lesson_status',percent>=60?'passed':'failed');
      scorm.api.LMSSetValue('cmi.core.lesson_location','bilan');
      scorm.api.LMSCommit('');
    }else{
      try{localStorage.setItem('petit-prince-score',JSON.stringify({points,total,percent}));}catch(_error){/* Storage can be disabled. */}
    }
    scoreboard.scrollIntoView({behavior:'smooth',block:'center'});
  }
  document.getElementById('finishButton').addEventListener('click',finish);

  function terminate(){
    if(!scorm.initialized||scorm.terminated)return;
    scorm.api.LMSCommit('');
    scorm.api.LMSFinish('');
    scorm.terminated=true;
  }
  window.addEventListener('pagehide',terminate);
  window.addEventListener('beforeunload',terminate);
})();
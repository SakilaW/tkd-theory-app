function addFilterOptions(containerId,values,name) {
 const container=$(containerId);
 for(const [index,value] of values.entries()) {
  const label=document.createElement("label");
  label.className="multi-option";
  const checkbox=document.createElement("input");
  checkbox.type="checkbox";
  checkbox.name=name;
  checkbox.value=value;
  checkbox.id=`${name}-${index}`;
  checkbox.addEventListener("change",updateSetup);
  const text=document.createElement("span");
  text.textContent=value;
  label.append(checkbox,text);
  container.appendChild(label);
 }
}

addFilterOptions("rankOptions",ranks,"rank");
addFilterOptions("topicOptions",syllabusTopics,"topic");

function selectedValues(name) {
 return [...document.querySelectorAll(`input[name="${name}"]:checked`)].map(option=>option.value);
}

let selectedCourse=null;

function updateFilterSummary(name,summaryId,allLabel,selectedLabel) {
 const selected=selectedValues(name);
 $(summaryId).textContent=selected.length?`${selected.length} ${selectedLabel} selected`:allLabel;
}

let quiz=[],answers=[],checkedAnswers=[],index=0,reviewIncorrectOnly=false,submittingQuiz=false;

function shuffle(items) {
 for(let i=items.length-1;i>0;i--) {
  const j=Math.floor(Math.random()*(i+1));
  [items[i],items[j]]=[items[j],items[i]];
 }
 return items;
}

function buildOptions(question) {
 if(question.type==="ordering")return shuffle([...question.a]);
 let wrong=question.wrong?[...question.wrong]:[];
 if(question.type==="term") {
  const pool=TERMS.filter(term=>term.en!==question.en||term.ko!==question.ko).map(term=>question.a===question.ko?term.ko:term.en);
  const same=TERMS.filter(term=>term.cat===question.cat).map(term=>question.q.startsWith("What is the Korean")?term.ko:term.en);
  wrong=[...new Set([...same,...pool])].filter(answer=>answer!==question.a);
 }
 wrong=[...new Set(wrong)].filter(answer=>answer!==question.a);
 if(wrong.length<3) {
  const pool=TERMS.map(term=>question.q.startsWith("What is the Korean")?term.ko:term.en).filter(answer=>answer!==question.a);
  wrong=[...new Set([...wrong,...pool])];
 }
 return shuffle([question.a,...shuffle(wrong).slice(0,3)]);
}

function filtered() {
 if(!selectedCourse)return [];
 const courseQuestions=all.filter(question=>question.course===selectedCourse);
 if(selectedCourse!==COLOURED_BELT_COURSE)return courseQuestions;
 const selectedRanks=selectedValues("rank"),selectedTopics=selectedValues("topic");
 return courseQuestions.filter(question=>
  (!selectedRanks.length||selectedRanks.includes(question.rank||NO_RANK_LABEL))&&
  (!selectedTopics.length||selectedTopics.includes(question.cat))
 );
}

function updateSetup() {
 selectedCourse=document.querySelector('input[name="course"]:checked')?.value||null;
 const hasCourse=selectedCourse!==null;
 const isSyllabus=selectedCourse===COLOURED_BELT_COURSE;
 $("quizOptions").hidden=!hasCourse;
 $("syllabusFilters").hidden=!isSyllabus;
 if(!hasCourse) {
  $("start").disabled=true;
  return;
 }
 const count=filtered().length,selectedRanks=selectedValues("rank"),selectedTopics=selectedValues("topic");
 updateFilterSummary("rank","rankSummary","All belt ranks","ranks");
 updateFilterSummary("topic","topicSummary","All topics","topics");
 const topicLabel=selectedTopics.length?selectedTopics.join(", "):"All topics";
 const rankLabel=selectedRanks.length?selectedRanks.join(", "):"All belt ranks";
 const scope=isSyllabus?[selectedCourse,topicLabel,rankLabel].join(" · "):selectedCourse;
 $("scope").innerHTML=`<strong>${escapeHtml(scope)}</strong> · ${count} question${count===1?"":"s"} available`;
 $("setupHint").textContent=isSyllabus
  ?"Choose one or more belt ranks and topics, or leave them unfiltered. Answers are revealed after you submit. Progress is saved in this browser and synced when you sign in."
  :selectedCourse===ITKD_HISTORY_COURSE
   ?"Choose how many New Zealand history questions to practise. Answers are revealed after you submit. Progress is saved in this browser and synced when you sign in."
   :selectedCourse===ITF_GLOBAL_PERSONNEL_COURSE
    ?"Practise the ITF global committees, their chairs, and listed members. Answers are revealed after you submit. Progress is saved in this browser and synced when you sign in."
    :"Choose how many governance questions to practise. Answers are revealed after you submit. Progress is saved in this browser and synced when you sign in.";
 $("start").disabled=count===0;
}

document.querySelectorAll('input[name="course"]').forEach(option=>option.addEventListener("change",updateSetup));
const courseTrack=$("courseOptions");
const coursePrevious=$("coursePrevious");
const courseNext=$("courseNext");
const coursePosition=$("coursePosition");
const courseCards=[...courseTrack.querySelectorAll(".course-option")];
function currentCourseIndex() {
 const viewportCenter=courseTrack.getBoundingClientRect().left+courseTrack.clientWidth/2;
 let closestIndex=0,closestDistance=Infinity;
 courseCards.forEach((card,index)=>{
  const bounds=card.getBoundingClientRect();
  const distance=Math.abs(bounds.left+bounds.width/2-viewportCenter);
  if(distance<closestDistance) {
   closestIndex=index;
   closestDistance=distance;
  }
 });
 return closestIndex;
}

function scrollToCourse(offset) {
 const targetIndex=Math.max(0,Math.min(courseCards.length-1,currentCourseIndex()+offset));
 const targetBounds=courseCards[targetIndex].getBoundingClientRect();
 const trackBounds=courseTrack.getBoundingClientRect();
 const trackPaddingLeft=parseFloat(getComputedStyle(courseTrack).paddingLeft)||0;
 courseTrack.scrollTo({
  left:courseTrack.scrollLeft+targetBounds.left-trackBounds.left-trackPaddingLeft,
  behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"
 });
}

function updateCourseCarouselControls() {
 coursePrevious.disabled=courseTrack.scrollLeft<=1;
 courseNext.disabled=courseTrack.scrollLeft+courseTrack.clientWidth>=courseTrack.scrollWidth-1;
 courseNext.hidden=courseNext.disabled;
 coursePosition.textContent=`Path ${currentCourseIndex()+1} of ${courseCards.length}`;
}
coursePrevious.addEventListener("click",()=>{
 scrollToCourse(-1);
});
courseNext.addEventListener("click",()=>{
 scrollToCourse(1);
});
courseTrack.addEventListener("scroll",updateCourseCarouselControls,{passive:true});
window.addEventListener("resize",updateCourseCarouselControls);
updateCourseCarouselControls();
courseTrack.querySelectorAll(".course-option").forEach(option=>{
 let pointerFrame=0;
 option.addEventListener("pointermove",event=>{
  if(event.pointerType!=="mouse"||window.matchMedia("(prefers-reduced-motion: reduce)").matches||pointerFrame)return;
  pointerFrame=requestAnimationFrame(()=>{
   pointerFrame=0;
   const bounds=option.getBoundingClientRect();
   const x=(event.clientX-bounds.left)/bounds.width-.5;
   const y=(event.clientY-bounds.top)/bounds.height-.5;
   option.style.setProperty("--tilt-x",`${(x*2).toFixed(2)}deg`);
   option.style.setProperty("--tilt-y",`${(-y*1.5).toFixed(2)}deg`);
   option.style.setProperty("--art-x",`${(x*10).toFixed(1)}px`);
   option.style.setProperty("--art-y",`${(y*8).toFixed(1)}px`);
  });
 });
 option.addEventListener("pointerleave",()=>{
  if(pointerFrame)cancelAnimationFrame(pointerFrame);
  pointerFrame=0;
  option.style.removeProperty("--tilt-x");
  option.style.removeProperty("--tilt-y");
  option.style.removeProperty("--art-x");
  option.style.removeProperty("--art-y");
 });
 option.addEventListener("click",()=>{
  const bounds=option.getBoundingClientRect();
  const trackBounds=courseTrack.getBoundingClientRect();
  courseTrack.scrollTo({
   left:courseTrack.scrollLeft+bounds.left-trackBounds.left-(courseTrack.clientWidth-bounds.width)/2,
   behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"
  });
 });
});
$("clearRanks").addEventListener("click",()=>{
 document.querySelectorAll('input[name="rank"]:checked').forEach(option=>{option.checked=false});
 updateSetup();
});
$("clearTopics").addEventListener("click",()=>{
 document.querySelectorAll('input[name="topic"]:checked').forEach(option=>{option.checked=false});
 updateSetup();
});
document.addEventListener("click",event=>{
 const target=event.target;
 if(!(target instanceof Element))return;
 document.querySelectorAll("details.multi-select[open]").forEach(details=>{
  if(!details.contains(target))details.open=false;
 });
 const setup=$("setup");
 if(setup.style.display==="none"||setup.contains(target)||!selectedCourse)return;
 const selectedOption=document.querySelector('input[name="course"]:checked');
 if(selectedOption)selectedOption.checked=false;
 updateSetup();
});

function start(list=null) {
 submittingQuiz=false;
 $("learnHomePanel").hidden=true;
 let pool=list||filtered();
 pool=shuffle([...pool]);
 const count=list?pool.length:$("count").value==="all"?pool.length:Number($("count").value);
 quiz=pool.slice(0,Math.min(count,pool.length)).map(question=>({...question,options:buildOptions(question)}));
 answers=Array(quiz.length).fill(null);
 checkedAnswers=Array(quiz.length).fill(false);
 index=0;
 $("setup").style.display="none";
 $("results").style.display="none";
 $("quiz").style.display="block";
 document.body.classList.add("quiz-active");
 render();
 window.scrollTo(0,0);
}

function render() {
 const question=quiz[index];
 $("questionText").classList.remove("is-entering");
 void $("questionText").offsetWidth;
 $("questionText").classList.add("is-entering");
 $("qcounter").textContent=`Question ${index+1} of ${quiz.length}`;
 $("qmeta").textContent=`${question.cat} · ${question.rank||NO_RANK_LABEL}`;
 $("bar").style.width=(index+1)/quiz.length*100+"%";
 $("questionText").textContent=question.q;
 $("questionMedia").innerHTML=question.image?`<img class="pattern-diagram" src="${escapeHtml(question.image)}" alt="Pattern diagram for visual identification question">`:"";
 $("options").innerHTML="";
 $("answerFeedback").hidden=true;
 $("answerFeedback").innerHTML="";
 $("checkAnswer").disabled=answers[index]===null||checkedAnswers[index];
 $("checkAnswer").textContent=checkedAnswers[index]?"Answer checked":"Check answer";
 if(checkedAnswers[index])renderAnswerFeedback(question);
 if(question.type==="ordering") {
  renderOrderingOptions(question);
  $("prev").disabled=index===0;
  $("next").style.display=index===quiz.length-1?"none":"inline-block";
  $("submit").style.display=index===quiz.length-1?"inline-block":"none";
  updateAnsweredProgress();
  return;
 }
 question.options.forEach((option,i)=>{
  const button=document.createElement("button");
  button.className="option"+(answers[index]===option?" selected":"")+
   (checkedAnswers[index]&&option===question.a?" review-option-correct":"")+
   (checkedAnswers[index]&&answers[index]===option&&!isCorrectAnswer(question,answers[index])?" review-option-incorrect":"");
  button.disabled=checkedAnswers[index];
  button.innerHTML=`<span class="letter">${String.fromCharCode(65+i)}</span>${escapeHtml(option)}`;
  button.onclick=()=>{
   if(checkedAnswers[index])return;
   answers[index]=option;
   $("options").querySelectorAll(".option").forEach((answerButton,answerIndex)=>{
    answerButton.classList.toggle("selected",answerIndex===i);
   });
   updateAnsweredProgress();
  };
  $("options").appendChild(button);
 });
 $("prev").disabled=index===0;
 $("next").style.display=index===quiz.length-1?"none":"inline-block";
 $("submit").style.display=index===quiz.length-1?"inline-block":"none";
 updateAnsweredProgress();
}

function renderOrderingOptions(question,focusTarget=null) {
 const options=$("options");
 const hint=document.createElement("p");
 hint.className="ordering-hint";
 hint.textContent="Drag the grip to reorder, or use the arrow buttons.";
 const list=document.createElement("ol");
 list.className="ordering-options";
 list.setAttribute("aria-label","Rank from most senior to least senior");
 const order=Array.isArray(answers[index])?answers[index]:question.options;
 const isChecked=checkedAnswers[index];
 order.forEach((name,position)=>{
  const item=document.createElement("li");
  item.className="ordering-option";
  item.dataset.index=String(position);
  const grip=document.createElement("span");
  grip.className="ordering-grip";
  grip.draggable=!isChecked;
  grip.setAttribute("aria-hidden","true");
  grip.textContent="⠿";
  const number=document.createElement("span");
  number.className="ordering-number";
  number.textContent=String(position+1);
  const label=document.createElement("span");
  label.className="ordering-name";
  label.textContent=name;
  const controls=document.createElement("span");
  controls.className="ordering-controls";
  for(const [direction,text,disabled] of [
   ["up","Move up",position===0],
   ["down","Move down",position===order.length-1]
  ]) {
   const button=document.createElement("button");
   button.type="button";
   button.className="secondary ordering-move";
   button.textContent=direction==="up"?"↑":"↓";
   button.setAttribute("aria-label",`${text}: ${name}`);
   button.disabled=disabled||isChecked;
   button.dataset.focusTarget=`${direction}-${position}`;
   button.addEventListener("click",()=>{
    const updated=[...order];
    if(direction==="up") {
     [updated[position-1],updated[position]]=[updated[position],updated[position-1]];
    } else {
     [updated[position],updated[position+1]]=[updated[position+1],updated[position]];
    }
    answers[index]=updated;
    renderOrderingOptions(question,`${direction}-${direction==="up"?position-1:position+1}`);
    updateAnsweredProgress();
   });
   controls.appendChild(button);
  }
  item.append(grip,number,label,controls);
  item.addEventListener("dragstart",event=>{
   if(isChecked) {
    event.preventDefault();
    return;
   }
   event.dataTransfer.setData("text/plain",String(position));
   event.dataTransfer.effectAllowed="move";
   item.classList.add("is-dragging");
  });
  item.addEventListener("dragend",()=>item.classList.remove("is-dragging","drop-target"));
  item.addEventListener("dragenter",event=>{
   event.preventDefault();
   if(!item.classList.contains("is-dragging"))item.classList.add("drop-target");
  });
  item.addEventListener("dragleave",event=>{
   if(!item.contains(event.relatedTarget))item.classList.remove("drop-target");
  });
  item.addEventListener("dragover",event=>{
   event.preventDefault();
   event.dataTransfer.dropEffect="move";
  });
  item.addEventListener("drop",event=>{
   event.preventDefault();
   item.classList.remove("drop-target");
   if(isChecked)return;
   const from=Number(event.dataTransfer.getData("text/plain"));
   const to=Number(item.dataset.index);
   if(from===to||!Number.isInteger(from)||!Number.isInteger(to))return;
   const updated=[...order];
   const [moved]=updated.splice(from,1);
   updated.splice(to,0,moved);
   answers[index]=updated;
   renderOrderingOptions(question);
   updateAnsweredProgress();
  });
  list.appendChild(item);
 });
 options.replaceChildren(hint,list);
 if(focusTarget)options.querySelector(`[data-focus-target="${focusTarget}"]`)?.focus();
}

function renderAnswerFeedback(question) {
 const feedback=$("answerFeedback");
 const correct=isCorrectAnswer(question,answers[index]);
 feedback.className=`answer-feedback ${correct?"is-correct":"is-incorrect"}`;
 feedback.hidden=false;
 const correction=Array.isArray(question.a)
  ?" The correct order is shown below."
  :` The correct answer is ${escapeHtml(question.a)}.`;
 feedback.innerHTML=`<p><strong>${correct?"Correct!":"Not quite."}</strong>${correct?"":correction}</p>`+
  (Array.isArray(question.a)&&!correct?renderOrderedAnswer("Correct order",question.a):"")+
  (question.why?`<p class="answer-feedback-why">${escapeHtml(question.why)}</p>`:"");
}

function checkCurrentAnswer() {
 if(answers[index]===null||checkedAnswers[index])return;
 checkedAnswers[index]=true;
 $("checkAnswer").disabled=true;
 $("checkAnswer").textContent="Answer checked";
 renderAnswerFeedback(quiz[index]);
 if(quiz[index].type==="ordering")renderOrderingOptions(quiz[index]);
 else render();
}

function isCorrectAnswer(question,answer) {
 return answersEqual(question.a,answer);
}

function updateAnsweredProgress() {
 const answered=answers.filter(answer=>answer!==null).length;
 const percent=Math.round(answered/quiz.length*100);
 $("bar").style.width=percent+"%";
 $("quizProgress").setAttribute("aria-valuenow",String(percent));
 $("answeredCount").textContent=`${answered} of ${quiz.length} answered · ${percent}% complete`;
 $("checkAnswer").disabled=answers[index]===null||checkedAnswers[index];
}

function renderBreakdown() {
 const group=(key,order)=>{
  const groups={};
  quiz.forEach((question,i)=>{
   const value=key==="rank"?(question.rank||NO_RANK_LABEL):question[key];
   const summary=groups[value]||(groups[value]={a:0,c:0,seen:0,total:0});
   summary.a++;
   summary.seen++;
   summary.total++;
   if(isCorrectAnswer(question,answers[i]))summary.c++;
  });
  return (order||Object.keys(groups).sort()).filter(name=>groups[name]).map(name=>{
   const summary=groups[name];
   summary.pct=Math.round(summary.c/summary.a*100);
   const keyClass=summary.pct>=80?"g":summary.pct>=60?"a":"r";
   const header=`<div class="top"><span class="name">${escapeHtml(name)}</span><span class="pct t${keyClass}">${summary.pct}% correct</span></div><div class="bar"><div class="${keyClass}" style="width:${summary.pct}%"></div></div><div class="sub">${summary.c}/${summary.a} correct this quiz</div>`;
   return `<div class="prow">${header}</div>`;
  }).join("");
 };
 $("resRank").innerHTML=group("rank",rankOptions);
 $("resTopic").innerHTML=group("cat");
 showResultView("rank");
}

function showResultView(view) {
 const views=["rank","topic","review"];
 for(const name of views) {
  const active=name===view;
  $(`${name}Results`).hidden=!active;
  $(`show${name[0].toUpperCase()+name.slice(1)}`).classList.toggle("active",active);
  $(`show${name[0].toUpperCase()+name.slice(1)}`).setAttribute("aria-pressed",String(active));
 }
}

function renderReview() {
 const reviews=quiz.map((question,index)=>({question,index,isCorrect:isCorrectAnswer(question,answers[index])}))
  .filter(review=>!reviewIncorrectOnly||!review.isCorrect);
 $("reviewCount").textContent=reviewIncorrectOnly
  ?`Showing ${reviews.length} incorrect or unanswered question${reviews.length===1?"":"s"}`
  :`Showing all ${reviews.length} questions`;
 $("reviewList").innerHTML=reviews.map(({question,index,isCorrect})=>{
  const selectedAnswer=answers[index];
  if(question.type==="ordering") {
   const orderingReview=selectedAnswer===null
    ?'<p class="muted">Not answered</p>'
    :renderOrderedAnswer(isCorrect?"Your order · Correct":"Your order",selectedAnswer);
   return `<article class="review">
    <span class="tag">${escapeHtml(question.cat)}</span><span class="tag">${escapeHtml(question.rank||NO_RANK_LABEL)}</span>
    <p><strong>${index+1}. ${escapeHtml(question.q)}</strong></p>
    ${orderingReview}
    ${renderOrderedAnswer("Correct order",question.a)}
    ${question.why?`<p class="muted">${escapeHtml(question.why)}</p>`:""}
   </article>`;
  }
  const options=question.options.map((option,optionIndex)=>{
   const isCorrectOption=option===question.a;
   const isSelected=option===selectedAnswer;
   const resultClass=isCorrectOption?"review-option-correct":isSelected?"review-option-incorrect":"";
   const status=isSelected?(isCorrect?"Your answer · Correct":"Your answer"):isCorrectOption?"Correct answer":"";
   return `<button type="button" class="option review-option ${resultClass}" disabled><span class="letter">${String.fromCharCode(65+optionIndex)}</span>${escapeHtml(option)}${status?`<span class="review-option-status">${escapeHtml(status)}</span>`:""}</button>`;
  }).join("");
  return `<article class="review">
   <span class="tag">${escapeHtml(question.cat)}</span><span class="tag">${escapeHtml(question.rank||NO_RANK_LABEL)}</span>
   <p><strong>${index+1}. ${escapeHtml(question.q)}</strong></p>
   ${question.image?`<img class="pattern-diagram" src="${escapeHtml(question.image)}" alt="Pattern diagram shown in question">`:""}
   <div class="review-options">${options}</div>
   ${selectedAnswer===null?'<p class="muted">Not answered</p>':""}
   ${question.why?`<p class="muted">${escapeHtml(question.why)}</p>`:""}
  </article>`;
 }).join("");
}

async function submitQuiz() {
 if(submittingQuiz)return;
 submittingQuiz=true;
 $("submit").disabled=true;
 const correct=quiz.reduce((total,question,i)=>total+(isCorrectAnswer(question,answers[i])?1:0),0);
 const percent=Math.round(correct/quiz.length*100);
 const progress=loadProgress();
 progress.quizzes++;
 progress.best=Math.max(progress.best,percent);
 progress.last=percent;
 const historyId=globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`;
 const historyEntry={
  id:historyId,
  completedAt:new Date().toISOString(),
  course:quiz[0]?.course||selectedCourse||"Quiz",
  score:percent,
  correct,
  total:quiz.length,
  questions:quiz.map((question,i)=>({
   q:question.q,
   a:question.a,
   selected:answers[i],
   options:question.options,
   cat:question.cat,
   rank:question.rank,
   why:question.why||"",
   image:question.image||null
  }))
 };
 progress.history=[historyEntry,...progress.history].slice(0,window.QUIZ_HISTORY_LIMIT);
 localStorage.setItem("tkdProgress",JSON.stringify(progress));
 const questions=loadQ();
 quiz.forEach((question,i)=>{
  const key=questionKey(question);
  const result=questions[key]||(questions[key]={a:0,c:0});
  result.a++;
  if(isCorrectAnswer(question,answers[i]))result.c++;
 });
 localStorage.setItem("tkdQ",JSON.stringify(questions));
 renderBreakdown();
 $("quiz").style.display="none";
 $("results").style.display="block";
 document.body.classList.remove("quiz-active");
 $("score").textContent=percent+"%";
 $("rightCount").textContent=`${correct}/${quiz.length}`;
 $("wrongCount").textContent=quiz.length-correct;
 $("resultMessage").textContent=percent>=90?"Excellent work — keep the recall sharp.":percent>=70?"Good progress. Review the missed answers and try again.":"Good practice. Focus on the missed terminology and theory, then retest.";
 renderReview();
 $("retryWrong").disabled=correct===quiz.length;
 window.scrollTo(0,0);
 try {
  await window.saveProgressToCloud();
 } finally {
  submittingQuiz=false;
  $("submit").disabled=false;
 }
}

$("prev").onclick=()=>{index--;render()};
$("next").onclick=()=>{index++;render()};
$("checkAnswer").onclick=checkCurrentAnswer;
$("submit").onclick=submitQuiz;
$("showRank").onclick=()=>showResultView("rank");
$("showTopic").onclick=()=>showResultView("topic");
$("showReview").onclick=()=>showResultView("review");
$("reviewAll").onclick=()=>{
 reviewIncorrectOnly=false;
 $("reviewAll").classList.add("active");
 $("reviewAll").setAttribute("aria-pressed","true");
 $("reviewIncorrect").classList.remove("active");
 $("reviewIncorrect").setAttribute("aria-pressed","false");
 renderReview();
};
$("reviewIncorrect").onclick=()=>{
 reviewIncorrectOnly=true;
 $("reviewIncorrect").classList.add("active");
 $("reviewIncorrect").setAttribute("aria-pressed","true");
 $("reviewAll").classList.remove("active");
 $("reviewAll").setAttribute("aria-pressed","false");
 renderReview();
};
$("start").onclick=()=>start();
$("newQuiz").onclick=()=>{
 $("results").style.display="none";
 $("setup").style.display="block";
 $("learnHomePanel").hidden=false;
 document.body.classList.remove("quiz-active");
 window.scrollTo(0,0);
};
$("retryWrong").onclick=()=>{
 const wrong=quiz.filter((question,i)=>!isCorrectAnswer(question,answers[i]));
 start(wrong);
};
updateSetup();

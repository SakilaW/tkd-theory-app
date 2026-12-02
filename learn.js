const PATTERN_LEARN_DETAILS=[
 {pattern:"Chon-Ji",returnFoot:"Left",meaning:"The name means “Heaven and Earth.” It symbolizes creation or the beginning of human history, so it is the first pattern taught to beginners. Its two similar halves represent Heaven and Earth."},
 {pattern:"Dan-Gun",returnFoot:"Left",meaning:"Named for Dan-Gun, the legendary founder of Korea, traditionally said to have founded the country in 2333 BCE."},
 {pattern:"Do-San",returnFoot:"Right",meaning:"Do-San was the pen name of patriot Ahn Chang-Ho (1878–1938). Its 24 movements represent his life-long work for education in Korea and Korean independence."},
 {pattern:"Won-Hyo",returnFoot:"Right",meaning:"Named for the noted monk Won-Hyo, who introduced Buddhism to the Silla Dynasty in 686 CE."},
 {pattern:"Yul-Gok",returnFoot:"Left",meaning:"Yul-Gok was the pen name of philosopher and scholar Yi-I (1536–1584), known as the “Confucius of Korea.” Its 38 movements refer to his birthplace at 38° latitude, and the diagram represents a scholar."},
 {pattern:"Joong-Gun",returnFoot:"Left",meaning:"Named for patriot Ahn Joong-Gun, who assassinated Japanese governor-general Hiro-Bumi Ito, a leading figure in the Korea-Japan merger. The 32 movements represent Ahn’s age when he was executed at Lui-Shung prison in 1910."},
 {pattern:"Toi-Gye",returnFoot:"Right",meaning:"Toi-Gye was the pen name of 16th-century scholar Yi Hwang, an authority on neo-Confucianism. Its 37 movements refer to his birthplace at 37° latitude, and the diagram represents a scholar."},
 {pattern:"Hwa-Rang",returnFoot:"Right",meaning:"Named for the Hwa-Rang youth group, which began in the Silla Dynasty in the early 7th century. The 29 movements refer to the 29th Infantry Division, where Taekwon-Do developed into maturity."},
 {pattern:"Choong-Moo",returnFoot:"Left",meaning:"Named for Admiral Yi Soon-Sin of the Lee Dynasty, who was reputed to have invented the armoured Kobukson ship in 1592, a precursor to the modern submarine. The final left-hand attack symbolizes his death and unrealized potential, constrained by loyalty to the king."}
];

const BELT_RANK_MARKS={
 "White belt":"white",
 "Yellow stripe":"yellow-stripe",
 "Yellow belt":"yellow",
 "Green stripe":"green-stripe",
 "Green belt":"green",
 "Blue stripe":"blue-stripe",
 "Blue belt":"blue",
 "Red stripe":"red-stripe",
 "Red belt":"red",
 "Black stripe":"black-stripe"
};

function beltRankClass(rank) {
 const markerClass=BELT_RANK_MARKS[rank];
 if(!markerClass)throw new Error(`Missing belt marker for ${rank}.`);
 return markerClass;
}

function renderBeltRank(rank) {
 const markerClass=beltRankClass(rank);
 return `<span class="learn-belt-rank learn-belt-${markerClass}"><span class="belt-marker" aria-hidden="true"></span>${escapeHtml(rank)}</span>`;
}

function getPatternMovementCount(pattern) {
 const movementQuestion=all.find(question=>
  question.cat==="Patterns"&&question.q===`How many movements are in ${pattern} Tul?`
 );
 if(!movementQuestion)throw new Error(`Missing movement count for ${pattern}.`);
 return movementQuestion.a;
}

function renderPatterns() {
 const diagrams=all.filter(question=>question.cat==="Patterns"&&question.type==="diagram");
 const patterns=diagrams.map(question=>{
  const details=PATTERN_LEARN_DETAILS.find(pattern=>pattern.pattern===question.a);
  if(!details)throw new Error(`Missing learning details for ${question.a}.`);
  if(!question.image)throw new Error(`Missing diagram for ${question.a}.`);
  return `<article class="learn-pattern">
   <img class="learn-pattern-image" src="${escapeHtml(question.image)}" alt="${escapeHtml(question.a)} pattern diagram">
   <div class="learn-pattern-content">
    <div class="learn-pattern-heading"><h3>${escapeHtml(question.a)}</h3>${renderBeltRank(question.rank)}</div>
    <dl class="pattern-facts">
     <div><dt>Movements</dt><dd>${escapeHtml(getPatternMovementCount(question.a))}</dd></div>
     <div><dt>Return foot</dt><dd>${escapeHtml(details.returnFoot)}</dd></div>
    </dl>
    <p>${escapeHtml(details.meaning)}</p>
   </div>
  </article>`;
 }).join("");
 document.getElementById("patternList").innerHTML=patterns;
}

function renderBeltMeanings() {
 const meanings=all.filter(question=>question.cat==="Belt colours");
 document.getElementById("beltMeaningList").innerHTML=meanings.map(question=>`
  <article class="belt-meaning belt-meaning-${beltRankClass(question.rank)}">
   ${renderBeltRank(question.rank)}
   <p>${escapeHtml(question.a)}</p>
  </article>
 `).join("");
}

function renderGlobalPersonnel() {
 document.getElementById("globalCommitteeList").innerHTML=GLOBAL_COMMITTEES.map(committee=>{
  const person=committee.chair||committee.lead;
  const label=committee.chair
   ?committee.chair.role||"Chair"
   :committee.lead
    ?"Listed first (chair role not specified)"
    :"Chair";
  const leadership=person
   ?`<div class="global-committee-lead"><span class="global-committee-label">${escapeHtml(label)}</span><strong>${escapeHtml(person.name)}</strong><span>${escapeHtml(person.country)}</span></div>`
   :`<div class="global-committee-lead"><span class="global-committee-label">${escapeHtml(label)}</span><strong>${committee.pending?"Pending":"Not listed"}</strong></div>`;
  const members=committee.members.length
   ?`<h4>Members</h4><ul class="global-personnel-list">${committee.members.map(member=>`<li><span class="global-personnel-name">${escapeHtml(member.name)}</span><span class="global-personnel-country">${escapeHtml(member.country)}</span></li>`).join("")}</ul>`
   :`<p class="global-committee-empty">No members are listed on the ITF page.</p>`;
  return `<article class="global-committee"><h3>${escapeHtml(committee.name)}</h3>${leadership}${members}</article>`;
 }).join("");
}

renderPatterns();
renderBeltMeanings();
renderGlobalPersonnel();

const PATTERN_LEARN_DETAILS=[
 {pattern:"Chon-Ji",returnFoot:"Left",meaning:"Chon-Ji means literally “the Heaven the Earth”. It is, in the Orient, interpreted as the creation of the world or the beginning of human history, therefore, it is the initial pattern played by the beginner. This pattern consists of two similar parts; one to represent the Heaven and the other the Earth."},
 {pattern:"Dan-Gun",returnFoot:"Left",meaning:"Dan-Gun is named after the holy Dan-Gun, the legendary founder of Korea in the year of 2,333 B.C."},
 {pattern:"Do-San",returnFoot:"Right",meaning:"Do-San is the pseudonym of the patriot Ahn Chang-Ho (1878 – 1938). The 24 movements represent his entire life which he devoted to furthering education in Korea and its independence movement."},
 {pattern:"Won-Hyo",returnFoot:"Right",meaning:"Won-Hyo was the noted monk who introduced Buddhism to the Silla Dynasty in the year of 686 A.D."},
 {pattern:"Yul-Gok",returnFoot:"Left",meaning:"Yul-Gok is the pseudonym of a great philosopher and scholar Yi-I (1536 – 1584) nicknamed the “Confucius of Korea”. The 38 movements of this pattern refer to his birthplace on 38° latitude and the pattern diagram represents “scholar”."},
 {pattern:"Joong-Gun",returnFoot:"Left",meaning:"Joong-Gun is named after the patriot Ahn Joong-Gun who assassinated Hiro-Bumi Ito, the first Japanese governor-general of Korea, known as the man who played the leading part in the Korea-Japan merger. There are 32 movements in this pattern to represent Mr Ahn’s age when he was executed at Lui-Shung prison (1910)."},
 {pattern:"Toi-Gye",returnFoot:"Right",meaning:"Toi-Gye is the pen name of the noted scholar Yi Hwang (16th century), an authority on neo-Confucianism. The 37 movements of the pattern refer to his birthplace on 37° latitude, the pattern diagram represents “scholar”."},
 {pattern:"Hwa-Rang",returnFoot:"Right",meaning:"Hwa-Rang is named after the Hwa-Rang youth group which originated in the Silla Dynasty in the early 7th century. The 29 movements refer to the 29th Infantry Division, where Taekwon-Do developed into maturity."},
 {pattern:"Choong-Moo",returnFoot:"Left",meaning:"Chong-Moo was the name given to the great Admiral Yi Soon-Sin of the Lee Dynasty. He was reputed to have invented the first armoured battleship (Kobukson) in 1592, which is said to be the precursor of the present day submarine. The reason why this pattern ends with a left hand attack is to symbolise his regrettable death, having no chance to show his unrestrained potentiality checked by the forced reservation of his loyalty to the king."}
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

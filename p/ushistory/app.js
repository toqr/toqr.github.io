(function(){
  "use strict";
  const D = window;
  const legacy = D.US_HISTORY || {periods:[],events:[],figures:[],documents:[],sources:[]};
  const periods = (D.US_HISTORY_PERIODS || []).map(p => ({
    id:p[0],name:p[1],start:p[2],end:p[3],part:p[4],overview:p[5],
    politics:p[6],economy:p[7],social:p[8],people:p[9],events:p[10],documents:p[11],
    controversies:p[12],consequence:p[13]
  }));
  const events = D.US_HISTORY_EVENTS || [];
  const figures = D.US_HISTORY_FIGURES || [];
  const legislation = D.US_HISTORY_LEGISLATION || [];
  const conflicts = D.US_HISTORY_CONFLICTS || [];
  const documents = D.US_HISTORY_DOCUMENTS || [];
  const deep = D.US_HISTORY_DEEP || {events:{},figures:{},conflicts:{},debates:[]};

  function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);}
  function century(date){
    const s=String(date);
    if (/Before|^c\./i.test(s)) return "Pre-1500";
    const m=s.match(/\d{4}/); if(!m)return "Unspecified";
    const y=Number(m[0]); if(y<1500)return "Pre-1500";if(y<1600)return "16th century";if(y<1700)return "17th century";if(y<1800)return "18th century";if(y<1900)return "19th century";if(y<2000)return "20th century";return "21st century";
  }
  function decade(date){
    const m=String(date).match(/\d{4}/); return m?`${Math.floor(Number(m[0])/10)*10}s`:"Unspecified";
  }
  function recordView(type,title,id){
    let seen=[];try{seen=JSON.parse(localStorage.getItem("ushistory-recent")||"[]")}catch(e){seen=[]}
    seen=seen.filter(x=>x.id!==id);seen.unshift({type,title,id});seen=seen.slice(0,8);
    try{localStorage.setItem("ushistory-recent",JSON.stringify(seen))}catch(e){}
    renderRecent();
  }

  function expandedEventText(e,de,period){
    const participants=(e.participants||[]).filter(Boolean).join(", ");
    return [
      `${e.name} occurred in ${e.location} on or around ${e.date}. In established chronological terms, ${e.description}`,
      `The preceding conditions included ${e.background} The event belongs to the ${e.period} period, whose major political setting is ${period?period.politics:"part of the wider American political system"}.`,
      `Key participants included ${participants||"officials, communities, military forces, and institutions associated with the event"}; their actions reflected differing goals of authority, security, liberty, profit, or survival. Economic circumstances were ${period?period.economy:"shaped by the economy of the period"}.`,
      `Immediately, ${e.immediate} Socially, ${period?period.social:"effects differed across race, class, gender, region, and citizenship"}.`,
      `Long-term, ${e.significance} ${de.debate}`,
      `This interpretation distinguishes documented chronology from causal explanation. Exact source-by-source verification remains important, particularly for casualty counts, motives, and contemporary effects.`
    ].join(" ");
  }

  function renderPeriods(){
    const grid=document.getElementById("periodGrid");
    grid.innerHTML=periods.map(p=>`<article class="period" id="period-${esc(p.id)}">
      <div class="years">${esc(p.start)}–${esc(p.end)}</div><h3>${esc(p.name)}</h3>
      <p>${esc(p.overview)}</p><details><summary>Political, economic, and social context</summary>
      <p><strong>Politics:</strong> ${esc(p.politics)}</p><p><strong>Economy:</strong> ${esc(p.economy)}</p>
      <p><strong>Social:</strong> ${esc(p.social)}</p><p><strong>Controversy:</strong> ${esc(p.controversies)}</p>
      <p><strong>Long-term consequence:</strong> ${esc(p.consequence)}</p></details>
    </article>`).join("");
    document.getElementById("periodCount").textContent=periods.length;
  }

  function renderTimeline(){
    const centurySel=document.getElementById("centuryFilter");
    const periodSel=document.getElementById("periodFilter");
    const categorySel=document.getElementById("categoryFilter");
    [...new Set(events.map(e=>century(e.date)))].sort().forEach(v=>centurySel.add(new Option(v,v)));
    [...new Set(events.map(e=>e.period).filter(Boolean))].sort().forEach(v=>periodSel.add(new Option(v,v)));
    [...new Set(events.map(e=>e.category||"Event").filter(Boolean))].sort().forEach(v=>categorySel.add(new Option(v,v)));
    const filter=()=>{
      const query=(document.getElementById("globalSearch").value||"").trim().toLowerCase();
      const filtered=events.filter(e=>
        (!centurySel.value||century(e.date)==centurySel.value)&&
        (!periodSel.value||e.period==periodSel.value)&&
        (!categorySel.value||(e.category||"Event")==categorySel.value)&&
        (!query||JSON.stringify(e).toLowerCase().includes(query))
      );
      document.getElementById("timelineCount").textContent=`${filtered.length} of ${events.length} timeline entries`;
      document.getElementById("timelineList").innerHTML=filtered.slice(0,500).map(e=>{
        const de=deep.events[e.id];
        const period=periods.find(p=>p.name===e.period||p.part===e.period||p.name.toLowerCase().includes(String(e.period).toLowerCase()));
        const relationships=(de&&de.relations||[]).map(id=>`<button class="relationship-link" data-target="${esc(id)}">${esc(id.replace(/^(legacy-)/,""))}</button>`).join("");
        return `
        <article class="timeline-entry" id="event-${esc(e.id)}">
          <div class="timeline-date">${esc(e.date)}<br><span class="badge">${esc(decade(e.date))}</span></div>
          <div><h3><button class="entry-link" data-type="Event" data-id="${esc(e.id)}" data-title="${esc(e.name)}">${esc(e.name)}</button></h3>
          <div class="timeline-meta"><span class="badge">${esc(e.period)}</span><span class="badge">${esc(e.category||"Event")}</span><span class="badge">${esc(e.location)}</span></div>
          <p>${esc(e.description)}</p><p><strong>Background:</strong> ${esc(e.background)}</p>
          <p><strong>Immediate consequence:</strong> ${esc(e.immediate)}</p><p><strong>Long-term significance:</strong> ${esc(e.significance)}</p>
          ${de?`<details class="deep-entry"><summary>Expanded historical explanation</summary>
            <p>${esc(expandedEventText(e,de,period))}</p>
            ${relationships?`<p><strong>Connections:</strong> ${relationships}</p>`:""}
          </details>`:""}
          <p class="timeline-meta"><strong>Verification:</strong> ${esc(e.verificationStatus)} · ${e.source?`<a href="${esc(e.source)}" target="_blank" rel="noopener">Institutional reference</a>`:"No external source link"}</p>
          </div></article>`;
      }).join("")||'<p>No entries match this combination.</p>';
      bindEntryLinks();
      bindRelationshipLinks();
    };
    [centurySel,periodSel,categorySel].forEach(x=>x.addEventListener("change",filter));
    document.getElementById("globalSearch").addEventListener("input",filter);
    filter();
  }

  function bindEntryLinks(){
    document.querySelectorAll(".entry-link").forEach(button=>button.addEventListener("click",()=>{
      recordView(button.dataset.type,button.dataset.title,button.dataset.id);
    }));
  }

  function bindRelationshipLinks(){
    document.querySelectorAll(".relationship-link").forEach(button=>button.addEventListener("click",()=>{
      const target=document.getElementById("event-"+button.dataset.target);
      if(target){target.scrollIntoView({behavior:"smooth",block:"center"});target.classList.add("relationship-highlight");setTimeout(()=>target.classList.remove("relationship-highlight"),1800);}
    }));
  }

  function renderFigures(){
    const grid=document.getElementById("figureGrid");
    const render=()=>{
      const query=(document.getElementById("figureSearch").value||"").trim().toLowerCase();
      const global=(document.getElementById("globalSearch").value||"").trim().toLowerCase();
      const filtered=figures.filter(f=>!query&&!global||(!query||JSON.stringify(f).toLowerCase().includes(query))&&(!global||JSON.stringify(f).toLowerCase().includes(global)));
      grid.innerHTML=filtered.map(f=>`<article class="figure" id="figure-${esc(f.id)}">
        <h3><button class="entry-link" data-type="Figure" data-id="${esc(f.id)}" data-title="${esc(f.name)}">${esc(f.name)}</button></h3>
        <div class="dates">${esc(f.birth)}–${esc(f.death||"present")}</div>
        <p><strong>${esc(f.period)}</strong> · ${esc(f.affiliation||"No political affiliation")}</p>
        <p><strong>Role:</strong> ${esc(f.role)}</p><p><strong>Accomplishments:</strong> ${esc(f.accomplishments||f.biography)}</p>
        <p><strong>Controversies:</strong> ${esc(f.controversies||"Noted interpretation or context may require external verification.")}</p>
        <p><strong>Historical influence:</strong> ${esc(f.influence||"Influence requires additional source review.")}</p>
        ${deep.figures[f.name]?`<details class="deep-entry"><summary>Expanded biography</summary><p>${esc(deep.figures[f.name])}</p></details>`:""}
        <p class="timeline-meta">${esc(f.location||"Multiple locations")} · ${esc(f.verificationStatus)}</p>
      </article>`).join("")||"<p>No figures match.</p>";
      bindEntryLinks();
    };
    document.getElementById("figureSearch").addEventListener("input",render);
    document.getElementById("globalSearch").addEventListener("input",render);
    render();
    document.getElementById("figureCount").textContent=figures.length;
    document.getElementById("figureNotice").textContent=`${figures.length} structured figures: politicians, commanders, activists, jurists, scientists, inventors, writers, businesspeople, athletes, and cultural figures. All biography fields should be externally source-checked before high-stakes use.`;
  }

  function renderLegislation(){
    const el=document.getElementById("legislationList");
    const render=()=>{
      const q=document.getElementById("legislationSearch").value.trim().toLowerCase();
      const rows=legislation.filter(l=>!q||JSON.stringify(l).toLowerCase().includes(q)).slice(0,200);
      el.innerHTML=rows.map(l=>`<article class="mini-record" id="legislation-${esc(l.id)}"><h3><button class="entry-link" data-type="Legislation" data-id="${esc(l.id)}" data-title="${esc(l.name)}">${esc(l.name)}</button></h3>
        <p class="timeline-meta">${esc(l.date)} · ${esc(l.type)} · ${esc(l.status)}</p><p>${esc(l.description)}</p>
        <p><strong>Context:</strong> ${esc(l.context)} <strong>Consequences:</strong> ${esc(l.consequence)}</p>
        <p class="timeline-meta">${esc(l.verification)}</p></article>`).join("")||"<p>No entries match.</p>";
      bindEntryLinks();
    };
    document.getElementById("legislationSearch").addEventListener("input",render);render();
  }

  function renderConflicts(){
    const el=document.getElementById("conflictList");
    const render=()=>{
      const q=document.getElementById("conflictSearch").value.trim().toLowerCase();
      const rows=conflicts.filter(c=>!q||JSON.stringify(c).toLowerCase().includes(q)).slice(0,200);
      el.innerHTML=rows.map(c=>`<article class="mini-record" id="conflict-${esc(c.id)}"><h3><button class="entry-link" data-type="Conflict" data-id="${esc(c.id)}" data-title="${esc(c.name)}">${esc(c.name)}</button></h3>
        <p class="timeline-meta">${esc(c.date)} · ${esc(c.type)} · ${esc(c.location)}</p>
        <p><strong>Belligerents:</strong> ${esc(c.belligerents)} <strong>Outcome:</strong> ${esc(c.outcome)}</p>
        <p><strong>Cause:</strong> ${esc(c.cause)} <strong>Consequence:</strong> ${esc(c.consequence)}</p>
        ${deep.conflicts[c.id]?`<details class="deep-entry"><summary>Campaign and civilian consequences</summary><p>${esc(deep.conflicts[c.id])}</p></details>`:""}
        <p class="timeline-meta">${esc(c.verificationStatus)}</p></article>`).join("")||"<p>No conflicts match.</p>";
      bindEntryLinks();
    };
    document.getElementById("conflictSearch").addEventListener("input",render);render();
  }

  function renderDocuments(){
    document.getElementById("docGrid").innerHTML=documents.map(d=>`<article class="doc" id="document-${esc(d.id)}"><h3><button class="entry-link" data-type="Document" data-id="${esc(d.id)}" data-title="${esc(d.title)}">${esc(d.title)}</button></h3>
      <p class="timeline-meta">${esc(d.date)} · ${esc(d.type)} · ${esc(d.author)}</p><p>${esc(d.description)}</p>
      <p><strong>Context:</strong> ${esc(d.context)}</p><p class="timeline-meta">${esc(d.verificationStatus)}</p>
      ${d.source?`<p><a href="${esc(d.source)}" target="_blank" rel="noopener">Official or institutional reference</a></p>`:""}
    </article>`).join("");
  }

  function renderSources(){
    const sources=legacy.sources||[];
    document.getElementById("sourceGrid").innerHTML=sources.map(s=>`<div class="source"><strong>${esc(s[0])}</strong> — ${esc(s[1])}<br><span>${esc(s[2])}</span> · <a href="${esc(s[3])}" target="_blank" rel="noopener">${esc(s[3])}</a></div>`).join("");
    document.getElementById("sourceCount").textContent=sources.length;
    document.getElementById("sourceCountText").textContent=`${sources.length} source-reference records are inventoried. They were not all independently accessed.`;
  }

  function renderComparison(){
    const a=document.getElementById("periodA"),b=document.getElementById("periodB");
    periods.forEach(p=>{a.add(new Option(p.name,p.id));b.add(new Option(p.name,p.id));});
    a.value=periods[0]?.id;b.value=periods.at(-1)?.id;
    const render=()=>{
      const pa=periods.find(p=>p.id===a.value)||periods[0],pb=periods.find(p=>p.id===b.value)||periods.at(-1);
      document.getElementById("periodComparison").innerHTML=[pa,pb].map(p=>`<article class="card"><h3>${esc(p.name)}</h3><p>${esc(p.overview)}</p>
        <p><strong>Politics:</strong> ${esc(p.politics)}</p><p><strong>Economy:</strong> ${esc(p.economy)}</p>
        <p><strong>Social change:</strong> ${esc(p.social)}</p><p><strong>Controversy:</strong> ${esc(p.controversies)}</p>
        <p><strong>Consequence:</strong> ${esc(p.consequence)}</p></article>`).join("");
    };
    a.addEventListener("change",render);b.addEventListener("change",render);render();
  }

  function renderVisualizations(){
    const presidents=figures.filter(f=>/president/i.test(f.role||"")||/president/i.test(f.accomplishments||""));
    document.getElementById("presidentTimeline").innerHTML=presidents.slice(0,35).map(f=>`<span class="timeline-pill">${esc(f.name)} <small>${esc(f.birth)}–${esc(f.death||"present")}</small></span>`).join("");
    const counts={};
    conflicts.forEach(c=>{const p=String(c.date).match(/\d{4}/);if(p){const y=Number(p[0]);const cyr=y<1800?"18th":y<1900?"19th":y<2000?"20th":"21st";counts[cyr]=(counts[cyr]||0)+1;}});
    document.getElementById("warChart").innerHTML=Object.entries(counts).map(([k,v])=>`<div class="bar-row"><span>${esc(k)} century</span><div class="bar"><i style="width:${Math.min(100,v/Math.max(...Object.values(counts))*100)}%"></i></div><b>${v}</b></div>`).join("");
    document.getElementById("populationChart").innerHTML=[["1790","Illustrative only"],["1860","Illustrative only"],["1900","Illustrative only"],["1950","Illustrative only"],["2000","Illustrative only"],["2020","Illustrative only"]].map((x,i)=>`<div class="bar-row"><span>${x[0]}</span><div class="bar"><i style="width:${18+i*14}%"></i></div><b>Verify census</b></div>`).join("");
    document.getElementById("partyChart").innerHTML=["Federalists","Democratic-Republicans","Democrats & Whigs","Democrats & Republicans","Realigned Democratic/Republican coalitions"].map((x,i)=>`<span class="timeline-pill">${esc(x)}</span>`).join("");
    document.getElementById("territoryTimeline").innerHTML=["1783 Independence","1803 Louisiana Purchase","1845 Texas annexation","1848 Mexican Cession","1867 Alaska purchase","1898 overseas acquisitions"].map(x=>`<span class="timeline-pill">${esc(x)}</span>`).join("");
    document.getElementById("economicTimeline").innerHTML=["Colonial and plantation economy","Market revolution","Industrialization","Regulated capitalism","Consumer mass economy","Financialized digital economy"].map(x=>`<span class="timeline-pill">${esc(x)}</span>`).join("");
  }

  function renderDebates(){
    const grid=document.getElementById("debateGrid");
    if(!grid)return;
    grid.innerHTML=deep.debates.map(d=>`<article class="analysis"><h3>${esc(d.title)}</h3>
      <p><strong>Established facts:</strong> ${esc(d.fact)}</p>
      <p><strong>Competing interpretations:</strong> ${esc(d.interpretations)}</p></article>`).join("");
  }

  function renderRecent(){
    let seen=[];try{seen=JSON.parse(localStorage.getItem("ushistory-recent")||"[]")}catch(e){}
    document.getElementById("recentList").innerHTML=seen.length?seen.map(x=>`<span class="chip recent-chip">${esc(x.type)}: ${esc(x.title)}</span>`).join(""):"<span class=\"chip\">No entries viewed yet</span>";
  }

  function globalSearch(){
    const input=document.getElementById("globalSearch"), clear=document.getElementById("clearTop");
    clear.addEventListener("click",()=>{input.value="";input.dispatchEvent(new Event("input"));clear.hidden=true;input.focus();});
    input.addEventListener("input",()=>clear.hidden=!input.value);
  }

  document.getElementById("top").addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));
  renderPeriods();renderTimeline();renderFigures();renderLegislation();renderConflicts();renderDocuments();renderSources();
  renderComparison();renderVisualizations();renderDebates();renderRecent();globalSearch();
  bindEntryLinks();
  document.getElementById("eventCount").textContent=events.length;
})();

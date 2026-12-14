(() => {
  "use strict";
  const conflicts = window.US_MILITARY_CONFLICTS || [];
  const engagements = window.US_MILITARY_ENGAGEMENTS || [];
  const figures = window.US_MILITARY_FIGURES || [];
  const unresolvedFigures = window.US_MILITARY_UNRESOLVED_FIGURES || [];
  const institutions = window.US_MILITARY_INSTITUTIONS || [];
  const warPowers = window.US_MILITARY_WAR_POWERS || [];
  const sources = window.US_MILITARY_SOURCES || [];
  const existingConflicts = window.US_HISTORY_CONFLICTS || [];
  const events = window.US_HISTORY_EVENTS || [];
  const people = window.US_HISTORY_FIGURES || [];
  const documents = window.US_HISTORY_DOCUMENTS || [];
  const laws = window.US_HISTORY_LEGISLATION || [];
  const presidents = window.US_PRESIDENTS || [];
  const parties = window.US_PARTY_HISTORY || [];
  const constitution = window.US_CONSTITUTION || [];
  const congressSessions = window.US_CONGRESSIONAL_SESSIONS || [];
  const congressionalConflicts = window.US_CONGRESSIONAL_CONFLICTS || [];
  const judicialCases = window.US_SUPREME_CASES || [];
  const locations = (window.US_HISTORY_LOCATIONS || []).map(row => ({
    id:row[0],name:row[1],state:row[4],period:row[5],explanation:row[6]
  }));
  const conflictById = new Map(conflicts.map(item => [item.id,item]));
  const engagementById = new Map(engagements.map(item => [item.id,item]));
  const sourceById = new Map(sources.map(item => [item.id,item]));
  const presidentById = new Map(presidents.map(item => [item.id,item]));
  const partyById = new Map(parties.map(item => [item.id,item]));
  const constitutionById = new Map(constitution.map(item => [item.id,item]));
  const legislationById = new Map(laws.map(item => [item.id,item]));
  const courtCaseById = new Map(judicialCases.map(item => [item.id,item]));
  const eventById = new Map(events.map(item => [item.id,item]));
  const figureById = new Map(people.map(item => [item.id,item]));
  const documentById = new Map(documents.map(item => [item.id,item]));
  const $ = id => document.getElementById(id);
  const unique = values => [...new Set(values.filter(Boolean))];
  const el = (tag, value, className) => {
    const element = document.createElement(tag);
    if (value !== undefined && value !== null) element.textContent = String(value);
    if (className) element.className = className;
    return element;
  };
  const addLink = (container, href, text, title = "") => {
    const link = el("a", text);
    link.href = href;
    if (title) link.title = title;
    container.append(link);
    return link;
  };
  const addOption = (select, value, label) => {
    const option = el("option", label);
    option.value = value;
    select.append(option);
  };
  const yearRange = conflict => conflict.endYear === null
    ? `${conflict.startYear}–present (current status unverified)`
    : conflict.startYear === conflict.endYear ? String(conflict.startYear) : `${conflict.startYear}–${conflict.endYear}`;
  const eraFor = year => year < 1775 ? "Colonial conflicts" :
    year < 1800 ? "Revolution and founding" :
    year < 1846 ? "Early republic and expansion" :
    year < 1898 ? "Civil War and continental expansion" :
    year < 1917 ? "Overseas expansion and interventions" :
    year < 1945 ? "World wars" :
    year < 1990 ? "Cold War" :
    year < 2001 ? "Post-Cold War" : "Twenty-first century";
  const outcomeCategory = record => {
    const text = `${record.outcome} ${record.consequences}`.toLowerCase();
    if (/independence|found|republic|nation/.test(text)) return "Independence and state formation";
    if (/armistice|ceasefire|peace|treaty|stalemate/.test(text)) return "Armistice or negotiated settlement";
    if (/territor|acqui|cession|removal|dispossession/.test(text)) return "Territorial change or dispossession";
    if (/union|emancipat|slavery/.test(text)) return "Union, emancipation, and civil conflict";
    if (/withdraw|ended|expelled|defeat|victory|surrender/.test(text)) return "Military outcome or withdrawal";
    return "Mixed, contested, or ongoing effects";
  };
  const typeNames = {
    "declared war":"Declared war",
    "undeclared conflict":"Undeclared conflict",
    "civil war":"Civil war",
    "colonial conflict":"Colonial conflict",
    "colonial war":"Colonial war",
    "military intervention":"Military intervention",
    "peace enforcement and intervention":"Peace enforcement / intervention",
    "congressionally authorized use of force":"Congress-authorized use of force",
    "military assistance and deterrence":"Military assistance / deterrence"
  };
  function populateSelect(id, values, placeholder) {
    const select = $(id);
    if (placeholder) select.options[0].textContent = placeholder;
    values.forEach(value => addOption(select,value,value));
  }
  function populateConflictSelect(id) {
    const select=$(id);
    select.options[0].textContent="All conflicts";
    conflicts.slice().sort((a,b)=>a.startYear-b.startYear).forEach(item=>addOption(select,item.id,item.name));
  }
  populateSelect("conflict-era",unique(conflicts.map(item=>eraFor(item.startYear))).sort(),"All eras");
  populateSelect("conflict-type",unique(conflicts.map(item=>item.classification)).sort(),"All classifications");
  populateSelect("conflict-status",unique(conflicts.map(item=>item.status)).sort(),"All statuses");
  populateSelect("conflict-outcome",unique(conflicts.map(outcomeCategory)).sort(),"All outcomes");
  populateSelect("engagement-type",unique(engagements.map(item=>item.kind)).sort(),"All types");
  populateConflictSelect("engagement-conflict");
  populateConflictSelect("figure-conflict");
  for (const id of ["compare-conflict-a","compare-conflict-b","sim-conflict-a","sim-conflict-b"]) {
    const select = $(id);
    conflicts.slice().sort((a,b)=>a.startYear-b.startYear).forEach(item=>addOption(select,item.id,`${item.startYear} · ${item.name}`));
  }
  $("compare-conflict-a").value = conflicts.some(item=>item.id==="american-revolution") ? "american-revolution" : conflicts[0]?.id || "";
  $("compare-conflict-b").value = conflicts.some(item=>item.id==="world-war-ii") ? "world-war-ii" : conflicts.at(-1)?.id || "";
  $("sim-conflict-a").value = $("compare-conflict-a").value;
  $("sim-conflict-b").value = $("compare-conflict-b").value;

  function sourceLinks(ids) {
    const wrap = el("div",undefined,"source-links");
    unique(ids || []).forEach(id=>{
      const source=sourceById.get(id);
      if (!source) return;
      const link=addLink(wrap,source.url,source.institution,source.verificationStatus);
      link.target="_blank";
      link.rel="noopener noreferrer";
    });
    return wrap;
  }
  function relationsForConflict(record) {
    const wrap=el("div",undefined,"cross-links");
    (record.administrations || []).forEach(id=>{
      const person=presidentById.get(id);
      if(person) addLink(wrap,"presidents.html#presidents",person.name);
    });
    (record.relatedPartyIds || []).forEach(id=>{
      const party=partyById.get(id);
      if(party)addLink(wrap,"presidents.html#parties",party.name);
    });
    (record.relatedCongressNumbers || []).slice(0,8).forEach(number=>{
      const session=congressSessions.find(item=>item.number===number);
      if(session) addLink(wrap,"congress.html#sessions",`${number}${number===1?"st":number===2?"nd":number===3?"rd":"th"} Congress`);
    });
    (record.relatedLegislationIds || []).forEach(id=>{
      const law=legislationById.get(id);
      if(law) addLink(wrap,"congress.html#legislation",law.name);
    });
    (record.relatedCaseIds || []).forEach(id=>{
      const item=courtCaseById.get(id);
      if(item) addLink(wrap,`supreme-court.html#cases`,item.name);
    });
    (record.relatedCongressConflictIds || []).forEach(id=>{
      const item=congressionalConflicts.find(conflict=>conflict.id===id);
      if(item) addLink(wrap,"congress.html#conflicts",item.title);
    });
    (record.relatedEventIds || []).forEach(id=>{
      const item=eventById.get(id);
      if(item) addLink(wrap,`index.html#event-${id}`,item.name);
    });
    (record.relatedFigureIds || []).forEach(id=>{
      const person=figureById.get(id);
      if(person) addLink(wrap,"index.html#figures",person.name);
    });
    (record.relatedDocumentIds || []).forEach(id=>{
      const documentRecord=documentById.get(id);
      if(documentRecord) addLink(wrap,"index.html#documents",documentRecord.title);
    });
    (record.relatedAtlasLocationIds || []).forEach(id=>{
      const place=locations.find(item=>item.id===id);
      if(place) addLink(wrap,`atlas.html?location=${encodeURIComponent(id)}`,`Atlas: ${place.name}`);
    });
    (record.relatedEngagementIds || []).forEach(id=>{
      const engagement=engagementById.get(id);
      if(engagement) addLink(wrap,`wars.html?engagement=${encodeURIComponent(id)}#engagements`,engagement.name);
    });
    return wrap;
  }
  function renderConflictDetail(record) {
    const panel=$("conflict-detail");
    panel.replaceChildren();
    if(!record){panel.append(el("p","Select a conflict to view its background, objectives, outcomes, and connected records."));return;}
    panel.dataset.conflictId=record.id;
    panel.append(el("h3",record.name),el("p",`${yearRange(record)} · ${typeNames[record.classification]||record.classification} · ${record.status}`, "meta"));
    panel.append(el("span",record.researchStatus,"verification-tag"));
    const fields=[
      ["Geographic scope",record.area],
      ["Historical background",record.background],
      ["Immediate causes and trigger",record.trigger],
      ["U.S. objectives",record.objectives],
      ["Opposing parties and alliances",record.opponents],
      ["Major developments and outcome",record.outcome],
      ["Consequences",record.consequences]
    ];
    fields.forEach(([heading,body])=>{panel.append(el("h4",heading),el("p",body||"Not supplied; research needed."));});
    if(record.legalAuthorities?.length){
      panel.append(el("h4","Declarations, authorizations, resolutions, and treaties"));
      record.legalAuthorities.forEach(authority=>panel.append(el("p",authority)));
    }
    panel.append(el("h4","Connected platform records"));
    const relations=relationsForConflict(record);
    if(relations.childElementCount) panel.append(relations);
    else panel.append(el("p","No exact cross-platform relationship is attached."));
    const linkedEngagements=engagements.filter(item=>item.conflictId===record.id);
    if(linkedEngagements.length){
      panel.append(el("h4","Selected campaigns and battles"));
      const engagementLinks=el("div",undefined,"cross-links");
      linkedEngagements.forEach(item=>addLink(engagementLinks,`wars.html?engagement=${encodeURIComponent(item.id)}#engagements`,item.name));
      panel.append(engagementLinks);
    }
    panel.append(el("h4","Research portals"),sourceLinks(record.sourceIds));
  }
  function conflictMatches(record) {
    const query=$("conflict-search").value.trim().toLowerCase();
    const era=$("conflict-era").value;
    const type=$("conflict-type").value;
    const status=$("conflict-status").value;
    const outcome=$("conflict-outcome").value;
    if(era&&eraFor(record.startYear)!==era)return false;
    if(type&&record.classification!==type)return false;
    if(status&&record.status!==status)return false;
    if(outcome&&outcomeCategory(record)!==outcome)return false;
    if(!query)return true;
    const searchable=[
      record.name,record.area,record.background,record.trigger,record.objectives,record.opponents,
      record.outcome,record.consequences,record.classification,record.status,
      ...(record.administrations||[]).map(id=>presidentById.get(id)?.name),
      ...(record.legalAuthorities||[])
    ].join(" ").toLowerCase();
    return searchable.includes(query);
  }
  function renderConflicts() {
    const filtered=conflicts.filter(conflictMatches).sort((a,b)=>a.startYear-b.startYear||a.name.localeCompare(b.name));
    $("conflict-count").textContent=`${filtered.length} of ${conflicts.length} selected conflicts`;
    const results=$("conflict-results");
    results.replaceChildren();
    if(!filtered.length)results.append(el("p","No conflicts match those filters.","empty"));
    filtered.forEach(record=>{
      const article=el("article",undefined,"panel conflict-record");
      article.append(el("h3",record.name),el("p",`${yearRange(record)} · ${typeNames[record.classification]||record.classification} · ${record.status}`,"meta"));
      article.append(el("p",record.outcome));
      const actions=el("div",undefined,"record-actions");
      const button=el("button","Explore conflict");
      button.type="button";
      button.addEventListener("click",()=>renderConflictDetail(record));
      actions.append(button);
      article.append(actions);
      results.append(article);
    });
    const currentlySelected=filtered.some(item=>item.id===$("conflict-detail").dataset.conflictId);
    if(!currentlySelected)renderConflictDetail(filtered[0]||null);
  }

  function renderTimeline() {
    const year=Number($("war-year").value);
    $("war-year-label").textContent=String(year);
    const active=conflicts.filter(item=>item.startYear<=year&&(item.endYear===null||item.endYear>=year));
    $("timeline-count").textContent=`${active.length} conflicts active or unresolved in this selected year`;
    const list=$("timeline-results");
    list.replaceChildren();
    if(!active.length)list.append(el("p",`No conflict in this selected dataset spans ${year}. This is a coverage gap, not evidence that no military activity occurred.`,"empty"));
    active.sort((a,b)=>a.startYear-b.startYear).forEach(record=>{
      const article=el("article",undefined,"timeline-entry panel");
      article.append(el("div",yearRange(record),"timeline-year"));
      const content=el("div");
      content.append(el("h3",record.name),el("p",record.outcome),el("p",`${typeNames[record.classification]||record.classification} · ${record.status}`,"meta"));
      const button=el("button","Open conflict");
      button.type="button";
      button.addEventListener("click",()=>{renderConflictDetail(record);$("conflicts").scrollIntoView({behavior:"smooth"});});
      content.append(button);
      article.append(content);
      list.append(article);
    });
  }

  function compareHtml(record) {
    const panel=el("article",undefined,"panel");
    panel.append(el("h3",record?.name||"No conflict selected"));
    if(!record)return panel;
    const duration=record.endYear===null?"ongoing / current status unverified":`${record.endYear-record.startYear+1} calendar years represented`;
    const rows=[
      ["Dates",yearRange(record)],
      ["Classification",typeNames[record.classification]||record.classification],
      ["Political authorization",record.legalAuthorities?.length?record.legalAuthorities.join("; "):"No authority reference recorded; research required."],
      ["Objectives",record.objectives],
      ["Duration (year-level)",duration],
      ["Domestic effects",record.consequences],
      ["Diplomacy and outcome",`${record.outcome} ${record.consequences}`]
    ];
    const dl=el("dl");
    rows.forEach(([key,value])=>{dl.append(el("dt",key),el("dd",value));});
    panel.append(dl);
    return panel;
  }
  function selectedConflict(selectId) {
    return conflictById.get($(selectId).value) || conflicts[0] || null;
  }
  function renderComparison() {
    const container=$("conflict-comparison");
    container.replaceChildren(compareHtml(selectedConflict("compare-conflict-a")),compareHtml(selectedConflict("compare-conflict-b")));
  }
  function renderComparisonSimulation() {
    const a=selectedConflict("sim-conflict-a");
    const b=selectedConflict("sim-conflict-b");
    if(!a||!b){$("sim-comparison-result").textContent="Select two conflicts to compare.";return;}
    const differences=[];
    if(a.classification!==b.classification)differences.push(`classification differs (${a.classification} vs. ${b.classification})`);
    if(a.administrations.join(",")!==b.administrations.join(","))differences.push("presidential administrations differ");
    if(JSON.stringify(a.legalAuthorities||[])!==JSON.stringify(b.legalAuthorities||[]))differences.push("the recorded authorization and diplomacy references differ");
    if(outcomeCategory(a)!==outcomeCategory(b))differences.push("the recorded outcome themes differ");
    const durationA=a.endYear===null?null:a.endYear-a.startYear+1;
    const durationB=b.endYear===null?null:b.endYear-b.startYear+1;
    if(durationA!==durationB)differences.push("the year-level duration differs");
    $("sim-comparison-result").textContent=`${a.name} vs. ${b.name}: ${differences.length?differences.join("; "):"these records share several selected comparison categories"}. Compare domestic effects and diplomatic context in the comparison panels. This is a text-based comparison of available records, not a measure of military success.`;
  }

  function renderEngagements() {
    const query=$("engagement-search").value.trim().toLowerCase();
    const kind=$("engagement-type").value;
    const conflictId=$("engagement-conflict").value;
    const filtered=engagements.filter(item=>{
      if(kind&&item.kind!==kind)return false;
      if(conflictId&&item.conflictId!==conflictId)return false;
      const record=conflictById.get(item.conflictId);
      const searchable=[item.name,item.date,item.kind,item.participants,item.outcome,item.significance,...(item.locationIds||[]).map(id=>locations.find(place=>place.id===id)?.name),record?.name].join(" ").toLowerCase();
      return !query||searchable.includes(query);
    }).sort((a,b)=>(a.startYear||0)-(b.startYear||0)||a.name.localeCompare(b.name));
    $("engagement-count").textContent=`${filtered.length} of ${engagements.length} selected engagements`;
    const list=$("engagement-results");
    list.replaceChildren();
    if(!filtered.length)list.append(el("p","No campaigns or battles match those filters.","empty"));
    filtered.forEach(item=>{
      const article=el("article",undefined,"panel engagement-record");
      article.append(el("h3",item.name),el("p",`${item.date} · ${item.kind} · ${conflictById.get(item.conflictId)?.name||item.conflictId}`,"meta"));
      article.append(el("p",item.significance),el("p",`Participating forces: ${item.participants}`),el("p",`Outcome: ${item.outcome}`));
      article.append(el("span",item.verificationStatus,"verification-tag"));
      const links=el("div",undefined,"cross-links");
      const parent=conflictById.get(item.conflictId);
      if(parent){
        const button=el("button",`Open ${parent.name}`);
        button.type="button";button.addEventListener("click",()=>{renderConflictDetail(parent);$("conflicts").scrollIntoView({behavior:"smooth"});});
        links.append(button);
      }
      (item.locationIds||[]).forEach(id=>{const place=locations.find(location=>location.id===id);if(place)addLink(links,`atlas.html?location=${encodeURIComponent(id)}`,`Atlas: ${place.name}`);});
      (item.figureIds||[]).forEach(id=>{const figure=figureById.get(id);if(figure)addLink(links,"index.html#figures",figure.name);});
      if(links.childElementCount)article.append(links);
      article.append(sourceLinks(item.sourceIds));
      list.append(article);
    });
  }

  function renderMilitaryFigures() {
    const query=$("figure-search").value.trim().toLowerCase();
    const conflictId=$("figure-conflict").value;
    const filtered=figures.filter(item=>(!conflictId||item.conflictIds.includes(conflictId))&&
      (!query||[item.name,item.role,item.period,...item.context].join(" ").toLowerCase().includes(query)));
    $("figure-count").textContent=`${filtered.length} linked figures`;
    const list=$("figure-results");
    list.replaceChildren();
    if(!filtered.length)list.append(el("p","No linked figures match those filters.","empty"));
    filtered.forEach(item=>{
      const article=el("article",undefined,"panel military-figure");
      article.append(el("h3",item.name),el("p",`${item.role} · ${item.period}`,"meta"));
      item.context.forEach(context=>article.append(el("p",context)));
      const links=el("div",undefined,"cross-links");
      addLink(links,"index.html#figures","Existing encyclopedia figure");
      item.presidentIds.forEach(id=>{const president=presidentById.get(id);if(president)addLink(links,"presidents.html#presidents",president.name);});
      item.conflictIds.forEach(id=>{const conflict=conflictById.get(id);if(conflict){const button=el("button",conflict.name);button.type="button";button.addEventListener("click",()=>{renderConflictDetail(conflict);$("conflicts").scrollIntoView({behavior:"smooth"});});links.append(button);}});
      article.append(links,el("span",item.verificationStatus,"verification-tag"));
      list.append(article);
    });
    const pending=$("unresolved-figures");
    pending.replaceChildren(el("strong",`${unresolvedFigures.length} figure-name research gaps`),el("p","These names appear in conflict narratives or source records but do not yet have a validated relationship to an existing encyclopedia person ID. No duplicate people were created."));
    const ul=el("ul",undefined,"unresolved-list");
    unresolvedFigures.forEach(item=>ul.append(el("li",`${item.name}: ${item.reason}`)));
    pending.append(ul);
  }

  function referenceLinks(record) {
    const links=el("div",undefined,"cross-links");
    (record.constitutionalIds||[]).forEach(id=>{const item=constitutionById.get(id);if(item)addLink(links,"presidents.html#constitution",item.name);});
    (record.legislationIds||[]).forEach(id=>{const item=legislationById.get(id);if(item)addLink(links,"congress.html#legislation",item.name);});
    (record.presidentIds||[]).forEach(id=>{const item=presidentById.get(id);if(item)addLink(links,"presidents.html#presidents",item.name);});
    (record.caseIds||[]).forEach(id=>{const item=courtCaseById.get(id);if(item)addLink(links,"supreme-court.html#cases",item.name);});
    (record.conflictIds||[]).forEach(id=>{const item=conflictById.get(id);if(item){const button=el("button",item.name);button.type="button";button.addEventListener("click",()=>{renderConflictDetail(item);$("conflicts").scrollIntoView({behavior:"smooth"});});links.append(button);}});
    return links;
  }
  function renderReferenceSection(records, searchId, resultsId, countId, label, withTimeline=true) {
    const query=$(searchId).value.trim().toLowerCase();
    const filtered=records.filter(item=>[item.title,item.summary,...(item.topics||[]),item.researchGap].join(" ").toLowerCase().includes(query));
    if(countId)$(`${countId}`).textContent=`${filtered.length} ${label}`;
    const list=$(resultsId);
    list.replaceChildren();
    if(!filtered.length)list.append(el("p",`No ${label} match that search.`,"empty"));
    filtered.forEach(item=>{
      const article=el("article",undefined,`panel ${resultsId==="institution-results"?"institution-entry":"war-power-entry"}`);
      article.append(el("h3",item.title),el("p",item.summary));
      if(item.startYear)article.append(el("p",`${item.startYear}–${item.endYear===null?"present":item.endYear} · ${(item.topics||[]).join(" · ")}`,"meta"));
      if(item.researchGap)article.append(el("span",item.researchGap,"verification-tag"));
      article.append(referenceLinks(item));
      article.append(sourceLinks(item.sourceIds));
      list.append(article);
    });
  }
  function renderSources() {
    $("source-count").textContent=`${sources.length} source portals · ${sources.filter(source=>source.accessed).length} accessed`;
    const list=$("source-list");
    list.replaceChildren();
    sources.forEach(source=>{
      const article=el("article",undefined,"panel source-entry");
      const name=el("div");
      name.append(el("h3",source.institution),el("p",source.title,"meta"));
      const detail=el("div");
      const link=addLink(detail,source.url,source.url);
      link.target="_blank";link.rel="noopener noreferrer";
      detail.append(el("p",source.verificationStatus,"verification"));
      article.append(name,detail);list.append(article);
    });
  }

  function runSimulations() {
    $("war-powers-simulation").addEventListener("submit",event=>{
      event.preventDefault();
      const congress=$("wp-congress").value,president=$("wp-president").value,hostilities=$("wp-hostilities").value;
      const congressText=congress==="authorize"?"A statute supplies congressional authorization, but its scope and conditions still matter.":congress==="oppose"?"Congressional opposition raises the Youngstown question of executive power acting against Congress's expressed will.":"Without a specific authorization, constitutional authority and any existing statute or treaty must be analyzed; silence is not automatically consent.";
      const actionText=president==="limited"?"A limited initial response may raise questions about consultation, reporting, and whether forces entered hostilities.":president==="extended"?"Continuing operations heighten questions about the War Powers Resolution's reporting and termination provisions and any other authorization.":"Ending the operation is an executive decision, though congressional oversight, appropriations, and diplomacy remain relevant.";
      const hostilitiesText=hostilities==="unclear"?"Whether conduct amounts to 'hostilities' or imminent hostilities can be contested and has been disputed by administrations and Congress.":hostilities==="active"?"Sustained combat makes the legal basis, consultation, reporting, and congressional funding especially salient.":"Logistics or intelligence support can still raise legal and policy questions; the factual details matter.";
      $("wp-result").textContent=`${congressText} ${actionText} ${hostilitiesText} The Constitution divides powers between Congress and the President; courts may address justiciable claims but do not resolve every political disagreement.`;
    });
    $("mobilization-simulation").addEventListener("submit",event=>{
      event.preventDefault();
      const total=Number($("mob-total").value);
      const allocations=["mob-personnel","mob-industry","mob-logistics","mob-reserve"].map(id=>Number($(id).value));
      if(!Number.isInteger(total)||allocations.some(value=>!Number.isInteger(value)||value<0)||total<20||total>200){
        $("mob-result").textContent="Enter whole-number capacity points in the allowed range.";
        return;
      }
      const sum=allocations.reduce((a,b)=>a+b,0);
      if(sum>total){
        $("mob-result").textContent=`The allocation exceeds the hypothetical ${total}-point capacity by ${sum-total} points. Reallocate before comparing tradeoffs. These points are illustrative, not historical manpower or spending data.`;
        return;
      }
      const [personnel,industry,logistics,reserve]=allocations;
      const shortfalls=[];
      if(personnel<total*.2)shortfalls.push("low personnel allocation may constrain staffing and rotation");
      if(industry<total*.2)shortfalls.push("low industrial allocation may limit replacement equipment and supplies");
      if(logistics<total*.2)shortfalls.push("low logistics allocation may restrict the ability to move and sustain forces");
      if(reserve<total*.1)shortfalls.push("a small reserve leaves little capacity for unexpected demands");
      const unused=total-sum;
      $("mob-result").textContent=`Allocated ${sum} of ${total} hypothetical capacity points; ${unused} remain unassigned. ${shortfalls.length?shortfalls.join("; "):"No single category is below the illustrative threshold, though tradeoffs and real-world constraints remain."} Changing one allocation changes the available balance in this scenario; no figure represents a real U.S. budget or force level.`;
    });
    $("diplomacy-simulation").addEventListener("submit",event=>{
      event.preventDefault();
      const scenario=$("diplomacy-scenario").value,approach=$("diplomacy-approach").value,mandate=$("diplomacy-mandate").value;
      const context=scenario==="revolution"?"The Revolutionary alliance depended on changing interests, diplomacy, and military coordination; France's role was consequential but not identical to U.S. aims.":scenario==="world-war"?"World-war coalitions coordinated diverse governments, armies, and political aims; agreement over strategy and the postwar order changed over time.":"Multilateral operations depend on participating states' mandates, domestic constraints, rules, and willingness to sustain commitments.";
      const approachText=approach==="consult"?"Consultation can strengthen legitimacy and coordination but takes time and may require compromise.":approach==="unilateral"?"Acting first may increase speed but can strain trust, reduce burden-sharing, and complicate legal or diplomatic support.":"Narrow aims and an exit condition can make commitments clearer, but partners may disagree about what counts as success or completion.";
      const mandateText=mandate==="broad"?"A broad mandate supports shared planning but may be difficult to negotiate and preserve.":mandate==="narrow"?"A narrow mandate clarifies limited objectives but can leave partners unwilling to support wider goals.":"Without an agreed mandate, coalition cohesion and expectations are likely to diverge.";
      $("diplomacy-result").textContent=`${context} ${approachText} ${mandateText} This model describes tradeoffs, not a prediction of historical or current outcomes.`;
    });
    $("civil-liberties-simulation").addEventListener("submit",event=>{
      event.preventDefault();
      const measure=$("rights-measure").value,review=$("rights-review").value;
      const subject=measure==="speech"?"A restriction on criticism implicates First Amendment protections; wartime decisions such as Schenck reflect an older approach, while later doctrine became more protective.":measure==="detention"?"Detention without ordinary trial raises statutory, habeas, and due-process questions; Ex parte Milligan and Hamdi v. Rumsfeld arose in distinct settings and do not supply a single universal rule.":"A security search raises Fourth Amendment questions that depend on the person, place, purpose, legal authority, and circumstances.";
      const access=review==="ordinary"?"If ordinary courts are open and have jurisdiction, judicial review can examine the asserted legal basis and procedure; Milligan is a specific Civil War precedent about military commissions where civilian courts remained open.":"Limited access to ordinary courts heightens practical and legal concerns about habeas review, evidence, and the forum available; Hamdi involved a U.S. citizen detained as an enemy combatant and a particular process.";
      $("rights-result").textContent=`${subject} ${access} A historical analogy does not decide the hypothetical; specific facts and current law matter.`;
    });
    $("conflict-comparison-simulation").addEventListener("submit",event=>{
      event.preventDefault();renderComparisonSimulation();
    });
  }

  ["conflict-search"].forEach(id=>$(id).addEventListener("input",renderConflicts));
  ["conflict-era","conflict-type","conflict-status","conflict-outcome"].forEach(id=>$(id).addEventListener("change",renderConflicts));
  $("war-year").addEventListener("input",renderTimeline);
  ["compare-conflict-a","compare-conflict-b"].forEach(id=>$(id).addEventListener("change",renderComparison));
  ["engagement-search","engagement-type","engagement-conflict"].forEach(id=>$(id).addEventListener(id==="engagement-search"?"input":"change",renderEngagements));
  ["figure-search","figure-conflict"].forEach(id=>$(id).addEventListener(id==="figure-search"?"input":"change",renderMilitaryFigures));
  $("institution-search").addEventListener("input",()=>renderReferenceSection(institutions,"institution-search","institution-results","institution-count","institutions"));
  $("war-powers-search").addEventListener("input",()=>renderReferenceSection(warPowers,"war-powers-search","war-powers-results","war-powers-count","war-powers topics",false));
  runSimulations();
  renderConflicts();
  renderTimeline();
  renderComparison();
  renderEngagements();
  renderMilitaryFigures();
  renderReferenceSection(institutions,"institution-search","institution-results","institution-count","institutions");
  renderReferenceSection(warPowers,"war-powers-search","war-powers-results","war-powers-count","war-powers topics",false);
  renderSources();

  const params=new URLSearchParams(location.search);
  const conflictId=params.get("conflict");
  if(conflictId&&conflictById.has(conflictId)){
    const record=conflictById.get(conflictId);
    renderConflictDetail(record);
    $("conflict-search").value=record.name;
    renderConflicts();
    renderConflictDetail(record);
  }
  const engagementId=params.get("engagement") || (conflictId&&engagementById.has(conflictId)?conflictId:null);
  if(engagementId&&engagementById.has(engagementId)){
    const engagement=engagementById.get(engagementId);
    const parent=conflictById.get(engagement.conflictId);
    if(parent){
      $("conflict-search").value=parent.name;
      renderConflicts();
      renderConflictDetail(parent);
    }
    $("engagement-search").value=engagement.name;
    renderEngagements();
    $("engagements").scrollIntoView();
  }
  renderComparisonSimulation();
})();

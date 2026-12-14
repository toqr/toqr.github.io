(() => {
  "use strict";
  const data = window.US_UNIFIED_TIMELINE;
  if (!data || !Array.isArray(data.entries)) {
    document.getElementById("timeline-count").textContent = "Timeline data could not be loaded.";
    return;
  }

  const $ = id => document.getElementById(id);
  const entries = data.entries;
  const entryById = new Map(entries.map(entry => [entry.id, entry]));
  const pageSize = 30;
  let page = 0;
  let selectedEntry = null;
  let activePreset = "";
  let filteredEntries = entries;
  const presetCategories = {
    political:["election","administration","congressional-session","congressional-leadership","congressional-development"],
    military:["conflict","engagement"],
    legal:["legislation","treaty","constitutional","supreme-court-decision","judicial-development"],
    presidential:["administration","election"],
    congressional:["congressional-session","congressional-leadership","congressional-development","legislation"],
    "economic-social":["economic-social"]
  };
  const locationById = new Map((data.raw.locations || []).map(row => [String(row[0]), {
    id:String(row[0]),name:String(row[1]),state:String(row[4] || "")
  }]));
  const figureById = new Map((data.raw.figures || []).map(record => [String(record.id),record]));
  const presidentById = new Map((data.raw.presidents || []).map(record => [String(record.id),record]));
  const administrationById = new Map((data.raw.administrations || []).map(record => [String(record.id),record]));
  const congressByNumber = new Map((data.raw.congressionalSessions || []).map(record => [Number(record.number),record]));
  const conflictById = new Map((data.raw.conflicts || []).map(record => [String(record.id),record]));
  const categoryLabel = value => data.categoryLabels[value] || value || "Uncategorized";
  const moduleLabel = value => data.moduleLabels[value] || value || "Source module";
  const labelForStatus = value => value === "verified" ? "Source record says verified (not independently checked here)" :
    value === "needs verification" ? "Needs verification" : "Status not supplied";

  function node(tag, value="", className="") {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value !== null && value !== undefined) element.textContent = String(value);
    return element;
  }
  function addOption(select, label, value) {
    select.add(new Option(label,value));
  }
  function addLink(parent, href, text, className="") {
    const anchor = node("a",text,className);
    anchor.href = href;
    parent.append(anchor);
    return anchor;
  }
  function encode(value) {
    return encodeURIComponent(String(value));
  }
  function recordHref(ref) {
    const id = ref.sourceId ?? ref.sourceKey;
    const value = encode(id);
    switch (ref.module) {
      case "events": return `index.html#event-${value}`;
      case "legislation": return `index.html#legislation-${value}`;
      case "conflicts": return (data.raw.militaryConflicts || []).some(record=>record.id===String(id))
        ? `wars.html?conflict=${value}`
        : (data.raw.militaryEngagements || []).some(record=>record.id===String(id))
          ? `wars.html?engagement=${value}`
          : `index.html#conflict-${value}`;
      case "documents": return `index.html#document-${value}`;
      case "elections": return `presidents.html?election=${value}#elections`;
      case "administrations": return `presidents.html?administration=${value}#timeline`;
      case "congressionalSessions": return `congress.html?congress=${value}#sessions`;
      case "congressionalLeadership": return `congress.html#leader-${value}`;
      case "congressionalConflicts": return `congress.html#conflicts`;
      case "congressionalLegislation": return `index.html#legislation-${encode(ref.record.existingLegislationId)}`;
      case "presidents": return `presidents.html?president=${value}#presidents`;
      case "justices": return `supreme-court.html?justice=${value}#justices`;
      case "cases": return `supreme-court.html?case=${value}#cases`;
      case "constitution": return `presidents.html#constitution`;
      case "economicHistory": return `presidents.html#economy`;
      case "militaryEngagements": return `wars.html?engagement=${value}`;
      case "militaryInstitutions": return "wars.html#institutions";
      case "militaryConflicts": return `wars.html?conflict=${value}`;
      case "judicialTimeline": return `supreme-court.html#timeline`;
      default: return `${ref.module === "administrations" ? "presidents.html" : "index.html"}`;
    }
  }
  function relationshipHref(relation) {
    if (relation.targetEntryId) {
      const target = entryById.get(relation.targetEntryId);
      if (target?.sourceRefs?.length) return recordHref(target.sourceRefs[0]);
    }
    const value = encode(relation.id);
    if (relation.type === "location") return `atlas.html?location=${value}`;
    if (relation.type === "figure") return `index.html#figure-${value}`;
    if (relation.type === "president") return `presidents.html?president=${value}#presidents`;
    if (relation.type === "party") return "presidents.html#parties";
    if (relation.type === "congress") return `congress.html?congress=${value}#sessions`;
    if (relation.type === "administration") return `presidents.html?administration=${value}#timeline`;
    if (relation.type === "conflict") return `wars.html?conflict=${value}`;
    if (relation.type === "case") return `supreme-court.html?case=${value}#cases`;
    if (relation.type === "legislation") return `index.html#legislation-${value}`;
    if (relation.type === "document") return `index.html#document-${value}`;
    return "#explorer";
  }
  function relationLabel(relation) {
    const category = relation.type === "case" ? "Case" :
      relation.type === "figure" ? "Figure" :
      relation.type === "president" ? "President" :
      relation.type === "location" ? "Atlas location" :
      relation.type === "congress" ? "Congress" :
      relation.type === "administration" ? "Administration" :
      relation.type === "conflict" ? "Conflict" :
      relation.type === "legislation" ? "Legislation" :
      relation.type === "document" ? "Document" : "Related record";
    return `${category}: ${relation.label || relation.id}`;
  }
  function getYear(entry) {
    if (entry.startYear !== null && entry.startYear !== undefined) return entry.startYear;
    if (/^before\b/i.test(entry.dateDisplay)) return null;
    return entry.sortYear ?? null;
  }
  function toYear(entry) {
    if (entry.openEnd) return Infinity;
    return entry.endYear ?? entry.sortYear ?? getYear(entry);
  }
  function overlaps(startA,endA,startB,endB) {
    return (startA ?? -Infinity) <= (endB ?? Infinity) && (startB ?? -Infinity) <= (endA ?? Infinity);
  }
  function unique(values) {
    return [...new Set(values.filter(value => value !== null && value !== undefined && String(value).trim() !== ""))];
  }
  function fillFilters() {
    data.eras.forEach(era => {
      addOption($("era-filter"),era.name,era.id);
      addOption($("compare-era-a"),era.name,era.id);
      addOption($("compare-era-b"),era.name,era.id);
    });
    const categories = unique(entries.flatMap(entry => entry.categories || [entry.category]))
      .sort((a,b)=>categoryLabel(a).localeCompare(categoryLabel(b)));
    categories.forEach(value => {
      addOption($("category-filter"),categoryLabel(value),value);
      addOption($("density-category"),categoryLabel(value),value);
    });
    categories.forEach(value => {
      const label = node("label");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.value = value;
      checkbox.dataset.multiCategory = "true";
      checkbox.checked = ["historical-event","conflict","legislation"].includes(value);
      label.append(checkbox,node("span",categoryLabel(value)));
      $("multi-category-options").append(label);
    });
    unique(entries.flatMap(entry => entry.sourceModules || []))
      .sort((a,b)=>moduleLabel(a).localeCompare(moduleLabel(b)))
      .forEach(value=>addOption($("module-filter"),moduleLabel(value),value));

    const presidents = unique((data.raw.presidents || []).map(item=>item.id))
      .map(id=>presidentById.get(id)).filter(Boolean)
      .sort((a,b)=>a.number-b.number);
    presidents.forEach(record=>addOption($("president-filter"),`${record.number}. ${record.name}`,record.id));
    (data.raw.congressionalSessions || []).forEach(record=>
      addOption($("congress-filter"),`${record.ordinal} Congress (${record.startYear}–${record.endYear})`,record.number)
    );
    (data.raw.conflicts || []).slice().sort((a,b)=>a.name.localeCompare(b.name))
      .forEach(record=>addOption($("conflict-filter"),record.name,record.id));
    unique([...locationById.values()].map(item=>item.state).sort())
      .forEach(state=>addOption($("region-filter"),state,state));
    (data.raw.figures || []).slice().sort((a,b)=>a.name.localeCompare(b.name))
      .forEach(record=>addOption($("figure-filter"),record.name,record.id));
    ["verified","needs verification","status not supplied"].forEach(value=>
      addOption($("verification-filter"),labelForStatus(value),value)
    );

    const years = entries.map(getYear).filter(Number.isFinite);
    const minYear = Math.min(...years), maxYear = Math.max(...years);
    ["year-from","year-to","year-jump"].forEach(id=>{
      $(id).min = String(Math.max(0,minYear));
      $(id).max = String(maxYear);
    });
    const decades = unique(years.map(year=>Math.floor(year/10)*10)).sort((a,b)=>a-b);
    decades.forEach(decade=>addOption($("decade-jump"),`${decade}s`,decade));
    decades.forEach(decade=>{
      addOption($("density-start"),`${decade}s`,decade);
      addOption($("density-end"),`${decade}s`,decade);
    });
    if (decades.length) {
      $("density-start").value = String(decades[0]);
      $("density-end").value = String(decades[decades.length-1]);
    }
    $("compare-era-a").value = "colonial";
    $("compare-era-b").value = "civil-war-reconstruction";
    $("coverage-summary").textContent =
      `${entries.length.toLocaleString()} unique timeline entries currently index records from ${Object.keys(data.sourceCounts).length} source modules. ${data.exclusions.length} source records were not rendered as independent dated entries; see the report for the documented exclusion and relationship rules.`;
  }

  function entryRegionMatches(entry,state) {
    if (!state) return true;
    for (const id of entry.locationIds || []) {
      if (locationById.get(String(id))?.state === state) return true;
    }
    return [...(entry.locationLabels || [])].some(label=>label===state);
  }
  function entryMatches(entry) {
    const query = $("timeline-search").value.trim().toLowerCase();
    const eraId = $("era-filter").value;
    const category = $("category-filter").value;
    const module = $("module-filter").value;
    const from = $("year-from").value === "" ? null : Number($("year-from").value);
    const to = $("year-to").value === "" ? null : Number($("year-to").value);
    const era = data.eras.find(item=>item.id===eraId);
    if (activePreset && activePreset!=="all" &&
      !(entry.categories || []).some(category=>(presetCategories[activePreset] || []).includes(category))) return false;
    if (era && !overlaps(getYear(entry),toYear(entry),era.startYear,era.endYear)) return false;
    if (category && !(entry.categories || []).includes(category)) return false;
    if (module && !(entry.sourceModules || []).includes(module)) return false;
    if ((from !== null || to !== null) && !overlaps(getYear(entry),toYear(entry),from,to)) return false;
    if ($("president-filter").value && !entry.presidentIds?.has($("president-filter").value)) return false;
    if ($("congress-filter").value && !entry.congressNumbers?.has(Number($("congress-filter").value))) return false;
    if ($("conflict-filter").value && !entry.conflictIds?.has($("conflict-filter").value)) return false;
    if ($("region-filter").value && !entryRegionMatches(entry,$("region-filter").value)) return false;
    if ($("figure-filter").value && !entry.figureIds?.has($("figure-filter").value) &&
      !(entry.figureNames || new Set()).has(figureById.get($("figure-filter").value)?.name)) return false;
    const legalCategories = ["legislation","treaty","constitutional","supreme-court-decision"];
    if ($("legal-filter").value === "legal" && !(entry.categories || []).some(value=>legalCategories.includes(value))) return false;
    if ($("legal-filter").value === "constitutional" && !(entry.categories || []).includes("constitutional")) return false;
    if ($("verification-filter").value && entry.verificationCategory !== $("verification-filter").value) return false;
    return !query || entry.searchText.includes(query);
  }
  function renderTimeline() {
    const from = $("year-from").value === "" ? null : Number($("year-from").value);
    const to = $("year-to").value === "" ? null : Number($("year-to").value);
    $("year-range-status").textContent = from !== null && to !== null && from > to
      ? "The start year must not be later than the end year." : "";
    filteredEntries = from !== null && to !== null && from > to ? [] : entries.filter(entryMatches);
    page = Math.min(page,Math.max(0,Math.ceil(filteredEntries.length/pageSize)-1));
    const list = $("timeline-list");
    list.replaceChildren();
    const start = page * pageSize;
    const visible = filteredEntries.slice(start,start+pageSize);
    visible.forEach(entry=>{
      const item = node("li");
      const article = node("article","","timeline-entry");
      const date = node("div",entry.dateDisplay,"timeline-date");
      const body = document.createElement("div");
      const button = node("button",entry.title);
      button.type = "button";
      button.setAttribute("aria-label",`Open ${entry.title}, ${entry.dateDisplay}`);
      button.setAttribute("aria-current",selectedEntry?.id===entry.id?"true":"false");
      button.addEventListener("click",()=>selectEntry(entry.id));
      const tags = node("div","","timeline-meta");
      (entry.categories || []).slice(0,3).forEach(value=>tags.append(node("span",categoryLabel(value),"timeline-tag")));
      tags.append(node("span",entry.datePrecision,"timeline-tag"));
      body.append(button,tags);
      article.append(date,body);
      item.append(article);
      list.append(item);
    });
    if (!visible.length) list.append(node("li","No records match the current combination of filters.","empty"));
    $("timeline-count").textContent = `${filteredEntries.length.toLocaleString()} of ${entries.length.toLocaleString()} entries`;
    $("page-status").textContent = filteredEntries.length
      ? `Showing ${start+1}–${Math.min(start+visible.length,filteredEntries.length)}`
      : "No results";
    $("previous-page").disabled = page===0;
    $("next-page").disabled = start+pageSize>=filteredEntries.length;
    if (selectedEntry && !filteredEntries.some(entry=>entry.id===selectedEntry.id)) {
      selectedEntry = filteredEntries[0] || null;
      if (selectedEntry) {
        renderEntryDetail(selectedEntry);
        renderRelationshipExplorer(selectedEntry);
      } else {
        document.querySelector(".timeline-detail").replaceChildren(node("p","No record is selected in the current filtered view."));
        $("relationship-explorer").replaceChildren(node("p","No record is selected in the current filtered view."));
      }
    }
  }
  function addField(parent,label,value) {
    if (value === undefined || value === null || value === "") return;
    const textValue = Array.isArray(value) ? value.join("; ") : String(value);
    if (!textValue.trim()) return;
    const paragraph = document.createElement("p");
    paragraph.append(node("strong",`${label}: `),document.createTextNode(textValue));
    parent.append(paragraph);
  }
  function selectEntry(id) {
    const entry = entryById.get(id);
    if (!entry) return;
    selectedEntry = entry;
    renderTimeline();
    renderEntryDetail(entry);
    renderRelationshipExplorer(entry);
  }
  function renderEntryDetail(entry) {
    const panel = document.querySelector(".timeline-detail");
    panel.replaceChildren();
    panel.append(node("p",entry.dateDisplay,"detail-date"));
    panel.append(node("h3",entry.title));
    panel.append(node("p",`${entry.datePrecision}${entry.rangePrecision?` · range precision: ${entry.rangePrecision}`:""}`,"small-meta"));
    entry.categories.forEach(category=>panel.append(node("span",categoryLabel(category),"timeline-tag")));
    const summary = entry.primaryRecord.summary || entry.primaryRecord.description ||
      entry.primaryRecord.significance || entry.primaryRecord.impact ||
      entry.primaryRecord.outcome || entry.primaryRecord.consequences ||
      entry.primaryRecord.consequence || entry.primaryRecord.politicalContext ||
      entry.primaryRecord.historicalContext;
    addField(panel,"Available summary",summary);
    const contextFields = [
      ["Background",entry.primaryRecord.background],
      ["Historical context",entry.primaryRecord.context || entry.primaryRecord.historicalContext],
      ["Political context",entry.primaryRecord.politicalContext],
      ["Causes",entry.primaryRecord.cause || entry.primaryRecord.causes],
      ["Outcome",entry.primaryRecord.outcome],
      ["Consequences",entry.primaryRecord.consequences || entry.primaryRecord.consequence],
      ["Significance",entry.primaryRecord.significance || entry.primaryRecord.impact]
    ];
    const seen = new Set(summary ? [String(summary)] : []);
    contextFields.forEach(([label,value])=>{
      const normalized = Array.isArray(value) ? value.join("; ") : String(value || "");
      if (normalized && !seen.has(normalized)) {
        addField(panel,label,value);
        seen.add(normalized);
      }
    });
    if (entry.alternateTitles?.length) addField(panel,"Alternate source titles",unique(entry.alternateTitles).join("; "));
    if (entry.locationIds.size || entry.locationLabels.size) {
      panel.append(node("h4","Geographic context"));
      const links = node("div","","detail-links");
      [...entry.locationIds].forEach(locationId=>{
        const place = locationById.get(String(locationId));
        if (place) addLink(links,`atlas.html?location=${encode(place.id)}`,`${place.name} · ${place.state}`);
      });
      [...entry.locationLabels].forEach(label=>links.append(node("span",label,"timeline-tag")));
      panel.append(links);
    }
    const navigation = node("div","","detail-links");
    const firstRef = entry.sourceRefs[0];
    if (firstRef) addLink(navigation,recordHref(firstRef),`Open original ${moduleLabel(firstRef.module)} record`);
    const previousIndex = filteredEntries.findIndex(item=>item.id===entry.id)-1;
    const nextIndex = filteredEntries.findIndex(item=>item.id===entry.id)+1;
    if (previousIndex>=0) {
      const previous = node("button","Earlier record");
      previous.type="button";
      previous.addEventListener("click",()=>selectEntry(filteredEntries[previousIndex].id));
      navigation.append(previous);
    }
    if (nextIndex<filteredEntries.length) {
      const next = node("button","Later record");
      next.type="button";
      next.addEventListener("click",()=>selectEntry(filteredEntries[nextIndex].id));
      navigation.append(next);
    }
    panel.append(navigation);
    panel.append(node("h4","Source records"));
    entry.sourceRefs.forEach(ref=>{
      const block = node("div","","source-ref");
      addLink(block,recordHref(ref),`${ref.moduleLabel}: ${ref.title}`);
      block.append(node("p",`${ref.date} · ${ref.datePrecision} · ${ref.relationship}`));
      const status = ref.record.verificationStatus || ref.record.verification ||
        ref.record.sourceStatus || ref.record.confidence || "Verification status not supplied by this record.";
      block.append(node("p",String(status),"small-meta"));
      panel.append(block);
    });
    panel.append(node("p","Verification labels are reproduced from source records; this timeline does not independently verify them.","small-meta"));
  }
  function renderRelationshipExplorer(entry) {
    const root = $("relationship-explorer");
    root.replaceChildren(node("h3",entry.title));
    const explicit = entry.relationships.filter(relation=>
      relation.relationshipStatus==="source-recorded reference" && relation.targetEntryId && relation.targetEntryId!==entry.id
    );
    const explicitGroup = node("section","","relationship-group");
    explicitGroup.append(node("h3","Source-recorded relationships"));
    if (explicit.length) {
      const list = node("ul");
      explicit.forEach(relation=>{
        const item = node("li");
        addLink(item,relationshipHref(relation),relationLabel(relation));
        item.append(document.createTextNode(` · ${relation.relationshipStatus}`));
        list.append(item);
      });
      explicitGroup.append(list);
    } else {
      explicitGroup.append(node("p","No direct source-recorded event relationship is available for this entry. This is a data gap, not evidence that no relationship existed."));
    }
    root.append(explicitGroup);

    const chronology = entry.relationships.filter(relation=>
      ["chronological overlap","explicit president reference"].includes(relation.relationshipStatus)
    );
    const chronologyGroup = node("section","","relationship-group");
    chronologyGroup.append(node("h3","Administration and Congress context"));
    if (chronology.length) {
      const list = node("ul");
      chronology.slice(0,30).forEach(relation=>{
        const item = node("li");
        addLink(item,relationshipHref(relation),`${relationLabel(relation)} · ${relation.relationshipStatus}`);
        list.append(item);
      });
      chronologyGroup.append(list);
      chronologyGroup.append(node("p","These links reflect explicit president references or date overlap; overlap does not establish responsibility or causation.","chronology-note"));
    } else {
      chronologyGroup.append(node("p","No administration or Congress overlap has been assigned from available dates."));
    }
    root.append(chronologyGroup);

    const refs = node("section","","relationship-group");
    refs.append(node("h3","Figures and related identifiers"));
    const people = unique([
      ...[...entry.figureIds].map(id=>figureById.get(id)?.name),
      ...[...entry.presidentIds].map(id=>presidentById.get(id)?.name),
      ...[...entry.figureNames]
    ]);
    if (people.length) refs.append(node("p",people.join("; ")));
    else refs.append(node("p","No linked figure names are recorded."));
    root.append(refs);
  }
  function renderRecordList(container,records,limit=12) {
    if (!records.length) {
      container.append(node("p","No records in this view.","empty"));
      return;
    }
    const list = node("div","","record-list");
    records.slice(0,limit).forEach(entry=>{
      const card = node("article");
      const heading = node("h4");
      const ref = entry.sourceRefs[0];
      addLink(heading,ref?recordHref(ref):"#explorer",entry.title);
      card.append(heading,node("p",`${entry.dateDisplay} · ${entry.categories.map(categoryLabel).join(", ")}`));
      list.append(card);
    });
    container.append(node("p",`${records.length.toLocaleString()} matching platform records${records.length>limit?`; showing ${limit}`:""}.`),list);
  }
  function eraEntries(eraId) {
    const era = data.eras.find(item=>item.id===eraId);
    if (!era) return [];
    return entries.filter(entry=>overlaps(getYear(entry),toYear(entry),era.startYear,era.endYear));
  }
  function renderComparison() {
    const eraA = data.eras.find(item=>item.id===$("compare-era-a").value);
    const eraB = data.eras.find(item=>item.id===$("compare-era-b").value);
    const output = $("comparison-output");
    output.replaceChildren();
    [eraA,eraB].filter(Boolean).forEach(era=>{
      const records = eraEntries(era.id);
      const card = node("article","","tool-card");
      card.append(node("h3",era.name),node("p",`${era.startYear ?? "earlier"}–${era.endYear ?? "present"} · ${records.length} indexed entries`));
      const counts = new Map();
      records.forEach(entry=>entry.categories.forEach(category=>counts.set(category,(counts.get(category)||0)+1)));
      const table = node("table","","metrics");
      const body = document.createElement("tbody");
      [...counts].sort((a,b)=>categoryLabel(a[0]).localeCompare(categoryLabel(b[0]))).forEach(([category,count])=>{
        const row = document.createElement("tr");
        row.append(node("th",categoryLabel(category)),node("td",count));
        body.append(row);
      });
      table.append(body);
      card.append(table);
      const sample = records.slice(0,5).map(entry=>`${entry.dateDisplay} — ${entry.title}`).join("; ");
      addField(card,"Chronological examples",sample || "No dated platform records in this range.");
      output.append(card);
    });
  }
  function renderPresidentialView() {
    const administration = administrationById.get($("administration-select").value);
    const output = $("presidential-output");
    output.replaceChildren();
    if (!administration) return;
    const entry = entryById.get(`timeline:administrations:${encodeURIComponent(administration.id)}`);
    const presidentId = administration.presidentId;
    const start = Number(String(administration.start).slice(0,4));
    const end = administration.end === "present" ? 2026 : Number(String(administration.end).slice(0,4));
    const records = entries.filter(candidate=>candidate.id!==entry?.id &&
      (candidate.presidentIds?.has(presidentId) || overlaps(getYear(candidate),toYear(candidate),start,end))
    );
    const card = node("article","","tool-card");
    card.append(node("h3",`${administration.president} administration`));
    card.append(node("p",`${administration.start} – ${administration.end} · Records are linked by president or administration-period overlap.`));
    if (entry?.sourceRefs[0]) addLink(card,recordHref(entry.sourceRefs[0]),"Open administration record");
    const connected = records.sort((a,b)=>(a.sortYear??Infinity)-(b.sortYear??Infinity)||a.title.localeCompare(b.title));
    renderRecordList(card,connected,25);
    output.append(card);
  }
  function renderCauseEffect() {
    const entry = entryById.get($("cause-entry-select").value);
    const output = $("cause-output");
    output.replaceChildren();
    if (!entry) return;
    const explicit = entry.relationships.filter(relation=>
      relation.relationshipStatus==="source-recorded reference" && relation.targetEntryId && relation.targetEntryId!==entry.id
    ).map(relation=>entryById.get(relation.targetEntryId)).filter(Boolean);
    const card = node("article","","tool-card");
    card.append(node("h3",entry.title),node("p",`${entry.dateDisplay} · ${explicit.length} source-recorded connected records`));
    if (explicit.length) renderRecordList(card,explicit.sort((a,b)=>(a.sortYear??Infinity)-(b.sortYear??Infinity)),20);
    else card.append(node("p","No direct cause-and-effect relationship is recorded in the source fields currently loaded. Do not infer one from timing alone."));
    const index = entries.findIndex(item=>item.id===entry.id);
    const neighbors = entries.slice(Math.max(0,index-2),index).concat(entries.slice(index+1,index+3));
    const chronology = node("section","","tool-card");
    chronology.append(node("h3","Chronologically nearby records, not causal evidence"));
    if (neighbors.length) renderRecordList(chronology,neighbors,4);
    else chronology.append(node("p","No neighboring entries are available."));
    output.append(card,chronology);
  }
  function renderDensity() {
    const start = Number($("density-start").value);
    const end = Number($("density-end").value);
    const category = $("density-category").value;
    const root = $("density-output");
    root.replaceChildren();
    if (!Number.isFinite(start)||!Number.isFinite(end)||start>end) {
      root.append(node("p","Choose a start decade no later than the end decade.","empty"));
      return;
    }
    const counts = new Map();
    entries.forEach(entry=>{
      const year = getYear(entry);
      if (!Number.isFinite(year)||entry.rangePrecision==="upper bound") return;
      const decade = Math.floor(year/10)*10;
      if (decade<start||decade>end||category&&!(entry.categories||[]).includes(category)) return;
      counts.set(decade,(counts.get(decade)||0)+1);
    });
    const decades = [];
    for (let decade=start;decade<=end;decade+=10) decades.push(decade);
    const max = Math.max(1,...decades.map(decade=>counts.get(decade)||0));
    decades.forEach(decade=>{
      const count = counts.get(decade)||0;
      const row = node("div","","density-row");
      row.append(node("span",`${decade}s`));
      const track = node("div","","density-bar-track");
      const bar = node("div","","density-bar");
      bar.style.width = `${count/max*100}%`;
      bar.setAttribute("aria-hidden","true");
      track.append(bar);
      track.setAttribute("aria-label",`${count} records in the ${decade}s`);
      row.append(track,node("strong",count));
      root.append(row);
    });
    root.setAttribute("role","list");
    root.setAttribute("aria-label","Number of current platform records grouped by decade");
  }
  function renderMultiCategory() {
    const chosen = new Set([...document.querySelectorAll("[data-multi-category]:checked")].map(input=>input.value));
    const output = $("multi-category-output");
    output.replaceChildren();
    if (!chosen.size) {
      output.append(node("p","Select one or more categories to display.","empty"));
      return;
    }
    const records = entries.filter(entry=>entry.categories.some(category=>chosen.has(category)));
    output.append(node("p",`${records.length.toLocaleString()} entries match the selected categories. The category labels describe platform indexing, not exclusive historical classifications.`));
    renderRecordList(output,records,30);
  }
  function applyPreset(view) {
    activePreset = view==="all" ? "" : view;
    page=0;
    renderTimeline();
    document.querySelectorAll("[data-view]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.view===view)));
  }
  function clearAllFilters() {
    ["timeline-search","year-from","year-to","year-jump"].forEach(id=>$(id).value="");
    ["era-filter","category-filter","module-filter","president-filter","congress-filter","conflict-filter","region-filter","figure-filter","legal-filter","verification-filter","decade-jump"].forEach(id=>$(id).value="");
    activePreset="";
    document.querySelectorAll("[data-view]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.view==="all")));
    page=0;
    filteredEntries=entries;
    renderTimeline();
  }
  function renderSources() {
    (data.raw.administrations || []).forEach(record=>
      addOption($("administration-select"),`${record.president} · ${record.start}–${record.end}`,record.id)
    );
    const sorted = entries.slice().sort((a,b)=>(a.sortYear??Infinity)-(b.sortYear??Infinity)||a.title.localeCompare(b.title));
    sorted.forEach(entry=>addOption($("cause-entry-select"),`${entry.dateDisplay} · ${entry.title}`,entry.id));
    const connectedExample=entries.find(entry=>entry.relationships.some(relation=>
      relation.relationshipStatus==="source-recorded reference"&&relation.targetEntryId&&relation.targetEntryId!==entry.id
    ));
    if(connectedExample)$("cause-entry-select").value=connectedExample.id;
  }

  fillFilters();
  renderSources();
  renderTimeline();
  renderComparison();
  renderPresidentialView();
  renderCauseEffect();
  renderDensity();
  renderMultiCategory();

  const filterIds = ["timeline-search","era-filter","category-filter","module-filter","year-from","year-to",
    "president-filter","congress-filter","conflict-filter","region-filter","figure-filter","legal-filter","verification-filter"];
  filterIds.forEach(id=>{
    $(id).addEventListener(id==="timeline-search"?"input":"change",()=>{
      page=0;
      activePreset="";
      document.querySelectorAll("[data-view]").forEach(button=>button.setAttribute("aria-pressed","false"));
      renderTimeline();
    });
  });
  $("decade-jump").addEventListener("change",()=>{
    if ($("decade-jump").value==="") return;
    const year=Number($("decade-jump").value);
    $("year-from").value=String(year);
    $("year-to").value=String(year+9);
    page=0;
    renderTimeline();
  });
  $("apply-year").addEventListener("click",()=>{
    if (!$("year-jump").value) {
      $("year-range-status").textContent="Enter a year to navigate.";
      return;
    }
    const year=Number($("year-jump").value);
    if (!Number.isInteger(year)||year<0||year>2026) {
      $("year-range-status").textContent="Enter a whole year from 0 through 2026.";
      return;
    }
    $("year-from").value=String(year);
    $("year-to").value=String(year);
    page=0;
    renderTimeline();
  });
  $("clear-search").addEventListener("click",()=>{$("timeline-search").value="";page=0;renderTimeline();});
  $("clear-years").addEventListener("click",()=>{$("year-from").value="";$("year-to").value="";page=0;renderTimeline();});
  $("clear-filters").addEventListener("click",clearAllFilters);
  $("previous-page").addEventListener("click",()=>{if(page>0){page--;renderTimeline();}});
  $("next-page").addEventListener("click",()=>{if((page+1)*pageSize<filteredEntries.length){page++;renderTimeline();}});
  document.querySelectorAll("[data-view]").forEach(button=>button.addEventListener("click",()=>applyPreset(button.dataset.view)));
  $("run-comparison").addEventListener("click",renderComparison);
  ["compare-era-a","compare-era-b"].forEach(id=>$(id).addEventListener("change",renderComparison));
  $("administration-select").addEventListener("change",renderPresidentialView);
  $("cause-entry-select").addEventListener("change",renderCauseEffect);
  ["density-start","density-end","density-category"].forEach(id=>$(id).addEventListener("change",renderDensity));
  $("multi-category-options").addEventListener("change",renderMultiCategory);
  $("select-all-categories").addEventListener("click",()=>{
    document.querySelectorAll("[data-multi-category]").forEach(input=>input.checked=true);
    renderMultiCategory();
  });
  $("clear-categories").addEventListener("click",()=>{
    document.querySelectorAll("[data-multi-category]").forEach(input=>input.checked=false);
    renderMultiCategory();
  });

  if (entries.length) selectEntry(entries[0].id);
  const requestedEntry = new URLSearchParams(location.search).get("entry");
  if (requestedEntry && entryById.has(requestedEntry)) selectEntry(requestedEntry);
})();

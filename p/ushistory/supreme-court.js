(() => {
  "use strict";
  const justices = window.US_SUPREME_JUSTICES || [];
  const cases = window.US_SUPREME_CASES || [];
  const timeline = window.US_JUDICIAL_TIMELINE || [];
  const structure = window.US_JUDICIAL_STRUCTURE || [];
  const chiefs = window.US_JUDICIAL_CHIEF_SUCCESSION || [];
  const sources = window.US_JUDICIAL_SOURCES || [];
  const presidents = window.US_PRESIDENTS || [];
  const constitution = window.US_CONSTITUTION || [];
  const legislation = window.US_HISTORY_LEGISLATION || [];
  const events = window.US_HISTORY_EVENTS || [];
  const figures = window.US_HISTORY_FIGURES || [];
  const documents = window.US_HISTORY_DOCUMENTS || [];
  const conflicts = window.US_CONGRESSIONAL_CONFLICTS || [];
  const congressionalActs = window.US_CONGRESSIONAL_LEGISLATION || [];
  const locations = window.US_HISTORY_LOCATIONS || [];
  const byId = records => new Map(records.map(record => [record.id, record]));
  const presidentById = byId(presidents);
  const justiceById = byId(justices);
  const caseById = byId(cases);
  const constitutionById = byId(constitution);
  const legislationById = byId(legislation);
  const sourceById = byId(sources);
  const $ = id => document.getElementById(id);
  const unique = values => [...new Set(values.filter(Boolean))];
  const node = (tag, text, className) => {
    const element = document.createElement(tag);
    if (text !== undefined && text !== null) element.textContent = String(text);
    if (className) element.className = className;
    return element;
  };
  const appendLink = (container, href, label, title = "") => {
    const link = node("a", label);
    link.href = href;
    if (title) link.title = title;
    container.append(link);
    return link;
  };
  const makeOption = (select, value, label) => {
    const option = node("option", label);
    option.value = value;
    select.append(option);
  };
  const setCount = (id, count, label) => { $(id).textContent = `${count} ${label}`; };
  const recordCard = (title, meta, body, className = "justice-record") => {
    const article = node("article", undefined, `panel ${className}`);
    article.append(node("h3", title), node("p", meta, "meta"));
    if (body) article.append(node("p", body));
    return article;
  };
  const caseCategories = unique(cases.map(item => item.category)).sort();
  const allTopics = unique(cases.flatMap(item => item.topics || [])).sort();

  function populateSelect(id, values) {
    const select = $(id);
    values.forEach(value => makeOption(select, value, value));
  }
  populateSelect("case-category", caseCategories);
  populateSelect("case-topic", allTopics);
  populateSelect("timeline-period", unique(timeline.map(item => item.period)).sort());
  populateSelect("timeline-category", unique(timeline.map(item => item.category)).sort());
  populateSelect("timeline-topic", unique([
    ...timeline.flatMap(item => item.topics || []),
    ...structure.flatMap(item => item.topics || [])
  ]).sort());
  for (const justice of justices) makeOption($("timeline-justice"), justice.id, justice.name);
  for (const president of presidents) makeOption($("justice-president"), president.id, president.name);
  $("timeline-justice").options[0].textContent = "All justices";
  $("justice-president").options[0].textContent = "All presidents";

  function presidentNames(ids) {
    return (ids || []).map(id => presidentById.get(id)?.name || `Unknown president (${id})`);
  }
  function justiceNames(ids) {
    return (ids || []).map(id => justiceById.get(id)?.name || `Unknown justice (${id})`);
  }
  function yearService(justice, year) {
    return (justice.service || []).some(interval =>
      interval.startYear <= year && (interval.endYear === null || interval.endYear >= year)
    );
  }
  function renderComposition(year, targetId, titleId) {
    const active = justices.filter(justice => yearService(justice, year));
    const chief = chiefs.find(item => item.startYear <= year && (item.endYear === null || item.endYear >= year));
    $(titleId).textContent = `Court in ${year} · ${active.length} listed`;
    const container = $(targetId);
    container.replaceChildren();
    if (!active.length) {
      container.append(node("p", "No year-matched justice entries are present in this index."));
      return;
    }
    container.append(node("p", chief ? `Chief Justice: ${chief.name}.` : "Chief Justice entry not available for this year."));
    const list = node("ul", undefined, "composition-list");
    active.sort((a, b) => a.name.localeCompare(b.name)).forEach(justice => {
      const item = node("li");
      item.append(node("span", justice.name));
      item.append(node("span", ` — appointed ${justice.appointmentYear} by ${presidentNames(justice.appointingPresidentIds).join(" / ")}`, "small-meta"));
      list.append(item);
    });
    container.append(list);
  }
  function renderCompositions() {
    const year = Number($("court-year").value);
    const compareYear = Number($("compare-year").value);
    $("court-year-label").textContent = year;
    $("compare-year-label").textContent = compareYear;
    renderComposition(year, "court-current", "court-current-title");
    renderComposition(compareYear, "court-compare", "court-compare-title");
  }

  function justiceMatches(justice, query, presidentFilter) {
    if (presidentFilter && !(justice.appointingPresidentIds || []).includes(presidentFilter)) return false;
    if (!query) return true;
    const searchable = [
      justice.id, justice.name, justice.role, justice.verificationStatus,
      presidentNames(justice.appointingPresidentIds).join(" "),
      justice.profile?.biography, justice.profile?.philosophy,
      ...(justice.profile?.opinions || []), justice.profile?.influence
    ].join(" ").toLowerCase();
    return searchable.includes(query);
  }
  function renderJustices() {
    const query = $("justice-search").value.trim().toLowerCase();
    const presidentFilter = $("justice-president").value;
    const filtered = justices.filter(item => justiceMatches(item, query, presidentFilter))
      .sort((a, b) => a.appointmentYear - b.appointmentYear || a.name.localeCompare(b.name));
    setCount("justice-count", justices.length, "roster entries");
    const results = $("justice-results");
    results.replaceChildren();
    if (!filtered.length) results.append(node("p", "No justice records match those filters.", "empty"));
    filtered.forEach(justice => {
      const meta = `Appointed ${justice.appointmentYear} · ${presidentNames(justice.appointingPresidentIds).join(" / ")} · ${justice.role}`;
      const article = recordCard(justice.name, meta, justice.profile?.biography || "Expanded biography and opinion list not yet source-checked for this entry.");
      article.id = `justice-${justice.id}`;
      const detail = node("p", justice.profile ? `${justice.profile.philosophy} Influence: ${justice.profile.influence}` : justice.verificationStatus);
      article.append(detail, node("span", justice.profile ? "Expanded profile · still requires citation review" : "Roster entry only · biographical research incomplete", "verification-tag"));
      if (justice.profile?.opinions?.length) article.append(node("p", `Selected opinions: ${justice.profile.opinions.join("; ")}.`));
      const links = node("div", undefined, "record-actions");
      (justice.appointingPresidentIds || []).forEach(id => {
        const president = presidentById.get(id);
        if (president) appendLink(links, `presidents.html#presidents`, `President ${president.name}`);
      });
      appendLink(links, "#timeline", "Judicial timeline");
      article.append(links);
      results.append(article);
    });
  }

  function matchNameRecords(dataset, searchNames, titleFields, sectionHref) {
    const matches = [];
    for (const searchName of searchNames || []) {
      const needle = searchName.toLowerCase();
      const match = dataset.find(record => titleFields.map(field => record[field] || "").join(" ").toLowerCase().includes(needle));
      if (match && !matches.some(item => item.id === match.id)) matches.push(match);
    }
    return matches.map(record => ({
      record,
      href:sectionHref === "index.html#timeline" ? `index.html#event-${record.id}` : sectionHref
    }));
  }
  function caseCrosslinks(record) {
    const group = node("div", undefined, "cross-links");
    const people = unique(record.presidentIds || []);
    people.forEach(id => {
      const president = presidentById.get(id);
      if (president) appendLink(group, "presidents.html#presidents", president.name);
    });
    (record.constitutionalIds || []).forEach(id => {
      const entry = constitutionById.get(id);
      if (entry) appendLink(group, "presidents.html#constitution", entry.name);
    });
    (record.legislationIds || []).forEach(id => {
      const entry = legislationById.get(id);
      if (entry) appendLink(group, "congress.html#legislation", entry.name);
    });
    (record.conflictIds || []).forEach(id => {
      const conflict = conflicts.find(item => item.id === id);
      if (conflict) appendLink(group, "congress.html#conflicts", conflict.title);
    });
    (record.figureIds || []).forEach(id => {
      const figure = figures.find(item => item.id === id);
      if (figure) appendLink(group, "index.html#figures", figure.name);
    });
    (record.eventIds || []).forEach(id => {
      const event = events.find(item => item.id === id);
      if (event) appendLink(group, `index.html#event-${event.id}`, event.name || event.title);
    });
    (record.documentIds || []).forEach(id => {
      const documentRecord = documents.find(item => item.id === id);
      if (documentRecord) appendLink(group, "index.html#documents", documentRecord.title || documentRecord.name);
    });
    const figureNames = record.figureSearch || [];
    matchNameRecords(figures, figureNames, ["name"], "index.html#figures").forEach(item => appendLink(group, item.href, `Figure: ${item.record.name}`));
    const eventNames = record.eventSearch || [];
    matchNameRecords(events, eventNames, ["name","title"], "index.html#timeline").forEach(item => appendLink(group, item.href, `Event: ${item.record.name || item.record.title}`));
    const documentNames = record.documentSearch || [];
    matchNameRecords(documents, documentNames, ["title","name"], "index.html#documents").forEach(item => appendLink(group, item.href, `Document: ${item.record.title || item.record.name}`));
    for (const placeId of record.locationIds || []) {
      const place = locations.find(row => row[0] === placeId);
      if (place) appendLink(group, "atlas.html", `Atlas: ${place[1]}`);
    }
    return group;
  }
  function renderCaseDetail(record) {
    const panel = $("case-detail");
    panel.replaceChildren();
    panel.dataset.caseId = record?.id || "";
    if (!record) {
      panel.append(node("p", "Select a case to explore its question, reasoning, context, consequences, and available cross-references."));
      return;
    }
    panel.append(node("h3", record.name), node("p", `${record.year} · ${record.citation || "Reporter citation not supplied"}`, "meta"));
    panel.append(node("span", record.citationVerification, "verification-tag"));
    const fields = [
      ["Legal question",record.question],
      ["Majority opinion",record.majority],
      ["Dissenting opinions",record.dissent || "No dissent is listed in this summary; the official opinion has not been checked here."],
      ["Vote breakdown",record.voteBreakdown || record.voteVerification],
      ["Historical circumstances",record.context],
      ["Legal reasoning",record.reasoning],
      ["Immediate consequences",record.consequences],
      ["Long-term impact",record.impact]
    ];
    fields.forEach(([label,value]) => {
      panel.append(node("h4", label), node("p", value || "Not populated; requires source review."));
    });
    panel.append(node("h4", "Constitutional provisions and related records"));
    const links = caseCrosslinks(record);
    if (links.childElementCount) panel.append(links);
    else panel.append(node("p", "No exact cross-reference was resolved in the loaded platform datasets."));
    if (record.sourceIds?.length) {
      const sourceLinks = node("div", undefined, "source-links");
      record.sourceIds.forEach(id => {
        const source = sourceById.get(id);
        if (source) {
          const link = appendLink(sourceLinks, source.url, source.institution, source.verificationStatus);
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }
      });
      panel.append(node("h4", "Research portals"), sourceLinks);
    }
  }
  function renderCases() {
    const query = $("case-search").value.trim().toLowerCase();
    const category = $("case-category").value;
    const topic = $("case-topic").value;
    const filtered = cases.filter(record => {
      if (category && record.category !== category) return false;
      if (topic && !(record.topics || []).includes(topic)) return false;
      const searchable = [record.id,record.name,record.year,record.citation,record.category,record.question,record.majority,record.dissent,record.reasoning,record.impact,...(record.topics || [])].join(" ").toLowerCase();
      return !query || searchable.includes(query);
    }).sort((a, b) => b.year - a.year || a.name.localeCompare(b.name));
    setCount("case-count", filtered.length, `of ${cases.length} selected cases`);
    const list = $("case-results");
    list.replaceChildren();
    if (!filtered.length) list.append(node("p", "No cases match those filters.", "empty"));
    filtered.forEach(record => {
      const article = node("article", undefined, "panel case-record");
      article.id = `case-${record.id}`;
      article.append(node("h3", record.name), node("p", `${record.year} · ${record.category}`, "meta"));
      article.append(node("p", record.question));
      const actions = node("div", undefined, "record-actions");
      const button = node("button", "View case");
      button.type = "button";
      button.addEventListener("click", () => renderCaseDetail(record));
      actions.append(button);
      article.append(actions);
      list.append(article);
    });
    if (filtered.length && !filtered.some(item => item.id === $("case-detail").dataset.caseId)) {
      renderCaseDetail(filtered[0]);
    }
    $("case-detail").dataset.caseId = filtered[0]?.id || "";
  }

  function renderTimeline() {
    const period = $("timeline-period").value;
    const justiceId = $("timeline-justice").value;
    const topic = $("timeline-topic").value.toLowerCase();
    const category = $("timeline-category").value;
    const filtered = timeline.filter(item =>
      (!period || item.period === period) &&
      (!category || item.category === category) &&
      (!justiceId || (item.justiceIds || []).includes(justiceId)) &&
      (!topic || (item.topics || []).some(value => value.toLowerCase() === topic))
    ).sort((a, b) => a.year - b.year || a.title.localeCompare(b.title));
    setCount("timeline-count", filtered.length, "timeline entries");
    const list = $("timeline-results");
    list.replaceChildren();
    if (!filtered.length) list.append(node("p", "No timeline entries match those filters.", "empty"));
    filtered.forEach(item => {
      const article = node("article", undefined, "timeline-entry");
      article.append(node("div", `${item.year} · ${item.period}`, "timeline-date"));
      const detail = node("div");
      detail.append(node("h3", item.title), node("p", item.summary), node("p", `${item.category}${item.topics?.length ? ` · ${item.topics.join(" · ")}` : ""}`, "meta"));
      const relation = node("div", undefined, "record-actions");
      (item.caseIds || []).forEach(id => {
        const record = caseById.get(id);
        if (!record) return;
        const button = node("button", `Open ${record.name}`);
        button.type = "button";
        button.addEventListener("click", () => {
          renderCaseDetail(record);
          $("case-detail").dataset.caseId = id;
          location.hash = "cases";
        });
        relation.append(button);
      });
      (item.justiceIds || []).forEach(id => {
        const justice = justiceById.get(id);
        if (justice) appendLink(relation, "#justices", justice.name);
      });
      if (relation.childElementCount) detail.append(relation);
      const sourceIds = item.sourceIds || [];
      const status = sourceIds.map(id => sourceById.get(id)?.verificationStatus).filter(Boolean)[0];
      if (status) detail.append(node("span", status, "verification-tag"));
      article.append(detail);
      list.append(article);
    });
  }

  function renderStructure() {
    const query = $("structure-search").value.trim().toLowerCase();
    const filtered = structure.filter(item => [item.title,item.summary,...(item.topics || [])].join(" ").toLowerCase().includes(query));
    const list = $("structure-results");
    list.replaceChildren();
    if (!filtered.length) list.append(node("p", "No reference entries match that search.", "empty"));
    filtered.forEach(item => {
      const article = node("article", undefined, "panel structure-entry");
      const details = node("details");
      details.append(node("summary", item.title), node("p", item.summary));
      const topics = node("p", `Topics: ${(item.topics || []).join(", ")}`, "meta");
      details.append(topics);
      const refLinks = node("div", undefined, "cross-links");
      (item.constitutionalIds || []).forEach(id => {
        const entry = constitutionById.get(id);
        if (entry) appendLink(refLinks, "presidents.html#constitution", entry.name);
      });
      (item.caseIds || []).forEach(id => {
        const record = caseById.get(id);
        if (record) {
          const button = node("button", record.name);
          button.type = "button";
          button.addEventListener("click", () => {
            renderCaseDetail(record);
            $("case-detail").dataset.caseId = record.id;
            location.hash = "cases";
          });
          refLinks.append(button);
        }
      });
      if (refLinks.childElementCount) details.append(refLinks);
      article.append(details);
      list.append(article);
    });
  }

  function renderSources() {
    setCount("source-count", sources.length, "source portals");
    const list = $("source-list");
    list.replaceChildren();
    sources.forEach(source => {
      const article = node("article", undefined, "panel source-entry");
      const heading = node("div");
      heading.append(node("h3", source.institution), node("p", source.title, "meta"));
      const detail = node("div");
      const link = appendLink(detail, source.url, source.url);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      detail.append(node("p", source.verificationStatus, "verification"));
      article.append(heading, detail);
      list.append(article);
    });
  }

  function runSimulations() {
    $("case-simulation").addEventListener("submit", event => {
      event.preventDefault();
      const route = $("case-route").value;
      const outcome = $("petition-outcome").value;
      let text;
      if (route === "original") {
        text = "Some limited categories begin in the Supreme Court under Article III. The Court's original jurisdiction is not a general shortcut for every dispute; check the constitutional category and governing statute.";
      } else {
        const path = route === "state"
          ? "A final state-court judgment may be reviewable when a federal question is properly presented and the state-ground rules permit review."
          : "A federal case commonly proceeds from a district court to a court of appeals, subject to statutory jurisdiction and procedural rules.";
        text = outcome === "grant"
          ? `${path} The Court grants only a small fraction of petitions; the rule of four is a convention for granting review, not a decision on the merits.`
          : `${path} Denial of certiorari leaves the lower-court judgment in place but does not endorse its reasoning.`;
      }
      $("case-simulation-result").textContent = text;
    });
    $("appointment-simulation").addEventListener("submit", event => {
      event.preventDefault();
      const yes = Number($("confirm-yes").value);
      const present = Number($("confirm-present").value);
      if (!Number.isInteger(yes) || !Number.isInteger(present) || present < 1 || present > 100 || yes < 0 || yes > present) {
        $("appointment-simulation-result").textContent = "Enter whole-number votes with yes votes no greater than the number present.";
        return;
      }
      const threshold = Math.floor(present / 2) + 1;
      $("appointment-simulation-result").textContent = yes >= threshold
        ? `Under this simplified majority-of-votes-cast model, ${yes} yes votes meet the ${threshold}-vote threshold. Senate rules and attendance practices are not fully represented.`
        : `${yes} yes votes do not meet the ${threshold}-vote threshold in this simplified model.`;
    });
    $("interpretation-simulation").addEventListener("submit", event => {
      event.preventDefault();
      const question = $("interpretation-question").value.trim() || "the selected constitutional question";
      const descriptions = {
        text:"A text-focused analysis examines the provision's words, grammar, and legal context at the relevant time.",
        history:"A historical analysis asks how the provision was adopted, understood, and applied, while recognizing limits in the surviving record.",
        precedent:"A precedent-focused analysis considers holdings, doctrinal rules, consistency, reliance, and whether the current dispute is materially different.",
        structure:"A structural analysis considers how the provision fits the Constitution's allocation of authority and what practical consequences follow."
      };
      $("interpretation-result").textContent = `For “${question},” this emphasis asks: ${descriptions[$("interpretation-method").value]} Courts may combine or dispute these approaches; the method alone does not determine an outcome.`;
    });
    $("court-route-simulation").addEventListener("submit", event => {
      event.preventDefault();
      const start = $("route-start").value;
      const appeal = $("route-appeal").value;
      const review = $("route-review").value;
      const startText = start === "district"
        ? "A federal district court hears the case first."
        : "A state trial court hears the case; Supreme Court review generally requires a federal question in a reviewable final state judgment.";
      const appealText = appeal === "none"
        ? "There is no appellate decision yet, so the ordinary appellate route has not been completed."
        : `The intermediate court ${appeal === "affirm" ? "affirms" : "reverses or remands"} under its applicable standard of review.`;
      let reviewText = review === "grant"
        ? "If the Supreme Court has jurisdiction and grants review, it considers the questions accepted for review."
        : review === "deny"
          ? "If certiorari is denied, the lower-court judgment remains in effect; denial is not a merits ruling."
          : "Without a petition or jurisdictional basis, there is no Supreme Court merits review in this scenario.";
      if (start === "state" && appeal === "none") reviewText = "State-court appellate review and a final judgment with a properly presented federal question are ordinarily needed before Supreme Court review.";
      $("route-simulation-result").textContent = `${startText} ${appealText} ${reviewText} Actual paths vary by jurisdiction and statute.`;
    });
    $("precedent-simulation").addEventListener("submit", event => {
      event.preventDefault();
      const name = $("precedent-name").value.trim() || "the selected precedent";
      const outcomes = {
        follow:`A court follows ${name} when its controlling rule governs the present issue; lower courts are ordinarily bound by applicable higher-court precedent.`,
        distinguish:`A court distinguishes ${name} when material facts or legal issues differ, explaining why the prior rule does not control this case.`,
        limit:`A court may limit ${name} by clarifying the rule's scope or applying it only in defined circumstances without formally overruling it.`,
        overrule:`A court with authority may overrule ${name} in a later case, replacing its rule and explaining the reasons. A lower court cannot overrule binding Supreme Court precedent.`
      };
      $("precedent-result").textContent = `${outcomes[$("precedent-treatment").value]} Real decisions consider precedent, reliance, workability, and constitutional or statutory context.`;
    });
  }

  $("court-year").addEventListener("input", renderCompositions);
  $("compare-year").addEventListener("input", renderCompositions);
  $("justice-search").addEventListener("input", renderJustices);
  $("justice-president").addEventListener("change", renderJustices);
  ["case-search","case-category","case-topic"].forEach(id => $(id).addEventListener(id === "case-search" ? "input" : "change", renderCases));
  ["timeline-period","timeline-justice","timeline-topic","timeline-category"].forEach(id => $(id).addEventListener("change", renderTimeline));
  $("structure-search").addEventListener("input", renderStructure);
  const queryParams = new URLSearchParams(location.search);
  const requestedJustice = queryParams.get("justice");
  if (justices.some(record=>record.id===requestedJustice)) $("justice-search").value=requestedJustice;
  const requestedCase = queryParams.get("case");
  if (cases.some(record=>record.id===requestedCase)) $("case-search").value=requestedCase;
  renderCompositions();
  renderJustices();
  renderCases();
  renderTimeline();
  renderStructure();
  renderSources();
  runSimulations();
})();

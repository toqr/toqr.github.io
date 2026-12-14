(() => {
  "use strict";
  const congresses = window.US_CONGRESSIONAL_SESSIONS;
  const leaders = window.US_CONGRESSIONAL_LEADERSHIP;
  const acts = window.US_CONGRESSIONAL_LEGISLATION;
  const conflicts = window.US_CONGRESSIONAL_CONFLICTS;
  const sources = window.US_CONGRESSIONAL_SOURCES;
  const sourceById = new Map(sources.map(source => [source.id, source]));
  const legislationById = new Map((window.US_HISTORY_LEGISLATION || []).map(record => [record.id, record]));
  const presidentsById = new Map(window.US_PRESIDENTS.map(president => [president.id, president]));
  const partiesById = new Map(window.US_PARTY_HISTORY.map(party => [party.id, party]));
  const constitutionById = new Map(window.US_CONSTITUTION.map(entry => [entry.id, entry]));
  const $ = id => document.getElementById(id);
  const text = (tag, value, className) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = value == null ? "" : String(value);
    return node;
  };
  const option = (label, value) => {
    const node = document.createElement("option");
    node.textContent = label;
    node.value = value;
    return node;
  };
  const unique = values => [...new Set(values)];

  function appendSourceLinks(container, ids) {
    const links = document.createElement("div");
    links.className = "related-links";
    for (const id of unique(ids || [])) {
      const source = sourceById.get(id);
      if (!source) continue;
      const link = document.createElement("a");
      link.href = source.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = source.institution;
      link.title = source.verificationStatus;
      links.append(link);
    }
    if (links.childElementCount) container.append(links);
  }

  function historicalPeriod(year) {
    if (year < 1800) return "Founding and early republic";
    if (year < 1828) return "Early republic";
    if (year < 1861) return "Expansion and sectional crisis";
    if (year < 1877) return "Civil War and Reconstruction";
    if (year < 1917) return "Industrial and Progressive eras";
    if (year < 1945) return "World wars and interwar";
    if (year < 1964) return "Postwar and early Cold War";
    if (year < 1991) return "Civil rights and late Cold War";
    return "Contemporary Congress";
  }

  function renderCongressResults() {
    const query = $("congress-search").value.trim().toLowerCase();
    const results = congresses.filter(record => [
      record.ordinal, record.number, record.start, record.end, record.partyControlNote, record.historicalContext,
      record.houseControl, record.senateControl
    ].join(" ").toLowerCase().includes(query));
    const fragment = document.createDocumentFragment();
    for (const record of results) {
      const button = text("button", `${record.ordinal} · ${record.startYear}–${String(record.endYear).slice(-2)}`, "congress-index-button");
      button.type = "button";
      button.setAttribute("aria-label", `${record.ordinal} Congress, ${record.startYear} to ${record.endYear}`);
      button.addEventListener("click", () => {
        $("congress-select").value = String(record.number);
        renderCongress();
      });
      fragment.append(button);
    }
    if (!results.length) fragment.append(text("p", "No Congress records match that search.", "empty"));
    $("congress-results").replaceChildren(fragment);
    $("congress-count").textContent = `${congresses.length} numbered Congresses · ${congresses.reduce((sum, record) => sum + record.sessions.length, 0)} annual-year slots`;
  }

  function renderCongress() {
    const record = congresses.find(item => item.number === Number($("congress-select").value));
    if (!record) return;
    const sessions = record.sessions;
    const previousSession = $("annual-session-select").value;
    $("annual-session-select").replaceChildren(...sessions.map(session =>
      option(`Annual year ${session.annualYear} · ${session.calendarYear}`, session.id)
    ));
    if (sessions.some(session => session.id === previousSession)) $("annual-session-select").value = previousSession;
    const session = sessions.find(item => item.id === $("annual-session-select").value) || sessions[0];
    const detail = document.createElement("article");
    detail.className = "panel";
    detail.id = `congress-record-${record.number}`;
    detail.append(text("h3", `${record.ordinal} Congress (${record.startYear}–${record.endYear})`));
    detail.append(text("p", `Congress term: ${record.start} to ${record.end}.`));
    detail.append(text("p", record.historicalContext));
    detail.append(text("p", `House control: ${record.houseControl || "Not populated"} · Senate control: ${record.senateControl || "Not populated"}.`));
    detail.append(text("p", record.partyControlNote, "unverified"));
    const sessionInfo = document.createElement("div");
    sessionInfo.append(text("h4", `Annual year slot ${session.annualYear} · ${session.calendarYear}`));
    sessionInfo.append(text("p", `Official convening date: ${session.sessionStart || "not populated"} · official adjournment date: ${session.sessionEnd || "not populated"}.`));
    sessionInfo.append(text("p", session.note, "unverified"));
    detail.append(sessionInfo);
    const relevantLeaders = leaders.filter(leader =>
      leader.startYear <= record.endYear && leader.endYear >= record.startYear
    );
    if (relevantLeaders.length) {
      detail.append(text("h4", "Selected recorded leadership during this term"));
      detail.append(text("p", relevantLeaders.map(leader => `${leader.name} — ${leader.chamber} ${leader.office}`).slice(0, 8).join("; ")));
    }
    appendSourceLinks(detail, record.sourceIds);
    $("congress-detail").replaceChildren(detail);
  }

  function renderPartyControl() {
    const houseFilter = $("house-control-filter").value;
    const senateFilter = $("senate-control-filter").value;
    const filtered = congresses.filter(record => record.houseControl && record.senateControl)
      .filter(record => !houseFilter || record.houseControl === houseFilter)
      .filter(record => !senateFilter || record.senateControl === senateFilter);
    const tbody = document.createDocumentFragment();
    for (const record of filtered) {
      const row = document.createElement("tr");
      row.append(
        text("td", `${record.ordinal} Congress`),
        text("td", `${record.startYear}–${record.endYear}`),
        text("td", record.houseControl),
        text("td", record.senateControl),
        text("td", record.partyControlNote)
      );
      tbody.append(row);
    }
    if (!filtered.length) {
      const row = document.createElement("tr");
      row.append(text("td", "No matching party-control summaries are populated.", "",));
      row.firstElementChild.colSpan = 5;
      tbody.append(row);
    }
    $("control-table").replaceChildren(tbody);
    $("control-count").textContent = `${filtered.length} summarized of ${congresses.length} Congresses`;
  }

  function renderLeadership() {
    const query = $("leader-search").value.trim().toLowerCase();
    const chamber = $("chamber-filter").value;
    const results = leaders.filter(leader => (!chamber || leader.chamber === chamber) &&
      `${leader.name} ${leader.chamber} ${leader.office} ${leader.party} ${leader.startYear} ${leader.endYear}`.toLowerCase().includes(query));
    const fragment = document.createDocumentFragment();
    for (const leader of results) {
      const card = document.createElement("article");
      card.className = "congress-card";
      card.id = `leader-${leader.id}`;
      card.append(text("h3", leader.name), text("p", `${leader.chamber} · ${leader.office}`, "meta"));
      card.append(text("p", `${leader.startYear}–${leader.endYear} · ${leader.party}`));
      const congressMatches = congresses.filter(congress =>
        congress.startYear <= leader.endYear && congress.endYear >= leader.startYear
      ).map(congress => congress.number);
      card.append(text("p", `Related Congress numbers: ${unique(congressMatches).join(", ") || "not assigned"}.`, "meta"));
      if (leader.linkedFigureIds.length || leader.linkedPresidentIds.length) {
        const nav = document.createElement("div");
        nav.className = "related-links";
        if (leader.linkedFigureIds.length) {
          const link = document.createElement("a");
          link.href = "index.html#figures";
          link.textContent = "Encyclopedia figure record";
          nav.append(link);
        }
        for (const id of leader.linkedPresidentIds) {
          const president = presidentsById.get(id);
          const link = document.createElement("a");
          link.href = "presidents.html#presidents";
          link.textContent = `${president.name} presidential record`;
          nav.append(link);
        }
        card.append(nav);
      }
      appendSourceLinks(card, leader.sourceIds);
      fragment.append(card);
    }
    if (!results.length) fragment.append(text("p", "No leadership entries match the selected filters.", "empty"));
    $("leadership-list").replaceChildren(fragment);
    $("leader-count").textContent = `${leaders.length} selected leadership records`;
  }

  function renderRelated(record, container) {
    const links = document.createElement("div");
    links.className = "related-links";
    for (const id of record.relatedPresidentIds || []) {
      const president = presidentsById.get(id);
      if (president) {
        const link = document.createElement("a");
        link.href = "presidents.html#presidents";
        link.textContent = `${president.name} (president)`;
        links.append(link);
      }
    }
    for (const id of record.relatedPartyIds || []) {
      const party = partiesById.get(id);
      if (party) {
        const link = document.createElement("a");
        link.href = "presidents.html#parties";
        link.textContent = `${party.name} (party history)`;
        links.append(link);
      }
    }
    for (const id of record.relatedConstitutionIds || []) {
      const entry = constitutionById.get(id);
      if (entry) {
        const link = document.createElement("a");
        link.href = "presidents.html#constitution";
        link.textContent = `${entry.name} (constitutional reference)`;
        links.append(link);
      }
    }
    if (record.relatedEventIds?.length) {
      const link = document.createElement("a");
      link.href = "index.html#timeline";
      link.textContent = `${record.relatedEventIds.length} related encyclopedia event(s)`;
      links.append(link);
    }
    if (record.relatedFigureIds?.length) {
      const link = document.createElement("a");
      link.href = "index.html#figures";
      link.textContent = `${record.relatedFigureIds.length} related figure record(s)`;
      links.append(link);
    }
    if (record.relatedDocumentIds?.length) {
      const link = document.createElement("a");
      link.href = "index.html#documents";
      link.textContent = `${record.relatedDocumentIds.length} related document(s)`;
      links.append(link);
    }
    if (record.relatedLegislationIds?.length) {
      const link = document.createElement("a");
      link.href = "index.html#explorers";
      link.textContent = `${record.relatedLegislationIds.length} related legislation record(s)`;
      links.append(link);
    }
    if (record.relatedCongressNumbers?.length) {
      for (const number of record.relatedCongressNumbers) {
        const link = document.createElement("a");
        link.href = "#sessions";
        link.textContent = `${congresses[number - 1].ordinal} Congress`;
        link.addEventListener("click", event => {
          event.preventDefault();
          $("congress-select").value = String(number);
          renderCongress();
          $("sessions").scrollIntoView({behavior:"smooth"});
        });
        links.append(link);
      }
    }
    if (links.childElementCount) container.append(links);
  }

  function renderLegislation() {
    const query = $("legislation-search").value.trim().toLowerCase();
    const period = $("legislation-period").value;
    const results = acts.filter(act =>
      (!period || historicalPeriod(Number(act.date.slice(0, 4))) === period) &&
      `${act.name} ${act.date} ${act.provisions} ${act.politicalContext} ${act.consequences} ${act.sponsors.join(" ")}`.toLowerCase().includes(query)
    );
    const fragment = document.createDocumentFragment();
    for (const act of results) {
      const article = document.createElement("details");
      article.className = "entry";
      article.id = act.id;
      article.append(text("summary", `${act.date} · ${act.name}`));
      article.append(text("p", act.provisions));
      article.append(text("p", `Political circumstances: ${act.politicalContext}`));
      article.append(text("p", `Consequences: ${act.consequences}`));
      article.append(text("p", `Legislative sponsors or leaders: ${act.sponsors.join(", ") || "Not populated"} · ${act.sponsorStatus}`, "meta"));
      renderRelated(act, article);
      const existing = legislationById.get(act.existingLegislationId);
      if (existing) {
        const link = document.createElement("a");
        link.href = "index.html#explorers";
        link.textContent = `View existing encyclopedia legislation entry: ${existing.name}`;
        article.append(link);
      }
      appendSourceLinks(article, act.sourceIds);
      fragment.append(article);
    }
    if (!results.length) fragment.append(text("p", "No legislative records match that search and period.", "empty"));
    $("legislation-list").replaceChildren(fragment);
    $("legislation-count").textContent = `${acts.length} expanded entries linked to existing legislation IDs`;
  }

  function renderConflicts() {
    const query = $("conflict-search").value.trim().toLowerCase();
    const results = conflicts.filter(record =>
      `${record.title} ${record.start} ${record.end} ${record.chamber} ${record.type} ${record.summary} ${record.outcome}`.toLowerCase().includes(query)
    );
    const fragment = document.createDocumentFragment();
    for (const conflict of results) {
      const article = document.createElement("details");
      article.className = "entry";
      article.id = conflict.id;
      article.append(text("summary", `${conflict.start}–${conflict.end} · ${conflict.title}`));
      article.append(text("p", `${conflict.chamber} · ${conflict.type}`,"meta"));
      article.append(text("p", conflict.summary), text("p", `Outcome: ${conflict.outcome}`));
      renderRelated(conflict, article);
      appendSourceLinks(article, conflict.sourceIds);
      fragment.append(article);
    }
    if (!results.length) fragment.append(text("p", "No conflicts match that search.", "empty"));
    $("conflict-list").replaceChildren(fragment);
    $("conflict-count").textContent = `${conflicts.length} selected congressional conflicts`;
  }

  function renderTimeline() {
    const query = $("timeline-search").value.trim().toLowerCase();
    const entries = [
      ...acts.map(act => ({date:act.date,title:act.name,summary:act.politicalContext,recordId:act.id,kind:"legislation"})),
      ...conflicts.map(conflict => ({date:conflict.start,title:conflict.title,summary:conflict.summary,recordId:conflict.id,kind:"conflict"}))
    ].filter(item => `${item.date} ${item.title} ${item.summary}`.toLowerCase().includes(query))
      .sort((a,b) => a.date.localeCompare(b.date));
    const fragment = document.createDocumentFragment();
    for (const item of entries) {
      const row = document.createElement("article");
      row.className = "timeline-entry";
      row.append(text("div", item.date, "timeline-date"));
      const body = document.createElement("div");
      body.append(text("h3", item.title), text("p", item.summary));
      const link = document.createElement("a");
      link.href = item.kind === "legislation" ? "#legislation" : "#conflicts";
      link.dataset.recordId = item.recordId;
      link.dataset.recordKind = item.kind;
      link.textContent = "Open full record";
      link.addEventListener("click", event => {
        event.preventDefault();
        let target;
        if (item.kind === "legislation") {
          $("legislation-search").value = "";
          $("legislation-period").value = "";
          renderLegislation();
          target = document.getElementById(item.recordId);
        } else {
          $("conflict-search").value = "";
          renderConflicts();
          target = document.getElementById(item.recordId);
        }
        if (target) {
          if (target instanceof HTMLDetailsElement) target.open = true;
          target.scrollIntoView({behavior:"smooth",block:"start"});
        }
      });
      body.append(link);
      row.append(body);
      fragment.append(row);
    }
    if (!entries.length) fragment.append(text("p", "No timeline entries match that search.", "empty"));
    $("congress-timeline").replaceChildren(fragment);
  }

  function renderSources() {
    const fragment = document.createDocumentFragment();
    for (const source of sources) {
      const article = document.createElement("article");
      article.className = "source-record";
      const identity = document.createElement("div");
      identity.append(text("strong", source.institution), text("p", source.title));
      const detail = document.createElement("div");
      const link = document.createElement("a");
      link.href = source.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = source.url;
      detail.append(link, text("p", source.verificationStatus, "unverified"));
      article.append(identity, detail);
      fragment.append(article);
    }
    $("source-list").replaceChildren(fragment);
  }

  function boundedInteger(id, minimum, maximum) {
    const value = Number($(id).value);
    return Number.isInteger(value) && value >= minimum && value <= maximum ? value : null;
  }
  function output(id, message) { $(id).textContent = message; }

  $("bill-form").addEventListener("submit", event => {
    event.preventDefault();
    const house = boundedInteger("bill-house",0,435);
    const senate = boundedInteger("bill-senate",0,100);
    if (house === null || senate === null) return output("bill-output","Enter votes within the limits of each chamber.");
    output("bill-output",house >= 218 && senate >= 51
      ? "The bill passes both chambers under this full-membership-majority model and may be presented to the President."
      : "The bill does not pass both chambers in this simplified model.");
  });

  $("filibuster-form").addEventListener("submit", event => {
    event.preventDefault();
    const votes = boundedInteger("cloture-votes",0,100);
    if (votes === null) return output("cloture-output","Enter a Senate vote count from 0 to 100.");
    const type = $("cloture-type").value;
    const threshold = type === "ordinary" ? 60 : 51;
    output("cloture-output",votes >= threshold
      ? `The scenario reaches the simplified ${threshold}-vote cloture threshold. Actual exceptions and Senate rules are not modeled.`
      : `The scenario does not reach the simplified ${threshold}-vote threshold; debate may continue. Reconciliation and nominations follow different rules.`);
  });

  $("veto-form").addEventListener("submit", event => {
    event.preventDefault();
    const house = boundedInteger("override-house",0,435);
    const senate = boundedInteger("override-senate",0,100);
    if (house === null || senate === null) return output("veto-output","Enter votes within the limits of each chamber.");
    output("veto-output",house >= 290 && senate >= 67
      ? "Two-thirds thresholds are met in both chambers; the veto is overridden in this simplified scenario."
      : "The vote does not reach two-thirds in both chambers; the veto stands in this simplified scenario.");
  });

  $("impeachment-form").addEventListener("submit", event => {
    event.preventDefault();
    const house = boundedInteger("impeach-house",0,435);
    const senate = boundedInteger("impeach-senate",0,100);
    if (house === null || senate === null) return output("impeach-output","Enter votes within the limits of each chamber.");
    if (house < 218) return output("impeach-output","The House does not reach a simple majority to impeach under this full-membership model.");
    output("impeach-output",senate >= 67
      ? "The House impeaches and the Senate reaches a two-thirds conviction threshold, assuming all 100 senators participate."
      : "The House impeaches, but the Senate does not reach the two-thirds conviction threshold.");
  });

  $("shutdown-form").addEventListener("submit", event => {
    event.preventDefault();
    const days = boundedInteger("gap-days",0,365);
    if (days === null) return output("shutdown-output","Enter a duration between 0 and 365 days.");
    const status = $("funding-status").value;
    if (status === "gap" && days === 0) return output("shutdown-output","A funding gap is selected; enter a duration greater than zero.");
    if (status === "gap") return output("shutdown-output",`A lapse of ${days} day(s) is modeled. Some activities may continue under exceptions; agency-specific operations are not simulated.`);
    if (days > 0) return output("shutdown-output","A continuing resolution or appropriations law is selected, so the entered funding-gap duration is inconsistent.");
    output("shutdown-output",status === "cr"
      ? "A continuing resolution temporarily provides budget authority; it does not mean all full-year appropriations are enacted."
      : "Appropriations are enacted before the deadline; this scenario has no funding lapse.");
  });

  $("congress-select").replaceChildren(...congresses.map(record => option(
    `${record.ordinal} Congress · ${record.startYear}–${String(record.endYear).slice(-2)}`, record.number
  )));
  $("congress-select").value = "119";
  const requestedCongress = Number(new URLSearchParams(location.search).get("congress"));
  if (congresses.some(record=>record.number===requestedCongress)) $("congress-select").value=String(requestedCongress);
  const periods = unique(acts.map(act => historicalPeriod(Number(act.date.slice(0,4)))));
  $("legislation-period").append(...periods.map(period => option(period,period)));
  $("leader-count").textContent = `${leaders.length} selected leadership records`;

  $("congress-select").addEventListener("change", renderCongress);
  $("annual-session-select").addEventListener("change", renderCongress);
  $("congress-search").addEventListener("input", renderCongressResults);
  $("house-control-filter").addEventListener("change", renderPartyControl);
  $("senate-control-filter").addEventListener("change", renderPartyControl);
  $("leader-search").addEventListener("input", renderLeadership);
  $("chamber-filter").addEventListener("change", renderLeadership);
  $("legislation-search").addEventListener("input", renderLegislation);
  $("legislation-period").addEventListener("change", renderLegislation);
  $("conflict-search").addEventListener("input", renderConflicts);
  $("timeline-search").addEventListener("input", renderTimeline);

  renderCongressResults();
  renderCongress();
  renderPartyControl();
  renderLeadership();
  renderLegislation();
  renderConflicts();
  renderTimeline();
  renderSources();
})();

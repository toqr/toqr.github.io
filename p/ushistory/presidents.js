(() => {
  "use strict";
  const presidents = window.US_PRESIDENTS;
  const elections = window.US_ELECTIONS;
  const administrations = window.US_ADMINISTRATIONS;
  const constitution = window.US_CONSTITUTION;
  const parties = window.US_PARTY_HISTORY;
  const economicHistory = window.US_ECONOMIC_HISTORY;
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
  const safeDate = value => value === "present" ? "Present" : value;
  const presidentById = new Map(presidents.map(president => [president.id, president]));

  function populateSelect(select, items, labelFor, valueFor) {
    select.replaceChildren(...items.map(item => option(labelFor(item), valueFor(item))));
  }

  function presidentCard(president) {
    const article = text("article", "", "president-card");
    article.id = `president-${president.id}`;
    article.append(text("h3", president.name));
    article.append(text("div", `${president.number} president · ${president.party}`, "meta"));
    article.append(text("p", `Born ${president.birth}${president.death ? ` · Died ${president.death}` : " · Living"}`, "small-meta"));
    article.append(text("p", `Vice presidents: ${president.vicePresidents.join(", ") || "None served"}`));
    article.append(text("p", president.succession));
    const sections = [
      ["Background and career", `${president.background} ${president.career}`],
      ["Domestic policy", president.domestic],
      ["Foreign policy", president.foreign],
      ["Economic conditions", president.economy],
      ["Controversies and criticism", president.controversies],
      ["Accomplishments and legacy", `${president.achievements} ${president.legacy}`],
      ["Major laws and appointments", `Legislation: ${president.laws.join("; ") || "No item listed"}. Supreme Court appointments: ${president.court.join("; ") || "No appointment listed"}.`]
    ];
    for (const [heading, content] of sections) {
      article.append(text("div", heading, "card-subhead"), text("p", content));
    }
    article.append(text("p", `Election years: ${president.elections.join(", ") || "Not listed"}. ${president.verification}`, "small-meta"));
    return article;
  }

  function renderPresidents() {
    const query = $("president-search").value.trim().toLowerCase();
    const selected = presidentById.get($("president-select").value);
    const compared = presidentById.get($("president-compare").value);
    let rows = query
      ? presidents.filter(p => Object.values(p).flat(Infinity).join(" ").toLowerCase().includes(query))
      : [selected, compared].filter(Boolean);
    if (rows.length === 0) rows = [];
    rows = [...new Map(rows.map(president=>[president.id,president])).values()];
    $("president-cards").replaceChildren(...rows.map(presidentCard));
    if (!rows.length) $("president-cards").append(text("p", "No presidential records match that search.", "empty"));
  }

  function renderElection(election, container) {
    const heading = document.createElement("div");
    heading.className = "election-title";
    if (container.id === "election-results") heading.id = `election-${election.year}`;
    heading.append(text("h3", `${election.year} election`), text("span", `${election.electoralVotes} electoral votes · ${election.party}`));
    const note = text("p", election.note);
    const grid = document.createElement("div");
    grid.className = "candidate-grid";
    const maxVotes = Math.max(...election.candidates.map(candidate => candidate.electoralVotes), 1);
    for (const candidate of election.candidates) {
      const card = document.createElement("div");
      card.className = "candidate";
      card.append(text("strong", candidate.name), text("span", `${candidate.party} · ${candidate.electoralVotes} electoral votes`));
      const barWrap = document.createElement("div");
      barWrap.className = "bar-wrap";
      barWrap.setAttribute("role", "img");
      barWrap.setAttribute("aria-label", `${candidate.electoralVotes} electoral votes`);
      const bar = document.createElement("div");
      bar.className = "bar";
      bar.style.width = `${Math.max(1, candidate.electoralVotes / maxVotes * 100)}%`;
      barWrap.append(bar);
      card.append(barWrap);
      grid.append(card);
    }
    container.replaceChildren(heading, note, grid,
      text("p", election.dataNote, "small-meta"),
      text("p", election.verification, "small-meta"));
  }

  function renderElections() {
    const current = elections.find(item => item.year === Number($("election-select").value));
    const comparison = elections.find(item => item.year === Number($("election-compare").value));
    if (current) renderElection(current, $("election-results"));
    if (comparison) renderElection(comparison, $("election-comparison"));
  }

  function renderConstitution() {
    const query = $("constitution-search").value.trim().toLowerCase();
    const rows = constitution.filter(item => `${item.name} ${item.kind} ${item.summary} ${item.context || ""} ${item.interpretation || ""}`.toLowerCase().includes(query));
    const fragment = document.createDocumentFragment();
    for (const item of rows) {
      const details = document.createElement("details");
      details.className = "entry";
      details.id = `constitution-${item.id}`;
      const summary = text("summary", `${item.name}${item.date ? ` · Ratified ${item.date}` : ""}`);
      details.append(summary, text("p", item.summary), text("p", item.context || "", "entry-meta"));
      if (item.interpretation) details.append(text("p", item.interpretation));
      if (item.status) details.append(text("p", item.status, "entry-meta"));
      fragment.append(details);
    }
    if (!rows.length) fragment.append(text("p", "No constitutional entries match that search.", "empty"));
    $("constitution-list").replaceChildren(fragment);
  }

  function renderParties() {
    const fragment = document.createDocumentFragment();
    for (const party of parties) {
      const article = text("article", "", "party-card");
      article.append(text("h3", party.name), text("p", party.period, "small-meta"));
      article.append(text("p", party.position));
      article.append(text("p", party.change));
      if (party.caveat) article.append(text("p", party.caveat, "small-meta"));
      fragment.append(article);
    }
    $("party-list").replaceChildren(fragment);
  }

  function renderAdministrations() {
    const query = $("administration-search").value.trim().toLowerCase();
    const rows = administrations.filter(item => `${item.id} ${item.president} ${item.party} ${item.start} ${item.end}`.toLowerCase().includes(query));
    const fragment = document.createDocumentFragment();
    for (const administration of rows) {
      const article = text("article", "", "timeline-entry");
      article.id = `admin-${administration.id}`;
      article.append(text("div", `${safeDate(administration.start)} — ${safeDate(administration.end)}`, "timeline-date"));
      const details = document.createElement("div");
      details.append(text("h3", administration.president), text("p", `${administration.party} · Vice president(s): ${administration.vicePresident || "None served"}`));
      details.append(text("p", administration.status === "ongoing" ? "Ongoing administration; historical assessment is provisional." : administration.verification, "small-meta"));
      const related = document.createElement("a");
      related.href = "index.html#timeline";
      related.textContent = "Browse connected encyclopedia timeline";
      details.append(related);
      article.append(details);
      fragment.append(article);
    }
    if (!rows.length) fragment.append(text("p", "No administrations match that search.", "empty"));
    $("administration-list").replaceChildren(fragment);
  }

  function renderEconomy() {
    const fragment = document.createDocumentFragment();
    for (const event of economicHistory) {
      const article = document.createElement("details");
      article.className = "entry";
      article.append(text("summary", `${event.year} · ${event.title}`), text("p", event.summary), text("p", event.data, "entry-meta"), text("p", event.status || "", "entry-meta"));
      fragment.append(article);
    }
    $("economy-list").replaceChildren(fragment);
  }

  function boundedInteger(id, minimum, maximum) {
    const value = Number($(id).value);
    return Number.isInteger(value) && value >= minimum && value <= maximum ? value : null;
  }
  function showResult(id, message) { $(id).textContent = message; }

  $("bill-simulator").addEventListener("submit", event => {
    event.preventDefault();
    const house = boundedInteger("house-votes", 0, 435);
    const senate = boundedInteger("senate-votes", 0, 100);
    if (house === null || senate === null) return showResult("bill-result", "Enter valid vote counts within each chamber's limits.");
    if (house < 218 || senate < 51) return showResult("bill-result", "The bill does not pass both chambers in this simplified full-membership-majority model.");
    if ($("presidential-action").value === "sign") return showResult("bill-result", "The bill passes both chambers and is signed: it becomes law in this simplified scenario.");
    if (house >= 290 && senate >= 67) return showResult("bill-result", "The veto is overridden by two-thirds votes in both chambers; the bill becomes law in this simplified scenario.");
    showResult("bill-result", "The President vetoes the bill. The entered votes do not reach the two-thirds override threshold in both chambers.");
  });

  $("appointment-simulator").addEventListener("submit", event => {
    event.preventDefault();
    const votes = boundedInteger("confirmation-votes", 0, 100);
    if (votes === null) return showResult("appointment-result", "Enter a Senate vote count from 0 to 100.");
    showResult("appointment-result", votes >= 51
      ? "The Senate confirms the nominee under this simplified majority-vote model."
      : "The nominee is not confirmed under this simplified majority-vote model.");
  });

  $("impeachment-simulator").addEventListener("submit", event => {
    event.preventDefault();
    const house = boundedInteger("impeachment-house", 0, 435);
    const senate = boundedInteger("impeachment-senate", 0, 100);
    if (house === null || senate === null) return showResult("impeachment-result", "Enter valid vote counts within each chamber's limits.");
    if (house < 218) return showResult("impeachment-result", "The House does not reach a simple majority to impeach under the full-membership model.");
    showResult("impeachment-result", senate >= 67
      ? "The House impeaches and the Senate reaches the two-thirds conviction threshold in this simplified model; conviction can result in removal."
      : "The House impeaches, but the Senate does not reach the two-thirds conviction threshold.");
  });

  $("amendment-simulator").addEventListener("submit", event => {
    event.preventDefault();
    const house = boundedInteger("amendment-house", 0, 435);
    const senate = boundedInteger("amendment-senate", 0, 100);
    const states = boundedInteger("amendment-states", 0, 50);
    if (house === null || senate === null || states === null) return showResult("amendment-result", "Enter valid chamber and state counts.");
    if (house < 290 || senate < 67) return showResult("amendment-result", "The proposal does not reach two-thirds in both chambers; it cannot proceed through this route.");
    if (states < 38) return showResult("amendment-result", `Congress proposes the amendment, but ${states} states is below the 38-state ratification threshold.`);
    showResult("amendment-result", "The proposal reaches two-thirds in both chambers and ratification by at least 38 states in this simplified scenario.");
  });

  $("review-simulator").addEventListener("submit", event => {
    event.preventDefault();
    const law = $("review-law").value.trim();
    if (!law) return showResult("review-result", "Enter a short description of the hypothetical law.");
    showResult("review-result", $("review-outcome").value === "uphold"
      ? `In this hypothetical, a court upholds “${law}.” The law remains in effect, subject to other legal challenges.`
      : `In this hypothetical, a court finds “${law}” unconstitutional in the case before it. This simplified example omits jurisdiction, precedent, remedies, and appellate review.`);
  });

  populateSelect($("president-select"), presidents, p => `${p.number}. ${p.name}`, p => p.id);
  populateSelect($("president-compare"), presidents, p => `${p.number}. ${p.name}`, p => p.id);
  $("president-select").value = "washington";
  $("president-compare").value = "biden";
  populateSelect($("election-select"), elections, e => e.year, e => e.year);
  populateSelect($("election-compare"), elections, e => e.year, e => e.year);
  $("election-select").value = "1788";
  $("election-compare").value = "2024";
  const queryParams = new URLSearchParams(location.search);
  const requestedPresident = queryParams.get("president");
  if (presidents.some(president=>president.id===requestedPresident)) $("president-select").value=requestedPresident;
  const requestedElection = Number(queryParams.get("election"));
  if (elections.some(election=>election.year===requestedElection)) $("election-select").value=String(requestedElection);
  const requestedAdministration = queryParams.get("administration");
  if (administrations.some(administration=>administration.id===requestedAdministration)) $("administration-search").value=requestedAdministration;
  $("president-count").textContent = `${presidents.length} individuals · 47th presidency ongoing`;
  $("election-count").textContent = `${elections.length} election cycles`;
  $("constitution-count").textContent = `${constitution.length} reference entries`;
  $("administration-count").textContent = `${administrations.length} administration periods`;

  $("president-select").addEventListener("change", renderPresidents);
  $("president-compare").addEventListener("change", renderPresidents);
  $("president-search").addEventListener("input", renderPresidents);
  $("election-select").addEventListener("change", renderElections);
  $("election-compare").addEventListener("change", renderElections);
  $("constitution-search").addEventListener("input", renderConstitution);
  $("administration-search").addEventListener("input", renderAdministrations);
  renderPresidents();
  renderElections();
  renderConstitution();
  renderParties();
  renderAdministrations();
  renderEconomy();
})();

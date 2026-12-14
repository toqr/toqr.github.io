const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const context = {window:{}};
vm.createContext(context);
const files = [
  "data.js",
  "data/events.js",
  "data/figures.js",
  "data/legislation.js",
  "data/documents.js",
  "data/presidents.js",
  "data/constitution.js",
  "data/congressional-sessions.js",
  "data/congressional-legislation.js",
  "data/congressional-conflicts.js",
  "data/locations.js",
  "data/justices.js",
  "data/supreme-cases.js",
  "data/judicial-history.js",
  "data/judicial-sources.js"
];
for (const file of files) {
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context, {filename:file});
}

const data = context.window;
const errors = [];
const warnings = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
const warn = (condition, message) => { if (!condition) warnings.push(message); };
const ids = (records, label) => {
  const values = records.map(record => record.id);
  check(values.every(Boolean), `${label} has a record without an ID.`);
  check(new Set(values).size === values.length, `${label} has duplicate IDs.`);
  return new Set(values);
};
const justiceIds = ids(data.US_SUPREME_JUSTICES, "Justice roster");
const caseIds = ids(data.US_SUPREME_CASES, "Case database");
const timelineIds = ids(data.US_JUDICIAL_TIMELINE, "Judicial timeline");
const structureIds = ids(data.US_JUDICIAL_STRUCTURE, "Judicial structure");
const sourceIds = ids(data.US_JUDICIAL_SOURCES, "Judicial sources");
const presidentIds = new Set((data.US_PRESIDENTS || []).map(item => item.id));
const constitutionIds = new Set((data.US_CONSTITUTION || []).map(item => item.id));
const legislationIds = new Set((data.US_HISTORY_LEGISLATION || []).map(item => item.id));
const documentIds = new Set((data.US_HISTORY_DOCUMENTS || []).map(item => item.id));
const eventIds = new Set((data.US_HISTORY_EVENTS || []).map(item => item.id));
const figureIds = new Set((data.US_HISTORY_FIGURES || []).map(item => item.id));
const conflictIds = new Set((data.US_CONGRESSIONAL_CONFLICTS || []).map(item => item.id));
const locationIds = new Set((data.US_HISTORY_LOCATIONS || []).map(row => row[0]));
const ref = (idsToCheck, valid, label, owner, required = false) => {
  for (const id of idsToCheck || []) check(valid.has(id), `${owner} references unknown ${label} ID "${id}".`);
  if (required) check((idsToCheck || []).length > 0, `${owner} has no ${label} references.`);
};
const resolvesName = (records, fields, name) => records.some(record =>
  fields.some(field => String(record[field] || "").toLowerCase().includes(name.toLowerCase()))
);

check(data.US_SUPREME_JUSTICES.length >= 100, `Expected a substantial justice roster; found ${data.US_SUPREME_JUSTICES.length}.`);
warn(data.US_SUPREME_JUSTICES.length >= 116, `Roster contains ${data.US_SUPREME_JUSTICES.length} names; the full historical count and 2025–2026 roster need independent source confirmation.`);
check(data.US_SUPREME_CASES.length >= 30, `Expected at least 30 selected landmark cases; found ${data.US_SUPREME_CASES.length}.`);
check(data.US_JUDICIAL_TIMELINE.length >= 20, "Judicial timeline is unexpectedly short.");
check(data.US_JUDICIAL_STRUCTURE.length >= 10, "Federal judiciary reference is unexpectedly short.");
check(data.US_JUDICIAL_SOURCES.length >= 10, "Authoritative-source research list is unexpectedly short.");
check(data.US_CONSTITUTION.some(item => item.id === "article-3"), "Existing Article III entry is missing.");

for (const justice of data.US_SUPREME_JUSTICES) {
  check(justice.name && Number.isInteger(justice.appointmentYear), `Justice ${justice.id} lacks a name or appointment year.`);
  check(justice.appointmentDate === null && justice.confirmationDate === null, `${justice.name} has an exact appointment or confirmation date without source verification.`);
  check(justice.service?.length > 0, `${justice.name} has no service range.`);
  for (const interval of justice.service || []) {
    check(Number.isInteger(interval.startYear) && (interval.endYear === null || Number.isInteger(interval.endYear)), `${justice.name} has an invalid service interval.`);
    if (interval.endYear !== null) check(interval.endYear >= interval.startYear, `${justice.name} has a reversed service interval.`);
  }
  ref(justice.appointingPresidentIds, presidentIds, "president", justice.name, true);
  ref(justice.sourceIds, sourceIds, "source", justice.name, true);
  check(justice.verificationStatus && /not source|require source|not independently|locally assembled/i.test(justice.verificationStatus), `${justice.name} must disclose verification limits.`);
}

for (const item of data.US_SUPREME_CASES) {
  check(item.name && Number.isInteger(item.year) && item.year >= 1789 && item.year <= 2024, `Case ${item.id} has an invalid name or year.`);
  check(item.citation && /^\d+ U\.S\./.test(item.citation), `${item.name} lacks a plausible U.S. Reports citation.`);
  check(item.category && item.topics?.length && item.question && item.reasoning && item.context && item.consequences && item.impact, `${item.name} is missing case context or analysis.`);
  check(item.majority, `${item.name} has no majority-opinion field.`);
  check(item.voteBreakdown === null, `${item.name} contains a vote breakdown that was not verified in this session.`);
  check(item.citationVerification && /not been checked|not verified/i.test(item.citationVerification), `${item.name} does not disclose citation verification status.`);
  ref(item.presidentIds, presidentIds, "president", item.name);
  ref(item.constitutionalIds, constitutionIds, "constitutional", item.name);
  ref(item.legislationIds, legislationIds, "legislation", item.name);
  ref(item.documentIds, documentIds, "document", item.name);
  ref(item.eventIds, eventIds, "event", item.name);
  ref(item.figureIds, figureIds, "figure", item.name);
  ref(item.conflictIds, conflictIds, "congressional conflict", item.name);
  ref(item.sourceIds, sourceIds, "source", item.name, true);
  ref(item.locationIds, locationIds, "atlas location", item.name);
  for (const name of item.figureSearch || []) warn(resolvesName(data.US_HISTORY_FIGURES,["name"],name), `${item.name} has an unresolved figure cross-reference: "${name}".`);
  for (const name of item.eventSearch || []) warn(resolvesName(data.US_HISTORY_EVENTS,["name","title"],name), `${item.name} has an unresolved event cross-reference: "${name}".`);
  for (const name of item.documentSearch || []) warn(resolvesName(data.US_HISTORY_DOCUMENTS,["title","name"],name), `${item.name} has an unresolved document cross-reference: "${name}".`);
}

for (const item of data.US_JUDICIAL_CHIEF_SUCCESSION) {
  check(item.name && Number.isInteger(item.startYear) && (item.endYear === null || Number.isInteger(item.endYear)), `Invalid Chief Justice entry: ${item.name || "unknown"}.`);
  if (item.justiceId) ref([item.justiceId], justiceIds, "justice", `Chief Justice ${item.name}`, true);
  ref([item.appointmentPresidentId], presidentIds, "president", `Chief Justice ${item.name}`, true);
}

for (const item of data.US_JUDICIAL_TIMELINE) {
  check(Number.isInteger(item.year) && item.year >= 1789 && item.year <= 2024, `Timeline entry ${item.id} has an invalid year.`);
  check(item.title && item.summary && item.period && item.category, `Timeline entry ${item.id} is incomplete.`);
  ref(item.caseIds, caseIds, "case", item.title);
  ref(item.justiceIds, justiceIds, "justice", item.title);
  ref(item.constitutionalIds, constitutionIds, "constitutional", item.title);
  ref(item.legislationIds, legislationIds, "legislation", item.title);
  ref(item.sourceIds, sourceIds, "source", item.title, true);
}
for (const item of data.US_JUDICIAL_STRUCTURE) {
  check(item.title && item.summary && item.topics?.length, `Judicial reference ${item.id} is incomplete.`);
  ref(item.caseIds, caseIds, "case", item.title);
  ref(item.constitutionalIds, constitutionIds, "constitutional", item.title);
  ref(item.sourceIds, sourceIds, "source", item.title, true);
}
for (const source of data.US_JUDICIAL_SOURCES) {
  check(/^https:\/\//.test(source.url), `Source ${source.id} does not use HTTPS.`);
  check(source.verificationStatus && /not accessed|DNS lookup failed|not used to verify|not accessed/i.test(source.verificationStatus), `Source ${source.id} must not imply it was accessed.`);
}

const html = fs.readFileSync(path.join(root, "supreme-court.html"), "utf8");
for (const simulation of ["case-simulation","appointment-simulation","interpretation-simulation","court-route-simulation","precedent-simulation"]) {
  check(html.includes(`id="${simulation}"`), `Missing simulation form ${simulation}.`);
}
for (const target of ["index.html","presidents.html","congress.html","atlas.html"]) {
  check(fs.existsSync(path.join(root,target)), `Cross-platform page ${target} is missing.`);
}
check(html.includes('href="presidents.html"') && html.includes('href="congress.html"'), "Judicial page is missing presidential or congressional navigation.");
const allPageHtml = ["index.html","presidents.html","congress.html","atlas.html"].map(file => fs.readFileSync(path.join(root,file),"utf8")).join("\n");
check(allPageHtml.includes('href="supreme-court.html"'), "Existing platform navigation does not link to the judicial page.");

const linkedCases = data.US_JUDICIAL_TIMELINE.reduce((sum, item) => sum + (item.caseIds || []).length, 0);
const linkedDocuments = data.US_SUPREME_CASES.reduce((sum, item) => sum + (item.documentIds || []).length, 0);
const linkedEvents = data.US_SUPREME_CASES.reduce((sum, item) => sum + (item.eventIds || []).length, 0);
const linkedFigures = data.US_SUPREME_CASES.reduce((sum, item) => sum + (item.figureIds || []).length, 0);
const matchedSearchLinks = field => data.US_SUPREME_CASES.reduce((sum,item) =>
  sum + (item[field] || []).filter(name => {
    if (field === "figureSearch") return resolvesName(data.US_HISTORY_FIGURES,["name"],name);
    if (field === "eventSearch") return resolvesName(data.US_HISTORY_EVENTS,["name","title"],name);
    if (field === "documentSearch") return resolvesName(data.US_HISTORY_DOCUMENTS,["title","name"],name);
    return false;
  }).length,0);
const report = {
  justiceRosterEntries:data.US_SUPREME_JUSTICES.length,
  expandedJusticeProfiles:data.US_SUPREME_JUSTICES.filter(item => item.profile).length,
  landmarkCases:data.US_SUPREME_CASES.length,
  voteBreakdownsVerified:data.US_SUPREME_CASES.filter(item => item.voteBreakdown !== null).length,
  chiefJusticeEntries:data.US_JUDICIAL_CHIEF_SUCCESSION.length,
  timelineEntries:data.US_JUDICIAL_TIMELINE.length,
  structureReferences:data.US_JUDICIAL_STRUCTURE.length,
  sourcePortals:data.US_JUDICIAL_SOURCES.length,
  crossDatabaseLinks:{presidents:data.US_SUPREME_CASES.reduce((sum,item)=>sum+(item.presidentIds||[]).length,0),constitutional:data.US_SUPREME_CASES.reduce((sum,item)=>sum+(item.constitutionalIds||[]).length,0),legislation:data.US_SUPREME_CASES.reduce((sum,item)=>sum+(item.legislationIds||[]).length,0),documents:linkedDocuments+matchedSearchLinks("documentSearch"),events:linkedEvents+matchedSearchLinks("eventSearch"),figures:linkedFigures+matchedSearchLinks("figureSearch"),atlasLocations:data.US_SUPREME_CASES.reduce((sum,item)=>sum+(item.locationIds||[]).length,0),congressionalConflicts:data.US_SUPREME_CASES.reduce((sum,item)=>sum+(item.conflictIds||[]).length,0)},
  timelineCaseLinks:linkedCases,
  sourcesAccessed:0,
  errors,
  warnings
};
fs.writeFileSync(path.join(root,"supreme-court-validation.json"),`${JSON.stringify(report,null,2)}\n`);
console.log(JSON.stringify(report,null,2));
if (errors.length) process.exitCode = 1;

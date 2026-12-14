const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const context = {window: {}};
vm.createContext(context);
const files = [
  "data.js",
  "data/events.js",
  "data/figures.js",
  "data/legislation.js",
  "data/documents.js",
  "data/presidents.js",
  "data/parties.js",
  "data/constitution.js",
  "data/congressional-sessions.js",
  "data/congressional-sources.js",
  "data/congressional-leadership.js",
  "data/congressional-legislation.js",
  "data/congressional-conflicts.js"
];
for (const file of files) {
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context, {filename:file});
}

const data = context.window;
const errors = [];
const warnings = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
const uniqueIds = (records, label) => {
  const ids = records.map(record => record.id);
  check(new Set(ids).size === ids.length, `${label} contains duplicate IDs.`);
};
const validDate = value => value == null || value === "present" || !Number.isNaN(Date.parse(value));
const sourceIds = new Set(data.US_CONGRESSIONAL_SOURCES.map(source => source.id));
const legislationIds = new Set(data.US_HISTORY_LEGISLATION.map(record => record.id));
const presidentIds = new Set(data.US_PRESIDENTS.map(record => record.id));
const partyIds = new Set(data.US_PARTY_HISTORY.map(record => record.id));
const constitutionIds = new Set(data.US_CONSTITUTION.map(record => record.id));
const eventIds = new Set(data.US_HISTORY_EVENTS.map(record => record.id));
const figureIds = new Set(data.US_HISTORY_FIGURES.map(record => record.id));
const documentIds = new Set(data.US_HISTORY_DOCUMENTS.map(record => record.id));

uniqueIds(data.US_CONGRESSIONAL_SESSIONS, "Congress");
uniqueIds(data.US_CONGRESSIONAL_LEADERSHIP, "Congressional leadership");
uniqueIds(data.US_CONGRESSIONAL_LEGISLATION, "Congressional legislation");
uniqueIds(data.US_CONGRESSIONAL_CONFLICTS, "Congressional conflicts");
uniqueIds(data.US_CONGRESSIONAL_SOURCES, "Congressional sources");

check(data.US_CONGRESSIONAL_SESSIONS.length === 119, `Expected 119 numbered Congresses; found ${data.US_CONGRESSIONAL_SESSIONS.length}.`);
check(data.US_CONGRESSIONAL_SESSIONS[0]?.start === "1789-03-04", "First Congress chronology start does not match expected term date.");
check(data.US_CONGRESSIONAL_SESSIONS.at(-1)?.number === 119, "Current Congress chronology does not end at the 119th Congress.");

for (const [index, congress] of data.US_CONGRESSIONAL_SESSIONS.entries()) {
  check(congress.number === index + 1, `Congress numbering has a gap at index ${index}.`);
  check(validDate(congress.start) && validDate(congress.end), `Congress ${congress.number} has an invalid term date.`);
  check(congress.sessions.length >= 1, `Congress ${congress.number} has no annual session records.`);
  if (index < data.US_CONGRESSIONAL_SESSIONS.length - 1) {
    check(congress.end === data.US_CONGRESSIONAL_SESSIONS[index + 1].start, `Congress term dates do not meet at ${congress.number}/${congress.number + 1}.`);
  }
  for (const session of congress.sessions) {
    check(session.congressNumber === congress.number, `${session.id} points to a different Congress.`);
    check(sourceIds.has("house-session-history") && sourceIds.has("senate-session-history"), `${session.id} lacks source portals.`);
    check(validDate(session.sessionStart) && validDate(session.sessionEnd), `${session.id} has an invalid supplied date.`);
  }
  if (congress.houseControl || congress.senateControl) {
    check(["Democratic","Republican","Variable"].includes(congress.houseControl), `Unknown House control in Congress ${congress.number}.`);
    check(["Democratic","Republican","Variable"].includes(congress.senateControl), `Unknown Senate control in Congress ${congress.number}.`);
  }
}

function validateRelations(record, label) {
  for (const id of record.relatedPresidentIds || []) check(presidentIds.has(id), `${label} references missing president ${id}.`);
  for (const id of record.relatedPartyIds || []) check(partyIds.has(id), `${label} references missing party ${id}.`);
  for (const id of record.relatedConstitutionIds || []) check(constitutionIds.has(id), `${label} references missing constitutional entry ${id}.`);
  for (const id of record.relatedEventIds || []) check(eventIds.has(id), `${label} references missing event ${id}.`);
  for (const id of record.relatedFigureIds || []) check(figureIds.has(id), `${label} references missing figure ${id}.`);
  for (const id of record.relatedDocumentIds || []) check(documentIds.has(id), `${label} references missing document ${id}.`);
  for (const number of record.relatedCongressNumbers || []) check(Number.isInteger(number) && number >= 1 && number <= 119, `${label} references invalid Congress ${number}.`);
  for (const id of record.sourceIds || []) check(sourceIds.has(id), `${label} references missing source ${id}.`);
}

for (const leader of data.US_CONGRESSIONAL_LEADERSHIP) {
  check(leader.name && leader.chamber && leader.office && Number.isInteger(leader.startYear) && Number.isInteger(leader.endYear), `Leadership record ${leader.id} is incomplete.`);
  for (const id of leader.linkedFigureIds) check(figureIds.has(id), `${leader.id} references missing figure ${id}.`);
  for (const id of leader.linkedPresidentIds) check(presidentIds.has(id), `${leader.id} references missing president ${id}.`);
  for (const id of leader.sourceIds) check(sourceIds.has(id), `${leader.id} references missing source ${id}.`);
}

for (const act of data.US_CONGRESSIONAL_LEGISLATION) {
  check(legislationIds.has(act.existingLegislationId), `${act.id} does not reuse an existing legislation ID: ${act.existingLegislationId}.`);
  check(validDate(act.date) && act.name && act.provisions && act.politicalContext && act.consequences, `${act.id} lacks required content or a valid enactment date.`);
  check(Array.isArray(act.sponsors) && act.sponsorStatus, `${act.id} must state sponsor information or its verification gap.`);
  validateRelations(act, act.id);
  if (!act.relatedEventIds.length) warnings.push(`${act.id} has no resolved event cross-reference.`);
  if (!act.relatedFigureIds.length && act.relatedFigureNames.length) warnings.push(`${act.id} has no resolved figure-name cross-reference.`);
}

for (const conflict of data.US_CONGRESSIONAL_CONFLICTS) {
  check(validDate(conflict.start) && validDate(conflict.end) && conflict.title && conflict.summary && conflict.outcome, `${conflict.id} lacks required fields or valid dates.`);
  for (const id of conflict.relatedLegislationIds) check(legislationIds.has(id), `${conflict.id} references missing legislation ${id}.`);
  validateRelations(conflict, conflict.id);
}

for (const source of data.US_CONGRESSIONAL_SOURCES) {
  try { new URL(source.url); } catch { errors.push(`${source.id} has an invalid source URL.`); }
  check(source.accessed === false && source.verificationStatus, `${source.id} must not imply unperformed source access.`);
}

warnings.push("Exact official session convening and adjournment dates are incomplete; 238 records are annual-year slots, not a complete official session calendar.");
warnings.push("Party seat counts are not included; only selected Congress-level party-control summaries are populated.");
warnings.push("Leadership coverage is selected, not a complete officeholder chronology.");
warnings.push("No congressional source URL was successfully accessed; source links are uninspected research targets.");

const report = {
  numberedCongresses:data.US_CONGRESSIONAL_SESSIONS.length,
  annualYearSlots:data.US_CONGRESSIONAL_SESSIONS.reduce((sum, congress) => sum + congress.sessions.length, 0),
  exactSessionStartDates:data.US_CONGRESSIONAL_SESSIONS.flatMap(congress => congress.sessions).filter(session => session.sessionStart).length,
  partyControlSummaries:data.US_CONGRESSIONAL_SESSIONS.filter(congress => congress.houseControl && congress.senateControl).length,
  selectedLeadershipRecords:data.US_CONGRESSIONAL_LEADERSHIP.length,
  expandedLegislationRecords:data.US_CONGRESSIONAL_LEGISLATION.length,
  congressionalConflicts:data.US_CONGRESSIONAL_CONFLICTS.length,
  officialSourcePortals:data.US_CONGRESSIONAL_SOURCES.length,
  sourcesActuallyAccessed:data.US_CONGRESSIONAL_SOURCES.filter(source => source.accessed).length,
  linkedLegislationRecords:data.US_CONGRESSIONAL_LEGISLATION.filter(act => legislationIds.has(act.existingLegislationId)).length,
  relatedEvents:data.US_CONGRESSIONAL_LEGISLATION.reduce((count, record) => count + record.relatedEventIds.length, 0)
    + data.US_CONGRESSIONAL_CONFLICTS.reduce((count, record) => count + record.relatedEventIds.length, 0),
  relatedFigures:data.US_CONGRESSIONAL_LEGISLATION.reduce((count, record) => count + record.relatedFigureIds.length, 0)
    + data.US_CONGRESSIONAL_CONFLICTS.reduce((count, record) => count + record.relatedFigureIds.length, 0),
  relatedDocuments:data.US_CONGRESSIONAL_LEGISLATION.reduce((count, record) => count + record.relatedDocumentIds.length, 0)
    + data.US_CONGRESSIONAL_CONFLICTS.reduce((count, record) => count + record.relatedDocumentIds.length, 0),
  errors,
  warnings:[...new Set(warnings)]
};
fs.writeFileSync(path.join(root, "congress-validation.json"), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exitCode = 1;

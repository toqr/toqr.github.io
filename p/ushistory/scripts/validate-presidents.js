const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const context = {window: {}};
vm.createContext(context);
for (const file of [
  "data/presidents.js",
  "data/elections.js",
  "data/administrations.js",
  "data/parties.js",
  "data/constitution.js",
  "data/economic-history.js"
]) vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context, {filename:file});

const datasets = context.window;
const errors = [];
const warnings = [];
const check = (condition, message) => { if (!condition) errors.push(message); };
const uniqueIds = (records, label) => {
  const ids = records.map(record => record.id);
  check(new Set(ids).size === ids.length, `${label} contains duplicate IDs.`);
};
const validDate = value => value === "present" || !Number.isNaN(Date.parse(value));

uniqueIds(datasets.US_PRESIDENTS, "Presidents");
uniqueIds(datasets.US_ADMINISTRATIONS, "Administrations");
uniqueIds(datasets.US_PARTY_HISTORY, "Parties");
uniqueIds(datasets.US_CONSTITUTION, "Constitution");
uniqueIds(datasets.US_ECONOMIC_HISTORY, "Economic history");

check(datasets.US_PRESIDENTS.length === 45, `Expected 45 unique presidents; found ${datasets.US_PRESIDENTS.length}.`);
check(new Set(datasets.US_PRESIDENTS.map(p => p.name)).size === datasets.US_PRESIDENTS.length, "President names are not unique.");
check(datasets.US_ELECTIONS.length === 60, `Expected 60 election cycles; found ${datasets.US_ELECTIONS.length}.`);
check(datasets.US_ELECTIONS.every((election, index) => election.year === 1788 + index * 4), "Election years are not a continuous four-year sequence from 1788 to 2024.");
check(datasets.US_ADMINISTRATIONS.length === 47, `Expected 47 presidential administration periods; found ${datasets.US_ADMINISTRATIONS.length}.`);

for (const president of datasets.US_PRESIDENTS) {
  check(president.id && president.name && president.party && president.background && president.legacy, `President record is missing required content: ${president.id || "unknown"}.`);
  check(validDate(president.birth), `Invalid birth date for ${president.name}.`);
  if (president.death) check(validDate(president.death), `Invalid death date for ${president.name}.`);
  for (const year of president.elections) check(datasets.US_ELECTIONS.some(election => election.year === year), `${president.name} references missing election ${year}.`);
}

for (const election of datasets.US_ELECTIONS) {
  check(Number.isInteger(election.electoralVotes) && election.electoralVotes > 0 && election.electoralVotes <= 538, `Invalid electoral-vote count in ${election.year}.`);
  check(Number.isInteger(election.runnerUpVotes) && election.runnerUpVotes >= 0 && election.runnerUpVotes <= 538, `Invalid runner-up electoral-vote count in ${election.year}.`);
  check(election.winner && election.party && election.note && election.dataNote, `Election ${election.year} is missing required explanatory fields.`);
  check(datasets.US_PRESIDENTS.some(p => p.name === election.winner || election.winner.startsWith(p.name)), `Winner for ${election.year} has no presidential record.`);
  check(election.popularVote === null && election.stateResults === null, `Unverified vote detail must remain explicitly unavailable in ${election.year}.`);
}

for (const [index, administration] of datasets.US_ADMINISTRATIONS.entries()) {
  check(datasets.US_PRESIDENTS.some(p => p.id === administration.presidentId), `Administration ${administration.id} references missing president.`);
  check(validDate(administration.start) && validDate(administration.end), `Administration ${administration.id} has an invalid date.`);
  if (index < datasets.US_ADMINISTRATIONS.length - 1) {
    check(administration.end === datasets.US_ADMINISTRATIONS[index + 1].start, `Administration chronology has a gap or overlap after ${administration.id}.`);
  } else check(administration.end === "present", "The final administration should be labeled ongoing.");
}

for (const entry of datasets.US_CONSTITUTION) check(entry.id && entry.name && entry.summary, `Constitution entry is incomplete: ${entry.id || "unknown"}.`);
for (const entry of datasets.US_ECONOMIC_HISTORY) check(entry.id && Number.isInteger(entry.year) && entry.summary && entry.data, `Economic history entry is incomplete: ${entry.id || "unknown"}.`);

if (datasets.US_CONSTITUTION.filter(entry => entry.kind === "Amendment").length !== 27) errors.push("Expected all 27 constitutional amendments.");
if (datasets.US_CONSTITUTION.filter(entry => entry.kind === "Article").length !== 7) errors.push("Expected all seven constitutional articles.");
if (!datasets.US_PARTY_HISTORY.some(party => party.id === "democratic") || !datasets.US_PARTY_HISTORY.some(party => party.id === "republican")) errors.push("Major continuing party records are missing.");
if (datasets.US_ADMINISTRATIONS.filter(item => item.presidentId === "trump").length !== 2) errors.push("Trump's nonconsecutive administrations must be separately represented.");
if (datasets.US_ADMINISTRATIONS.filter(item => item.presidentId === "cleveland").length !== 2) errors.push("Cleveland's nonconsecutive administrations must be separately represented.");

const report = {
  presidents:datasets.US_PRESIDENTS.length,
  elections:datasets.US_ELECTIONS.length,
  administrationPeriods:datasets.US_ADMINISTRATIONS.length,
  constitutionalEntries:datasets.US_CONSTITUTION.length,
  partyRecords:datasets.US_PARTY_HISTORY.length,
  economicHistoryEntries:datasets.US_ECONOMIC_HISTORY.length,
  errors,
  warnings
};
fs.writeFileSync(path.join(root, "presidential-validation.json"), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exitCode = 1;

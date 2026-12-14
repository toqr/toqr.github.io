const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root=path.join(__dirname,"..");
const context={window:{}};
vm.createContext(context);
const files=[
  "data.js","data/events.js","data/figures.js","data/legislation.js","data/conflicts.js","data/documents.js","data/locations.js",
  "data/presidents.js","data/parties.js","data/constitution.js","data/congressional-sessions.js","data/congressional-sources.js",
  "data/congressional-legislation.js","data/congressional-conflicts.js","data/supreme-cases.js","data/military-sources.js",
  "data/military-conflicts.js","data/military-engagements.js","data/military-figures.js","data/military-institutions.js","data/military-war-powers.js"
];
for(const file of files)vm.runInContext(fs.readFileSync(path.join(root,file),"utf8"),context,{filename:file});
const data=context.window;
const errors=[];
const warnings=[];
const check=(condition,message)=>{if(!condition)errors.push(message);};
const warn=(condition,message)=>{if(!condition)warnings.push(message);};
const ids=(records,label)=>{
  const values=records.map(record=>record.id);
  check(values.every(Boolean),`${label} contains a missing ID.`);
  check(new Set(values).size===values.length,`${label} contains duplicate IDs.`);
  return new Set(values);
};
const conflictIds=ids(data.US_MILITARY_CONFLICTS,"Military conflicts");
const engagementIds=ids(data.US_MILITARY_ENGAGEMENTS,"Campaigns and battles");
const figureIds=ids(data.US_MILITARY_FIGURES,"Military figure links");
const institutionIds=ids(data.US_MILITARY_INSTITUTIONS,"Military institutions");
const powerIds=ids(data.US_MILITARY_WAR_POWERS,"War powers references");
const sourceIds=ids(data.US_MILITARY_SOURCES,"Military sources");
const existingConflictIds=new Set(data.US_HISTORY_CONFLICTS.map(record=>record.id));
const presidentIds=new Set(data.US_PRESIDENTS.map(record=>record.id));
const partyIds=new Set(data.US_PARTY_HISTORY.map(record=>record.id));
const constitutionIds=new Set(data.US_CONSTITUTION.map(record=>record.id));
const legislationIds=new Set(data.US_HISTORY_LEGISLATION.map(record=>record.id));
const figureRecordIds=new Set(data.US_HISTORY_FIGURES.map(record=>record.id));
const eventRecordIds=new Set(data.US_HISTORY_EVENTS.map(record=>record.id));
const documentRecordIds=new Set(data.US_HISTORY_DOCUMENTS.map(record=>record.id));
const caseIds=new Set(data.US_SUPREME_CASES.map(record=>record.id));
const locationIds=new Set(data.US_HISTORY_LOCATIONS.map(record=>record[0]));
const congressNumbers=new Set(data.US_CONGRESSIONAL_SESSIONS.map(record=>record.number));
const congressionalConflictIds=new Set(data.US_CONGRESSIONAL_CONFLICTS.map(record=>record.id));
const classifications=new Set([
  "declared war","undeclared conflict","civil war","colonial conflict","colonial war","military intervention",
  "peace enforcement and intervention","congressionally authorized use of force","military assistance and deterrence"
]);
const statuses=new Set(["ended","armistice","ceasefire","ongoing","status-unverified"]);
function checkRefs(record,label){
  for(const id of record.administrations||[])check(presidentIds.has(id),`${label} references missing president ${id}.`);
  for(const id of record.presidentIds||[])check(presidentIds.has(id),`${label} references missing president ${id}.`);
  for(const id of record.relatedPartyIds||[])check(partyIds.has(id),`${label} references missing political party ${id}.`);
  for(const id of record.figureIds||[])check(figureRecordIds.has(id),`${label} references missing encyclopedia figure ${id}.`);
  for(const id of record.relatedFigureIds||[])check(figureRecordIds.has(id),`${label} references missing related figure ${id}.`);
  for(const id of record.eventIds||[])check(eventRecordIds.has(id),`${label} references missing event ${id}.`);
  for(const id of record.relatedEventIds||[])check(eventRecordIds.has(id),`${label} references missing related event ${id}.`);
  for(const id of record.documentIds||[])check(documentRecordIds.has(id),`${label} references missing document ${id}.`);
  for(const id of record.relatedDocumentIds||[])check(documentRecordIds.has(id),`${label} references missing related document ${id}.`);
  for(const id of record.legislationIds||[])check(legislationIds.has(id),`${label} references missing legislation ${id}.`);
  for(const id of record.relatedLegislationIds||[])check(legislationIds.has(id),`${label} references missing related legislation ${id}.`);
  for(const id of record.constitutionalIds||[])check(constitutionIds.has(id),`${label} references missing constitutional record ${id}.`);
  for(const id of record.caseIds||[])check(caseIds.has(id),`${label} references missing judicial case ${id}.`);
  for(const id of record.relatedCaseIds||[])check(caseIds.has(id),`${label} references missing related judicial case ${id}.`);
  for(const id of record.locationIds||[])check(locationIds.has(id),`${label} references missing atlas location ${id}.`);
  for(const id of record.relatedAtlasLocationIds||[])check(locationIds.has(id),`${label} references missing related atlas location ${id}.`);
  for(const id of record.relatedCongressConflictIds||[])check(congressionalConflictIds.has(id),`${label} references missing congressional conflict ${id}.`);
  for(const id of record.relatedEngagementIds||[])check(engagementIds.has(id),`${label} references missing engagement ${id}.`);
  for(const id of record.sourceIds||[])check(sourceIds.has(id),`${label} references missing military source ${id}.`);
}

check(data.US_MILITARY_CONFLICTS.length>=25,`Expected broad conflict coverage; found ${data.US_MILITARY_CONFLICTS.length} records.`);
check(data.US_MILITARY_ENGAGEMENTS.length>=25,`Expected a focused engagement index; found ${data.US_MILITARY_ENGAGEMENTS.length} records.`);
check(data.US_MILITARY_FIGURES.length>=20,`Expected military figure relationships; found ${data.US_MILITARY_FIGURES.length}.`);
check(data.US_MILITARY_INSTITUTIONS.length>=10,"Military institution reference is unexpectedly short.");
check(data.US_MILITARY_WAR_POWERS.length>=10,"War powers reference is unexpectedly short.");
check(data.US_MILITARY_SOURCES.length>=15,"Military source portal list is unexpectedly short.");

for(const record of data.US_MILITARY_CONFLICTS){
  check(record.name&&Number.isInteger(record.startYear),`Conflict ${record.id} lacks a name or valid start year.`);
  check(record.endYear===null||Number.isInteger(record.endYear),`Conflict ${record.id} has an invalid end year.`);
  if(record.endYear!==null)check(record.endYear>=record.startYear,`Conflict ${record.id} has an end year before its start.`);
  check(classifications.has(record.classification),`Conflict ${record.id} has an unknown classification "${record.classification}".`);
  check(statuses.has(record.status),`Conflict ${record.id} has an unknown status "${record.status}".`);
  for(const field of ["area","background","trigger","objectives","opponents","outcome","consequences","researchStatus"])check(Boolean(record[field]),`Conflict ${record.id} is missing ${field}.`);
  check(record.sourceIds?.length>0,`Conflict ${record.id} has no source references.`);
  if(record.sourceConflictId)check(existingConflictIds.has(record.sourceConflictId),`Conflict ${record.id} has a broken legacy conflict link.`);
  else warn(false,`${record.id} does not yet have a matching legacy conflict record; the military module is its current canonical entry.`);
  for(const number of record.relatedCongressNumbers||[])check(congressNumbers.has(number),`${record.id} references unknown Congress ${number}.`);
  checkRefs(record,record.id);
}

for(const record of data.US_MILITARY_ENGAGEMENTS){
  check(record.name&&record.conflictId&&record.kind&&record.date&&record.participants&&record.outcome&&record.significance,`Engagement ${record.id} is missing required fields.`);
  check(conflictIds.has(record.conflictId),`${record.id} references unknown military conflict ${record.conflictId}.`);
  check(Number.isInteger(record.startYear)&&Number.isInteger(record.endYear)&&record.endYear>=record.startYear,`${record.id} has an invalid year range.`);
  check(record.sourceIds?.length>0,`${record.id} has no source references.`);
  checkRefs(record,record.id);
  if(!(record.locationIds||[]).length)warn(false,`${record.id} has no exact atlas location relationship; no coordinates were supplied.`);
}

for(const record of data.US_MILITARY_FIGURES){
  check(record.name&&record.existingFigureId&&record.context?.length>0,`Military figure relationship ${record.id} is incomplete.`);
  check(figureRecordIds.has(record.existingFigureId),`${record.name} points to a missing encyclopedia figure.`);
  check(record.id===record.existingFigureId,`${record.name} duplicates rather than reuses its encyclopedia figure ID.`);
  for(const id of record.conflictIds||[])check(conflictIds.has(id),`${record.name} references missing conflict ${id}.`);
  for(const id of record.presidentIds||[])check(presidentIds.has(id),`${record.name} references missing president ${id}.`);
  checkRefs(record,record.name);
}
for(const record of data.US_MILITARY_UNRESOLVED_FIGURES){
  check(record.name&&record.reason&&record.conflictIds?.length>0,`Unresolved figure record is incomplete: ${record.name||"unknown"}.`);
  for(const id of record.conflictIds||[])check(conflictIds.has(id),`${record.name} unresolved note references missing conflict ${id}.`);
  warn(data.US_HISTORY_FIGURES.some(person=>person.name===record.name),`No existing figure ID is available for ${record.name}; relationship is explicitly unresolved.`);
}

for(const record of data.US_MILITARY_INSTITUTIONS){
  check(record.title&&record.summary&&record.topics?.length>0&&Number.isInteger(record.startYear),`Institution ${record.id} is incomplete.`);
  check(record.endYear===null||Number.isInteger(record.endYear),`Institution ${record.id} has an invalid end year.`);
  if(record.endYear!==null)check(record.endYear>=record.startYear,`Institution ${record.id} has an invalid date range.`);
  checkRefs(record,record.title);
}
for(const record of data.US_MILITARY_WAR_POWERS){
  check(record.title&&record.summary&&record.topics?.length>0,`War-powers topic ${record.id} is incomplete.`);
  for(const number of record.congressNumbers||[])check(congressNumbers.has(number),`${record.id} references unknown Congress ${number}.`);
  for(const id of record.conflictIds||[])check(conflictIds.has(id),`${record.id} references unknown military conflict ${id}.`);
  checkRefs(record,record.title);
  if(record.researchGap)warnings.push(`${record.id}: ${record.researchGap}`);
}
for(const source of data.US_MILITARY_SOURCES){
  try{const parsed=new URL(source.url);check(parsed.protocol==="https:",`${source.id} source URL is not HTTPS.`);}catch{errors.push(`${source.id} has a malformed URL.`);}
  check(source.accessed===false&&source.verificationStatus,`${source.id} must state it was not accessed.`);
}

const html=fs.readFileSync(path.join(root,"wars.html"),"utf8");
const requiredControls=[
  "conflict-search","conflict-era","conflict-type","conflict-status","conflict-outcome","war-year",
  "compare-conflict-a","compare-conflict-b","engagement-search","figure-search","institution-search","war-powers-search",
  "war-powers-simulation","mobilization-simulation","diplomacy-simulation","civil-liberties-simulation","conflict-comparison-simulation"
];
requiredControls.push(
  "wp-congress","wp-president","wp-hostilities","wp-result","mob-total","mob-personnel","mob-industry","mob-logistics","mob-reserve","mob-result",
  "diplomacy-scenario","diplomacy-approach","diplomacy-mandate","diplomacy-result","rights-measure","rights-review","rights-result",
  "sim-conflict-a","sim-conflict-b","sim-comparison-result"
);
for(const id of requiredControls)check(html.includes(`id="${id}"`),`wars.html is missing required control or simulation ${id}.`);
for(const target of ["index.html","atlas.html","presidents.html","congress.html","supreme-court.html"])check(fs.existsSync(path.join(root,target)),`Cross-platform page ${target} does not exist.`);
const pagesWithNav=["index.html","atlas.html","presidents.html","congress.html","supreme-court.html"];
for(const page of pagesWithNav)check(fs.readFileSync(path.join(root,page),"utf8").includes('href="wars.html"'),`${page} does not link to wars.html.`);
for(const match of html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)){
  const asset=match[1].split("?")[0];
  if(!asset.includes("://")&&!asset.startsWith("data:"))check(fs.existsSync(path.join(root,asset)),`wars.html references missing asset ${asset}.`);
}
const checkLocalLink=(href,sourcePage="wars.html")=>{
  if(/^(?:https?:|mailto:|tel:|data:)/i.test(href))return;
  const [targetWithQuery,fragment]=href.split("#",2);
  const targetFile=(targetWithQuery.split("?")[0]||sourcePage).replace(/^\//,"");
  const resolved=path.resolve(root,targetFile);
  check(resolved.startsWith(`${root}${path.sep}`),`${sourcePage} has a local link outside the history directory: ${href}.`);
  if(!fs.existsSync(resolved)){errors.push(`${sourcePage} links to missing local file ${href}.`);return;}
  if(fragment){
    const body=fs.readFileSync(resolved,"utf8");
    const escaped=fragment.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
    check(new RegExp(`(?:id|name)=["']${escaped}["']`).test(body),`${sourcePage} links to missing anchor ${href}.`);
  }
};
for(const match of html.matchAll(/href=["']([^"']+)["']/g))checkLocalLink(match[1]);
const generatedAnchorLinks={
  "index.html":["figures","documents"],
  "presidents.html":["presidents","constitution","parties"],
  "congress.html":["sessions","legislation","conflicts"],
  "supreme-court.html":["cases"]
};
for(const [page,anchors] of Object.entries(generatedAnchorLinks))for(const anchor of anchors)checkLocalLink(`${page}#${anchor}`);
for(const page of pagesWithNav)checkLocalLink("wars.html",page);
check(fs.readFileSync(path.join(root,"wars.js"),"utf8").includes("atlas.html?location="),"Wars page does not provide atlas navigation.");
check(data.US_MILITARY_CONFLICTS.some(item=>item.classification==="declared war"),"No formally declared war classification is represented.");
check(data.US_MILITARY_CONFLICTS.some(item=>item.classification==="military intervention"),"No intervention classification is represented.");
check(data.US_MILITARY_CONFLICTS.some(item=>item.classification==="peace enforcement and intervention"),"Peace enforcement is not distinguished.");
check(data.US_MILITARY_CONFLICTS.some(item=>item.classification==="military assistance and deterrence"),"Military assistance is not distinguished from direct combat.");

const report={
  conflicts:data.US_MILITARY_CONFLICTS.length,
  conflictsReusingLegacyIds:data.US_MILITARY_CONFLICTS.filter(item=>item.sourceConflictId).length,
  campaignsAndBattles:data.US_MILITARY_ENGAGEMENTS.length,
  linkedMilitaryFigures:data.US_MILITARY_FIGURES.length,
  unresolvedFigureNames:data.US_MILITARY_UNRESOLVED_FIGURES.length,
  militaryInstitutions:data.US_MILITARY_INSTITUTIONS.length,
  warPowersTopics:data.US_MILITARY_WAR_POWERS.length,
  sourcePortals:data.US_MILITARY_SOURCES.length,
  sourcesAccessed:data.US_MILITARY_SOURCES.filter(item=>item.accessed).length,
  crossReferences:{
    presidents:data.US_MILITARY_CONFLICTS.reduce((n,item)=>n+(item.administrations?.length||0),0),
    parties:data.US_MILITARY_CONFLICTS.reduce((n,item)=>n+(item.relatedPartyIds?.length||0),0),
    congressTerms:data.US_MILITARY_CONFLICTS.reduce((n,item)=>n+(item.relatedCongressNumbers?.length||0),0),
    legislation:data.US_MILITARY_CONFLICTS.reduce((n,item)=>n+(item.relatedLegislationIds?.length||0),0),
    events:data.US_MILITARY_CONFLICTS.reduce((n,item)=>n+(item.relatedEventIds?.length||0),0),
    figures:data.US_MILITARY_CONFLICTS.reduce((n,item)=>n+(item.relatedFigureIds?.length||0),0),
    atlasLocations:data.US_MILITARY_CONFLICTS.reduce((n,item)=>n+(item.relatedAtlasLocationIds?.length||0),0),
    battlesWithAtlasLinks:data.US_MILITARY_ENGAGEMENTS.filter(item=>item.locationIds.length).length,
    judicialCases:data.US_MILITARY_WAR_POWERS.reduce((n,item)=>n+(item.caseIds?.length||0),0)
  },
  errors,warnings
};
fs.writeFileSync(path.join(root,"wars-validation.json"),`${JSON.stringify(report,null,2)}\n`);
console.log(JSON.stringify(report,null,2));
if(errors.length)process.exitCode=1;

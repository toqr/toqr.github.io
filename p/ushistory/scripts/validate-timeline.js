const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const pagePath=path.join(root,"timeline.html");
const html=fs.readFileSync(pagePath,"utf8");
const report={
  generatedAt:new Date().toISOString(),
  aggregationMilliseconds:0,
  counts:{},
  errors:[],
  warnings:[],
  passed:[]
};
const scriptPaths=[...html.matchAll(/<script\s+src="([^"]+)"/g)].map(match=>match[1]);
if(!scriptPaths.includes("timeline-data.js"))report.errors.push("timeline.html does not load timeline-data.js");
if(!scriptPaths.includes("timeline.js"))report.errors.push("timeline.html does not load timeline.js");
for(const asset of [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map(match=>match[1])){
  if(!asset.startsWith("http")&&!fs.existsSync(path.join(root,asset)))report.errors.push(`Missing page asset: ${asset}`);
}

const context={window:{}};
vm.createContext(context);
const started=process.hrtime.bigint();
for(const file of scriptPaths){
  if(file==="timeline.js")continue;
  const fullPath=path.join(root,file);
  if(!fs.existsSync(fullPath)){
    report.errors.push(`Missing data script: ${file}`);
    continue;
  }
  try{
    vm.runInContext(fs.readFileSync(fullPath,"utf8"),context,{filename:file});
  }catch(error){
    report.errors.push(`${file} failed to execute: ${error.message}`);
    break;
  }
}
report.aggregationMilliseconds=Number(process.hrtime.bigint()-started)/1e6;
const data=context.window.US_UNIFIED_TIMELINE;
if(!data){
  report.errors.push("timeline-data.js did not expose US_UNIFIED_TIMELINE");
  console.log(JSON.stringify(report,null,2));
  process.exitCode=1;
}else{
  const allowedPrecision=new Set(["exact day","month","year","date range","approximate"]);
  const entryIds=new Set();
  const refKeys=new Map();
  const entryById=new Map(data.entries.map(entry=>[entry.id,entry]));
  const sourceIdsByModule=new Map();
  const sourceRefCounts={};
  const check=(condition,message)=>{if(!condition)report.errors.push(message);};
  const warn=(condition,message)=>{if(condition)report.warnings.push(message);};
  const rangeOverlaps=(a,b)=>{
    const as=a.startYear??a.sortYear,ae=a.endYear??a.sortYear;
    const bs=b.startYear??b.sortYear,be=b.endYear??b.sortYear;
    return Number.isFinite(as)&&Number.isFinite(ae)&&Number.isFinite(bs)&&Number.isFinite(be)&&as<=be&&bs<=ae;
  };
  const normalizeTitle=value=>String(value||"").toLowerCase().replace(/&/g," and ").replace(/[^a-z0-9]+/g," ").trim().replace(/\s+/g," ");
  const idMatches=(module,id)=>{
    const records=data.raw[module]||[];
    if(module==="elections")return records.some(record=>String(record.year)===String(id));
    if(module==="congressionalSessions")return records.some(record=>String(record.id)===String(id)||String(record.number)===String(id));
    if(module==="congressionalLegislation")return records.some(record=>String(record.existingLegislationId)===String(id));
    return records.some(record=>String(record.id)===String(id));
  };
  const directHref=ref=>{
    const value=encodeURIComponent(String(ref.sourceId??ref.sourceKey));
    switch(ref.module){
      case "events":return `index.html#event-${value}`;
      case "legislation":return `index.html#legislation-${value}`;
      case "conflicts":return (data.raw.militaryConflicts||[]).some(record=>record.id===String(ref.sourceId))
        ?`wars.html?conflict=${value}`
        :(data.raw.militaryEngagements||[]).some(record=>record.id===String(ref.sourceId))
          ?`wars.html?engagement=${value}`
          :`index.html#conflict-${value}`;
      case "documents":return `index.html#document-${value}`;
      case "elections":return `presidents.html?election=${value}#elections`;
      case "administrations":return `presidents.html?administration=${value}#timeline`;
      case "congressionalSessions":return `congress.html?congress=${value}#sessions`;
      case "congressionalLeadership":return `congress.html#leader-${value}`;
      case "congressionalConflicts":return "congress.html#conflicts";
      case "congressionalLegislation":return `index.html#legislation-${encodeURIComponent(ref.record.existingLegislationId)}`;
      case "presidents":return `presidents.html?president=${value}#presidents`;
      case "justices":return `supreme-court.html?justice=${value}#justices`;
      case "cases":return `supreme-court.html?case=${value}#cases`;
      case "constitution":return "presidents.html#constitution";
      case "economicHistory":return "presidents.html#economy";
      case "militaryEngagements":return `wars.html?engagement=${value}`;
      case "militaryInstitutions":return "wars.html#institutions";
      case "militaryConflicts":return `wars.html?conflict=${value}`;
      case "judicialTimeline":return "supreme-court.html#timeline";
      default:return "index.html";
    }
  };
  const internalFiles=new Set(["index.html","presidents.html","congress.html","supreme-court.html","wars.html","atlas.html","timeline.html"]);
  const dynamicIds={
    "index.html":new Set([
      ...(data.raw.events||[]).map(record=>`event-${record.id}`),
      ...(data.raw.legislation||[]).map(record=>`legislation-${record.id}`),
      ...(data.raw.conflicts||[]).map(record=>`conflict-${record.id}`),
      ...(data.raw.documents||[]).map(record=>`document-${record.id}`),
      ...(data.raw.figures||[]).map(record=>`figure-${record.id}`)
    ]),
    "presidents.html":new Set([
      ...(data.raw.presidents||[]).map(record=>`president-${record.id}`),
      ...(data.raw.administrations||[]).map(record=>`admin-${record.id}`),
      ...(data.raw.constitution||[]).map(record=>`constitution-${record.id}`)
    ]),
    "congress.html":new Set([
      ...(data.raw.congressionalLeadership||[]).map(record=>`leader-${record.id}`),
      ...(data.raw.congressionalSessions||[]).map(record=>`congress-record-${record.number}`)
    ]),
    "supreme-court.html":new Set([
      ...(data.raw.justices||[]).map(record=>`justice-${record.id}`),
      ...(data.raw.cases||[]).map(record=>`case-${record.id}`)
    ])
  };
  const staticIds=new Map();
  for(const file of internalFiles){
    if(!fs.existsSync(path.join(root,file))){report.errors.push(`Missing internal destination: ${file}`);continue;}
    const source=fs.readFileSync(path.join(root,file),"utf8");
    staticIds.set(file,new Set([...source.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1])));
  }

  const sourceRefsSeen=new Set();
  let dateAssertionCount=0;
  for(const entry of data.entries){
    check(entry.id&&!entryIds.has(entry.id),`Duplicate or missing timeline ID: ${entry.id||"(missing)"}`);
    entryIds.add(entry.id);
    check(entry.title&&entry.sourceModule&&Array.isArray(entry.sourceRefs)&&entry.sourceRefs.length>0,`Entry ${entry.id} is missing required fields or source references`);
    check(Array.isArray(entry.categories)&&entry.categories.length>0,`Entry ${entry.id} has no category`);
    (entry.categories||[]).forEach(category=>check(Boolean(data.categoryLabels[category]),`Entry ${entry.id} has invalid category ${category}`));
    check(allowedPrecision.has(entry.datePrecision),`Entry ${entry.id} has invalid date precision ${entry.datePrecision}`);
    check(typeof entry.dateRaw==="string"&&entry.dateRaw.length>0,`Entry ${entry.id} has no retained raw/display date`);
    check(Number.isFinite(entry.sortYear),`Entry ${entry.id} has no sortable year`);
    if(entry.startYear!==null&&entry.endYear!==null)check(entry.endYear>=entry.startYear,`Entry ${entry.id} has reversed year bounds`);
    if(entry.startDate){
      const match=String(entry.startDate).match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if(match){
        const [year,month,day]=match.slice(1).map(Number);
        const date=new Date(Date.UTC(year,month-1,day));
        check(date.getUTCFullYear()===year&&date.getUTCMonth()===month-1&&date.getUTCDate()===day,`Entry ${entry.id} has invalid exact start date`);
      }else check(/^\d{4}-\d{2}$/.test(String(entry.startDate)),`Entry ${entry.id} has malformed start date ${entry.startDate}`);
    }
    if(entry.endDate){
      const match=String(entry.endDate).match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if(match){
        const [year,month,day]=match.slice(1).map(Number);
        const date=new Date(Date.UTC(year,month-1,day));
        check(date.getUTCFullYear()===year&&date.getUTCMonth()===month-1&&date.getUTCDate()===day,`Entry ${entry.id} has invalid exact end date`);
      }else check(/^\d{4}-\d{2}$/.test(String(entry.endDate)),`Entry ${entry.id} has malformed end date ${entry.endDate}`);
    }
    if(entry.datePrecision==="year"||entry.datePrecision==="approximate"){
      check(entry.startDate===null&&entry.endDate===null,`Entry ${entry.id} appears to have invented day/month precision`);
    }
    check(!entry.openEnd||entry.endYear===null,`Entry ${entry.id} marks a finite end as open-ended`);
    for(const ref of entry.sourceRefs){
      const refKey=ref.key;
      check(Boolean(refKey)&&!sourceRefsSeen.has(refKey),`Duplicate source reference ${refKey}`);
      sourceRefsSeen.add(refKey);
      sourceRefCounts[ref.module]=(sourceRefCounts[ref.module]||0)+1;
      check(Boolean(data.raw[ref.module]),`Source reference ${refKey} names an unloaded module`);
      if(data.raw[ref.module]){
        check(data.raw[ref.module].includes(ref.record),`Source record missing from original module for ${refKey}`);
      }
      if(ref.sourceId!==null&&ref.sourceId!==undefined)check(idMatches(ref.module,ref.sourceId),`Source ID ${refKey} does not resolve in its original dataset`);
      const href=directHref(ref);
      const url=new URL(href,"https://timeline.local/p/ushistory/timeline.html");
      const targetFile=url.pathname.split("/").pop();
      check(internalFiles.has(targetFile)&&fs.existsSync(path.join(root,targetFile)),`Broken original-record destination for ${refKey}: ${href}`);
      if(url.hash){
        const anchor=decodeURIComponent(url.hash.slice(1));
        const exists=staticIds.get(targetFile)?.has(anchor)||dynamicIds[targetFile]?.has(anchor);
        check(Boolean(exists),`Broken original-record anchor for ${refKey}: ${href}`);
      }
      if(ref.datePrecision!=="unknown"){
        const assertion=entry.dateAssertions.find(item=>item.sourceReference===refKey);
        check(Boolean(assertion),`Dated source reference ${refKey} lost its date assertion`);
        if(assertion){
          dateAssertionCount++;
          check(assertion.datePrecision===ref.datePrecision,`Date precision changed in assertion for ${refKey}`);
        }
      }
    }
    for(const relation of entry.relationships){
      if(relation.relationshipStatus==="source-recorded reference"){
        const atlasSource=String(relation.sourceReference||"").match(/^atlas:(.+)$/);
        const hasOrigin=atlasSource
          ?(data.raw.locations||[]).some(row=>String(row[0])===atlasSource[1])
          :entry.sourceRefs.some(ref=>ref.key===relation.sourceReference);
        check(hasOrigin,`Relationship on ${entry.id} lost its originating source reference`);
      }
      if(relation.targetEntryId)check(entryById.has(relation.targetEntryId),`Relationship from ${entry.id} targets missing entry ${relation.targetEntryId}`);
      if(relation.resolution==="unresolved")report.warnings.push(`Unresolved ${relation.type} reference ${relation.id} from ${entry.id}`);
    }
  }
  const moduleNames=Object.keys(data.coverage);
  moduleNames.forEach(module=>{
    const coverage=data.coverage[module];
    check(coverage.sourceRecords===coverage.included+coverage.excluded,`Coverage ledger does not account for all ${module} records`);
    check(sourceRefCounts[module]===coverage.included,`Source-ref count for ${module} differs from its coverage ledger`);
  });
  check(data.entries.every((entry,index,array)=>index===0||array[index-1].sortYear<=entry.sortYear),"Timeline entries are not chronologically sorted");
  const duplicateTitleDates=[];
  for(let i=0;i<data.entries.length;i++){
    for(let j=i+1;j<data.entries.length;j++){
      const first=data.entries[i],second=data.entries[j];
      if(second.sortYear>first.endYear&&first.endYear!==null)break;
      if(normalizeTitle(first.title)===normalizeTitle(second.title)&&rangeOverlaps(first,second))duplicateTitleDates.push([first.id,second.id]);
    }
  }
  check(duplicateTitleDates.length===0,`Unmerged same-title date-overlap entries remain: ${JSON.stringify(duplicateTitleDates.slice(0,8))}`);
  const sourceUrlIssues=[];
  const sourceIds=new Set(data.sourceRecords.map(source=>source.id));
  let sourceIdReferenceCount=0;
  for(const [module,records] of Object.entries(data.raw)){
    for(const record of records){
      if(!record||typeof record!=="object"||Array.isArray(record))continue;
      for(const sourceId of record.sourceIds||[]){
        sourceIdReferenceCount++;
        check(sourceIds.has(sourceId),`Record ${record.id||record.title||"(unnamed)"} in ${module} references missing source ID ${sourceId}`);
      }
      for(const field of ["source","sourceUrl","sourceURL","url","href"]){
        const value=record[field];
        if(typeof value==="string"&&/^https?:/i.test(value)){
          try{new URL(value);}catch{sourceUrlIssues.push(`${module}:${record.id||record.title||"record"}.${field}`);}
        }
      }
    }
  }
  for(const source of data.sourceRecords){
    try{
      const parsed=new URL(source.url);
      if(!["https:","http:"].includes(parsed.protocol))throw new Error("not HTTP");
      if(source.verificationStatus==="accessed"||source.verificationStatus==="verified"){
        report.warnings.push(`Source ${source.id} is labeled accessed/verified; timeline validator does not independently confirm access.`);
      }
    }catch{
      sourceUrlIssues.push(source.id||source.url||"(unnamed source)");
    }
  }
  sourceUrlIssues.forEach(source=>report.errors.push(`Malformed or missing source URL: ${source}`));

  const requiredControls=[
    "timeline-search","era-filter","category-filter","module-filter","year-from","year-to","decade-jump","year-jump",
    "president-filter","congress-filter","conflict-filter","region-filter","figure-filter","legal-filter","verification-filter",
    "compare-era-a","compare-era-b","run-comparison","administration-select","cause-entry-select",
    "density-start","density-end","density-category","multi-category-options"
  ];
  const pageIds=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]));
  requiredControls.forEach(id=>check(pageIds.has(id),`Timeline UI is missing required control ${id}`));
  const requiredSections=["comparison","presidential-view","cause-effect","density","multi-category"];
  requiredSections.forEach(id=>check(pageIds.has(id),`Timeline is missing interactive feature section ${id}`));
  const script=fs.readFileSync(path.join(root,"timeline.js"),"utf8");
  ["renderComparison","renderPresidentialView","renderCauseEffect","renderDensity","renderMultiCategory"].forEach(name=>
    check(script.includes(`function ${name}`),`Missing implementation for ${name}`)
  );
  const linkHrefs=[...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(match=>match[1]);
  linkHrefs.filter(href=>href.endsWith(".html")||href.startsWith("#")).forEach(href=>{
    const url=new URL(href,"https://timeline.local/p/ushistory/timeline.html");
    const file=url.pathname.split("/").pop();
    check(internalFiles.has(file)&&fs.existsSync(path.join(root,file)),`Broken navigation link ${href}`);
    if(url.hash)check(staticIds.get(file)?.has(decodeURIComponent(url.hash.slice(1))),`Broken static navigation anchor ${href}`);
  });

  report.counts={
    uniqueTimelineEntries:data.entries.length,
    indexedSourceReferences:sourceRefsSeen.size,
    sourceModules:Object.keys(data.sourceCounts).length,
    sourceCounts:data.sourceCounts,
    sourceRecords:Object.fromEntries(Object.entries(data.coverage).map(([module,value])=>[module,value.sourceRecords])),
    includedRecords:Object.fromEntries(Object.entries(data.coverage).map(([module,value])=>[module,value.included])),
    excludedRecords:data.exclusions.length,
    datedAssertions:dateAssertionCount,
    sourceIdReferences:sourceIdReferenceCount,
    sourceIndexRecords:data.sourceRecords.length,
    sameTitleDateMerges:data.dataQualityIssues.filter(issue=>issue.type==="same-title-and-overlapping-date-merged").length,
    alternateTitleGroups:data.dataQualityIssues.filter(issue=>issue.type==="title-variants-for-shared-ID").length,
    dateConflicts:data.dateConflicts.length,
    unresolvedRelationships:data.unresolvedRelationships.length,
    firstYear:data.entries[0]?.sortYear,
    lastYear:data.entries.at(-1)?.sortYear
  };
  report.warnings.push(`${data.exclusions.length} source records are omitted from independent dated entries with explicit reasons.`);
  report.warnings.push(`${report.counts.sameTitleDateMerges} same-title/date-overlap records are grouped under the first stable timeline ID; their original IDs remain in source references.`);
  report.warnings.push(`${report.counts.alternateTitleGroups} shared-ID groups have alternate source titles.`);
  if(data.dateConflicts.length)report.warnings.push(`${data.dateConflicts.length} source date disagreements require review.`);
  if(data.unresolvedRelationships.length)report.warnings.push(`${data.unresolvedRelationships.length} cross-database relationships remain unresolved.`);
  if(report.errors.length===0)report.passed.push("Timeline IDs, required fields, categories, and source references are valid");
  if(report.errors.length===0)report.passed.push("Date precision and chronological ordering are preserved");
  if(report.errors.length===0)report.passed.push("Source-reference relationships and direct internal routes resolve");
  if(report.errors.length===0)report.passed.push("All five interactive feature sections and required controls are present");
  report.status=report.errors.length?"failed":"passed";
  fs.writeFileSync(path.join(root,"timeline-validation.json"),JSON.stringify(report,null,2)+"\n");
  console.log(JSON.stringify(report,null,2));
  if(report.errors.length)process.exitCode=1;
}

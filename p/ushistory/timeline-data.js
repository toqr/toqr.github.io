(() => {
  "use strict";

  const arrays = {
    events:window.US_HISTORY_EVENTS || [],
    legislation:window.US_HISTORY_LEGISLATION || [],
    conflicts:window.US_HISTORY_CONFLICTS || [],
    documents:window.US_HISTORY_DOCUMENTS || [],
    elections:window.US_ELECTIONS || [],
    administrations:window.US_ADMINISTRATIONS || [],
    congressionalSessions:window.US_CONGRESSIONAL_SESSIONS || [],
    congressionalLeadership:window.US_CONGRESSIONAL_LEADERSHIP || [],
    congressionalConflicts:window.US_CONGRESSIONAL_CONFLICTS || [],
    congressionalLegislation:window.US_CONGRESSIONAL_LEGISLATION || [],
    presidents:window.US_PRESIDENTS || [],
    figures:window.US_HISTORY_FIGURES || [],
    parties:window.US_PARTY_HISTORY || [],
    justices:window.US_SUPREME_JUSTICES || [],
    cases:window.US_SUPREME_CASES || [],
    judicialTimeline:window.US_JUDICIAL_TIMELINE || [],
    judicialChiefs:window.US_JUDICIAL_CHIEF_SUCCESSION || [],
    judicialStructure:window.US_JUDICIAL_STRUCTURE || [],
    constitution:window.US_CONSTITUTION || [],
    economicHistory:window.US_ECONOMIC_HISTORY || [],
    militaryConflicts:window.US_MILITARY_CONFLICTS || [],
    militaryEngagements:window.US_MILITARY_ENGAGEMENTS || [],
    militaryInstitutions:window.US_MILITARY_INSTITUTIONS || [],
    militaryWarPowers:window.US_MILITARY_WAR_POWERS || [],
    locations:window.US_HISTORY_LOCATIONS || [],
    periods:window.US_HISTORY_PERIODS || [],
    militarySources:window.US_MILITARY_SOURCES || [],
    congressionalSources:window.US_CONGRESSIONAL_SOURCES || [],
    judicialSources:window.US_JUDICIAL_SOURCES || []
  };

  const moduleLabels = {
    events:"Historical events",
    legislation:"Legislation and treaties",
    conflicts:"Conflicts and campaigns",
    documents:"Historical documents",
    elections:"Presidential elections",
    administrations:"Presidential administrations",
    congressionalSessions:"Congressional sessions",
    congressionalLeadership:"Congressional leadership",
    congressionalConflicts:"Congressional investigations and conflicts",
    congressionalLegislation:"Congressional legislation context",
    presidents:"Presidential profiles",
    figures:"Historical figures",
    parties:"Political parties",
    justices:"Supreme Court justices",
    cases:"Supreme Court cases",
    judicialTimeline:"Judicial history",
    judicialChiefs:"Chief Justice succession",
    judicialStructure:"Federal judiciary structure",
    constitution:"Constitutional history",
    economicHistory:"Economic history",
    militaryConflicts:"Military conflict context",
    militaryEngagements:"Military campaigns and battles",
    militaryInstitutions:"Military institutions",
    militaryWarPowers:"Military war powers references",
    locations:"Historical atlas locations",
    periods:"Historical eras",
    militarySources:"Military source index",
    congressionalSources:"Congressional source index",
    judicialSources:"Judicial source index"
  };

  const eras = [
    {id:"precontact",name:"Indigenous North America and precontact history",startYear:null,endYear:1491},
    {id:"colonial",name:"Colonial America",startYear:1492,endYear:1762},
    {id:"founding",name:"Revolution and founding",startYear:1763,endYear:1788},
    {id:"early-republic",name:"Early Republic",startYear:1789,endYear:1828},
    {id:"antebellum",name:"Jacksonian and Antebellum periods",startYear:1829,endYear:1860},
    {id:"civil-war-reconstruction",name:"Civil War and Reconstruction",startYear:1861,endYear:1877},
    {id:"gilded-progressive",name:"Gilded Age and Progressive Era",startYear:1878,endYear:1916},
    {id:"world-war-i-interwar",name:"World War I and interwar period",startYear:1917,endYear:1938},
    {id:"world-war-ii",name:"World War II",startYear:1939,endYear:1945},
    {id:"cold-war",name:"Cold War",startYear:1946,endYear:1990},
    {id:"post-cold-war",name:"Post-Cold War",startYear:1991,endYear:2000},
    {id:"twenty-first-century",name:"Twenty-first century",startYear:2001,endYear:2026}
  ];

  const categoryLabels = {
    "historical-event":"Historical event",
    legislation:"Legislation",
    treaty:"Treaty or diplomatic agreement",
    conflict:"War or conflict",
    document:"Document",
    election:"Presidential election",
    administration:"Presidential administration",
    "congressional-session":"Congressional session",
    "congressional-leadership":"Congressional leadership",
    "congressional-development":"Congressional investigation or conflict",
    "judicial-appointment":"Judicial appointment",
    "supreme-court-decision":"Supreme Court decision",
    "judicial-development":"Judicial development",
    constitutional:"Constitutional development",
    "economic-social":"Economic or social development",
    engagement:"Campaign or battle",
    institution:"Institutional development"
  };

  const candidates = [
    {module:"events",records:arrays.events,title:r=>r.name,date:r=>r.date,category:"historical-event",direct:true},
    {module:"legislation",records:arrays.legislation,title:r=>r.name,date:r=>r.date,category:r=>/treaty|agreement|compact/i.test(`${r.type} ${r.name}`)?"treaty":"legislation",direct:true},
    {module:"conflicts",records:arrays.conflicts,title:r=>r.name,date:r=>r.date,category:"conflict",direct:true},
    {module:"documents",records:arrays.documents,title:r=>r.title,date:r=>r.date,category:"document",direct:true},
    {module:"elections",records:arrays.elections,title:r=>`${r.year} U.S. presidential election`,date:r=>r.year,category:"election",key:r=>`year-${r.year}`,direct:true},
    {module:"administrations",records:arrays.administrations,title:r=>`${r.president} administration`,start:r=>r.start,end:r=>r.end,category:"administration",direct:true},
    {module:"congressionalSessions",records:arrays.congressionalSessions,title:r=>`${r.ordinal} Congress`,start:r=>r.start,end:r=>r.end,category:"congressional-session",direct:true},
    {module:"congressionalLeadership",records:arrays.congressionalLeadership,title:r=>`${r.office}: ${r.name}`,start:r=>r.startYear,end:r=>r.endYear,category:"congressional-leadership",direct:true},
    {module:"congressionalConflicts",records:arrays.congressionalConflicts,title:r=>r.title,start:r=>r.start,end:r=>r.end,category:"congressional-development",direct:true},
    {module:"justices",records:arrays.justices,title:r=>`${r.role==="Chief Justice"?"Chief Justice":"Justice"} ${r.name} appointed`,date:r=>r.appointmentDate||r.appointmentYear,category:"judicial-appointment",direct:true},
    {module:"cases",records:arrays.cases,title:r=>r.name,date:r=>r.year,category:"supreme-court-decision",direct:true},
    {module:"constitution",records:arrays.constitution,title:r=>r.name,date:r=>r.date,category:"constitutional",direct:true},
    {module:"economicHistory",records:arrays.economicHistory,title:r=>r.title,date:r=>r.year,category:"economic-social",direct:true},
    {module:"militaryEngagements",records:arrays.militaryEngagements,title:r=>r.name,date:r=>r.date,category:"engagement",direct:true},
    {module:"militaryInstitutions",records:arrays.militaryInstitutions,title:r=>r.title,start:r=>r.startYear,end:r=>r.endYear,category:"institution",direct:true}
  ];

  const entries = [];
  const bySourceId = new Map();
  const byEntryId = new Map();
  const entriesByTitle = new Map();
  const sourceReferenceOwners = new Map();
  const dataQualityIssues = [];
  const exclusions = [];
  const coverage = {};

  function parseDate(rawStart,rawEnd,rangeExpected=false) {
    const rawStartText=rawStart===null||rawStart===undefined?"":String(rawStart).trim();
    const rawEndText=rawEnd===null||rawEnd===undefined?"":String(rawEnd).trim();
    const combinedDisplay=rawEndText?`${rawStartText} – ${rawEndText}`:rawStartText;
    const empty={
      startDate:null,endDate:null,startYear:null,endYear:null,sortYear:null,
      datePrecision:"unknown",rangePrecision:null,dateDisplay:combinedDisplay||"Date not supplied",
      dateRaw:combinedDisplay||null,openEnd:false
    };
    if(!rawStartText)return empty;

    const parseSingle=text=>{
      if(typeof text==="number"&&Number.isInteger(text))return {startYear:text,endYear:text,sortYear:text,startDate:null,endDate:null,precision:"year",rangePrecision:null};
      const value=String(text).trim();
      let match=value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if(match){
        const [year,month,day]=match.slice(1).map(Number);
        const date=new Date(Date.UTC(year,month-1,day));
        if(date.getUTCFullYear()===year&&date.getUTCMonth()===month-1&&date.getUTCDate()===day){
          return {startYear:year,endYear:year,sortYear:year,startDate:value,endDate:value,precision:"exact day",rangePrecision:"day"};
        }
        return null;
      }
      match=value.match(/^(\d{4})-(\d{2})$/);
      if(match){
        const year=Number(match[1]),month=Number(match[2]);
        if(month>=1&&month<=12)return {startYear:year,endYear:year,sortYear:year,startDate:value,endDate:value,precision:"month",rangePrecision:"month"};
        return null;
      }
      match=value.match(/^c\.?\s*(\d{3,4})(?:\s*[–—-]\s*c\.?\s*(\d{3,4}))?$/i);
      if(match)return {startYear:Number(match[1]),endYear:Number(match[2]||match[1]),sortYear:Number(match[1]),startDate:null,endDate:null,precision:"approximate",rangePrecision:match[2]?"approximate":"year"};
      match=value.match(/^(\d{3,4})s$/i);
      if(match){
        const digits=Number(match[1]);
        const decade=match[1].length===3?digits*10:digits;
        return {startYear:decade,endYear:decade+9,sortYear:decade,startDate:null,endDate:null,precision:"approximate",rangePrecision:"decade"};
      }
      match=value.match(/^(\d{3,4})s\s*[–—-]\s*(\d{3,4})s$/i);
      if(match){
        const start=Number(match[1])*(match[1].length===3?10:1);
        const end=Number(match[2])*(match[2].length===3?10:1);
        return {startYear:start,endYear:end+9,sortYear:start,startDate:null,endDate:null,precision:"approximate",rangePrecision:"decade"};
      }
      match=value.match(/^before\s+(\d{3,4})$/i);
      if(match)return {startYear:null,endYear:Number(match[1]),sortYear:Number(match[1]),startDate:null,endDate:null,precision:"approximate",rangePrecision:"upper bound"};
      match=value.match(/^(\d{4})\s*[-–—]\s*(\d{4})$/);
      if(match)return {startYear:Number(match[1]),endYear:Number(match[2]),sortYear:Number(match[1]),startDate:null,endDate:null,precision:"date range",rangePrecision:"year"};
      match=value.match(/^(\d{4})\s*[-–—]\s*(present|ongoing)$/i);
      if(match)return {startYear:Number(match[1]),endYear:null,sortYear:Number(match[1]),startDate:null,endDate:null,precision:"date range",rangePrecision:"year",openEnd:true};
      if(/^\d{4}$/.test(value)){const year=Number(value);return {startYear:year,endYear:year,sortYear:year,startDate:null,endDate:null,precision:"year",rangePrecision:null};}
      const monthName=value.match(/^([A-Za-z]+\s+\d{1,2},?\s+\d{4})$/);
      if(monthName){
        const date=new Date(monthName[1]);
        if(!Number.isNaN(date.getTime())){
          const year=date.getUTCFullYear(),month=String(date.getUTCMonth()+1).padStart(2,"0"),day=String(date.getUTCDate()).padStart(2,"0");
          return {startYear:year,endYear:year,sortYear:year,startDate:`${year}-${month}-${day}`,endDate:`${year}-${month}-${day}`,precision:"exact day",rangePrecision:"day"};
        }
      }
      return null;
    };

    if(rangeExpected){
      const start=parseSingle(rawStart);
      if(!start)return empty;
      if(!rawEndText){
        return {
          startDate:start.startDate,endDate:null,startYear:start.startYear,endYear:null,
          sortYear:start.sortYear,datePrecision:"date range",rangePrecision:start.rangePrecision||"year",
          dateDisplay:`${rawStartText} – present`,dateRaw:`${rawStartText} – present`,openEnd:true
        };
      }
      const end=parseSingle(rawEnd);
      const openEnd=/^(present|ongoing)$/i.test(rawEndText);
      const normalizedEnd=openEnd
        ?{startYear:null,endYear:null,sortYear:null,startDate:null,endDate:null,precision:"year",rangePrecision:start.rangePrecision||"year",openEnd:true}
        :end;
      if(!start||!normalizedEnd)return empty;
      const startYear=start.startYear;
      const endYear=normalizedEnd.endYear;
      if(startYear!==null&&endYear!==null&&endYear<startYear)return empty;
      if(start.startDate&&normalizedEnd.endDate&&normalizedEnd.endDate<start.startDate)return empty;
      const rangePrecision=openEnd?start.rangePrecision||"year":
        start.rangePrecision===normalizedEnd.rangePrecision?start.rangePrecision:
        start.precision==="exact day"&&normalizedEnd.precision==="exact day"?"day":"mixed";
      return {
        startDate:start.startDate,endDate:normalizedEnd.endDate,startYear,endYear,
        sortYear:start.sortYear??end.sortYear,datePrecision:"date range",rangePrecision,
        dateDisplay:combinedDisplay,dateRaw:combinedDisplay,openEnd:openEnd||normalizedEnd.openEnd||false
      };
    }

    const value=String(rawStartText);
    const range=value.match(/^(\d{4})\s*[-–—]\s*(\d{4})$/);
    if(range){
      const startYear=Number(range[1]),endYear=Number(range[2]);
      if(endYear<startYear)return empty;
      return {startDate:null,endDate:null,startYear,endYear,sortYear:startYear,datePrecision:"date range",rangePrecision:"year",dateDisplay:value,dateRaw:value,openEnd:false};
    }
    return {...empty,...parseSingle(rawStartText),datePrecision:parseSingle(rawStartText)?.precision||"unknown",dateDisplay:combinedDisplay,dateRaw:combinedDisplay||null,openEnd:parseSingle(rawStartText)?.openEnd||false};
  }

  function summarize(record) {
    const value=record.summary||record.description||record.significance||record.impact||
      record.outcome||record.consequences||record.consequence||record.politicalContext||record.historicalContext;
    return Array.isArray(value)?value.join("; "):String(value||"Summary not supplied in the source record.");
  }

  function moduleCategory(source,record) {
    return typeof source.category==="function"?source.category(record):source.category;
  }
  function normalizedTitle(value) {
    return String(value||"").toLowerCase().replace(/&/g," and ").replace(/[^a-z0-9]+/g," ").trim().replace(/\s+/g," ");
  }
  function dateIntervalsOverlap(first,second) {
    const firstStart=first.startYear??first.sortYear;
    const firstEnd=first.endYear??first.sortYear;
    const secondStart=second.startYear??second.sortYear;
    const secondEnd=second.endYear??second.sortYear;
    return Number.isFinite(firstStart)&&Number.isFinite(firstEnd)&&Number.isFinite(secondStart)&&Number.isFinite(secondEnd)&&
      firstStart<=secondEnd&&secondStart<=firstEnd;
  }

  function addSourceRef(entry,module,record,sourceId,sourceKey,date,relationship="primary") {
    const refKey=`${module}:${sourceId??sourceKey}`;
    if(entry.sourceRefs.some(ref=>ref.key===refKey)){
      dataQualityIssues.push({type:"duplicate-source-reference",entryId:entry.id,sourceReference:refKey});
      return false;
    }
    const priorOwner=sourceReferenceOwners.get(refKey);
    if(priorOwner&&priorOwner!==entry.id){
      dataQualityIssues.push({type:"source-reference-on-multiple-entries",sourceReference:refKey,entryIds:[priorOwner,entry.id]});
      return false;
    }
    sourceReferenceOwners.set(refKey,entry.id);
    entry.sourceRefs.push({
      key:refKey,module,moduleLabel:moduleLabels[module]||module,
      sourceId:sourceId??null,sourceKey:sourceId===null?sourceKey:null,
      idKind:sourceId===null?"derived source key":"original source ID",
      title:record.name||record.title||entry.title,
      date:date.dateDisplay,
      datePrecision:date.datePrecision,
      record,
      relationship
    });
    if(date.datePrecision!=="unknown"){
      entry.dateAssertions.push({sourceReference:refKey,...date});
      reconcileDate(entry,date,refKey);
    }
    entry.sourceModules.add(module);
    entry.categories.add(entry.category);
    return true;
  }

  function reconcileDate(entry,date,sourceReference) {
    if(entry.dateAssertions.length<2)return;
    const prior=entry.dateAssertions.slice(0,-1).find(item=>item.startYear!==null&&date.startYear!==null);
    if(!prior)return;
    const nonoverlap=(prior.endYear!==null&&date.startYear!==null&&prior.endYear<date.startYear)||
      (date.endYear!==null&&prior.startYear!==null&&date.endYear<prior.startYear);
    if(nonoverlap){
      dataQualityIssues.push({
        type:"conflicting-dates-for-shared-ID",entryId:entry.id,
        sourceReferences:[prior.sourceReference,sourceReference],
        dateDisplays:[prior.dateDisplay,date.dateDisplay]
      });
    }
    const rank={"exact day":0,month:1,year:2,"date range":3,approximate:4,unknown:5};
    if((rank[date.datePrecision]??5)<(rank[entry.datePrecision]??5)){
      entry.startDate=date.startDate;
      entry.endDate=date.endDate;
      entry.startYear=date.startYear;
      entry.endYear=date.endYear;
      entry.sortYear=date.sortYear;
      entry.datePrecision=date.datePrecision;
      entry.rangePrecision=date.rangePrecision;
      entry.dateDisplay=date.dateDisplay;
      entry.dateRaw=date.dateRaw;
      entry.openEnd=date.openEnd;
    }
  }

  function addRecord(source,record,index,relationship="primary") {
    const sourceId=record.id===undefined||record.id===null?null:String(record.id);
    const sourceKey=source.key?String(source.key(record,index)):sourceId;
    const refKey=`${source.module}:${sourceId??sourceKey}`;
    const hasRange=Boolean(source.start||source.end);
    const date=parseDate(source.start?source.start(record):source.date?source.date(record):null,source.end?source.end(record):null,hasRange);
    const title=String(source.title(record)||record.name||record.title||sourceKey||"Untitled historical record");
    if(date.datePrecision==="unknown"){
      exclusions.push({module:source.module,sourceId,sourceKey:sourceId===null?sourceKey:null,title,reason:"No interpretable date was supplied; not placed at an invented date."});
      coverage[source.module].excluded++;
      return null;
    }
    const groupKey=sourceId===null?refKey:`id:${sourceId}`;
    let entry=bySourceId.get(groupKey);
    if(!entry&&sourceId!==null){
      const titleKey=normalizedTitle(title);
      const sameTitle=entriesByTitle.get(titleKey)||[];
      entry=sameTitle.find(candidate=>dateIntervalsOverlap(candidate,date));
      if(entry){
        bySourceId.set(groupKey,entry);
        entry.aliasSourceIds||=[];
        if(!entry.aliasSourceIds.includes(sourceId))entry.aliasSourceIds.push(sourceId);
        dataQualityIssues.push({type:"same-title-and-overlapping-date-merged",entryId:entry.id,sourceReference:refKey});
      }
    }
    if(!entry){
      const id=`timeline:${source.module}:${encodeURIComponent(sourceId??sourceKey)}`;
      entry={
        id,originalRecordId:sourceId,sourceId,sourceKey:sourceId===null?sourceKey:null,
        sourceModule:source.module,sourceModuleLabel:moduleLabels[source.module],
        title,category:moduleCategory(source,record),categories:new Set(),
        startDate:date.startDate,endDate:date.endDate,startYear:date.startYear,endYear:date.endYear,
        sortYear:date.sortYear,datePrecision:date.datePrecision,rangePrecision:date.rangePrecision,
        dateDisplay:date.dateDisplay,dateRaw:date.dateRaw,openEnd:date.openEnd,
        primaryRecord:record,sourceRefs:[],dateAssertions:[],sourceModules:new Set(),
        relationships:[],relatedEntryIds:[],presidentIds:new Set(),administrationIds:new Set(),
        congressNumbers:new Set(),conflictIds:new Set(),figureIds:new Set(),figureNames:new Set(),
        legislationIds:new Set(),caseIds:new Set(),documentIds:new Set(),partyIds:new Set(),
        locationIds:new Set(),locationLabels:new Set(),verificationStatuses:new Set(),
        dataQualityIssues:[]
      };
      bySourceId.set(groupKey,entry);
      byEntryId.set(id,entry);
      entries.push(entry);
      const titleKey=normalizedTitle(title);
      if(!entriesByTitle.has(titleKey))entriesByTitle.set(titleKey,[]);
      entriesByTitle.get(titleKey).push(entry);
      coverage[source.module].primaryEntries++;
    }else{
      coverage[source.module].merged++;
      const currentTitle=String(record.name||record.title||"");
      if(currentTitle&&currentTitle!==entry.title){
        const alternative=entry.sourceRefs.map(ref=>ref.title).filter(Boolean);
        if(!alternative.includes(currentTitle)){
          entry.alternateTitles ||= [];
          entry.alternateTitles.push(currentTitle);
          if(!dataQualityIssues.some(issue=>issue.type==="title-variants-for-shared-ID"&&issue.entryId===entry.id)){
            dataQualityIssues.push({type:"title-variants-for-shared-ID",entryId:entry.id});
          }
        }
      }
    }
    if(addSourceRef(entry,source.module,record,sourceId,sourceKey,date,relationship))coverage[source.module].included++;
    entry.categories.add(moduleCategory(source,record));
    return entry;
  }

  const enrichmentCoverage={};
  function initCoverage(module,count){coverage[module]={sourceRecords:count,primaryEntries:0,merged:0,included:0,excluded:0};}
  for(const source of candidates)initCoverage(source.module,source.records.length);
  for(const source of candidates){
    source.records.forEach((record,index)=>addRecord(source,record,index));
  }

  function attachById(module,records,getId,makeDate,reason) {
    initCoverage(module,records.length);
    records.forEach((record,index)=>{
      const rawId=getId(record,index);
      const sourceId=rawId===null||rawId===undefined?null:String(rawId);
      const entry=sourceId===null?null:bySourceId.get(`id:${sourceId}`);
      if(!entry){
        coverage[module].excluded++;
        exclusions.push({module,sourceId,sourceKey:sourceId===null?`row-${index+1}`:null,title:record.name||record.title||record.id||"Reference record",reason:reason||"No dated timeline record with a matching canonical ID exists."});
        return;
      }
      const date=makeDate(record);
      if(addSourceRef(entry,module,record,sourceId,sourceId,date,"cross-database enrichment")){
        coverage[module].included++;
        coverage[module].merged++;
      }
    });
  }

  attachById("congressionalLegislation",arrays.congressionalLegislation,r=>r.existingLegislationId,
    r=>parseDate(r.date,null),"Expanded congressional law record enriches the existing legislation ID; it is not a second timeline entry.");
  attachById("militaryConflicts",arrays.militaryConflicts,r=>r.id,
    r=>parseDate(r.startYear,r.endYear,true),"Normalized military overview enriches the existing conflict ID; it is not a second timeline entry.");

  initCoverage("judicialTimeline",arrays.judicialTimeline.length);
  const casesById=new Map(arrays.cases.map(record=>[record.id,bySourceId.get(`id:${record.id}`)]));
  arrays.judicialTimeline.forEach((record,index)=>{
    const linked=(record.caseIds||[]).map(id=>casesById.get(id)).find(Boolean);
    if(linked){
      const refDate=parseDate(record.year,null);
      if(addSourceRef(linked,"judicialTimeline",record,String(record.id),String(record.id),refDate,"linked judicial-history annotation")){
        coverage.judicialTimeline.included++;
        coverage.judicialTimeline.merged++;
      }
    }else{
      addRecord({module:"judicialTimeline",records:arrays.judicialTimeline,title:r=>r.title,date:r=>r.year,category:"judicial-development"},record,index);
    }
  });

  initCoverage("presidents",arrays.presidents.length);
  const linkedPresidentRecords=new Set();
  for(const administration of arrays.administrations){
    if(linkedPresidentRecords.has(administration.presidentId))continue;
    const entry=bySourceId.get(`id:${administration.id}`);
    const president=arrays.presidents.find(record=>record.id===administration.presidentId);
    if(!entry||!president)continue;
    const date=parseDate(null,null);
    const refKey=`presidents:${president.id}`;
    if(addSourceRef(entry,"presidents",president,president.id,president.id,date,"presidential profile linked to first recorded administration")){
      coverage.presidents.included++;
      coverage.presidents.merged++;
      linkedPresidentRecords.add(president.id);
    }
  }
  coverage.presidents.excluded=arrays.presidents.length-coverage.presidents.included;
  for(const president of arrays.presidents)if(!linkedPresidentRecords.has(president.id)){
    exclusions.push({module:"presidents",sourceId:president.id,title:president.name,reason:"President profile is used as context for administration and election entries; no duplicate life-span entry is created."});
  }

  function setUnion(target,values) {
    const list=Array.isArray(values)?values:values===null||values===undefined?[]:[values];
    list.forEach(value=>{
      if(value!==null&&value!==undefined&&String(value).trim())target.add(String(value));
    });
  }
  const figureByName=new Map(arrays.figures.map(record=>[String(record.name||"").toLowerCase(),record]));
  const presidentByName=new Map(arrays.presidents.map(record=>[String(record.name||"").toLowerCase(),record]));
  const locationById=new Map(arrays.locations.map(row=>[row[0],{id:row[0],name:row[1],state:row[4],period:row[5]}]));
  const locationByName=new Map(arrays.locations.map(row=>[String(row[1]).toLowerCase(),row[0]]));
  const locationIdsByState=new Map();
  for(const row of arrays.locations){
    const state=String(row[4]||"");
    if(!locationIdsByState.has(state))locationIdsByState.set(state,[]);
    locationIdsByState.get(state).push(row[0]);
  }
  const refTypes=[
    ["event",["relatedEvents","relatedEventIds","eventIds"]],
    ["figure",["relatedFigureIds","figureIds"]],
    ["president",["presidentIds","relatedPresidentIds","appointingPresidentIds","presidentId","administrations"]],
    ["party",["relatedPartyIds","partyIds"]],
    ["congress",["relatedCongressNumbers","congressNumbers","congressNumber"]],
    ["legislation",["relatedLegislationIds","legislationIds","existingLegislationId"]],
    ["case",["relatedCaseIds","caseIds"]],
    ["conflict",["relatedConflictIds","conflictIds","conflictId"]],
    ["document",["relatedDocumentIds","documentIds"]],
    ["location",["relatedAtlasLocationIds","locationIds"]]
  ];
  function addRelationship(entry,type,id,sourceRef,field) {
    const target=String(id);
    if(!target||target==="undefined"||target==="null")return;
    if(!entry.relationships.some(rel=>rel.type===type&&rel.id===target)){
      entry.relationships.push({type,id:target,sourceReference:sourceRef.key,sourceField:field,relationshipStatus:"source-recorded reference"});
    }
  }
  for(const entry of entries){
    for(const ref of entry.sourceRefs){
      const record=ref.record;
      if(ref.relationship==="primary"||ref.relationship==="cross-database enrichment"||ref.relationship==="linked judicial-history annotation"){
        for(const [type,fields] of refTypes){
          for(const field of fields){
            const values=record[field];
            if(values===undefined||values===null)continue;
            const targets=Array.isArray(values)?values:[values];
            targets.forEach(id=>addRelationship(entry,type,id,ref,field));
          }
        }
        for(const field of ["relatedFigureNames","figureSearch","figures"]){
          const values=record[field];
          if(!values)continue;
          (Array.isArray(values)?values:String(values).split(/[;,]/)).forEach(name=>{
            const label=String(name).trim();
            if(!label)return;
            entry.figureNames.add(label);
            const figure=figureByName.get(label.toLowerCase());
            if(figure)addRelationship(entry,"figure",figure.id,ref,field);
            const president=presidentByName.get(label.toLowerCase());
            if(president)addRelationship(entry,"president",president.id,ref,field);
          });
        }
        for(const field of ["location","locationSearch","area"]){
          const values=record[field];
          if(!values)continue;
          const labels=Array.isArray(values)?values:String(values).split(/[;,]/);
          labels.forEach(label=>{
            const cleaned=String(label).trim();
            if(!cleaned)return;
            entry.locationLabels.add(cleaned);
            const exactId=locationByName.get(cleaned.toLowerCase());
            if(exactId)addRelationship(entry,"location",exactId,ref,field);
            const stateIds=locationIdsByState.get(cleaned);
            if(stateIds?.length===1)addRelationship(entry,"location",stateIds[0],ref,field);
          });
        }
        if(ref.module==="elections"){
          const president=presidentByName.get(String(record.winner||"").toLowerCase());
          if(president)addRelationship(entry,"president",president.id,ref,"winner");
        }
        if(ref.module==="congressionalSessions")addRelationship(entry,"congress",record.number,ref,"number");
        if(ref.module==="conflicts"||ref.module==="militaryConflicts")addRelationship(entry,"conflict",record.id,ref,"id");
        if(ref.module==="cases")setUnion(entry.caseIds,[record.id]);
        if(ref.module==="documents")setUnion(entry.documentIds,[record.id]);
        if(ref.module==="legislation")setUnion(entry.legislationIds,[record.id]);
        if(ref.module==="administrations"){
          setUnion(entry.administrationIds,[record.id]);
          addRelationship(entry,"president",record.presidentId,ref,"presidentId");
        }
      }
    }
  }

  const eventIdsByAtlas=new Map();
  const conflictIdsByAtlas=new Map();
  for(const row of arrays.locations){
    const locationId=String(row[0]);
    for(const id of String(row[7]||"").split(",").filter(Boolean)){
      if(!eventIdsByAtlas.has(id))eventIdsByAtlas.set(id,[]);
      eventIdsByAtlas.get(id).push(locationId);
    }
    for(const id of String(row[9]||"").split(",").filter(Boolean)){
      if(!conflictIdsByAtlas.has(id))conflictIdsByAtlas.set(id,[]);
      conflictIdsByAtlas.get(id).push(locationId);
    }
  }
  for(const [eventId,locationIds] of eventIdsByAtlas){
    const entry=bySourceId.get(`id:${eventId}`);
    if(entry)locationIds.forEach(id=>addRelationship(entry,"location",id,{key:`atlas:${id}`},"atlas event reference"));
  }
  for(const [conflictId,locationIds] of conflictIdsByAtlas){
    const entry=bySourceId.get(`id:${conflictId}`);
    if(entry)locationIds.forEach(id=>addRelationship(entry,"location",id,{key:`atlas:${id}`},"atlas conflict reference"));
  }

  const adminById=new Map(arrays.administrations.map(item=>[item.id,item]));
  const congressByNumber=new Map(arrays.congressionalSessions.map(item=>[item.number,item]));
  const presidentById=new Map(arrays.presidents.map(item=>[item.id,item]));
  const figureById=new Map(arrays.figures.map(item=>[item.id,item]));
  const partyById=new Map(arrays.parties.map(item=>[item.id,item]));
  const caseById=new Map(arrays.cases.map(item=>[item.id,item]));
  const legislationById=new Map(arrays.legislation.map(item=>[item.id,item]));
  const documentById=new Map(arrays.documents.map(item=>[item.id,item]));
  const conflictById=new Map(arrays.conflicts.map(item=>[item.id,item]));
  for(const entry of entries){
    for(const relation of entry.relationships){
      if(["event","conflict","legislation","case","document"].includes(relation.type)){
        const target=bySourceId.get(`id:${relation.id}`);
        if(target&&target.id!==entry.id){
          if(!entry.relatedEntryIds.includes(target.id))entry.relatedEntryIds.push(target.id);
          relation.targetEntryId=target.id;
          relation.resolution="resolved";
        }else if(target){
          relation.resolution="self-reference";
        }else if(!target){
          relation.resolution="unresolved";
          dataQualityIssues.push({type:"unresolved-cross-reference",entryId:entry.id,relationship:relation});
        }
      }
      const targetExists=relation.type==="president"?presidentById.has(relation.id):
        relation.type==="figure"?figureById.has(relation.id):
        relation.type==="party"?partyById.has(relation.id):
        relation.type==="location"?locationById.has(relation.id):
        relation.type==="congress"?congressByNumber.has(Number(relation.id)):
        relation.type==="administration"?adminById.has(relation.id):true;
      if(["president","figure","party","location","congress","administration"].includes(relation.type)&&!targetExists){
        relation.resolution="unresolved";
        dataQualityIssues.push({type:"unresolved-cross-reference",entryId:entry.id,relationship:relation});
      }else if(["president","figure","party","location","congress","administration"].includes(relation.type)){
        relation.resolution="resolved";
      }
    }
    entry.sourceModules=[...entry.sourceModules];
    entry.categories=[...entry.categories].filter(Boolean);
    entry.relationships.sort((a,b)=>a.type.localeCompare(b.type)||a.id.localeCompare(b.id));
    entry.relatedEntryIds.sort((a,b)=>(byEntryId.get(a)?.sortYear??Infinity)-(byEntryId.get(b)?.sortYear??Infinity));
    entry.presidentIds=new Set(entry.relationships.filter(rel=>rel.type==="president"&&rel.resolution!=="unresolved").map(rel=>rel.id));
    entry.congressNumbers=new Set(entry.relationships.filter(rel=>rel.type==="congress"&&rel.resolution!=="unresolved").map(rel=>Number(rel.id)));
    entry.conflictIds=new Set(entry.relationships.filter(rel=>rel.type==="conflict"&&rel.resolution!=="unresolved").map(rel=>rel.id));
    entry.figureIds=new Set(entry.relationships.filter(rel=>rel.type==="figure"&&rel.resolution!=="unresolved").map(rel=>rel.id));
    entry.legislationIds=new Set(entry.relationships.filter(rel=>rel.type==="legislation"&&rel.resolution!=="unresolved").map(rel=>rel.id));
    entry.caseIds=new Set(entry.relationships.filter(rel=>rel.type==="case"&&rel.resolution!=="unresolved").map(rel=>rel.id));
    entry.documentIds=new Set(entry.relationships.filter(rel=>rel.type==="document"&&rel.resolution!=="unresolved").map(rel=>rel.id));
    entry.partyIds=new Set(entry.relationships.filter(rel=>rel.type==="party"&&rel.resolution!=="unresolved").map(rel=>rel.id));
    entry.locationIds=new Set(entry.relationships.filter(rel=>rel.type==="location"&&rel.resolution!=="unresolved").map(rel=>rel.id));
    entry.verificationStatuses=new Set(entry.sourceRefs.map(ref=>String(ref.record.verificationStatus||ref.record.verification||ref.record.sourceStatus||ref.record.confidence||"status not supplied")));
    entry.relatedEntryIds=[...new Set(entry.relatedEntryIds)];
    entry.searchText=[
      entry.title,entry.category,entry.dateDisplay,
      ...entry.sourceRefs.flatMap(ref=>[
        ref.moduleLabel,ref.title,ref.record.description,ref.record.summary,ref.record.context,
        ref.record.background,ref.record.significance,ref.record.impact,ref.record.outcome,
        ref.record.consequences,ref.record.consequence,ref.record.question,ref.record.reasoning,
        ref.record.politicalContext,ref.record.historicalContext,ref.record.location,
        ref.record.type,ref.record.category
      ]),
      ...entry.figureNames,
      ...entry.relationships.map(rel=>rel.id)
    ].filter(Boolean).join(" ").toLowerCase();
    const statusText=[...entry.verificationStatuses].join(" ").toLowerCase();
    entry.verificationCategory=/not verified|unverified|uninspected|needs|pending|draft|research lead|not accessed/i.test(statusText)
      ?"needs verification":/verified|confirmed|accessed/i.test(statusText)?"verified":"status not supplied";
    entry.dataQualityIssues=[];
  }

  function overlap(aStart,aEnd,bStart,bEnd) {
    const startA=aStart===null||aStart===undefined?-Infinity:aStart;
    const endA=aEnd===null||aEnd===undefined?Infinity:aEnd;
    const startB=bStart===null||bStart===undefined?-Infinity:bStart;
    const endB=bEnd===null||bEnd===undefined?Infinity:bEnd;
    return startA<=endB&&startB<=endA;
  }
  for(const entry of entries){
    if(!entry.sourceModules.includes("administrations")){
      for(const administration of arrays.administrations){
        if(!overlap(entry.startYear,entry.endYear,Number(administration.start.slice(0,4)),Number(administration.end.slice(0,4))))continue;
        const target=bySourceId.get(`id:${administration.id}`);
        if(target&&!entry.relatedEntryIds.includes(target.id)){
          entry.relatedEntryIds.push(target.id);
          entry.relationships.push({
            type:"administration",id:administration.id,targetEntryId:target.id,
            relationshipStatus:entry.presidentIds.has(administration.presidentId)?"explicit president reference":"chronological overlap",
            resolution:"resolved"
          });
        }
        entry.presidentIds.add(administration.presidentId);
        entry.administrationIds.add(administration.id);
      }
    }
    if(!entry.sourceModules.includes("congressionalSessions")){
      for(const congress of arrays.congressionalSessions){
        if(!overlap(entry.startYear,entry.endYear,congress.startYear,congress.endYear))continue;
        const target=bySourceId.get(`id:${congress.id}`);
        if(target&&!entry.relatedEntryIds.includes(target.id)){
          entry.relatedEntryIds.push(target.id);
          entry.relationships.push({
            type:"congress",id:String(congress.number),targetEntryId:target.id,
            relationshipStatus:"chronological overlap",resolution:"resolved"
          });
        }
        entry.congressNumbers.add(congress.number);
      }
    }
  }

  const relationMaps={president:presidentById,figure:figureById,party:partyById,location:locationById,case:caseById,legislation:legislationById,document:documentById,conflict:conflictById};
  for(const entry of entries){
    entry.relationships=entry.relationships.map(relation=>{
      const map=relationMaps[relation.type];
      const record=relation.type==="congress"?congressByNumber.get(Number(relation.id)):
        relation.type==="administration"?adminById.get(relation.id):map?.get(relation.id);
      return {...relation,label:record?.name||record?.title||record?.[1]||record?.[0]||relation.id};
    });
    entry.searchText += " " + entry.relationships.map(relation=>relation.label).join(" ").toLowerCase();
    entry.sourceModules=[...new Set(entry.sourceModules)];
    entry.sourceRefs.sort((a,b)=>a.moduleLabel.localeCompare(b.moduleLabel)||String(a.sourceId??a.sourceKey).localeCompare(String(b.sourceId??b.sourceKey)));
    entry.relationships.sort((a,b)=>a.type.localeCompare(b.type)||a.label.localeCompare(b.label)||a.id.localeCompare(b.id));
    entry.relatedEntryIds=[...new Set(entry.relatedEntryIds)].sort((a,b)=>
      (byEntryId.get(a)?.sortYear??Infinity)-(byEntryId.get(b)?.sortYear??Infinity)||
      String(byEntryId.get(a)?.title||"").localeCompare(String(byEntryId.get(b)?.title||""))
    );
  }
  for(const entry of entries){
    entry.dataQualityIssues=dataQualityIssues.filter(issue=>issue.entryId===entry.id);
  }

  const sortedEntries=entries.slice().sort((a,b)=>
    (a.sortYear??-Infinity)-(b.sortYear??-Infinity)||
    String(a.startDate||"").localeCompare(String(b.startDate||""))||
    a.title.localeCompare(b.title)
  );
  const sourceCounts={};
  for(const entry of sortedEntries)for(const ref of entry.sourceRefs)sourceCounts[ref.module]=(sourceCounts[ref.module]||0)+1;

  const sourceLookup=new Map();
  const sourceRecords=[...arrays.militarySources,...arrays.congressionalSources,...arrays.judicialSources];
  for(const source of sourceRecords)sourceLookup.set(source.id,source);
  const data={
    entries:sortedEntries,
    byId:byEntryId,
    sourceLookup,
    sourceRecords,
    eras,
    categoryLabels,
    moduleLabels,
    coverage,
    sourceCounts,
    exclusions,
    dataQualityIssues,
    duplicateSourceReferences:dataQualityIssues.filter(issue=>issue.type==="duplicate-source-reference"||issue.type==="source-reference-on-multiple-entries"),
    dateConflicts:dataQualityIssues.filter(issue=>issue.type==="conflicting-dates-for-shared-ID"),
    unresolvedRelationships:dataQualityIssues.filter(issue=>issue.type==="unresolved-cross-reference"),
    loadedRecords:Object.fromEntries(Object.entries(arrays).map(([key,value])=>[key,value.length])),
    raw:arrays
  };
  window.US_UNIFIED_TIMELINE=data;
})();

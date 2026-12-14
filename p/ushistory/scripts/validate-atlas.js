const fs=require("fs");
const vm=require("vm");
const path=require("path");
const root=path.resolve(__dirname,"..");
const ctx={window:{}};
function load(file){vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),ctx);}
load("data.js");
for(const f of ["events","figures","legislation","conflicts","documents","locations","boundaries","movements"].map(x=>"data/"+x+".js"))load(f);

const locations=ctx.window.US_HISTORY_LOCATIONS||[];
const boundaries=ctx.window.US_HISTORY_BOUNDARIES||[];
const movements=ctx.window.US_HISTORY_MOVEMENTS||[];
const legacyEvents=ctx.window.US_HISTORY.events||[];
const modularEvents=ctx.window.US_HISTORY_EVENTS||[];
const figures=ctx.window.US_HISTORY_FIGURES||[];
const conflicts=ctx.window.US_HISTORY_CONFLICTS||[];
const documents=ctx.window.US_HISTORY_DOCUMENTS||[];
const legislation=ctx.window.US_HISTORY_LEGISLATION||[];

const report={generatedAt:new Date().toISOString(),counts:{locations:locations.length,boundaryLayers:boundaries.length,movementVisualizations:movements.length},errors:[],warnings:[],passed:[]};
const ids=new Set();
for(const row of locations){
  const [id,name,lat,lon,state,period,explanation,eventRefs,figureRefs,conflictRefs,documentRefs,category]=row;
  if(!id||!name)report.errors.push(`location: missing ID or name`);
  if(ids.has(id))report.errors.push(`location ${id}: duplicate ID`);
  ids.add(id);
  const latitude=Number(lat),longitude=Number(lon);
  if(!Number.isFinite(latitude)||latitude<-90||latitude>90)report.errors.push(`location ${id}: invalid latitude ${lat}`);
  if(!Number.isFinite(longitude)||longitude<-180||longitude>180)report.errors.push(`location ${id}: invalid longitude ${lon}`);
  if(!state||!period||!explanation||!category)report.errors.push(`location ${id}: missing geographic or classification field`);
  for(const ref of (eventRefs||"").split(",").filter(Boolean)){
    const known=modularEvents.some(e=>e.id===ref)||legacyEvents.some((_,i)=>"legacy-"+(i+1)===ref)||legacyEvents.some(e=>String(e).includes(ref));
    if(!known)report.errors.push(`location ${id}: invalid event reference ${ref}`);
  }
  for(const ref of (conflictRefs||"").split(",").filter(Boolean)){
    if(!conflicts.some(c=>c.id===ref))report.errors.push(`location ${id}: invalid conflict reference ${ref}`);
  }
  for(const ref of (documentRefs||"").split(",").filter(Boolean)){
    if(!documents.some(d=>d.id===ref))report.errors.push(`location ${id}: invalid document reference ${ref}`);
  }
  for(const ref of (figureRefs||"").split(",").filter(Boolean)){
    if(!figures.some(f=>f.name===ref))report.warnings.push(`location ${id}: figure name ${ref} may not exactly match database`);
  }
}

for(const boundary of boundaries){
  if(!boundary.id||!boundary.name||!boundary.period||!boundary.status)report.errors.push(`boundary ${boundary.id||"(unnamed)"}: missing required field`);
  if(!Array.isArray(boundary.polygons)||boundary.polygons.length===0)report.errors.push(`boundary ${boundary.id}: no polygons`);
  for(const polygon of boundary.polygons||[])for(const point of polygon){
    if(!Array.isArray(point)||point.length!==2||point[0]<-180||point[0]>180||point[1]<-90||point[1]>90)report.errors.push(`boundary ${boundary.id}: invalid coordinate`);
  }
}
for(const movement of movements){
  if(!movement.id||!movement.name||!movement.period||!movement.classification||!movement.sourceStatus)report.errors.push(`movement ${movement.id||"(unnamed)"}: missing required field`);
  if(!Array.isArray(movement.points)||movement.points.length<2)report.errors.push(`movement ${movement.id}: insufficient route points`);
  for(const point of movement.points||[])if(!Array.isArray(point)||point.length!==2||point[0]<-180||point[0]>180||point[1]<-90||point[1]>90)report.errors.push(`movement ${movement.id}: invalid coordinate`);
}

report.counts.linkedEventReferences=[...new Set(locations.flatMap(r=>(r[7]?r[7].split(","):[]).filter(Boolean)))].length;
report.counts.linkedFigureReferences=[...new Set(locations.flatMap(r=>(r[8]?r[8].split(","):[]).filter(Boolean)))].length;
report.counts.linkedConflictReferences=[...new Set(locations.flatMap(r=>(r[9]?r[9].split(","):[]).filter(Boolean)))].length;
report.counts.linkedDocumentReferences=[...new Set(locations.flatMap(r=>(r[10]?r[10].split(","):[]).filter(Boolean)))].length;

if(report.errors.length===0)report.passed.push("No duplicate location IDs");
if(report.errors.length===0)report.passed.push("Coordinates valid");
if(report.errors.length===0)report.passed.push("Relationship references checked");
console.log(JSON.stringify(report,null,2));
process.exit(report.errors.length?1:0);

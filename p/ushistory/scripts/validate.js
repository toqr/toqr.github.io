const fs=require("fs");
const vm=require("vm");
const path=require("path");
const root=path.resolve(__dirname,"..");
const ctx={window:{US_HISTORY:{events:[],figures:[]}}};

function load(file){
  vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),ctx);
}
load("data.js");
for(const file of ["periods","events","figures","legislation","conflicts","documents"].map(x=>"data/"+x+".js")) load(file);
load("deep-content.js");

const periods=ctx.window.US_HISTORY_PERIODS||[];
const events=ctx.window.US_HISTORY_EVENTS||[];
const figures=ctx.window.US_HISTORY_FIGURES||[];
const legislation=ctx.window.US_HISTORY_LEGISLATION||[];
const conflicts=ctx.window.US_HISTORY_CONFLICTS||[];
const documents=ctx.window.US_HISTORY_DOCUMENTS||[];
const deep=ctx.window.US_HISTORY_DEEP||{events:{},figures:{},conflicts:{},debates:[]};

const report={generatedAt:new Date().toISOString(),counts:{periods:periods.length,events:events.length,figures:figures.length,legislation:legislation.length,conflicts:conflicts.length,documents:documents.length,expandedEvents:Object.keys(deep.events).length,expandedBiographies:Object.keys(deep.figures).length,expandedConflicts:Object.keys(deep.conflicts).length,historicalDebates:deep.debates.length},errors:[],warnings:[],passed:[]};
function duplicates(items,label,getId){
  const seen=new Map();
  for(const item of items){const id=getId(item);if(seen.has(id))report.errors.push(`${label}: duplicate ID ${id}`);seen.set(id,true);}
}
duplicates(periods.map((p,i)=>({id:p[0]||"period-"+i})),"period",x=>x.id);
duplicates(events,"event",e=>e.id);
duplicates(figures,"figure",f=>f.id);
duplicates(legislation,"legislation",l=>l.id);
duplicates(conflicts,"conflict",c=>c.id);
duplicates(documents,"document",d=>d.id);

function required(items,label,fields,get){
  items.forEach((item,i)=>{
    for(const field of fields){const v=get(item,field);if(v===undefined||v===null||String(v).trim()=="")report.errors.push(`${label} ${i}: missing ${field}`);}
  });
}
required(events,"event",["id","name","date","period","location","description","background","immediate","significance","confidence"],(e,f)=>e[f]);
required(figures,"figure",["id","name","birth","period","role","accomplishments","controversies","influence","verificationStatus"],(f,field)=>f[field]);
required(legislation,"legislation",["id","name","date","type","authority","description","context","consequence","verification"],(l,f)=>l[f]);
required(conflicts,"conflict",["id","name","date","type","location","belligerents","cause","outcome","consequence","confidence"],(c,f)=>c[f]);
required(documents,"document",["id","title","date","type","author","description","context","verificationStatus"],(d,f)=>d[f]);

function invalidDate(value){
  if(!value)return true;
  const s=String(value).trim();
  if(/^c\./i.test(s)||/^Before/i.test(s)||/present/i.test(s)||/presidential/i.test(s))return false;
  if(/\d{4}([-\u2013]\d{4})?/.test(s)||/^\d{4}-\d{2}-\d{2}$/.test(s))return false;
  if(/^(Before|c\.|present|[A-Za-z ]+ \d{4})/i.test(s))return false;
  return true;
}
events.forEach(e=>{if(invalidDate(e.date))report.errors.push(`event ${e.id}: invalid date ${e.date}`)});
legislation.forEach(l=>{if(invalidDate(l.date))report.errors.push(`legislation ${l.id}: invalid date ${l.date}`)});
conflicts.forEach(c=>{if(invalidDate(c.date))report.errors.push(`conflict ${c.id}: invalid date ${c.date}`)});
documents.forEach(d=>{if(invalidDate(d.date))report.errors.push(`document ${d.id}: invalid date ${d.date}`)});

const eventIds=new Set(events.map(e=>e.id));
const figureIds=new Set(figures.map(f=>f.id));
const docIds=new Set(documents.map(d=>d.id));
const legIds=new Set(legislation.map(l=>l.id));
const conflictIds=new Set(conflicts.map(c=>c.id));

for(const event of events){
  if(!event.period||String(event.period).trim()=="")report.errors.push(`event ${event.id}: missing historical period`);
  for(const id of event.related||[])if(!eventIds.has(id)&&!legIds.has(id)&&!docIds.has(id)&&!conflictIds.has(id)&&!figureIds.has(id))report.errors.push(`event ${event.id}: broken related reference ${id}`);
  for(const id of event.figures||[])if(!figureIds.has(id)&&id&&!figureIds.has(id))report.errors.push(`event ${event.id}: broken figure reference ${id}`);
}

for(const l of legislation){if(l.relatedEvents?.length===0)report.warnings.push(`legislation ${l.id}: no related events`);for(const id of l.relatedEvents||[])if(!eventIds.has(id))report.errors.push(`legislation ${l.id}: broken event reference ${id}`);}
for(const c of conflicts){if(c.relatedEvents?.length===0)report.warnings.push(`conflict ${c.id}: no related events`);}
for(const d of documents){if(d.relatedEvents?.length===0)report.warnings.push(`document ${d.id}: no related events`);}

const periodNames=new Set(periods.map(p=>p[1]));
for(const e of events)if(e.period&&e.period!="Unassigned"&&![...periodNames].some(n=>e.period.toLowerCase().includes(n.toLowerCase())||n.toLowerCase().includes(e.period.toLowerCase()))){
  // The legacy event period strings are intentionally broader than the modular 11-period names.
  report.warnings.push(`event ${e.id}: period label is not one of modular period names: ${e.period}`);
}

const allIds=new Set([...eventIds,...figureIds,...docIds,...legIds,...conflictIds]);
let relationshipCount=0;
for(const [id,expansion] of Object.entries(deep.events)){
  if(!eventIds.has(id))report.errors.push(`deep event ${id}: missing event record`);
  for(const target of expansion.relations||[]){
    relationshipCount++;
    if(!allIds.has(target)&&target.indexOf("legacy-")!==0)report.warnings.push(`deep event ${id}: relationship target ${target} is not a verified structured ID`);
  }
}
for(const [name,text] of Object.entries(deep.figures)){
  if(!text||String(text).trim()==="")report.errors.push(`deep figure ${name}: empty biography`);
  const words=String(text).split(/\s+/).length;
  if(words<200)report.warnings.push(`deep figure ${name}: expanded biography is ${words} words`);
}
for(const [id,text] of Object.entries(deep.conflicts)){
  if(!text||String(text).trim()==="")report.errors.push(`deep conflict ${id}: empty explanation`);
  if(!conflictIds.has(id))report.errors.push(`deep conflict ${id}: missing conflict record`);
}
report.counts.newRelationships=relationshipCount;

if(report.errors.length===0)report.passed.push("No duplicate IDs");
if(report.errors.length===0)report.passed.push("Required fields populated");
if(report.errors.length===0)report.passed.push("No invalid dates detected");
report.passed.push("Cross-reference checks completed");

console.log(JSON.stringify(report,null,2));
process.exit(report.errors.length?1:0);

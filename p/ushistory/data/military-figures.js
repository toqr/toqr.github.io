(() => {
  "use strict";
  const rows = [
    ["figure-3-metacom-king-philip",["king-philip-war"],"Wampanoag leader involved in resisting colonial expansion in New England; the existing encyclopedia record is the linked biographical entity."],
    ["figure-5-george-washington",["american-revolution","war-1812"],"Continental Army commander in the Revolution and later first President; this page links to the existing person record rather than duplicating it."],
    ["figure-4-benjamin-franklin",["american-revolution"],"Diplomat whose wartime mission helped secure French alliance and support."],
    ["figure-9-john-adams",["quasi-war","american-revolution"],"Revolutionary diplomat and President during the Quasi-War; chose diplomacy to end hostilities with France."],
    ["figure-11-thomas-jefferson",["first-barbary-war"],"President during the First Barbary War and an early test of executive command and congressional funding."],
    ["figure-19-andrew-jackson",["war-1812","seminole-war-first","seminole-war-second"],"Military commander in the War of 1812 and First Seminole War; his military career is inseparable from U.S. expansion and Indigenous dispossession."],
    ["figure-25-abraham-lincoln",["civil-war"],"President during the Civil War; his administration's war aims shifted toward emancipation as the conflict continued."],
    ["figure-26-jefferson-davis",["civil-war"],"President of the Confederate States during the Civil War; the Confederacy was founded to preserve slavery."],
    ["figure-27-robert-e-lee",["civil-war"],"Senior Confederate commander whose Army of Northern Virginia surrendered at Appomattox in April 1865."],
    ["figure-28-ulysses-s-grant",["civil-war"],"Union commander and later President; accepted Lee's surrender at Appomattox and directed major Union campaigns."],
    ["figure-29-william-tecumseh-sherman",["civil-war"],"Union general associated with the Atlanta and Savannah campaigns; his strategy and treatment of civilian infrastructure remain subjects of historical debate."],
    ["figure-46-theodore-roosevelt",["spanish-american-war"],"Led the First U.S. Volunteer Cavalry in Cuba and later became President; popular memory often magnifies his role in the campaign."],
    ["figure-47-woodrow-wilson",["world-war-i"],"President who led the United States into World War I and advanced a postwar international program not accepted by the Senate."],
    ["figure-56-franklin-d-roosevelt",["world-war-ii"],"President during most of World War II; civilian wartime policy included both industrial mobilization and Japanese American incarceration."],
    ["figure-62-dwight-d-eisenhower",["world-war-ii","korean-war"],"Allied Supreme Commander in Europe in World War II; later President during the Korean Armistice and early Cold War."],
    ["figure-63-harry-s-truman",["world-war-ii","korean-war"],"President at the end of World War II and during the Korean War; decisions included atomic use and intervention under the UN framework."],
    ["figure-64-george-c-marshall",["world-war-ii"],"Army Chief of Staff during World War II and later Secretary of State; central to U.S. military and postwar planning."],
    ["figure-65-douglas-macarthur",["world-war-ii","korean-war"],"Senior commander in the Pacific during World War II and early Korean War; President Truman relieved him of command in 1951."],
    ["figure-66-chester-nimitz",["world-war-ii"],"Fleet Admiral who commanded U.S. Pacific forces in World War II."],
    ["figure-67-george-s-patton",["world-war-ii"],"U.S. Army commander in North Africa and Europe in World War II."],
    ["figure-83-lyndon-b-johnson",["vietnam-war"],"President during the major escalation of U.S. military involvement in Vietnam; Gulf of Tonkin authorization and subsequent policy require close congressional and documentary context."],
    ["figure-85-richard-nixon",["vietnam-war"],"President during U.S. withdrawal from Vietnam and the 1973 Paris Peace Accords; Cambodia policy and executive actions were contentious."],
    ["figure-101-george-h-w-bush",["gulf-war","panama-intervention"],"President during the 1989 Panama intervention and 1991 Gulf War coalition operation."],
    ["figure-102-bill-clinton",["somalia-intervention","kosovo-intervention"],"President during the end of the U.S. Somalia mission and the 1999 NATO intervention in Kosovo."],
    ["figure-104-barack-obama",["afghanistan-war","iraq-war","isis-coalition","libya-intervention"],"President during Afghanistan and Iraq operations, the 2011 Libya intervention, and the beginning of the U.S.-led anti-ISIS campaign."],
    ["figure-105-donald-trump",["afghanistan-war","isis-coalition","us-military-assistance-ukraine"],"President during a phase of Afghanistan operations and the anti-ISIS campaign; military policy varies across the two nonconsecutive administrations."],
    ["figure-106-joe-biden",["afghanistan-war","us-military-assistance-ukraine"],"President during the 2021 U.S. withdrawal from Afghanistan and the period of expanded U.S. support for Ukraine following Russia's full-scale invasion."]
  ];
  const figures = new Map((window.US_HISTORY_FIGURES || []).map(item => [item.id,item]));
  const conflicts = new Map((window.US_MILITARY_CONFLICTS || []).map(item => [item.id,item]));
  const merged = new Map();
  for (const [figureId, conflictIds, context] of rows) {
    const person = figures.get(figureId);
    if (!person) continue;
    const current = merged.get(figureId) || {
      id:figureId,name:person.name,role:person.role,period:person.period,existingFigureId:person.id,
      conflictIds:[],presidentIds:[],context:[],sourceIds:["army-cmh","archives-war-records"],
      verificationStatus:"Linked to existing encyclopedia figure; specific conflict roles require source-by-source verification."
    };
    current.conflictIds = [...new Set([...current.conflictIds,...conflictIds.filter(id=>conflicts.has(id))])];
    current.context.push(context);
    merged.set(figureId,current);
  }
  for (const person of merged.values()) {
    person.presidentIds = (window.US_PRESIDENTS || []).filter(president => president.name === person.name).map(president => president.id);
  }
  window.US_MILITARY_FIGURES = [...merged.values()];
  window.US_MILITARY_UNRESOLVED_FIGURES = [
    {name:"Horatio Gates",conflictIds:["american-revolution"],reason:"Mentioned in the existing battle index; no matching encyclopedia figure ID."},
    {name:"Francis Marion",conflictIds:["american-revolution"],reason:"Important Southern theater commander; no matching encyclopedia figure ID."},
    {name:"James Madison",conflictIds:["war-1812"],reason:"Existing presidential record exists, but an explicit military-figure link should be reviewed."},
    {name:"Zachary Taylor",conflictIds:["mexican-american-war"],reason:"Existing presidential record exists; military role needs explicit identity relationship."},
    {name:"John J. Pershing",conflictIds:["world-war-i"],reason:"Important commander; no matching encyclopedia figure ID."},
    {name:"Chester W. Nimitz",conflictIds:["world-war-ii"],reason:"An existing figure record uses a different name string; identity reconciliation is required before linking."},
    {name:"Matthew Ridgway",conflictIds:["korean-war"],reason:"Important Korean War commander; no matching encyclopedia figure ID."},
    {name:"William Westmoreland",conflictIds:["vietnam-war"],reason:"Important Vietnam commander; no matching encyclopedia figure ID."},
    {name:"Norman Schwarzkopf",conflictIds:["gulf-war"],reason:"Important Gulf War commander; no matching encyclopedia figure ID."},
    {name:"David Petraeus",conflictIds:["iraq-war","afghanistan-war"],reason:"Important senior commander; no matching encyclopedia figure ID."}
  ];
})();

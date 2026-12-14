(() => {
  "use strict";
  const rows = [
    ["lexington-concord","battle","american-revolution",["lexington","concord"],["figure-5-george-washington"],"The first armed clashes of the Revolution; fighting expanded as British forces withdrew toward Boston."],
    ["bunker-hill","battle","american-revolution",["bunkerhill"],[],"British forces took the heights after costly assaults; the engagement demonstrated that colonial forces could sustain organized resistance."],
    ["saratoga","campaign","american-revolution",["saratoga"],[],"The 1777 campaign ended with the surrender of Burgoyne's army and helped persuade France to enter the war as a U.S. ally."],
    ["trenton","battle","american-revolution",["trenton"],["figure-5-george-washington"],"Washington's December 1776 crossing and attack captured Hessian troops and altered the Continental Army's immediate strategic position."],
    ["yorktown","siege","american-revolution",["yorktown"],["figure-5-george-washington"],"The Franco-American siege forced Cornwallis's surrender in October 1781, a decisive military and political turning point."],
    ["fallen-timbers-engagement","battle","northwest-indian-war",[],[],"U.S. forces defeated a Western Confederacy force in August 1794; the subsequent Treaty of Greenville imposed major land cessions."],
    ["derna-campaign","campaign","first-barbary-war",[],[],"A U.S.- and allied-led expedition captured Derna in 1805; the operation formed one part of a broader Mediterranean conflict."],
    ["lake-erie","naval battle","war-1812",[],[],"U.S. naval victory on Lake Erie in September 1813 helped shift control of the lake and enabled a U.S. campaign into Upper Canada."],
    ["new-orleans","battle","war-1812",["neworleans"],["figure-19-andrew-jackson"],"The January 1815 battle occurred after the Treaty of Ghent was signed but before news reached the forces."],
    ["chapultepec","battle","mexican-american-war",[],[],"The September 1847 assault on Chapultepec preceded the U.S. occupation of Mexico City; it occurred during a war whose legitimacy and territorial aims remain contested."],
    ["fort-sumter","battle","civil-war",["fortsumter"],["figure-25-abraham-lincoln"],"Confederate artillery opened fire on the U.S. garrison in April 1861, beginning the Civil War's first major military action."],
    ["antietam","battle","civil-war",["antietam"],["figure-25-abraham-lincoln"],"The September 1862 Maryland campaign ended without a clear tactical winner; its strategic consequences affected emancipation policy and foreign diplomacy."],
    ["gettysburg","battle","civil-war",["gettysburg"],["figure-25-abraham-lincoln","figure-27-robert-e-lee"],"The July 1863 battle ended Lee's second invasion of the North. Its significance is interpreted alongside Vicksburg and the wider war."],
    ["vicksburg","siege","civil-war",["vicksburg"],["figure-28-ulysses-s-grant"],"The July 1863 surrender gave the Union control of the Mississippi River and divided Confederate territory."],
    ["atlanta-campaign","campaign","civil-war",[],["figure-29-william-tecumseh-sherman"],"The 1864 campaign culminated in the capture of Atlanta and influenced the political context of the U.S. presidential election."],
    ["appomattox","campaign","civil-war",["appomattox"],["figure-28-ulysses-s-grant","figure-27-robert-e-lee"],"Lee surrendered the Army of Northern Virginia to Grant at Appomattox Court House on April 9, 1865; other Confederate forces surrendered later."],
    ["san-juan-hill","battle","spanish-american-war",[],["figure-46-theodore-roosevelt"],"The July 1898 fighting near Santiago de Cuba became prominent in U.S. public memory, including accounts of the Rough Riders."],
    ["meuse-argonne","offensive","world-war-i",[],[],"The U.S.-led Meuse-Argonne Offensive from September to November 1918 was part of the final Allied campaigns on the Western Front."],
    ["pearl-harbor-engagement","attack","world-war-ii",["pearlharbor"],["figure-56-franklin-d-roosevelt"],"Japan's attack on Pearl Harbor on December 7, 1941, led Congress to declare war the following day."],
    ["midway","naval battle","world-war-ii",["midway"],["figure-66-chester-nimitz"],"The June 1942 carrier battle was a major U.S. victory in the Pacific; its operational context and losses should be read with broader campaign histories."],
    ["guadalcanal","campaign","world-war-ii",["guadalcanal"],[],"The six-month campaign (1942–43) was the first major Allied offensive against Japan in the Pacific war."],
    ["normandy","invasion","world-war-ii",["normandy"],["figure-62-dwight-d-eisenhower"],"The Allied landings on June 6, 1944, opened a western front in German-occupied France."],
    ["bulge","battle","world-war-ii",["bastogne"],["figure-62-dwight-d-eisenhower"],"Germany's December 1944 offensive in the Ardennes created a major battle in Belgium and Luxembourg before Allied forces restored the line."],
    ["okinawa","battle","world-war-ii",["okinawa"],[],"The April–June 1945 battle involved U.S. forces, Japanese forces, and Okinawan civilians; civilian deaths and displacement were extensive."],
    ["korean-armistice-front","battle","korean-war",[],["figure-65-douglas-macarthur"],"The Korean War comprised shifting offensives and a long positional phase; this entry is a conflict overview, not a single engagement."],
    ["ia-drang","battle","vietnam-war",[],[],"The November 1965 battle was among the first large U.S.–North Vietnamese engagements and became influential in later operational narratives."],
    ["tet","offensive","vietnam-war",[],[],"The 1968 offensive produced military and political consequences that differed by locality and combatant; it became a turning point in U.S. public debate."],
    ["desert-storm","campaign","gulf-war",[],[],"The coalition air campaign and February 1991 ground offensive expelled Iraqi forces from Kuwait under a UN mandate and congressional authorization."],
    ["mogadishu","battle","somalia-intervention",[],[],"The October 1993 battle in Mogadishu affected U.S. policy debate about the Somalia mission and peace enforcement."],
    ["tora-bora","battle","afghanistan-war",[],[],"The December 2001 operation targeted al-Qaeda forces in eastern Afghanistan; accounts of command decisions and escape routes require careful source comparison."],
    ["fallujah-second","battle","iraq-war",[],[],"The November–December 2004 battle involved U.S. and Iraqi forces against insurgents and caused major civilian displacement and destruction."],
    ["mosul-operation","campaign","isis-coalition",[],[],"Iraqi forces, supported by an international coalition, retook Mosul from ISIS between 2016 and 2017; civilian harm and urban destruction were severe."]
  ];
  const conflicts = new Map((window.US_MILITARY_CONFLICTS || []).map(item => [item.id,item]));
  const legacy = new Map((window.US_HISTORY_CONFLICTS || []).map(item => [item.id,item]));
  const sources = window.US_MILITARY_SOURCES || [];
  window.US_MILITARY_ENGAGEMENTS = rows.map(([id,kind,conflictId,locationIds,figureIds,significance]) => {
    const existing = legacy.get(id);
    const conflict = conflicts.get(conflictId);
    const numericDates = String(existing?.date || "").match(/\d{4}/g) || [];
    const startYear = numericDates.length ? Number(numericDates[0]) : conflict?.startYear ?? null;
    const endYear = numericDates.length > 1 ? Number(numericDates.at(-1)) : startYear;
    return {
      id,name:existing?.name || rows.find(row=>row[0]===id)?.[0].replace(/-/g," ").replace(/\b\w/g,char=>char.toUpperCase()),
      conflictId,kind,date:existing?.date || (startYear === endYear ? String(startYear) : `${startYear}-${endYear}`),
      startYear,endYear,
      locationIds,
      participants:existing?.belligerents || conflict?.opponents || "Participants require source-specific verification.",
      outcome:existing?.outcome || "Outcome requires source-specific verification.",
      significance,figureIds,relatedEventIds:conflict?.relatedEventIds || [],
      sourceIds:conflict?.sourceIds || sources.filter(source=>["army-cmh","archives-war-records","naval-history-command"].includes(source.id)).map(source=>source.id),
      verificationStatus:"Engagement record adapted from the existing conflict index or supplied as a research lead; dates and narrative were not externally verified in this session."
    };
  });
})();

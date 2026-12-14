(() => {
  const knownControl = {
    103:["Democratic","Democratic","1993–1995"],
    104:["Republican","Republican","1995–1997"],
    105:["Republican","Republican","1997–1999"],
    106:["Republican","Republican","1999–2001"],
    107:["Republican","Variable","Republican Senate control changed after Senator Jim Jeffords became an independent in June 2001."],
    108:["Republican","Republican","2003–2005"],
    109:["Republican","Republican","2005–2007"],
    110:["Democratic","Democratic","2007–2009"],
    111:["Democratic","Democratic","2009–2011"],
    112:["Republican","Democratic","2011–2013"],
    113:["Republican","Democratic","2013–2015"],
    114:["Republican","Republican","2015–2017"],
    115:["Republican","Republican","2017–2019"],
    116:["Democratic","Republican","2019–2021"],
    117:["Democratic","Democratic","2021–2023; Senate control depended on the Vice President's tie-breaking vote."],
    118:["Republican","Democratic","2023–2025; Democratic-aligned senators held the Senate majority."],
    119:["Republican","Republican","2025–2027; party counts can change during the Congress."]
  };
  const context = {
    1:"The first federal Congress implemented the new Constitution, established executive departments, and proposed the Bill of Rights.",
    7:"Congressional politics during the Jefferson administration included the Louisiana Purchase and the embargo debate.",
    13:"The Missouri Compromise represented a temporary congressional settlement over slavery's expansion.",
    31:"The Compromise of 1850 and Fugitive Slave Act exposed escalating sectional conflict in Congress.",
    36:"The 36th Congress confronted secession and passed major wartime measures during the opening of the Civil War.",
    39:"The 39th Congress initiated congressional Reconstruction and proposed the Fourteenth Amendment.",
    73:"The 73rd Congress launched early New Deal legislation amid the Great Depression.",
    79:"The 79th Congress enacted postwar measures including the Employment Act of 1946.",
    87:"The 87th Congress began amid the Kennedy administration and the early escalation of U.S. involvement in Vietnam.",
    88:"The 88th Congress passed the Civil Rights Act of 1964 after extended debate and a Senate filibuster.",
    93:"The 93rd Congress passed the War Powers Resolution amid conflict over executive war authority.",
    103:"The 103rd Congress enacted the Family and Medical Leave Act and the Violent Crime Control Act.",
    107:"The 107th Congress responded to the September 11 attacks with major security legislation.",
    111:"The 111th Congress enacted the Affordable Care Act and Dodd–Frank financial reform.",
    117:"The 117th Congress enacted major pandemic, infrastructure, semiconductor, and climate-related legislation.",
    118:"The 118th Congress experienced repeated Speaker elections and the first removal of a sitting Speaker.",
    119:"The 119th Congress began in January 2025; its second calendar-year session is ongoing in 2026."
  };
  const controls = {};
  for (const [number, [house, senate, note]] of Object.entries(knownControl)) {
    controls[number] = {house, senate, note, status:"summary-requires-official-roll-verification"};
  }
  const records = [];
  for (let number = 1; number <= 119; number += 1) {
    const startYear = number <= 73 ? 1789 + (number - 1) * 2 : 1935 + (number - 74) * 2;
    const start = number <= 73 ? `${startYear}-03-04` : `${startYear}-01-03`;
    const endYear = number === 73 ? 1935 : startYear + 2;
    const end = number === 73 ? "1935-01-03" : number < 73 ? `${endYear}-03-04` : `${endYear}-01-03`;
    const sessions = [0,1].map(index => {
      const calendarYear = startYear + index;
      const currentSecondSession = number === 119 && index === 1;
      return {
        id:`congress-${number}-annual-year-${index + 1}`,
        congressNumber:number,
        annualYear:index + 1,
        calendarYear,
        yearLabel:String(calendarYear),
        sessionStart:null,
        sessionEnd:null,
        sessionNumber:null,
        status:currentSecondSession ? "current-year-session-dates-not-independently-verified" : "exact-session-dates-not-populated",
        sourceIds:["house-session-history","senate-session-history","congress-index"],
        note:"Annual year slot within the two-year Congress term; it is not asserted to be the complete official numbered session calendar. Convening, adjournment, special sessions, and additional sessions require primary-record verification."
      };
    });
    if (number === 119) {
      sessions[1].sessionStart = "2026-01-03";
      sessions[1].note = "Second calendar-year session date follows the constitutional opening date; adjournments and actual meeting days were not independently verified.";
    }
    const control = controls[number] || null;
    records.push({
      id:`congress-${number}`,
      number,
      ordinal:`${number}${number % 100 >= 11 && number % 100 <= 13 ? "th" : number % 10 === 1 ? "st" : number % 10 === 2 ? "nd" : number % 10 === 3 ? "rd" : "th"}`,
      start,
      end,
      startYear,
      endYear,
      current:number === 119,
      sessions,
      houseControl:control ? control.house : null,
      senateControl:control ? control.senate : null,
      partyControlNote:control ? control.note : "Party control and numeric membership are not populated pending source-level verification.",
      historicalContext:context[number] || "This Congress is included in the complete numbered chronology. Congress-specific leadership, party composition, and legislative context need verified session records.",
      sourceIds:["house-party-divisions","senate-party-divisions","congress-index"],
      verificationStatus:"chronology-structured-party-and-session-details-incomplete"
    });
  }
  window.US_CONGRESSIONAL_SESSIONS = records;
})();

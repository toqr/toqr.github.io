(() => {
window.US_CONGRESSIONAL_CONFLICTS = [
{
id:"gag-rule-conflict",title:"House gag rule and abolitionist petitions",start:"1836-05-26",end:"1844-12-03",chamber:"House",
type:"speech-and-petition dispute",summary:"The House adopted procedures that tabled antislavery petitions without debate. John Quincy Adams and other members challenged the rules as violations of petition rights.",
outcome:"The House rescinded the gag rule in 1844 after sustained political and procedural opposition.",
relatedPresidentIds:["jackson","vanburen"],relatedPartyIds:["democratic","whigs"],relatedLegislationIds:["gag-rule"],
relatedConstitutionIds:["amendment-1"],relatedFigureNames:["John Quincy Adams"],eventQueries:["gag rule","abolitionist petitions"],documentQueries:["gag rule"],
sourceIds:["house-session-history","congress-index"],verificationStatus:"Historical summary; verify House journal dates and roll calls."
},
{
id:"johnson-impeachment",title:"Impeachment trial of Andrew Johnson",start:"1868-02-24",end:"1868-05-26",chamber:"House and Senate",
type:"impeachment",summary:"The House impeached President Johnson amid conflict over Reconstruction and the Tenure of Office Act. The Senate trial ended with acquittal by one vote on the decisive article.",
outcome:"Johnson remained in office; the episode tested impeachment and executive-legislative boundaries.",
relatedPresidentIds:["ajohnson"],relatedPartyIds:["republican"],relatedLegislationIds:["impeachment-tenure"],
relatedConstitutionIds:["article-1","article-2"],relatedFigureNames:["Thaddeus Stevens","Edmund G. Ross"],eventQueries:["Johnson impeachment","Reconstruction"],documentQueries:["impeachment"],
sourceIds:["senate-session-history","congress-index"],verificationStatus:"Vote and chronology should be checked against the official Senate trial record."
},
{
id:"reconstruction-congress-conflict",title:"Congressional Reconstruction and presidential vetoes",start:"1866-01-01",end:"1868-01-01",chamber:"House and Senate",
type:"executive-legislative conflict",summary:"Congress overrode presidential vetoes and enacted Reconstruction measures after disputes with Andrew Johnson over Black civil rights, state readmission, and federal authority.",
outcome:"Congressional Reconstruction expanded federal oversight and proposed constitutional protections.",
relatedPresidentIds:["ajohnson"],relatedPartyIds:["republican"],relatedLegislationIds:["civil-rights-act-1866","military-reconstruction","14th-amendment"],
relatedConstitutionIds:["article-1","article-2","amendment-14"],relatedFigureNames:["Thaddeus Stevens"],eventQueries:["Congressional Reconstruction","Reconstruction"],documentQueries:["Fourteenth Amendment"],
sourceIds:["house-session-history","senate-session-history"],verificationStatus:"Broad date range and summary; individual vetoes and overrides require record-level citations."
},
{
id:"watergate-investigation",title:"Watergate investigations and Nixon resignation",start:"1973-02-07",end:"1974-08-09",chamber:"Senate and House",
type:"investigation and impeachment inquiry",summary:"The Senate Watergate Committee investigated the 1972 break-in and its cover-up. The House Judiciary Committee later approved articles of impeachment after evidence of obstruction and abuse of power.",
outcome:"President Richard Nixon resigned before the House voted on the articles; Gerald Ford became president.",
relatedPresidentIds:["nixon","ford"],relatedPartyIds:["republican","democratic"],relatedLegislationIds:["ethics-government"],
relatedConstitutionIds:["article-1","article-2"],relatedFigureNames:["Sam Ervin","Peter Rodino"],eventQueries:["Watergate","Nixon resignation"],documentQueries:["Watergate"],
sourceIds:["senate-session-history","house-session-history"],verificationStatus:"Investigation dates and committee actions require official committee records."
},
{
id:"clinton-impeachment",title:"Impeachment of Bill Clinton",start:"1998-12-19",end:"1999-02-12",chamber:"House and Senate",
type:"impeachment",summary:"The House approved two articles of impeachment concerning perjury and obstruction of justice. The Senate acquitted President Clinton on both articles.",
outcome:"Neither article reached the two-thirds Senate conviction threshold.",
relatedPresidentIds:["clinton"],relatedPartyIds:["democratic","republican"],relatedLegislationIds:[],
relatedConstitutionIds:["article-1","article-2"],relatedFigureNames:["Bill Clinton","Henry Hyde"],eventQueries:["Clinton impeachment"],documentQueries:["impeachment"],
sourceIds:["house-session-history","senate-session-history"],verificationStatus:"House and Senate journals are the primary records; this summary has not been independently source-checked."
},
{
id:"shutdown-1995",title:"Federal funding lapse of 1995–1996",start:"1995-11-14",end:"1996-01-06",chamber:"House, Senate, and executive",
type:"government shutdown",summary:"Budget negotiations between President Clinton and the Republican-controlled Congress failed to produce enacted appropriations, leading to two funding gaps.",
outcome:"Temporary agreements and later appropriations reopened affected federal operations.",
relatedPresidentIds:["clinton"],relatedPartyIds:["democratic","republican"],relatedLegislationIds:[],
relatedConstitutionIds:["article-1"],relatedFigureNames:["Newt Gingrich","Bill Clinton"],eventQueries:["government shutdown","1995 shutdown"],documentQueries:[],
sourceIds:["congress-index"],verificationStatus:"Dates and affected-agency counts require budget and agency record verification."
},
{
id:"shutdown-2013",title:"Federal funding lapse of 2013",start:"2013-10-01",end:"2013-10-17",chamber:"House, Senate, and executive",
type:"government shutdown",summary:"A dispute over federal appropriations and the Affordable Care Act produced a funding lapse after Congress did not enact a continuing resolution.",
outcome:"Congress passed a temporary funding measure and suspended the debt limit.",
relatedPresidentIds:["obama"],relatedPartyIds:["democratic","republican"],relatedLegislationIds:["affordable-care-act"],
relatedConstitutionIds:["article-1","article-2"],relatedFigureNames:["Barack Obama","John Boehner","Harry Reid"],eventQueries:["government shutdown","Affordable Care Act"],documentQueries:[],
sourceIds:["congress-index"],verificationStatus:"Dates are a historical summary; verify against enacted continuing resolutions and OMB records."
},
{
id:"shutdown-2018-2019",title:"Federal funding lapse of 2018–2019",start:"2018-12-22",end:"2019-01-25",chamber:"House, Senate, and executive",
type:"government shutdown",summary:"A dispute over border-wall funding left several appropriations bills unfunded across a 35-day partial government shutdown.",
outcome:"A temporary reopening ended the lapse while negotiations continued; some employees experienced delayed pay.",
relatedPresidentIds:["trump"],relatedPartyIds:["republican","democratic"],relatedLegislationIds:[],
relatedConstitutionIds:["article-1","article-2"],relatedFigureNames:["Donald Trump","Nancy Pelosi","Mitch McConnell"],eventQueries:["government shutdown","border wall"],documentQueries:[],
sourceIds:["congress-index"],verificationStatus:"Dates and duration should be checked against enacted appropriations and official agency notices."
},
{
id:"shutdown-2018-short",title:"Federal funding lapse of January 2018",start:"2018-01-20",end:"2018-01-22",chamber:"Senate and House",
type:"government shutdown",summary:"A brief lapse in appropriations followed a Senate dispute over a continuing resolution and immigration policy.",
outcome:"Congress passed a short-term funding bill.",
relatedPresidentIds:["trump"],relatedPartyIds:["republican","democratic"],relatedLegislationIds:[],
relatedConstitutionIds:["article-1"],relatedFigureNames:["Mitch McConnell","Chuck Schumer"],eventQueries:["government shutdown"],documentQueries:[],
sourceIds:["congress-index"],verificationStatus:"Dates should be verified against official appropriations records."
},
{
id:"trump-first-impeachment",title:"First impeachment of Donald Trump",start:"2019-12-18",end:"2020-02-05",chamber:"House and Senate",
type:"impeachment",summary:"The House impeached President Trump on abuse-of-power and obstruction-of-Congress articles. The Senate acquitted him on both.",
outcome:"Neither article received the two-thirds Senate vote required for conviction.",
relatedPresidentIds:["trump"],relatedPartyIds:["republican","democratic"],relatedLegislationIds:[],
relatedConstitutionIds:["article-1","article-2"],relatedFigureNames:["Donald Trump","Nancy Pelosi","Adam Schiff"],eventQueries:["Trump impeachment","impeachment"],documentQueries:["impeachment"],
sourceIds:["house-session-history","senate-session-history"],verificationStatus:"Official House and Senate records are available but were not accessed in this environment."
},
{
id:"trump-second-impeachment",title:"Second impeachment of Donald Trump",start:"2021-01-13",end:"2021-02-13",chamber:"House and Senate",
type:"impeachment",summary:"The House impeached Trump for incitement of insurrection following the January 6 attack on the Capitol. The Senate acquitted him after he had left office.",
outcome:"The Senate vote was 57–43 for conviction, short of the two-thirds threshold.",
relatedPresidentIds:["trump"],relatedPartyIds:["republican","democratic"],relatedLegislationIds:[],
relatedConstitutionIds:["article-1","article-2"],relatedFigureNames:["Donald Trump","Nancy Pelosi","Mitch McConnell"],eventQueries:["January 6","Trump impeachment"],documentQueries:["January 6"],
sourceIds:["house-session-history","senate-session-history"],verificationStatus:"Vote and chronology require verification against the official Senate roll call and House record."
},
{
id:"mccarthy-removal",title:"Removal of Speaker Kevin McCarthy",start:"2023-10-03",end:"2023-10-25",chamber:"House",
type:"leadership and procedural conflict",summary:"The House adopted a motion to vacate the chair, removing Speaker Kevin McCarthy; the chamber then spent weeks selecting a successor.",
outcome:"Mike Johnson was elected Speaker on October 25, 2023. The episode exposed procedural and coalition strains in a closely divided House.",
relatedPresidentIds:["biden"],relatedPartyIds:["republican","democratic"],relatedLegislationIds:[],
relatedConstitutionIds:["article-1"],relatedFigureNames:["Kevin McCarthy","Mike Johnson"],eventQueries:["Speaker removal","McCarthy"],documentQueries:[],
sourceIds:["house-session-history","congress-index"],verificationStatus:"Dates and roll calls require verification against House journals and Clerk records."
},
{
id:"war-powers-conflict",title:"Congress and executive war powers",start:"1964-08-07",end:"1973-11-07",chamber:"House, Senate, and executive",
type:"war powers and oversight",summary:"Congressional authorizations and appropriations enabled U.S. escalation in Vietnam; later conflict over executive secrecy and deployment authority led to the War Powers Resolution.",
outcome:"The statutory framework did not settle the constitutional dispute between Congress and presidents over military action.",
relatedPresidentIds:["lbj","nixon"],relatedPartyIds:["democratic","republican"],relatedLegislationIds:["war-powers-resolution"],
relatedConstitutionIds:["article-1","article-2"],relatedFigureNames:["Lyndon B. Johnson","Richard Nixon"],eventQueries:["Vietnam","War Powers Resolution"],documentQueries:["Gulf of Tonkin","War Powers"],
sourceIds:["house-session-history","senate-session-history"],verificationStatus:"Broad chronology; specific authorizations, votes, and executive interpretations require primary-source comparison."
},
{
id:"senate-civil-rights-filibuster",title:"Senate debate and filibuster on the Civil Rights Act of 1964",start:"1964-03-30",end:"1964-06-10",chamber:"Senate",
type:"filibuster and cloture",summary:"Southern senators conducted a prolonged filibuster against civil-rights legislation. A bipartisan coalition invoked cloture on June 10, ending the filibuster.",
outcome:"The Senate passed the bill, which became the Civil Rights Act of 1964.",
relatedPresidentIds:["kennedy","lbj"],relatedPartyIds:["democratic","republican"],relatedLegislationIds:["civil-rights-act-1964"],
relatedConstitutionIds:["article-1","amendment-14"],relatedFigureNames:["Lyndon B. Johnson","Everett Dirksen","Hubert Humphrey"],eventQueries:["Civil Rights Act of 1964","filibuster"],documentQueries:["Civil Rights Act of 1964"],
sourceIds:["senate-session-history","congress-index"],verificationStatus:"Senate floor dates and cloture roll call should be verified against the Congressional Record."
},
{
id:"debt-ceiling-2011",title:"Debt-ceiling and budget negotiations of 2011",start:"2011-07-01",end:"2011-08-02",chamber:"House, Senate, and executive",
type:"fiscal and oversight dispute",summary:"A dispute over raising the federal debt limit and reducing deficits brought the government close to default and produced the Budget Control Act.",
outcome:"The statutory debt limit was increased in stages and budget caps and a joint committee process were established.",
relatedPresidentIds:["obama"],relatedPartyIds:["democratic","republican"],relatedLegislationIds:[],
relatedConstitutionIds:["article-1","article-2"],relatedFigureNames:["Barack Obama","John Boehner","Mitch McConnell"],eventQueries:["debt ceiling","Budget Control Act"],documentQueries:["Budget Control Act"],
sourceIds:["congress-index","statutes-at-large"],verificationStatus:"Dates and fiscal consequences require Treasury, Congressional Record, and statutory verification."
}
];

const eventRecords = window.US_HISTORY_EVENTS || [];
const figureRecords = window.US_HISTORY_FIGURES || [];
const documentRecords = window.US_HISTORY_DOCUMENTS || [];
const normalize = value => String(value || "").toLowerCase();
const resolveNames = (records, field, queries) => [...new Set(queries.flatMap(query =>
  records.filter(record => normalize(record[field] || record.title).includes(normalize(query))).map(record => record.id)
))];
const congressNumbersForYear = year => (window.US_CONGRESSIONAL_SESSIONS || [])
  .filter(congress => year >= congress.startYear && year <= congress.endYear)
  .map(congress => congress.number);
window.US_CONGRESSIONAL_CONFLICTS = window.US_CONGRESSIONAL_CONFLICTS.map(record => ({
  ...record,
  relatedEventIds:resolveNames(eventRecords,"name",record.eventQueries),
  relatedFigureIds:resolveNames(figureRecords,"name",record.relatedFigureNames),
  relatedDocumentIds:resolveNames(documentRecords,"name",record.documentQueries),
  relatedCongressNumbers:congressNumbersForYear(Number(record.start.slice(0,4)))
}));
})();

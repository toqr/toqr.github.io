(() => {
const US_CONGRESSIONAL_ACTS = [
{
id:"congress-judiciary-act",existingLegislationId:"judiciary-act-1789",name:"Judiciary Act of 1789",date:"1789-09-24",
provisions:"Organized the federal judiciary, established district and circuit courts, and set the original size of the Supreme Court.",
politicalContext:"The first Congress translated the Constitution's judicial article into an operating federal court system while debating national authority.",
consequences:"Created the institutional framework through which federal law and constitutional disputes would be adjudicated.",
sponsors:[],sponsorStatus:"Formal bill sponsor not verified; Oliver Ellsworth was an important Senate architect.",
relatedPresidentIds:["washington"],relatedPartyIds:[],relatedConstitutionIds:["article-1","article-3"],
relatedFigureNames:["Oliver Ellsworth","John Adams"],eventQueries:["Judiciary Act"],documentQueries:["Judiciary Act"]
},
{
id:"congress-bill-of-rights",existingLegislationId:"bill-of-rights",name:"Bill of Rights",date:"1791-12-15",
provisions:"The first ten amendments protect specified civil liberties and limit federal power.",
politicalContext:"Ratification debates and demands for explicit rights led James Madison to introduce amendments in the First Congress.",
consequences:"Established a central constitutional framework for speech, religion, criminal procedure, and other rights; later doctrine applied many provisions to states.",
sponsors:["James Madison"],sponsorStatus:"Madison introduced the proposed amendments in the House; state ratification completed the process.",
relatedPresidentIds:["washington"],relatedPartyIds:["federalists","democratic-republicans"],relatedConstitutionIds:["article-5","amendment-1","amendment-10"],
relatedFigureNames:["James Madison"],eventQueries:["Bill of Rights"],documentQueries:["Bill of Rights"]
},
{
id:"congress-indian-removal",existingLegislationId:"indian-removal-act",name:"Indian Removal Act",date:"1830-05-28",
provisions:"Authorized the president to negotiate removal agreements with Indigenous nations east of the Mississippi.",
politicalContext:"Settler expansion and cotton cultivation placed pressure on Indigenous homelands; treaty-making took place under severe power imbalance.",
consequences:"Federal policy enabled coercive dispossession and forced removals, including the Cherokee Trail of Tears.",
sponsors:[],sponsorStatus:"Formal bill sponsor not verified; the Jackson administration promoted the policy.",
relatedPresidentIds:["jackson"],relatedPartyIds:["democratic"],relatedConstitutionIds:["article-2"],
relatedFigureNames:["Andrew Jackson"],eventQueries:["Indian Removal","Trail of Tears"],documentQueries:["Indian Removal"]
},
{
id:"congress-missouri-compromise",existingLegislationId:"missouri-compromise",name:"Missouri Compromise",date:"1820-03-06",
provisions:"Admitted Missouri as a slave state and Maine as a free state and restricted slavery in part of the Louisiana Purchase territory.",
politicalContext:"Congress faced a balance crisis over slavery's expansion as new states entered the Union.",
consequences:"Temporarily reduced sectional conflict, but the Kansas-Nebraska Act later repealed its geographic restriction.",
sponsors:["Henry Clay"],sponsorStatus:"Clay was a principal congressional broker; formal authorship varied across the legislative package.",
relatedPresidentIds:["monroe"],relatedPartyIds:["democratic-republicans"],relatedConstitutionIds:["article-4"],
relatedFigureNames:["Henry Clay","James Tallmadge Jr."],eventQueries:["Missouri Compromise"],documentQueries:["Missouri Compromise"]
},
{
id:"congress-compromise-1850",existingLegislationId:"compromise-1850",name:"Compromise of 1850",date:"1850-09-20",
provisions:"A package of statutes admitted California as a free state, organized western territories, and strengthened federal fugitive-slave enforcement.",
politicalContext:"Territorial gains after the Mexican-American War reopened disputes over slavery and congressional balance.",
consequences:"Delayed disunion while intensifying resistance to the Fugitive Slave Act and conflict over slavery's expansion.",
sponsors:["Henry Clay","Stephen A. Douglas"],sponsorStatus:"Principal congressional brokers; the package was enacted through separate bills.",
relatedPresidentIds:["taylor","fillmore"],relatedPartyIds:["whigs","democratic"],relatedConstitutionIds:["article-1"],
relatedFigureNames:["Henry Clay","Stephen A. Douglas"],eventQueries:["Compromise of 1850"],documentQueries:["Fugitive Slave Act"]
},
{
id:"congress-kansas-nebraska",existingLegislationId:"kansas-nebraska-act",name:"Kansas–Nebraska Act",date:"1854-05-30",
provisions:"Created Kansas and Nebraska territories and allowed settlers to determine slavery through popular sovereignty.",
politicalContext:"Senator Stephen A. Douglas promoted territorial organization; the proposal effectively displaced the Missouri Compromise restriction.",
consequences:"Contributed to violent conflict in Kansas and rapid collapse of established party coalitions.",
sponsors:["Stephen A. Douglas"],sponsorStatus:"Douglas introduced and championed the measure.",
relatedPresidentIds:["pierce"],relatedPartyIds:["democratic","whigs"],relatedConstitutionIds:["article-4"],
relatedFigureNames:["Stephen A. Douglas"],eventQueries:["Bleeding Kansas","Kansas-Nebraska"],documentQueries:["Kansas-Nebraska"]
},
{
id:"congress-homestead",existingLegislationId:"homestead-act",name:"Homestead Act",date:"1862-05-20",
provisions:"Allowed eligible settlers to claim western public land after residence and improvement requirements.",
politicalContext:"Southern secession removed congressional opposition to Republican free-labor and western-development policies.",
consequences:"Expanded settler agriculture and western migration while accelerating Indigenous land loss and treaty violations.",
sponsors:[],sponsorStatus:"Formal sponsor not verified; the measure passed the Republican-controlled wartime Congress.",
relatedPresidentIds:["lincoln"],relatedPartyIds:["republican"],relatedConstitutionIds:["article-4"],
relatedFigureNames:["Abraham Lincoln"],eventQueries:["Homestead Act","Westward expansion"],documentQueries:["Homestead Act"]
},
{
id:"congress-pacific-railway",existingLegislationId:"pacific-railway-act",name:"Pacific Railway Act",date:"1862-07-01",
provisions:"Authorized federal land and financial support for construction of a transcontinental railroad.",
politicalContext:"Wartime Republicans pursued national infrastructure after secession removed many Southern members from Congress.",
consequences:"Connected national markets and migration routes while relying on immigrant labor and displacing Indigenous nations.",
sponsors:[],sponsorStatus:"Formal sponsor not verified; the act was part of the wartime Republican legislative program.",
relatedPresidentIds:["lincoln"],relatedPartyIds:["republican"],relatedConstitutionIds:["article-1"],
relatedFigureNames:["Abraham Lincoln"],eventQueries:["Transcontinental railroad"],documentQueries:["Pacific Railway"]
},
{
id:"congress-thirteenth-amendment",existingLegislationId:"13th-amendment",name:"Thirteenth Amendment",date:"1865-12-06",
provisions:"Abolished slavery and involuntary servitude, except as punishment for crime, and empowered Congress to enforce the article.",
politicalContext:"Emancipation during the Civil War made constitutional abolition a central congressional and national question.",
consequences:"Ended slavery in U.S. law while leaving major fights over freedom, labor, citizenship, and punishment.",
sponsors:["James M. Ashley","John B. Henderson"],sponsorStatus:"Legislative leaders associated with the amendment; verify bill and resolution sponsorship records.",
relatedPresidentIds:["lincoln","ajohnson"],relatedPartyIds:["republican"],relatedConstitutionIds:["amendment-13"],
relatedFigureNames:["Abraham Lincoln","James M. Ashley"],eventQueries:["Thirteenth Amendment","Emancipation"],documentQueries:["Thirteenth Amendment"]
},
{
id:"congress-fourteenth-amendment",existingLegislationId:"14th-amendment",name:"Fourteenth Amendment",date:"1868-07-09",
provisions:"Defined national citizenship, required due process and equal protection, and addressed representation and public office.",
politicalContext:"Congressional Reconstruction responded to Black Codes and conflict with President Andrew Johnson over the terms of reunion.",
consequences:"Became a constitutional basis for citizenship and civil-rights claims, though enforcement and interpretation changed over time.",
sponsors:["John Bingham"],sponsorStatus:"Bingham drafted Section 1; formal sponsorship and drafting roles should be checked against congressional records.",
relatedPresidentIds:["ajohnson"],relatedPartyIds:["republican"],relatedConstitutionIds:["amendment-14"],
relatedFigureNames:["Thaddeus Stevens","John Bingham"],eventQueries:["Reconstruction","Fourteenth Amendment"],documentQueries:["Fourteenth Amendment"]
},
{
id:"congress-fifteenth-amendment",existingLegislationId:"15th-amendment",name:"Fifteenth Amendment",date:"1870-02-03",
provisions:"Prohibited federal and state denial of voting rights on account of race, color, or previous condition of servitude.",
politicalContext:"Congress sought constitutional protection for Black men's political participation during Reconstruction.",
consequences:"Enabled federal enforcement but did not prevent racial terror, poll taxes, literacy tests, and later disfranchisement.",
sponsors:[],sponsorStatus:"Formal sponsors not verified; the amendment was proposed by the Reconstruction Congress.",
relatedPresidentIds:["grant"],relatedPartyIds:["republican"],relatedConstitutionIds:["amendment-15"],
relatedFigureNames:["Hiram Revels","Frederick Douglass"],eventQueries:["Reconstruction","Fifteenth Amendment"],documentQueries:["Fifteenth Amendment"]
},
{
id:"congress-chinese-exclusion",existingLegislationId:"chinese-exclusion-act",name:"Chinese Exclusion Act",date:"1882-05-06",
provisions:"Suspended immigration of Chinese laborers and restricted rights of Chinese residents.",
politicalContext:"Anti-Chinese racism, labor competition claims, and western political pressure drove federal exclusion.",
consequences:"Created a major federal system of race-based immigration restriction and separated families for decades.",
sponsors:[],sponsorStatus:"Formal sponsors not verified; consult the enrolled act and congressional debates.",
relatedPresidentIds:["arthur"],relatedPartyIds:["republican"],relatedConstitutionIds:["article-1"],
relatedFigureNames:[],eventQueries:["Chinese Exclusion"],documentQueries:["Chinese Exclusion"]
},
{
id:"congress-sherman-antitrust",existingLegislationId:"sherman-antitrust-act",name:"Sherman Antitrust Act",date:"1890-07-02",
provisions:"Prohibited contracts and combinations in restraint of interstate or foreign trade and monopolization.",
politicalContext:"Congress responded to corporate concentration and public concern about trusts, although enforcement initially varied.",
consequences:"Established a foundation for federal antitrust law; early use against labor organizations shaped criticism.",
sponsors:["John Sherman"],sponsorStatus:"Senator Sherman introduced and advocated the bill.",
relatedPresidentIds:["bharrison"],relatedPartyIds:["republican"],relatedConstitutionIds:["article-1"],
relatedFigureNames:["John Sherman"],eventQueries:["Trust-busting","Sherman Antitrust"],documentQueries:["Sherman Antitrust"]
},
{
id:"congress-federal-reserve",existingLegislationId:"federal-reserve-act",name:"Federal Reserve Act",date:"1913-12-23",
provisions:"Created the Federal Reserve System and a structure for central banking and currency oversight.",
politicalContext:"Repeated financial panics and Progressive-era reform efforts prompted debate over public and private control of banking.",
consequences:"Established the central institution for U.S. monetary policy; later amendments and practice transformed its role.",
sponsors:["Carter Glass","Robert L. Owen"],sponsorStatus:"Principal legislative architects; verify formal bill sponsorship and committee roles.",
relatedPresidentIds:["wilson"],relatedPartyIds:["democratic"],relatedConstitutionIds:["article-1"],
relatedFigureNames:["Woodrow Wilson"],eventQueries:["Federal Reserve"],documentQueries:["Federal Reserve Act"]
},
{
id:"congress-nineteenth-amendment",existingLegislationId:"19th-amendment",name:"Nineteenth Amendment",date:"1920-08-18",
provisions:"Prohibited denial or abridgment of voting rights on account of sex.",
politicalContext:"Decades of organizing, state campaigns, wartime politics, and congressional debate culminated in ratification.",
consequences:"Removed a sex-based constitutional barrier while racial discrimination continued to exclude many women from voting.",
sponsors:["James R. Mann"],sponsorStatus:"Mann introduced the House resolution; verify roll-call and ratification records.",
relatedPresidentIds:["wilson","harding"],relatedPartyIds:["democratic","republican"],relatedConstitutionIds:["amendment-19"],
relatedFigureNames:["Alice Paul","Carrie Chapman Catt"],eventQueries:["Women's suffrage","Nineteenth Amendment"],documentQueries:["Nineteenth Amendment"]
},
{
id:"congress-social-security",existingLegislationId:"social-security-act",name:"Social Security Act",date:"1935-08-14",
provisions:"Established old-age insurance and federal-state unemployment compensation and assistance programs.",
politicalContext:"The Great Depression intensified demands for income security; congressional committees and the Roosevelt administration negotiated the measure.",
consequences:"Created an enduring federal social-insurance system, with major eligibility exclusions in its original design.",
sponsors:[],sponsorStatus:"Formal sponsors not verified; Frances Perkins and congressional committee leaders were central to development.",
relatedPresidentIds:["fdr"],relatedPartyIds:["democratic"],relatedConstitutionIds:["article-1"],
relatedFigureNames:["Franklin D. Roosevelt","Frances Perkins"],eventQueries:["Great Depression","New Deal"],documentQueries:["Social Security Act"]
},
{
id:"congress-wagner-act",existingLegislationId:"wagner-act",name:"National Labor Relations Act (Wagner Act)",date:"1935-07-05",
provisions:"Protected collective bargaining and created the National Labor Relations Board.",
politicalContext:"Union organizing and labor conflict during the New Deal era led Congress to define federal labor protections.",
consequences:"Restructured labor relations while excluding agricultural and domestic workers in the original statute.",
sponsors:["Robert F. Wagner"],sponsorStatus:"Senator Wagner was the principal sponsor.",
relatedPresidentIds:["fdr"],relatedPartyIds:["democratic"],relatedConstitutionIds:["article-1"],
relatedFigureNames:["Robert F. Wagner"],eventQueries:["New Deal","labor"],documentQueries:["National Labor Relations Act"]
},
{
id:"congress-fair-labor",existingLegislationId:"fair-labor",name:"Fair Labor Standards Act",date:"1938-06-25",
provisions:"Established federal minimum-wage, overtime, and child-labor standards for covered employment.",
politicalContext:"Congressional debate followed years of New Deal labor policy and judicial conflict over federal regulation.",
consequences:"Created enduring federal labor standards, with coverage and exemptions changing through later amendments.",
sponsors:[],sponsorStatus:"Formal sponsor not verified; consult bill history and committee reports.",
relatedPresidentIds:["fdr"],relatedPartyIds:["democratic"],relatedConstitutionIds:["article-1"],
relatedFigureNames:["Franklin D. Roosevelt"],eventQueries:["New Deal","labor"],documentQueries:["Fair Labor Standards Act"]
},
{
id:"congress-gi-bill",existingLegislationId:"gi-bill",name:"Servicemen's Readjustment Act (GI Bill)",date:"1944-06-22",
provisions:"Provided education, housing, and other benefits for eligible veterans returning from military service.",
politicalContext:"Congress planned for postwar demobilization and veterans' needs during World War II.",
consequences:"Expanded access to education and home ownership, while local administration and discrimination limited equitable access.",
sponsors:["Edith Nourse Rogers"],sponsorStatus:"Rogers introduced an earlier veterans' benefits bill; exact sponsorship of the enacted measure requires checking.",
relatedPresidentIds:["fdr"],relatedPartyIds:["democratic","republican"],relatedConstitutionIds:["article-1"],
relatedFigureNames:["Edith Nourse Rogers"],eventQueries:["World War II","GI Bill"],documentQueries:["GI Bill"]
},
{
id:"congress-civil-rights-1957",existingLegislationId:"civil-rights-act-1957",name:"Civil Rights Act of 1957",date:"1957-09-09",
provisions:"Created a Civil Rights Division in the Justice Department and a federal commission, with limited voting-rights enforcement.",
politicalContext:"Civil-rights organizing and executive pressure met resistance from segregationist legislators and Senate procedure.",
consequences:"The first federal civil-rights law since Reconstruction provided limited enforcement and paved the way for later acts.",
sponsors:[],sponsorStatus:"Formal sponsors not verified; Senate leaders and the Eisenhower administration negotiated the bill.",
relatedPresidentIds:["eisenhower"],relatedPartyIds:["republican","democratic"],relatedConstitutionIds:["amendment-14","amendment-15"],
relatedFigureNames:["Lyndon B. Johnson"],eventQueries:["Civil Rights Movement"],documentQueries:["Civil Rights Act of 1957"]
},
{
id:"congress-civil-rights-1964",existingLegislationId:"civil-rights-act-1964",name:"Civil Rights Act of 1964",date:"1964-07-02",
provisions:"Prohibited discrimination in public accommodations and employment and authorized federal enforcement.",
politicalContext:"Civil-rights organizing, presidential advocacy, and a 60-working-day Senate filibuster preceded passage.",
consequences:"Expanded federal civil-rights enforcement; implementation and later interpretations remained contested.",
sponsors:["Emanuel Celler"],sponsorStatus:"Celler introduced H.R. 7152; Senate floor coalition led by Majority Leader Mike Mansfield and Minority Leader Everett Dirksen.",
relatedPresidentIds:["kennedy","lbj"],relatedPartyIds:["democratic","republican"],relatedConstitutionIds:["amendment-14"],
relatedFigureNames:["Martin Luther King Jr.","Lyndon B. Johnson","Emanuel Celler"],eventQueries:["Civil Rights Act","March from Selma to Montgomery"],documentQueries:["Civil Rights Act of 1964"]
},
{
id:"congress-voting-rights-1965",existingLegislationId:"voting-rights-act",name:"Voting Rights Act of 1965",date:"1965-08-06",
provisions:"Authorized federal oversight and enforcement to prevent racial discrimination in voting.",
politicalContext:"Organizing in Selma and other communities, federal executive action, and congressional debate brought voting rights to the center of national policy.",
consequences:"Federal intervention substantially changed voter registration and election administration; the coverage formula was later invalidated by the Supreme Court.",
sponsors:["Emanuel Celler"],sponsorStatus:"Celler introduced the House measure; verify formal sponsorship and committee record.",
relatedPresidentIds:["lbj"],relatedPartyIds:["democratic","republican"],relatedConstitutionIds:["amendment-15"],
relatedFigureNames:["Martin Luther King Jr.","John Lewis","Lyndon B. Johnson"],eventQueries:["Selma-to-Montgomery march","March from Selma to Montgomery"],documentQueries:["Voting Rights Act"]
},
{
id:"congress-war-powers",existingLegislationId:"war-powers-resolution",name:"War Powers Resolution",date:"1973-11-07",
provisions:"Established reporting and time limits for certain deployments of U.S. forces without congressional authorization.",
politicalContext:"Congress sought to reassert its war powers after the Vietnam conflict and presidential secrecy; President Nixon vetoed the resolution.",
consequences:"The override established a statutory framework that successive presidents and Congresses have interpreted and contested.",
sponsors:["Clement Zablocki"],sponsorStatus:"Representative Zablocki was a leading House sponsor and advocate.",
relatedPresidentIds:["nixon"],relatedPartyIds:["democratic","republican"],relatedConstitutionIds:["article-1","article-2"],
relatedFigureNames:["Clement Zablocki"],eventQueries:["Vietnam War","War Powers"],documentQueries:["War Powers Resolution"]
},
{
id:"congress-family-medical-leave",existingLegislationId:"family-medical-leave",name:"Family and Medical Leave Act",date:"1993-02-05",
provisions:"Provided eligible workers with job-protected unpaid leave for specified family and medical needs.",
politicalContext:"Labor, family-policy, and gender-equality debates continued through multiple vetoes and legislative sessions.",
consequences:"Established a national leave entitlement with eligibility and coverage limits.",
sponsors:["Christopher J. Dodd","Marcy Kaptur"],sponsorStatus:"Principal congressional advocates; verify formal sponsorship of the enacted bill.",
relatedPresidentIds:["clinton"],relatedPartyIds:["democratic"],relatedConstitutionIds:["article-1"],
relatedFigureNames:["Bill Clinton"],eventQueries:["Family and Medical Leave Act"],documentQueries:["Family and Medical Leave Act"]
},
{
id:"congress-patriot-act",existingLegislationId:"patriot-act",name:"USA PATRIOT Act",date:"2001-10-26",
provisions:"Expanded federal investigative and information-sharing authorities in response to the September 11 attacks.",
politicalContext:"Congress enacted the measure rapidly amid national emergency and bipartisan support, with limited time for deliberation.",
consequences:"Changed surveillance and counterterrorism law and prompted sustained civil-liberties debate and later amendments.",
sponsors:["Jim Sensenbrenner"],sponsorStatus:"Representative Sensenbrenner introduced H.R. 3162.",
relatedPresidentIds:["gwbush"],relatedPartyIds:["republican","democratic"],relatedConstitutionIds:["amendment-1","amendment-4"],
relatedFigureNames:["George W. Bush"],eventQueries:["September 11","Patriot Act"],documentQueries:["USA PATRIOT Act"]
},
{
id:"congress-affordable-care",existingLegislationId:"affordable-care-act",name:"Patient Protection and Affordable Care Act",date:"2010-03-23",
provisions:"Expanded health-insurance coverage through regulated marketplaces, subsidies, Medicaid expansion options, and insurance rules.",
politicalContext:"A major partisan debate over health costs and federal authority preceded passage under Democratic control of Congress.",
consequences:"Restructured health coverage and became the subject of repeated congressional, judicial, and electoral conflict.",
sponsors:["Charles B. Rangel"],sponsorStatus:"Rangel introduced H.R. 3590, which was substantially amended into the final law; verify enrolled bill history.",
relatedPresidentIds:["obama"],relatedPartyIds:["democratic","republican"],relatedConstitutionIds:["article-1"],
relatedFigureNames:["Barack Obama"],eventQueries:["Affordable Care Act"],documentQueries:["Affordable Care Act"]
},
{
id:"congress-dodd-frank",existingLegislationId:"dodd-frank",name:"Dodd–Frank Wall Street Reform and Consumer Protection Act",date:"2010-07-21",
provisions:"Reorganized financial regulation, created the Consumer Financial Protection Bureau, and established new oversight rules.",
politicalContext:"The Great Recession and financial crisis exposed systemic risks and prompted a major congressional response.",
consequences:"Expanded federal financial oversight; implementation and subsequent revisions remain politically contested.",
sponsors:["Barney Frank","Christopher J. Dodd"],sponsorStatus:"Frank and Dodd were principal legislative leaders; verify formal bill sponsorship.",
relatedPresidentIds:["obama"],relatedPartyIds:["democratic","republican"],relatedConstitutionIds:["article-1"],
relatedFigureNames:["Barney Frank","Christopher J. Dodd"],eventQueries:["Great Recession","Dodd-Frank"],documentQueries:["Dodd-Frank"]
},
{
id:"congress-infrastructure",existingLegislationId:"infrastructure-act",name:"Infrastructure Investment and Jobs Act",date:"2021-11-15",
provisions:"Authorized federal investment in transportation, broadband, water systems, and related infrastructure.",
politicalContext:"Bipartisan Senate negotiations produced a separate infrastructure package amid broader debate over economic recovery.",
consequences:"Created multi-year grant and project programs; implementation continues and outcomes require later assessment.",
sponsors:[],sponsorStatus:"Formal sponsor and individual project outcomes not verified; consult bill history and agency records.",
relatedPresidentIds:["biden"],relatedPartyIds:["democratic","republican"],relatedConstitutionIds:["article-1"],
relatedFigureNames:["Joe Biden"],eventQueries:["Infrastructure Investment"],documentQueries:["Infrastructure Investment"]
},
{
id:"congress-inflation-reduction",existingLegislationId:"inflation-reduction-act",name:"Inflation Reduction Act",date:"2022-08-16",
provisions:"Combined climate and energy incentives, health provisions, corporate tax changes, and deficit-related measures.",
politicalContext:"The bill emerged from negotiations after a broader Build Back Better proposal stalled in a closely divided Congress.",
consequences:"Established major federal programs whose fiscal and environmental effects require measured, long-term evaluation.",
sponsors:["Chuck Schumer"],sponsorStatus:"Senate Majority Leader Schumer led negotiations; verify formal bill sponsor and final legislative history.",
relatedPresidentIds:["biden"],relatedPartyIds:["democratic","republican"],relatedConstitutionIds:["article-1"],
relatedFigureNames:["Joe Biden"],eventQueries:["Inflation Reduction Act"],documentQueries:["Inflation Reduction Act"]
},
{
id:"congress-respect-marriage",existingLegislationId:"respect-marriage",name:"Respect for Marriage Act",date:"2022-12-13",
provisions:"Required federal recognition of marriages valid where entered and repealed the Defense of Marriage Act.",
politicalContext:"Congress responded to uncertainty raised by litigation and the Supreme Court's decision in Dobbs.",
consequences:"Established statutory protections for federal recognition while leaving questions of state law and constitutional interpretation distinct.",
sponsors:[],sponsorStatus:"Formal sponsors not verified; consult bill history and congressional roll calls.",
relatedPresidentIds:["biden"],relatedPartyIds:["democratic","republican"],relatedConstitutionIds:["article-1"],
relatedFigureNames:["Joe Biden"],eventQueries:["Respect for Marriage Act"],documentQueries:["Respect for Marriage Act"]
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
window.US_CONGRESSIONAL_LEGISLATION = US_CONGRESSIONAL_ACTS.map(record => ({
  ...record,
  relatedEventIds:resolveNames(eventRecords,"name",record.eventQueries),
  relatedFigureIds:resolveNames(figureRecords,"name",record.relatedFigureNames),
  relatedDocumentIds:resolveNames(documentRecords,"name",record.documentQueries),
  relatedCongressNumbers:congressNumbersForYear(Number(record.date.slice(0,4))),
  sourceIds:["statutes-at-large","congress-index"],
  verificationStatus:"Historical summary; sponsor, date, and consequence details require official bill and enrolled-law verification."
}));
})();

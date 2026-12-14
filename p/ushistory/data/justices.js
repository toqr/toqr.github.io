(() => {
  "use strict";
  const rows = [
    ["john-jay","John Jay","washington",1789,1789,1795,"Chief Justice",1789,1795],
    ["john-rutledge","John Rutledge","washington",1789,1789,1795,"Associate Justice / recess Chief Justice",1795,1795],
    ["william-cushing","William Cushing","washington",1790,1790,1810,"Associate Justice"],
    ["james-wilson","James Wilson","washington",1789,1789,1798,"Associate Justice"],
    ["john-blair-jr","John Blair Jr.","washington",1789,1789,1795,"Associate Justice"],
    ["james-iredell","James Iredell","washington",1790,1790,1799,"Associate Justice"],
    ["thomas-johnson","Thomas Johnson","washington",1791,1791,1793,"Associate Justice"],
    ["william-paterson","William Paterson","washington",1793,1793,1806,"Associate Justice"],
    ["samuel-chase","Samuel Chase","washington",1796,1796,1811,"Associate Justice"],
    ["bushrod-washington","Bushrod Washington","adams",1798,1798,1829,"Associate Justice"],
    ["alfred-moore","Alfred Moore","adams",1799,1799,1804,"Associate Justice"],
    ["john-marshall","John Marshall","adams",1801,1801,1835,"Chief Justice",1801,1835],
    ["oliver-ellsworth","Oliver Ellsworth","adams",1796,1796,1800,"Chief Justice",1796,1800],
    ["william-johnson","William Johnson","jefferson",1804,1804,1834,"Associate Justice"],
    ["brockholst-livingston","Brockholst Livingston","jefferson",1806,1806,1823,"Associate Justice"],
    ["thomas-todd","Thomas Todd","jefferson",1807,1807,1826,"Associate Justice"],
    ["gabriel-duvall","Gabriel Duvall","madison",1811,1811,1835,"Associate Justice"],
    ["joseph-story","Joseph Story","madison",1811,1811,1845,"Associate Justice"],
    ["smith-thompson","Smith Thompson","monroe",1823,1823,1843,"Associate Justice"],
    ["robert-trimble","Robert Trimble","jqadams",1826,1826,1828,"Associate Justice"],
    ["john-mclean","John McLean","jackson",1829,1829,1861,"Associate Justice"],
    ["henry-baldwin","Henry Baldwin","jackson",1830,1830,1844,"Associate Justice"],
    ["james-moore-wayne","James Moore Wayne","jackson",1835,1835,1867,"Associate Justice"],
    ["roger-taney","Roger B. Taney","jackson",1836,1836,1864,"Chief Justice",1836,1864],
    ["philip-barbour","Philip P. Barbour","jackson",1836,1836,1841,"Associate Justice"],
    ["john-catron","John Catron","vanburen",1837,1837,1865,"Associate Justice"],
    ["john-mckinley","John McKinley","vanburen",1837,1837,1852,"Associate Justice"],
    ["peter-daniel","Peter V. Daniel","vanburen",1841,1841,1860,"Associate Justice"],
    ["samuel-nelson","Samuel Nelson","tyler",1845,1845,1872,"Associate Justice"],
    ["levi-woodbury","Levi Woodbury","polk",1845,1845,1851,"Associate Justice"],
    ["robert-grier","Robert C. Grier","polk",1846,1846,1870,"Associate Justice"],
    ["benjamin-curtis","Benjamin R. Curtis","fillmore",1851,1851,1857,"Associate Justice"],
    ["john-campbell","John A. Campbell","pierce",1853,1853,1861,"Associate Justice"],
    ["nathan-clifford","Nathan Clifford","buchanan",1858,1858,1881,"Associate Justice"],
    ["noah-swayne","Noah H. Swayne","lincoln",1862,1862,1881,"Associate Justice"],
    ["samuel-miller","Samuel F. Miller","lincoln",1862,1862,1890,"Associate Justice"],
    ["david-davis","David Davis","lincoln",1862,1862,1877,"Associate Justice"],
    ["stephen-field","Stephen J. Field","lincoln",1863,1863,1897,"Associate Justice"],
    ["salmon-chase","Salmon P. Chase","lincoln",1864,1864,1873,"Chief Justice",1864,1873],
    ["william-strong","William Strong","grant",1870,1870,1880,"Associate Justice"],
    ["joseph-bradley","Joseph P. Bradley","grant",1870,1870,1892,"Associate Justice"],
    ["ward-hunt","Ward Hunt","grant",1873,1873,1882,"Associate Justice"],
    ["morrison-waite","Morrison R. Waite","grant",1874,1874,1888,"Chief Justice",1874,1888],
    ["john-harlan","John Marshall Harlan","hayes",1877,1877,1911,"Associate Justice"],
    ["william-woods","William B. Woods","hayes",1880,1880,1887,"Associate Justice"],
    ["stanley-matthews","Stanley Matthews","garfield",1881,1881,1889,"Associate Justice"],
    ["horace-gray","Horace Gray","arthur",1881,1881,1902,"Associate Justice"],
    ["samuel-blatchford","Samuel Blatchford","arthur",1882,1882,1893,"Associate Justice"],
    ["lucius-lamar","Lucius Q. C. Lamar","cleveland",1888,1888,1893,"Associate Justice"],
    ["melville-fuller","Melville W. Fuller","cleveland",1888,1888,1910,"Chief Justice",1888,1910],
    ["david-brewer","David J. Brewer","bharrison",1889,1889,1910,"Associate Justice"],
    ["henry-brown","Henry B. Brown","bharrison",1891,1891,1906,"Associate Justice"],
    ["george-shiras","George Shiras Jr.","bharrison",1892,1892,1903,"Associate Justice"],
    ["howell-jackson","Howell E. Jackson","cleveland",1893,1893,1895,"Associate Justice"],
    ["edward-white","Edward Douglass White","cleveland",1894,1894,1921,"Associate Justice / Chief Justice",1910,1921],
    ["rufus-peckham","Rufus W. Peckham","cleveland",1895,1895,1909,"Associate Justice"],
    ["joseph-mckenna","Joseph McKenna","mckinley",1898,1898,1925,"Associate Justice"],
    ["oliver-wendell-holmes","Oliver Wendell Holmes Jr.","troosevelt",1902,1902,1932,"Associate Justice"],
    ["william-day","William R. Day","mckinley",1903,1903,1922,"Associate Justice"],
    ["william-moody","William H. Moody","troosevelt",1906,1906,1910,"Associate Justice"],
    ["horace-lurton","Horace H. Lurton","taft",1910,1910,1914,"Associate Justice"],
    ["charles-evans-hughes","Charles Evans Hughes","taft",1910,1910,1941,"Associate Justice / Chief Justice",1930,1941],
    ["willis-vandevanter","Willis Van Devanter","taft",1911,1911,1937,"Associate Justice"],
    ["joseph-lamar","Joseph R. Lamar","taft",1911,1911,1916,"Associate Justice"],
    ["mahlon-pitney","Mahlon Pitney","taft",1912,1912,1922,"Associate Justice"],
    ["james-mcreynolds","James C. McReynolds","wilson",1914,1914,1941,"Associate Justice"],
    ["louis-brandeis","Louis D. Brandeis","wilson",1916,1916,1939,"Associate Justice"],
    ["john-clarke","John Hessin Clarke","wilson",1916,1916,1922,"Associate Justice"],
    ["george-sutherland","George Sutherland","harding",1922,1922,1938,"Associate Justice"],
    ["pierce-butler","Pierce Butler","harding",1923,1923,1939,"Associate Justice"],
    ["william-howard-taft","William Howard Taft","harding",1921,1921,1930,"Chief Justice",1921,1930],
    ["edward-sanford","Edward T. Sanford","harding",1923,1923,1930,"Associate Justice"],
    ["harlan-stone","Harlan Fiske Stone","coolidge",1925,1925,1946,"Associate Justice / Chief Justice",1941,1946],
    ["owen-roberts","Owen J. Roberts","hoover",1930,1930,1945,"Associate Justice"],
    ["benjamin-cardozo","Benjamin N. Cardozo","hoover",1932,1932,1938,"Associate Justice"],
    ["hugo-black","Hugo L. Black","fdr",1937,1937,1971,"Associate Justice"],
    ["stanley-reed","Stanley F. Reed","fdr",1938,1938,1957,"Associate Justice"],
    ["felix-frankfurter","Felix Frankfurter","fdr",1939,1939,1962,"Associate Justice"],
    ["william-douglas","William O. Douglas","fdr",1939,1939,1975,"Associate Justice"],
    ["frank-murphy","Frank Murphy","fdr",1940,1940,1949,"Associate Justice"],
    ["james-byrnes","James F. Byrnes","fdr",1941,1941,1942,"Associate Justice"],
    ["robert-jackson","Robert H. Jackson","fdr",1941,1941,1954,"Associate Justice"],
    ["wiley-rutledge","Wiley B. Rutledge","fdr",1943,1943,1949,"Associate Justice"],
    ["harold-burton","Harold H. Burton","truman",1945,1945,1958,"Associate Justice"],
    ["fred-vinson","Fred M. Vinson","truman",1946,1946,1953,"Chief Justice",1946,1953],
    ["tom-clark","Tom C. Clark","truman",1949,1949,1967,"Associate Justice"],
    ["sherman-minton","Sherman Minton","truman",1949,1949,1956,"Associate Justice"],
    ["earl-warren","Earl Warren","eisenhower",1953,1953,1969,"Chief Justice",1953,1969],
    ["john-harlan-ii","John Marshall Harlan II","eisenhower",1955,1955,1971,"Associate Justice"],
    ["william-brennan","William J. Brennan Jr.","eisenhower",1956,1956,1990,"Associate Justice"],
    ["charles-whittaker","Charles Evans Whittaker","eisenhower",1957,1957,1962,"Associate Justice"],
    ["potter-stewart","Potter Stewart","eisenhower",1958,1958,1981,"Associate Justice"],
    ["byron-white","Byron R. White","kennedy",1962,1962,1993,"Associate Justice"],
    ["arthur-goldberg","Arthur J. Goldberg","kennedy",1962,1962,1965,"Associate Justice"],
    ["abe-fortas","Abe Fortas","lbj",1965,1965,1969,"Associate Justice"],
    ["thurgood-marshall","Thurgood Marshall","lbj",1967,1967,1991,"Associate Justice"],
    ["warren-burger","Warren E. Burger","nixon",1969,1969,1986,"Chief Justice",1969,1986],
    ["harry-blackmun","Harry A. Blackmun","nixon",1970,1970,1994,"Associate Justice"],
    ["william-rehnquist","William H. Rehnquist","nixon",1972,1972,2005,"Associate Justice / Chief Justice",1986,2005],
    ["lewis-powell","Lewis F. Powell Jr.","nixon",1972,1972,1987,"Associate Justice"],
    ["john-paul-stevens","John Paul Stevens","ford",1975,1975,2010,"Associate Justice"],
    ["sandra-day-oconnor","Sandra Day O'Connor","reagan",1981,1981,2006,"Associate Justice"],
    ["antonin-scalia","Antonin Scalia","reagan",1986,1986,2016,"Associate Justice"],
    ["anthony-kennedy","Anthony M. Kennedy","reagan",1988,1988,2018,"Associate Justice"],
    ["david-souter","David H. Souter","ghwbush",1990,1990,2009,"Associate Justice"],
    ["clarence-thomas","Clarence Thomas","ghwbush",1991,1991,null,"Associate Justice"],
    ["ruth-bader-ginsburg","Ruth Bader Ginsburg","clinton",1993,1993,2020,"Associate Justice"],
    ["stephen-breyer","Stephen G. Breyer","clinton",1994,1994,2022,"Associate Justice"],
    ["john-roberts","John G. Roberts Jr.","gwbush",2005,2005,null,"Chief Justice",2005,null],
    ["samuel-alito","Samuel A. Alito Jr.","gwbush",2006,2006,null,"Associate Justice"],
    ["sonia-sotomayor","Sonia Sotomayor","obama",2009,2009,null,"Associate Justice"],
    ["elena-kagan","Elena Kagan","obama",2010,2010,null,"Associate Justice"],
    ["neil-gorsuch","Neil M. Gorsuch","trump",2017,2017,null,"Associate Justice"],
    ["brett-kavanaugh","Brett M. Kavanaugh","trump",2018,2018,null,"Associate Justice"],
    ["amy-coney-barrett","Amy Coney Barrett","trump",2020,2020,null,"Associate Justice"],
    ["ketanji-brown-jackson","Ketanji Brown Jackson","biden",2022,2022,null,"Associate Justice"]
  ];
  const profiles = {
    "john-marshall": {
      biography:"Chief Justice from 1801 to 1835, Marshall helped establish the Court as an institution capable of resolving disputes involving federal authority. He had served in the Continental Army, Virginia politics, Congress, and the State Department.",
      philosophy:"His opinions frequently used structural reasoning to define national powers; modern labels do not capture the political and constitutional context of the early republic.",
      opinions:["Marbury v. Madison","McCulloch v. Maryland","Gibbons v. Ogden"],
      influence:"His long tenure and opinion-writing practice shaped judicial review, federal supremacy, and the Court's institutional role."
    },
    "roger-taney": {
      biography:"Chief Justice from 1836 to 1864, Taney led the Court during sectional conflict, territorial expansion, and the Civil War's opening years. Before the Court he served as Maryland attorney general and U.S. attorney general.",
      philosophy:"His opinions addressed federal power, slavery, and citizenship amid a deeply divided political order.",
      opinions:["Dred Scott v. Sandford","Charles River Bridge v. Warren Bridge"],
      influence:"Dred Scott became a notorious ruling that denied Black citizenship and attempted to constrain congressional authority over slavery in the territories."
    },
    "salmon-chase": {
      biography:"Chase served as Chief Justice from 1864 to 1873 after careers as an abolitionist lawyer, Ohio senator, and Treasury secretary during the Civil War.",
      philosophy:"His Court confronted Reconstruction, federal currency, and the constitutional consequences of emancipation.",
      opinions:["Texas v. White","The Slaughter-House Cases"],
      influence:"His tenure connected wartime national authority to the constitutional settlement after slavery."
    },
    "oliver-wendell-holmes": {
      biography:"Holmes served from 1902 to 1932 after a career as a Civil War officer, Massachusetts judge, and legal scholar.",
      philosophy:"His opinions are associated with legal realism and a strong defense of room for public debate, though his speech jurisprudence also included restrictive wartime decisions.",
      opinions:["Schenck v. United States","Abrams v. United States"],
      influence:"His dissents and concise opinions became widely cited in later arguments about speech and judicial method."
    },
    "louis-brandeis": {
      biography:"Brandeis, the first Jewish justice, served from 1916 to 1939 after a prominent career in law and public-interest advocacy.",
      philosophy:"He emphasized the value of factual records, state experimentation, privacy, and democratic participation.",
      opinions:["Olmstead v. United States (dissent)","Whitney v. California (concurrence)"],
      influence:"His work helped shape privacy arguments and the use of social facts in constitutional litigation."
    },
    "harlan-stone": {
      biography:"Stone served as an Associate Justice from 1925 and Chief Justice from 1941 until his death in 1946. Before appointment he was a law professor and attorney general.",
      philosophy:"His jurisprudence is associated with deference in some economic regulation cases and careful scrutiny of restrictions on political processes and minority rights.",
      opinions:["United States v. Darby","United States v. Carolene Products Co. (footnote 4)"],
      influence:"The famous footnote in Carolene Products influenced later discussions of judicial review and vulnerable groups."
    },
    "earl-warren": {
      biography:"Warren served as Chief Justice from 1953 to 1969 after serving as California governor and attorney general.",
      philosophy:"The Warren Court expanded constitutional protections in education, criminal procedure, representation, and individual rights.",
      opinions:["Brown v. Board of Education","Miranda v. Arizona","Gideon v. Wainwright"],
      influence:"The Court's decisions transformed public education and criminal procedure, while drawing sustained political opposition."
    },
    "william-douglas": {
      biography:"Douglas served from 1939 to 1975, the longest Supreme Court tenure. Before appointment he was a Yale law professor and chair of the Securities and Exchange Commission.",
      philosophy:"His opinions often stressed individual liberty, broad standing, and the role of states as policy laboratories.",
      opinions:["Griswold v. Connecticut","Dennis v. United States (dissent)"],
      influence:"He shaped debates about privacy, civil liberties, and the Court's institutional role."
    },
    "thurgood-marshall": {
      biography:"Marshall served from 1967 to 1991 after directing the NAACP Legal Defense Fund and becoming the first Black U.S. solicitor general.",
      philosophy:"His judicial work drew on constitutional text, Reconstruction history, and the lived effects of state power and discrimination.",
      opinions:["Furman v. Georgia","Stanford v. Kentucky (dissent)"],
      influence:"His litigation strategy helped dismantle legally enforced school segregation before his appointment; his dissents challenged the Court's treatment of equality and punishment."
    },
    "william-rehnquist": {
      biography:"Rehnquist joined the Court as an Associate Justice in 1972 and became Chief Justice in 1986, serving until 2005. He had worked in the Justice Department and as a legal adviser.",
      philosophy:"He emphasized limits on federal power and a more restrained reading of national authority; the Court under his leadership remained internally diverse.",
      opinions:["United States v. Lopez","Dickerson v. United States"],
      influence:"His tenure included renewed federalism decisions and major disputes over criminal procedure, civil rights, and presidential power."
    },
    "sandra-day-oconnor": {
      biography:"O'Connor served from 1981 to 2006 and was the first woman appointed to the Supreme Court. Before appointment she served in Arizona's legislature and courts.",
      philosophy:"She often used case-specific, pragmatic reasoning and was pivotal in closely divided decisions; a single ideological label obscures her varied voting record.",
      opinions:["Planned Parenthood v. Casey","Grutter v. Bollinger"],
      influence:"Her presence changed the Court's composition and she became a central vote in several major constitutional disputes."
    },
    "antonin-scalia": {
      biography:"Scalia served from 1986 until his death in 2016, becoming known for forceful opinions and public advocacy of textualism and originalism.",
      philosophy:"He argued that constitutional and statutory interpretation should prioritize enacted text and historical meaning, though applications of these methods remain contested.",
      opinions:["District of Columbia v. Heller","Texas v. Johnson"],
      influence:"His opinions and writings made originalism and textualism prominent in public and judicial debate."
    },
    "ruth-bader-ginsburg": {
      biography:"Ginsburg served from 1993 until her death in 2020. Before appointment she taught law and litigated gender-discrimination cases, including for the ACLU.",
      philosophy:"Her legal work emphasized equal protection and incremental litigation strategy; her judicial record included both majority opinions and influential dissents.",
      opinions:["United States v. Virginia","Ledbetter v. Goodyear (dissent)"],
      influence:"She helped develop sex-equality doctrine and became a prominent public figure."
    },
    "john-roberts": {
      biography:"Roberts became Chief Justice in 2005 after work as a lawyer, appellate advocate, and judge on the U.S. Court of Appeals for the D.C. Circuit.",
      philosophy:"He has described judging as a role constrained by law; case outcomes and institutional approach vary across subject areas and periods.",
      opinions:["National Federation of Independent Business v. Sebelius","Obergefell v. Hodges (dissent)"],
      influence:"His Court has decided major cases on federal power, health policy, elections, executive authority, and individual rights."
    },
    "elena-kagan": {
      biography:"Kagan joined the Court in 2010 after serving as a law professor, White House adviser, and U.S. solicitor general.",
      philosophy:"Her opinions often emphasize statutory text, institutional context, and practical consequences; no single label summarizes her work.",
      opinions:["Kimble v. Marvel Entertainment","Kisor v. Wilkie (concurrence)"],
      influence:"Her service adds a former solicitor general's perspective to statutory and constitutional disputes."
    },
    "ketanji-brown-jackson": {
      biography:"Jackson joined the Court in 2022 after service as a federal district judge, judge on the D.C. Circuit, and member of the U.S. Sentencing Commission.",
      philosophy:"Her judicial record is still developing; characterization should rely on opinions and public records rather than assumptions based on identity or appointing president.",
      opinions:[],
      influence:"She is the first Black woman to serve as a Supreme Court Justice."
    },
    "john-rutledge": {
      biography:"Rutledge served as an Associate Justice and later as Chief Justice under a recess appointment in 1795. The Senate did not confirm his Chief Justice nomination.",
      philosophy:"His brief judicial service occurred while the federal courts and constitutional conventions were still taking institutional form.",
      opinions:["United States v. Peters"],
      influence:"His unconfirmed recess appointment illustrates the Senate's role in judicial appointments."
    },
    "john-jay": {
      biography:"Jay was the first Chief Justice, serving from 1789 to 1795. He was a diplomat, New York governor, and co-author of several Federalist essays.",
      philosophy:"The early Court had a limited docket and its justices also undertook circuit duties.",
      opinions:["Chisholm v. Georgia"],
      influence:"Jay's service established the first court leadership and overlapped with the Judiciary Act's creation of the federal judiciary."
    },
    "warren-burger": {
      biography:"Burger served as Chief Justice from 1969 to 1986 after a career in Minnesota law and the federal Court of Appeals.",
      philosophy:"The Burger Court was not ideologically uniform; it produced decisions expanding some rights while limiting others.",
      opinions:["Roe v. Wade","United States v. Nixon"],
      influence:"His tenure included landmark decisions on abortion, presidential records, criminal procedure, and school desegregation."
    },
    "william-brennan": {
      biography:"Brennan served from 1956 to 1990 after service on the New Jersey Supreme Court and in the military.",
      philosophy:"He advocated robust protection of civil liberties, incorporation of rights against states, and attention to actual effects of law.",
      opinions:["New York Times Co. v. Sullivan","Baker v. Carr"],
      influence:"His opinions helped shape modern First Amendment and voting-rights jurisprudence."
    },
    "felix-frankfurter": {
      biography:"Frankfurter served from 1939 to 1962 after a career as a Harvard professor and New Deal adviser.",
      philosophy:"He emphasized judicial restraint and institutional limits, though his votes varied across legal questions.",
      opinions:["Baker v. Carr (dissent)","West Virginia State Board of Education v. Barnette (dissent)"],
      influence:"His work helped define debates over restraint, precedent, and the role of courts in democratic governance."
    },
    "clarence-thomas": {
      biography:"Thomas joined the Court in 1991 after leading the Equal Employment Opportunity Commission and serving on the D.C. Circuit.",
      philosophy:"His opinions often use originalist reasoning and a narrow view of some federal powers; interpretations should be assessed case by case.",
      opinions:["District of Columbia v. Heller","McDonald v. City of Chicago"],
      influence:"He is the longest-serving current Justice in the period covered by this locally assembled roster."
    },
    "samuel-alito": {
      biography:"Alito joined the Court in 2006 after serving as a federal prosecutor, U.S. attorney, and judge on the Third Circuit.",
      philosophy:"His opinions often emphasize text, history, and institutional deference in specified contexts; labels alone do not describe individual rulings.",
      opinions:["Dobbs v. Jackson Women's Health Organization","Burwell v. Hobby Lobby Stores"],
      influence:"He has authored opinions addressing abortion, religious exercise, administrative power, and constitutional rights."
    },
    "sonia-sotomayor": {
      biography:"Sotomayor joined the Court in 2009 after serving as a federal district and appellate judge and as a prosecutor.",
      philosophy:"Her opinions draw on statutory text, precedent, and practical consequences; her judicial approach is best understood through specific opinions.",
      opinions:["Utah v. Strieff (dissent)","Obergefell v. Hodges"],
      influence:"She is the first Latina Justice and has written influential opinions on criminal procedure and civil rights."
    }
  };
  window.US_SUPREME_JUSTICES = rows.map(([id,name,presidentId,appointmentYear,startYear,endYear,role,chiefStart,chiefEnd]) => ({
    id,name,appointmentYear,appointingPresidentIds:[presidentId],
    appointmentDate:null,confirmationDate:null,
    service:[{startYear,endYear}],
    role,
    chiefTenure:chiefStart == null ? null : {startYear:chiefStart,endYear:chiefEnd},
    profile:profiles[id] || null,
    sourceIds:["scotus-justices","fjc-biographies"],
    verificationStatus:"Roster entry and appointment year are locally assembled; exact dates and biographies require source verification."
  }));
  const hughes = window.US_SUPREME_JUSTICES.find(justice => justice.id === "charles-evans-hughes");
  if (hughes) {
    hughes.service = [{startYear:1910,endYear:1916},{startYear:1930,endYear:1941}];
    hughes.appointingPresidentIds = ["taft","hoover"];
  }
  const rutledge = window.US_SUPREME_JUSTICES.find(justice => justice.id === "john-rutledge");
  if (rutledge) rutledge.service = [{startYear:1789,endYear:1791},{startYear:1795,endYear:1795}];
  const stone = window.US_SUPREME_JUSTICES.find(justice => justice.id === "harlan-stone");
  if (stone) stone.appointingPresidentIds = ["coolidge","fdr"];
  const white = window.US_SUPREME_JUSTICES.find(justice => justice.id === "edward-white");
  if (white) white.appointingPresidentIds = ["cleveland","taft"];
  const rehnquist = window.US_SUPREME_JUSTICES.find(justice => justice.id === "william-rehnquist");
  if (rehnquist) rehnquist.appointingPresidentIds = ["nixon","reagan"];
  const roberts = window.US_SUPREME_JUSTICES.find(justice => justice.id === "john-roberts");
  if (roberts) roberts.appointingPresidentIds = ["gwbush"];
  const active = window.US_SUPREME_JUSTICES.find(justice => justice.id === "clarence-thomas");
  if (active) active.service = [{startYear:1991,endYear:null}];
})();

(function(root){
  const legacy = (root.US_HISTORY && root.US_HISTORY.figures) ? root.US_HISTORY.figures : [];
  const converted = legacy.map((f,i)=>({
    id:`figure-${i+1}-${f[0].toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')}`,
    name:f[0], birth:f[1], death:f[2] || null, period:f[3], affiliation:f[4],
    role:f[5], accomplishments:f[6], controversies:f[7], influence:f[8],
    location:f[9], relatedEvents:[f[10]], biography:`${f[5]} active in ${f[3]}. ${f[6]} ${f[7]} ${f[8]}`,
    relatedDocuments:[], confidence:"Draft / biographical summary", verificationStatus:"needs-external-verification"
  }));
  const additions=[
    ["martin-van-buren","Martin Van Buren","1782","1862","Early Republic","Democratic","President","Built a durable Democratic party organization and presided over the Panic of 1837.","Indian removal and slavery policy remain central controversies.","His career illustrates party formation and Jacksonian government.","Removal; Second Party System","indian-removal"],
    ["henry-clay","Henry Clay","1777","1852","Early Republic","Democratic-Republican / Whig","Senator, speaker","Promoted compromise legislation and the American System.","His compromises repeatedly deferred slavery decisions.","A central congressional coalition builder.","Missouri Compromise","missouri-compromise"],
    ["daniel-webster","Daniel Webster","1782","1852","Early Republic","Federalist / Whig","Senator, orator","Defended national union and the Constitution.","His political and moral positions shifted over slavery.","His speeches shaped federalism rhetoric.","Second Bank; Webster-Hayne debate","constitution"],
    ["john-quincy-adams","John Quincy Adams","1767","1848","Early Republic","Democratic-Republican / National Republican / Whig","President, congressman","Opposed the gag rule and slavery expansion after the presidency.","His earlier Indian and imperial policies are contested.","One of few presidents to serve in Congress afterward.","Amistad; gag rule","amistad"],
    ["harriet-breecher-stowe","Harriet Beecher Stowe","1811","1896","Expansion","Abolitionist","Novelist","Wrote Uncle Tom's Cabin, shaping antislavery public opinion.","Black critics challenged racial stereotypes and sentimentality.","Her novel became a mass cultural antislavery text.","Uncle Tom's Cabin","uncle-toms-cabin"],
    ["mary-todd-lincoln","Mary Todd Lincoln","1818","1882","Civil War","Union","First Lady","Managed wartime White House life and advocated relief and patronage.","Family tragedy, spending, and mental illness produced controversy.","Her role reveals executive-family pressure during war.","Civil War","civil-war"],
    ["joseph-stalin","Joseph Stalin","1878","1953","World War II","Communist Party of the Soviet Union","Soviet leader","Led the Soviet Union through war and postwar reconstruction.","Mass repression and purges caused enormous suffering.","A central Allied leader and Cold War authoritarian.","Yalta; Potsdam","yalta"],
    ["chester-nimitz","Chester W. Nimitz","1885","1966","World War II","United States Navy","Admiral","Directed Pacific Fleet operations and logistics.","Strategic bombing and island warfare produced civilian and military costs.","A key architect of Allied Pacific victory.","Midway","midway"],
    ["george-kennan","George F. Kennan","1904","2005","Cold War","Foreign service","Diplomat, historian","Articulated long-term containment policy.","His interpretation of containment differed from later military use.","A major Cold War foreign-policy theorist.","Long Telegram","truman-doctrine"],
    ["antonin-scalia","Antonin Scalia","1936","2016","Modern America","Republican","Supreme Court justice","Advocated originalism and textualism.","His approach produced contested constitutional outcomes.","A defining modern conservative jurist.","Bush v. Gore","dobbs-opinion"]
  ].map(r=>({
    id:r[0],name:r[1],birth:r[2],death:r[3],period:r[4],affiliation:r[5],role:r[6],
    accomplishments:r[7],controversies:r[8],influence:r[9],location:r[10],
    relatedEvents:[r[11]],relatedDocuments:r[12]?[r[12]]:[],
    biography:`${r[6]} associated with ${r[4]}. ${r[7]} ${r[8]} ${r[9]}`,
    confidence:"Draft / biographical summary",verificationStatus:"needs-external-verification"
  }));
  root.US_HISTORY_FIGURES = converted.concat(additions);
})(window);

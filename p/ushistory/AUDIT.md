# Independent Research Verification Audit

**Audit date:** December 14, 2026  
**Scope:** `p/ushistory/research.md`, `p/ushistory/REPORT.md`, `p/ushistory/index.html`, `p/ushistory/data.js`, and the project directory entry  
**Method:** Read-only local extraction and network attempts. No project source or original encyclopedia files were modified.

## Executive conclusion

The project does **not** contain evidence that the claimed research occurred. The prior `REPORT.md` explicitly says that 0 live external pages were accessed, and this independent audit reproduced that conclusion. There is a large local bibliography-like URL inventory, but URL presence is not source inspection.

The 297 unique URL strings appear real-looking and many correspond to known institutions, but DNS resolution failed for every attempted domain in this environment. Therefore:

- **Sources actually inspected:** 0
- **Claims independently verified:** 0
- **Source content supporting specific claims:** 0
- **Conclusive fabricated citations:** 0; network limitations prevent conclusive URL existence checks
- **Likely malformed or overly generic citations:** 4 entries identified below

## Citation inventory

| Metric | Result |
|---|---:|
| URL occurrences found | 345 |
| Unique URL strings | 297 |
| URL occurrences in `data.js` | 345 |
| URL occurrences in research Markdown/HTML | 0 |
| Unique domains | 144 |
| Duplicate URL strings | 41 |
| Repeated URL occurrences beyond the first | 48 |
| Event URLs | 150 occurrences; 146 unique |
| Document URLs | 24 occurrences; 24 unique |

The 297 URL count is an extracted-string count, not a count of sources individually inspected or of distinct publishers. The 144 unique domains are also not evidence that the same number of distinct publishers supplied evidence to the project.

## Live accessibility result

All 297 unique URLs were submitted to `curl` with redirects and 12-second maximums. The result was HTTP `000` for all 297. Representative DNS failures included `www.archives.gov`, `www.loc.gov`, `www.nps.gov`, and `en.wikipedia.org`. Direct socket resolution for those hosts also failed.

This means:

1. I cannot determine whether each URL currently exists.
2. I cannot determine whether a URL is the exact page for the claim.
3. I cannot inspect the text of any source.
4. I cannot confirm that a source contains the information attributed to it.
5. I cannot count a citation as researched solely because it appears in the project.

## Duplicate sources

The most frequently repeated exact URLs were:

| Occurrences | URL |
|---:|---|
| 3 | `https://www.archives.gov/founding-docs/declaration-transcript` |
| 3 | `https://www.archives.gov/founding-docs/constitution-transcript` |
| 3 | `https://guides.loc.gov/federalist-papers` |
| 3 | `https://www.archives.gov/milestone-documents/emancipation-proclamation` |
| 3 | `https://kinginstitute.stanford.edu/` |
| 3 | `https://www.govinfo.gov/app/details/9-11CommissionReport` |
| 3 | `https://www.loc.gov/collections/` |
| 2 | `https://www.si.edu/` |
| 2 | `https://www.nps.gov/` |
| 2 | `https://encyclopediavirginia.org/` |
| 2 | `https://avalon.law.yale.edu/19th_century/monroe.asp` |
| 2 | `https://www.loc.gov/item/llsalvol_llsal_004/` |

These are duplicated because the same URL is used in both source inventory and timeline/document structures. That can be legitimate reuse, but it does not increase the number of distinct sources or independently examined sources.

## Potentially fabricated, malformed, or mismatched citations

No citation can be declared fabricated based solely on network failure. The following are **possible local defects**, not confirmed invalid URLs:

1. `https://www.nlrb.gov/about-nlrb/who-we-are/our-history/1947-talent-act`
   - This is used for Taft-Hartley and contains the word `talent-act`, while the statute is normally associated with `Taft-Hartley`.
   - It is likely a malformed or outdated slug, but cannot be confirmed by this environment.
2. `https://www.nps.gov/peop/`
   - This appears as the Pequot War source. It is a generic-looking, unusually short NPS path.
   - Specific-page support is unconfirmed.
3. `https://www.nps.gov/wounded-knee/`
   - The URL form is not confirmed against NPS's current Wounded Knee route.
   - It may redirect or be invalid.
4. `https://www.nytimes.com/` and `https://www.latimes.com/`
   - These are generic publication roots attached to the George Floyd and Los Angeles uprising entries.
   - They provide no exact source page and do not demonstrate that specific information was read.

Additional generic URLs such as `https://www.fec.gov/`, `https://www.cfr.org/global-conflict-tracker`, `https://www.whitehouse.gov/`, and `https://www.state.gov/` similarly do not identify a specific supporting document.

## Fifty historical claims: independent verification status

The following 50 claims are a local sequence from the first 50 timeline entries. The “exact evidence” column records only that local project text was inspected. No external source content was available for comparison.

| # | Claim | Linked source | Exact evidence status |
|---:|---|---|---|
| 1 | Norse settlement at L'Anse aux Meadows around 1000 | NPS archeology landing page | No source text inspected |
| 2 | Mississippian urban mound-building societies existed c. 1000–1500 | Smithsonian landing page | No source text inspected |
| 3 | Columbus reached the Caribbean in 1492 | Library of Congress landing page | No source text inspected |
| 4 | San Miguel de Gualdape existed in 1526 | NPS landing page | No source text inspected |
| 5 | St. Augustine was founded in 1565 | NPS `casa` page | No source text inspected |
| 6 | Jamestown was founded in 1607 | NPS Jamestown page | No source text inspected |
| 7 | The Jamestown General Assembly met in 1619 | Encyclopedia Virginia root | No source text inspected |
| 8 | Africans were brought to Virginia in 1619 | Encyclopedia Virginia entry | No source text inspected |
| 9 | The Mayflower Compact was created in 1620 | NARA milestone page | No source text inspected |
| 10 | Roger Williams founded Providence in 1636 | Rhode Island government root | No source text inspected |
| 11 | The Pequot War occurred in 1637 | NPS `/peop/` URL | No source text inspected |
| 12 | Maryland passed a 1649 toleration act | Maryland State Archives document page | No source text inspected |
| 13 | Bacon's Rebellion occurred in 1676 | Encyclopedia Virginia entry | No source text inspected |
| 14 | Pennsylvania received its charter in 1682 | Pennsylvania archive landing page | No source text inspected |
| 15 | The Salem witch trials occurred in 1692 | Library of Congress collection page | No source text inspected |
| 16 | Georgia was founded in 1733 | Georgia Encyclopedia entry | No source text inspected |
| 17 | French and Indian War began in 1754 | Library of Congress collection page | No source text inspected |
| 18 | A Proclamation Line was established in 1763 | NARA proclamation page | No source text inspected |
| 19 | The Stamp Act was enacted in 1765 | Avalon transcript page | No source text inspected |
| 20 | The Boston Massacre occurred in 1770 | NPS page | No source text inspected |
| 21 | The Boston Tea Party occurred in 1773 | NPS page | No source text inspected |
| 22 | The First Continental Congress met in 1774 | Library of Congress collection page | No source text inspected |
| 23 | Lexington and Concord were armed in 1775 | NPS `mima` page | No source text inspected |
| 24 | The Second Continental Congress organized in 1775 | Library of Congress collection page | No source text inspected |
| 25 | The Declaration of Independence was adopted in 1776 | NARA transcript | No source text inspected |
| 26 | The Battle of Saratoga occurred in 1777 | NPS Saratoga page | No source text inspected |
| 27 | The Treaty of Alliance with France was made in 1778 | Avalon treaty page | No source text inspected |
| 28 | The Articles of Confederation became effective in 1781 | NARA document page | No source text inspected |
| 29 | The siege of Yorktown occurred in 1781 | NPS Yorktown page | No source text inspected |
| 30 | The Treaty of Paris was signed in 1783 | Avalon treaty page | No source text inspected |
| 31 | The Constitutional Convention met in 1787 | NARA Constitution transcript | No source text inspected |
| 32 | The Federalist Papers began in 1787–1788 | Library of Congress guide | No source text inspected |
| 33 | The Constitution was ratified beginning in 1788 | NARA ratification process page | No source text inspected |
| 34 | The Judiciary Act was enacted in 1789 | Library of Congress collection root | No source text inspected |
| 35 | The Bill of Rights was ratified in 1791 | NARA transcript | No source text inspected |
| 36 | The Whiskey Rebellion occurred in 1794 | Mount Vernon article | No source text inspected |
| 37 | Jay negotiated the 1795 treaty | Avalon treaty page | No source text inspected |
| 38 | The Alien and Sedition Acts were enacted in 1798 | NARA milestone page | No source text inspected |
| 39 | `Marbury v. Madison` was decided in 1803 | Library of Congress Supreme Court text | No source text inspected |
| 40 | The Louisiana Purchase occurred in 1803 | NARA treaty page | No source text inspected |
| 41 | Lewis and Clark began in 1804 | Library of Congress collection | No source text inspected |
| 42 | The War of 1812 began in 1812 | NPS subject page | No source text inspected |
| 43 | The Treaty of Ghent ended major fighting in 1814 | Avalon treaty page | No source text inspected |
| 44 | `McCulloch v. Maryland` was decided in 1819 | Library of Congress Supreme Court text | No source text inspected |
| 45 | The Missouri Compromise was enacted in 1820 | Library of Congress page | No source text inspected |
| 46 | Monroe announced the Monroe Doctrine in 1823 | Avalon text | No source text inspected |
| 47 | Congress passed the Indian Removal Act in 1830 | Library of Congress source page | No source text inspected |
| 48 | Nat Turner's rebellion occurred in 1831 | Encyclopedia Virginia entry | No source text inspected |
| 49 | Trail of Tears removals occurred in 1838 | NPS Trail of Tears page | No source text inspected |
| 50 | Texas was annexed in 1845 | NARA joint-resolution page | No source text inspected |

**Result:** 50 claims sampled, 0 claims independently verified, 50 claims unsupported by inspected source evidence.

## Generic content and unsupported assertions

The project contains substantial broad prose, but much of it is unsourced narrative rather than citation-backed historical analysis.

Examples of generic or weakly supported content:

- “The Constitution... limiting immediate popular power” is an interpretation but has no nearby footnote.
- “The Civil War began as a contest over secession and Union preservation” is an interpretive synthesis with no source citations on the page.
- “The 1920s combined mass consumption and cultural change with exclusionary immigration law” has no page-level evidence chain.
- “New Deal programs reduced suffering” is a broad evaluative claim without a source, measure, or population.
- “The 2008 financial crisis reduced household wealth” is attached to no Federal Reserve or Census evidence on the rendered page.
- The thematic cards present summaries but not close citations or quoted evidence.

The prose is not automatically false, but it is not independently sourced in the final file.

## Quantitative claims not independently verified

The following quantitative details need exact-document verification:

- Around 250 Lakota people killed at Wounded Knee
- 168 people killed in Oklahoma City
- 52 American hostages held during the Iran hostage crisis
- Approximately 1,800-plus deaths from Hurricane Katrina
- 20 million people participating in the first Earth Day
- 168? and the other numeric counts in timeline entries
- 306 Electoral College votes for Biden in 2020
- Nearly 3,000 people killed on September 11
- 1,800? and population or casualty numbers elsewhere

No value in this list was verified against an inspected source. Several may be broadly accepted, but that is different from source inspection.

## Historical figure database quality

The 140-record database has complete 11-field arrays in every entry. That prevents superficial missing-field checks, but it does not prove research quality.

Strengths:

- Every record includes dates, period, affiliation, role, accomplishment, controversy, significance, location/context, and event.
- The database contains meaningful names across politics, civil rights, science, culture, labor, military, and business.
- It is much more structurally complete than a name-only list.

Weaknesses:

- No figure-specific source field exists; it is not possible to tell which source supports each achievement or controversy.
- Several entries are short and generalized.
- Birth and death dates are sometimes approximate or use `c.` and blank present-day values.
- Controversy fields can be formulaic rather than source-specific.
- There is no citation for family, military, scientific, or biographical claims.
- `Pocahontas`, `Squanto`, and Metacom entries remain especially dependent on Indigenous-source sensitivity and interpretive caution.
- Cultural and business entries are not uniformly relevant to national historical causation.

## Timeline database quality

The 150 timeline entries have complete 10-field arrays. Each entry includes date, title, period, category, location, people, consequence, interpretation/caveat, source label, and URL.

Strengths:

- Good chronological span and event diversity.
- Filters for century, period, and category are implemented.
- Consequences and caveats are included rather than only dates and titles.

Weaknesses:

- Source labels are not bibliographic citations.
- Several entries link to landing pages instead of exact evidence.
- Exact facts are not quoted or page-located.
- Event descriptions do not include source quality or competing scholarly citations.
- The database is locally rich but not independently verifiable as researched.

## Missing historical coverage

The project does not meet several requested targets with independent evidence or specialized detail:

1. **Every U.S. president is not documented.** Missing from the figure database include Martin Van Buren, William Henry Harrison, John Tyler, James K. Polk, Zachary Taylor, Millard Fillmore, Franklin Pierce, James Buchanan, James A. Garfield, Chester A. Arthur, Grover Cleveland, Benjamin Harrison, William McKinley, William Howard Taft, Gerald Ford, Jimmy Carter, and possibly others depending on individual-term presentation.
2. **No direct complete bibliography exists.** The 171 source list is mostly a URL inventory, not a 171-citation source audit.
3. **No 300 verified facts are documented.** The data has many factual claims, but 0 have an inspected supporting source.
4. **Primary sources are named but not analyzed page by page.**
5. **Indigenous coverage is highly compressed** relative to the hundreds of nations and regional differences required.
6. **Religious history, education, media, transportation, science, and culture** receive thematic paragraphs but little event or institutional depth.
7. **Every constitutional amendment** is not individually synthesized; only selected amendments have substantial entries.
8. **Major Supreme Court decisions** are not covered at the requested serious-reference depth.
9. **Military conflicts** lack detailed campaigns, casualty records, strategy, alternatives, and competing interpretations.
10. **Economic history** lacks close statistical and primary-source evidence.
11. **Immigration history** lacks sustained port, law, labor, and community analysis.
12. **Contemporary 2025–2026 coverage** is not backed by official 2026 records in the audit.
13. **Exact source access, page names, publication dates, authorship, and quotations** are absent.

## Missing or invalid project documentation

The prior `REPORT.md` reports 171 “source references” but acknowledges that no live access occurred. Its claim that 171 entries are a source inventory is accurate; it should not be read as 171 sources accessed.

The prior `REPORT.md` does not provide:

- A per-URL HTTP result.
- A unique-domain count.
- A publisher count based on inspected sources.
- A primary/secondary split verified from actual documents.
- Exact quotations or page evidence.
- 50 claim-to-source verification records.

## Final audit verdict

**Research happened locally at the drafting level but was not independently verified through external source access.**

The URL inventory and data structures are real repository artifacts, and the narrative contains many plausible and broadly established historical subjects. However:

- No source content was inspected.
- No claim was independently verified.
- No citation is known to support a claim beyond the author's assertion.
- The project should not currently be represented as having completed 150 sources or 300 verified facts.
- The 171-item URL list is not a source-access log.
- The “150” timeline entries are structured entries, not 150 independently verified sources or 150 independently researched facts.
- The 140 figure records are complete in structure, but substantive source support is absent.


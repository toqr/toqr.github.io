window.US_ADMINISTRATIONS = [
["washington","1789-04-30","1797-03-04"],["adams","1797-03-04","1801-03-04"],
["jefferson","1801-03-04","1809-03-04"],["madison","1809-03-04","1817-03-04"],
["monroe","1817-03-04","1825-03-04"],["jqadams","1825-03-04","1829-03-04"],
["jackson","1829-03-04","1837-03-04"],["vanburen","1837-03-04","1841-03-04"],
["harrison","1841-03-04","1841-04-04"],["tyler","1841-04-04","1845-03-04"],
["polk","1845-03-04","1849-03-04"],["taylor","1849-03-04","1850-07-09"],
["fillmore","1850-07-09","1853-03-04"],["pierce","1853-03-04","1857-03-04"],
["buchanan","1857-03-04","1861-03-04"],["lincoln","1861-03-04","1865-04-15"],
["ajohnson","1865-04-15","1869-03-04"],["grant","1869-03-04","1877-03-04"],
["hayes","1877-03-04","1881-03-04"],["garfield","1881-03-04","1881-09-19"],
["arthur","1881-09-19","1885-03-04"],["cleveland","1885-03-04","1889-03-04"],
["bharrison","1889-03-04","1893-03-04"],["cleveland","1893-03-04","1897-03-04"],
["mckinley","1897-03-04","1901-09-14"],["troosevelt","1901-09-14","1909-03-04"],
["taft","1909-03-04","1913-03-04"],["wilson","1913-03-04","1921-03-04"],
["harding","1921-03-04","1923-08-02"],["coolidge","1923-08-02","1929-03-04"],
["hoover","1929-03-04","1933-03-04"],["fdr","1933-03-04","1945-04-12"],
["truman","1945-04-12","1953-01-20"],["eisenhower","1953-01-20","1961-01-20"],
["kennedy","1961-01-20","1963-11-22"],["lbj","1963-11-22","1969-01-20"],
["nixon","1969-01-20","1974-08-09"],["ford","1974-08-09","1977-01-20"],
["carter","1977-01-20","1981-01-20"],["reagan","1981-01-20","1989-01-20"],
["ghwbush","1989-01-20","1993-01-20"],["clinton","1993-01-20","2001-01-20"],
["gwbush","2001-01-20","2009-01-20"],["obama","2009-01-20","2017-01-20"],
["trump","2017-01-20","2021-01-20"],["biden","2021-01-20","2025-01-20"],
["trump","2025-01-20","present"]
].map(([presidentId,start,end],index) => {
  const president = window.US_PRESIDENTS.find(item => item.id === presidentId);
  return {
    id:`${presidentId}-${start.slice(0,4)}`,
    presidentId,
    president:president.name,
    start,
    end,
    party:president.party,
    vicePresident:president.vicePresidents.join("; "),
    administrationNumber:index+1,
    status:end === "present" ? "ongoing" : "historical",
    verification:"Dates are a structured summary; verify against official inauguration and succession records."
  };
});

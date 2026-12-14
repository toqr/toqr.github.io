(function(){
  "use strict";
  const locations=(window.US_HISTORY_LOCATIONS||[]).map(r=>({
    id:r[0],name:r[1],lat:Number(r[2]),lon:Number(r[3]),state:r[4],period:r[5],explanation:r[6],
    events:(r[7]?r[7].split(",").filter(Boolean):[]),
    figures:(r[8]?r[8].split(",").filter(Boolean):[]),
    conflicts:(r[9]?r[9].split(",").filter(Boolean):[]),
    documents:(r[10]?r[10].split(",").filter(Boolean):[]),
    category:r[11]||"other"
  }));
  const boundaries=window.US_HISTORY_BOUNDARIES||[];
  const movements=window.US_HISTORY_MOVEMENTS||[];
  const events=window.US_HISTORY_EVENTS||[];
  const figures=window.US_HISTORY_FIGURES||[];
  const conflicts=window.US_HISTORY_CONFLICTS||[];
  const documents=window.US_HISTORY_DOCUMENTS||[];
  const legislation=window.US_HISTORY_LEGISLATION||[];

  const svg=document.getElementById("usMap");
  const viewport=document.getElementById("mapViewport");
  const markerLayer=document.getElementById("markerLayer");
  const boundariesLayer=document.getElementById("boundariesLayer");
  const movementsLayer=document.getElementById("movementsLayer");
  let zoomScale=1, panX=0, panY=0, drag=null;

  function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);}
  function project(lon,lat){
    const x=((lon+125)/61)*820+70;
    const y=((51-lat)/25)*500+24;
    return [Math.max(25,Math.min(935,x)),Math.max(20,Math.min(535,y))];
  }
  function setViewport(){viewport.setAttribute("transform",`translate(${panX} ${panY}) scale(${zoomScale})`);}
  function periodYear(period,year){
    const text=String(period||"");
    if(!text)return true;
    if(/Indigenous/.test(text))return year<1492||year<=1700;
    if(/Colonial/.test(text)&&year>=1492&&year<=1763)return true;
    if(/Revolution|Founding/.test(text)&&year>=1763&&year<=1789)return true;
    if(/Early Republic/.test(text)&&year>=1789&&year<=1828)return true;
    if(/Expansion|Gilded|Civil War|Reconstruction/.test(text)&&year>=1828&&year<=1877)return true;
    if(/Industrial|World Power|Progressive/.test(text)&&year>=1865&&year<=1941)return true;
    if(/World War II/.test(text)&&year>=1939&&year<=1945)return true;
    if(/Cold War/.test(text)&&year>=1945&&year<=1975)return true;
    if(/Modern|War on Terror|Great Recession|Contemporary/.test(text))return year>=1975;
    if(/Territorial expansion|Expansion/.test(text))return year>=1783&&year<=1898;
    if(/Gilded Age/.test(text))return year>=1870&&year<=1900;
    if(/Civil Rights/.test(text))return year>=1954&&year<=1975;
    if(/World War I|World Power|Interwar|Progressive/.test(text))return year>=1898&&year<=1941;
    if(/Immigration|Industrialization|Great Migration/.test(text))return year>=1800&&year<=2026;
    return true;
  }

  function populateControls(){
    const periods=[...new Set(locations.map(l=>l.period).filter(Boolean))].sort();
    const categories=[...new Set(locations.map(l=>l.category).filter(Boolean))].sort();
    const states=[...new Set(locations.map(l=>l.state).filter(Boolean))].sort();
    periods.forEach(v=>document.getElementById("periodFilter").add(new Option(v,v)));
    categories.forEach(v=>document.getElementById("categoryFilter").add(new Option(v,v)));
    states.forEach(v=>document.getElementById("stateFilter").add(new Option(v,v)));
    document.getElementById("layerControls").innerHTML=boundaries.map(b=>`<label><input type="checkbox" data-boundary="${esc(b.id)}"> ${esc(b.name)}</label>`).join("");
    document.getElementById("movementControls").innerHTML=movements.map(m=>`<label><input type="checkbox" data-movement="${esc(m.id)}"> ${esc(m.name)}</label>`).join("");
  }

  function filteredLocations(){
    const q=document.getElementById("atlasSearch").value.trim().toLowerCase();
    const period=document.getElementById("periodFilter").value;
    const category=document.getElementById("categoryFilter").value;
    const state=document.getElementById("stateFilter").value;
    const year=Number(document.getElementById("timeSlider").value);
    return locations.filter(l=>(!q||JSON.stringify(l).toLowerCase().includes(q))&&
      (!period||l.period===period)&&(!category||l.category===category)&&(!state||l.state===state)&&periodYear(l.period,year));
  }

  function cluster(items){
    const groups=[],radius=22;
    items.forEach(l=>{
      const [x,y]=project(l.lon,l.lat);
      let g=groups.find(v=>Math.hypot(v.x-x,v.y-y)<radius);
      if(g){g.items.push(l);g.x=(g.x*(g.items.length-1)+x)/g.items.length;g.y=(g.y*(g.items.length-1)+y)/g.items.length;}
      else groups.push({x,y,items:[l]});
    });
    return groups;
  }

  function renderMarkers(){
    const items=filteredLocations();
    const groups=cluster(items);
    markerLayer.innerHTML="";
    for(const g of groups){
      const marker=document.createElementNS("http://www.w3.org/2000/svg","g");
      marker.setAttribute("class","marker"+(g.items.length>1?" cluster":""));
      marker.setAttribute("transform",`translate(${g.x} ${g.y})`);
      marker.setAttribute("tabindex","0");
      marker.setAttribute("role","button");
      marker.setAttribute("aria-label",g.items.length>1?`${g.items.length} locations`:g.items[0].name);
      const circle=document.createElementNS("http://www.w3.org/2000/svg","circle");
      circle.setAttribute("r",g.items.length>1?13:8);
      marker.appendChild(circle);
      if(g.items.length>1){const text=document.createElementNS("http://www.w3.org/2000/svg","text");text.textContent=g.items.length;marker.appendChild(text);}
      const open=()=>g.items.length>1?renderClusterDetail(g.items):renderDetail(g.items[0]);
      marker.addEventListener("click",open);
      marker.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" ")open();});
      markerLayer.appendChild(marker);
    }
    document.getElementById("mapStatus").textContent=`${items.length} mapped locations · ${groups.length} marker groups`;
  }

  function recordLinks(location){
    const links=[];
    location.events.forEach(id=>{
      const ev=events.find(e=>e.id===id);
      links.push(`<a href="index.html#event-${esc(id)}">${esc(ev?ev.name:"Event "+id)}</a>`);
    });
    location.figures.forEach(name=>{
      links.push(`<a href="index.html#figures">${esc(name)}</a>`);
    });
    location.conflicts.forEach(id=>{
      links.push(`<a href="wars.html?conflict=${encodeURIComponent(id)}">${esc(conflicts.find(c=>c.id===id)?.name||"Conflict "+id)}</a>`);
    });
    location.documents.forEach(id=>{
      links.push(`<a href="index.html#documents">${esc(documents.find(d=>d.id===id)?.title||"Document "+id)}</a>`);
    });
    return [...new Set(links)];
  }

  function renderDetail(location){
    const links=recordLinks(location);
    document.getElementById("detailPanel").innerHTML=`<h2>${esc(location.name)}</h2>
      <p><strong>${esc(location.state)}</strong> · ${esc(location.period)} · ${esc(location.category)}</p>
      <p>${esc(location.explanation)}</p>
      <p><strong>Coordinates:</strong> ${location.lat.toFixed(4)}°, ${location.lon.toFixed(4)}° — approximate historical site coordinates where applicable.</p>
      ${links.length?`<p><strong>Linked encyclopedia records:</strong></p><div class="detail-links">${links.join("")}</div>`:"<p>No direct linked record is attached.</p>"}
    `;
  }
  function renderClusterDetail(items){
    document.getElementById("detailPanel").innerHTML=`<h2>${items.length} locations at this marker cluster</h2>
      <div class="detail-links">${items.map(l=>`<button type="button" class="atlas-cluster-link" data-location="${esc(l.id)}">${esc(l.name)}</button>`).join("")}</div>
      <p>Marker clustering combines nearby places at the current zoom level.</p>`;
    document.querySelectorAll(".atlas-cluster-link").forEach(b=>b.addEventListener("click",()=>{
      renderDetail(locations.find(l=>l.id===b.dataset.location));
    }));
  }

  function renderBoundaries(){
    boundariesLayer.innerHTML="";
    document.querySelectorAll("[data-boundary]").forEach(input=>{
      if(!input.checked)return;
      const boundary=boundaries.find(b=>b.id===input.dataset.boundary);
      (boundary.polygons||[]).forEach(poly=>{
        const pts=poly.map(([lon,lat])=>project(lon,lat).join(",")).join(" ");
        const polygon=document.createElementNS("http://www.w3.org/2000/svg","polygon");
        polygon.setAttribute("points",pts);polygon.setAttribute("fill",boundary.color);polygon.setAttribute("stroke",boundary.color);
        polygon.setAttribute("class","boundary");
        polygon.appendChild(createTitle(boundary.name+" — "+boundary.status));
        boundariesLayer.appendChild(polygon);
      });
    });
  }
  function createTitle(text){
    const title=document.createElementNS("http://www.w3.org/2000/svg","title");title.textContent=text;return title;
  }

  function renderMovements(){
    movementsLayer.innerHTML="";
    document.querySelectorAll("[data-movement]").forEach(input=>{
      if(!input.checked)return;
      const movement=movements.find(m=>m.id===input.dataset.movement);
      const path=document.createElementNS("http://www.w3.org/2000/svg","path");
      const d=movement.points.map((p,i)=>{const xy=project(p[0],p[1]);return (i?"L":"M")+xy[0]+" "+xy[1];}).join(" ");
      path.setAttribute("d",d);path.setAttribute("stroke",movement.color);path.setAttribute("class","movement");path.appendChild(createTitle(`${movement.name} — ${movement.sourceStatus}`));movementsLayer.appendChild(path);
      if(movement.arrow&&movement.points.length>1){
        const last=movement.points[movement.points.length-1],previous=movement.points[movement.points.length-2];
        const [x1,y1]=project(previous[0],previous[1]),[x2,y2]=project(last[0],last[1]);
        const angle=Math.atan2(y2-y1,x2-x1);
        const triangle=document.createElementNS("http://www.w3.org/2000/svg","polygon");
        triangle.setAttribute("points",`${x2},${y2} ${x2-10*Math.cos(angle-.5)},${y2-10*Math.sin(angle-.5)} ${x2-10*Math.cos(angle+.5)},${y2-10*Math.sin(angle+.5)}`);
        triangle.setAttribute("fill",movement.color);movementsLayer.appendChild(triangle);
      }
    });
  }

  function chips(target,items){
    target.innerHTML=items.map(v=>`<span class="viz-chip">${esc(v)}</span>`).join("");
  }
  function renderVisualizations(){
    chips(document.getElementById("territorialComparison"),["1783 Original limits","1803 Louisiana Purchase","1848 Mexican Cession","1867 Alaska","1898 overseas acquisitions"]);
    chips(document.getElementById("civilWarOverview"),["Fort Sumter","Gettysburg","Vicksburg","Antietam","Appomattox"]);
    chips(document.getElementById("infrastructureOverview"),["Omaha","Promontory Summit","Sacramento","Ellis Island","Los Angeles"]);
    chips(document.getElementById("battleOverview"),["Gettysburg","Vicksburg","Midway","Normandy","Okinawa"]);
    chips(document.getElementById("populationCenters"),["East / Northeast — 1790","Shifts west — 19th century","Sun Belt growth — 20th century"]);
    chips(document.getElementById("urbanizationOverview"),["Industrial Northeast","Postwar suburbs","Great Migration cities","Sun Belt metropolitan growth"]);
  }

  function zoom(factor,cx=480,cy=280){
    zoomScale=Math.max(1,Math.min(5,zoomScale*factor));
    if(zoomScale===1){panX=0;panY=0;}else{
      panX=cx-(cx-panX)*factor;panY=cy-(cy-panY)*factor;
    }
    setViewport();
  }
  svg.addEventListener("wheel",e=>{e.preventDefault();const rect=svg.getBoundingClientRect();zoom(e.deltaY<0?1.2:.8,(e.clientX-rect.left)/rect.width*960,(e.clientY-rect.top)/rect.height*560);},{passative:true});
  svg.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,panX,panY};svg.setPointerCapture(e.pointerId);});
  svg.addEventListener("pointermove",e=>{if(!drag)return;const rect=svg.getBoundingClientRect();panX=drag.panX+(e.clientX-drag.x)*960/rect.width;panY=drag.panY+(e.clientY-drag.y)*560/rect.height;setViewport();});
  svg.addEventListener("pointerup",()=>drag=null);
  svg.addEventListener("pointercancel",()=>drag=null);
  document.getElementById("zoomIn").addEventListener("click",()=>zoom(1.35));
  document.getElementById("zoomOut").addEventListener("click",()=>zoom(.75));
  document.getElementById("resetMap").addEventListener("click",()=>{zoomScale=1;panX=0;panY=0;setViewport();});

  ["atlasSearch","periodFilter","categoryFilter","stateFilter"].forEach(id=>document.getElementById(id).addEventListener("input",renderMarkers));
  ["periodFilter","categoryFilter","stateFilter"].forEach(id=>document.getElementById(id).addEventListener("change",renderMarkers));
  document.getElementById("layerControls").addEventListener("change",renderBoundaries);
  document.getElementById("movementControls").addEventListener("change",renderMovements);
  document.getElementById("timeSlider").addEventListener("input",e=>{
    document.getElementById("yearLabel").textContent=e.target.value;
    renderMarkers();
  });

  populateControls();
  renderMarkers();
  renderBoundaries();
  renderMovements();
  renderVisualizations();
  const requestedLocation = new URLSearchParams(location.search).get("location");
  if(requestedLocation){
    const target=locations.find(item=>item.id===requestedLocation);
    if(target){
      const yearForPeriod=period=>/Colonial/.test(period)?1700:
        /Revolution|Founding/.test(period)?1776:
        /Early Republic/.test(period)?1800:
        /Civil War/.test(period)?1863:
        /World War I/.test(period)?1917:
        /World War II/.test(period)?1943:
        /Cold War/.test(period)?1965:
        /Civil Rights/.test(period)?1964:
        /Immigration|Industrialization|Expansion|Gilded/.test(period)?1880:2026;
      const year=yearForPeriod(target.period);
      document.getElementById("timeSlider").value=year;
      document.getElementById("yearLabel").textContent=String(year);
      document.getElementById("atlasSearch").value=target.name;
      renderMarkers();
      renderDetail(target);
    }
  }
})();

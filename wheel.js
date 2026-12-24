/* Cadran de l’accueil : Round au centre, trois boutons courbes autour.
   Le dessin tient dans un carré de 360 ; les angles partent de midi, dans le sens des aiguilles. */
function homeWheel({$,esc,glyph,keys,info,open,launch}){
const C=180,OUT=177,IN=101,MID=(OUT+IN)/2,HALF=5,CORNER=12,ICON=25,SPACE=10,ROOM=196;
const SLOTS=[300,60,180]; // à gauche, à droite, en bas
const root=$('#wheel'),rad=a=>a*Math.PI/180,deg=a=>a*180/Math.PI;
const at=(a,r)=>[C+r*Math.sin(rad(a)),C-r*Math.cos(rad(a))].map(n=>n.toFixed(2)).join(' ');

/* Secteur aux angles arrondis, séparé de ses voisins par un écart constant. */
function sector(a,b){
  const inset=HALF+CORNER,turn=r=>deg(Math.asin(inset/r));
  const edge=r=>{const l=Math.sqrt(r*r-inset*inset);return [deg(Math.atan2(HALF,l)),Math.hypot(HALF,l)]};
  const o=turn(OUT-CORNER),i=turn(IN+CORNER),[oa,or]=edge(OUT-CORNER),[ia,ir]=edge(IN+CORNER),c=`A${CORNER} ${CORNER} 0 0 1 `;
  return `M${at(a+o,OUT)}A${OUT} ${OUT} 0 0 1 ${at(b-o,OUT)}${c}${at(b-oa,or)}L${at(b-ia,ir)}${c}${at(b-i,IN)}A${IN} ${IN} 0 0 0 ${at(a+i,IN)}${c}${at(a+ia,ir)}L${at(a+oa,or)}${c}${at(a+o,OUT)}Z`;
}
/* Taille du texte : on réduit un peu, puis on coupe les noms trop longs. */
const pen=document.createElement('canvas').getContext('2d');
function fit(text){
  const family=getComputedStyle(root).fontFamily;
  const width=(t,s)=>{pen.font=`600 ${s}px ${family}`;return pen.measureText(t).width+t.length*.3};
  let size=19;while(size>15&&width(text,size)>ROOM)size--;
  if(width(text,size)>ROOM){while(text.length>3&&width(text+'…',size)>ROOM)text=text.slice(0,-1).trimEnd();text+='…'}
  return {text,size,width:width(text,size)};
}
function segment(key,slot){
  const {label,icon,name}=info(key),t=fit(label),mid=SLOTS[slot],low=mid===180,dir=low?-1:1;
  /* en bas, le texte suit la courbe dans l’autre sens pour rester à l’endroit */
  const base=MID-dir*t.size*.35,ia=deg(ICON/MID),ta=deg(t.width/base),total=ia+deg(SPACE/MID)+ta;
  const iconAt=mid-dir*(total-ia)/2,textAt=mid+dir*(total-ta)/2;
  /* la courbe du texte reste hors du bouton : elle agrandirait sa zone jusque sous Round */
  return `<path id="wArc${slot}" fill="none" pointer-events="none" d="M${at(textAt-dir*85,base)}A${base} ${base} 0 0 ${low?0:1} ${at(textAt+dir*85,base)}"/>
  <g class="wBtn" role="button" tabindex="0" data-key="${esc(key)}" aria-label="${esc(name)}"${key==='tabata'?' aria-expanded="false" aria-controls="quickPanel"':''}>
    <path class="wShape" d="${sector(mid-60,mid+60)}"/>
    <g class="wIcon" transform="translate(${at(iconAt,MID)}) rotate(${(iconAt+(low?180:0)).toFixed(2)}) translate(${-ICON/2} ${-ICON/2})">${glyph(icon).replace('<svg ',`<svg width="${ICON}" height="${ICON}" `)}</g>
    <text class="wText" font-size="${t.size}"><textPath href="#wArc${slot}" startOffset="50%" text-anchor="middle">${esc(t.text)}</textPath></text></g>`;
}
const stop=(offset,color)=>`<stop offset="${offset}" style="stop-color:var(${color})"/>`;
root.innerHTML=`<svg viewBox="0 0 360 360"><defs>
    <linearGradient id="wFill" gradientUnits="userSpaceOnUse" x1="110" y1="0" x2="250" y2="360">${stop(0,'--wTop')}${stop(1,'--wLow')}</linearGradient>
    <linearGradient id="wEdge" gradientUnits="userSpaceOnUse" x1="110" y1="0" x2="250" y2="360">${stop(0,'--wEdge1')}${stop(1,'--wEdge2')}</linearGradient>
    <linearGradient id="wHub" x1=".2" y1="0" x2=".8" y2="1">${stop(0,'--wHub1')}${stop(.55,'--wHub2')}${stop(1,'--wHub3')}</linearGradient>
    <radialGradient id="wGlow"><stop offset=".55" style="stop-color:var(--wHub2);stop-opacity:.34"/><stop offset="1" style="stop-color:var(--wHub2);stop-opacity:0"/></radialGradient>
  </defs><circle class="wGlow" cx="180" cy="180" r="142"/><g id="wSlots"></g>
  <circle id="wPips" cx="180" cy="180" r="91" transform="rotate(-90 180 180)"/>
  <g id="roundGo" class="wBtn wHub" role="button" tabindex="0" aria-label="Round : régler et démarrer" aria-expanded="false" aria-controls="roundPanel">
    <circle class="wShape" cx="180" cy="180" r="80"/><text class="wRound" x="180" y="187" text-anchor="middle">ROUND</text>
    <path class="wPlay" d="M173.5 202.6v15.8a2 2 0 0 0 3 1.7l13.4-7.9a2 2 0 0 0 0-3.4l-13.4-7.9a2 2 0 0 0-3 1.7z"/></g></svg>`;

let drawn='';
function draw(force){
  const now=JSON.stringify([keys().map(info),document.documentElement.dataset.th]);
  if(now!==drawn||force===true){drawn=now;$('#wSlots').innerHTML=keys().map(segment).join('')}
  sync();
}
/* le bouton d’un panneau ouvert reste allumé */
function sync(){
  for(const b of root.querySelectorAll('[aria-controls]'))b.setAttribute('aria-expanded',String(!$('#'+b.getAttribute('aria-controls')).hidden));
}
/* anneau autour de Round : un trait par round réglé */
function rounds(n){
  const around=2*Math.PI*91,cut=n>1&&n<=30?10:0;
  $('#wPips').setAttribute('stroke-dasharray',cut?`${(around/n-cut).toFixed(2)} ${cut}`:'none');
  $('#wPips').setAttribute('stroke-dashoffset',String(-cut/2));
}
root.addEventListener('click',e=>{
  const b=e.target.closest('.wBtn');
  if(b)b.id==='roundGo'?open('roundPanel'):launch(b.dataset.key);
});
root.addEventListener('keydown',e=>{
  const b=e.target.closest('.wBtn');
  if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();b.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
});
/* les largeurs dépendent de la police : on redessine quand elle arrive */
document.fonts?.addEventListener?.('loadingdone',()=>draw(true));
root.classList.add('wIntro');setTimeout(()=>root.classList.remove('wIntro'),1200);
return {draw,sync,rounds};
}

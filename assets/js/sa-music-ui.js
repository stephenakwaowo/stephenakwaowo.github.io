/* SA Music — modern interface, independent of historical hardware */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const root = $('.sa-music-device');
  const engine = window.SA_MUSIC_ENGINE;
  const tracks = window.SA_MUSIC || [];
  if (!root || !engine || !tracks.length) return;
  let state = engine.getState();
  let filter = 'all', query = '', lastIndex = -1, seeking = false;
  const eras = [['all','All eras'],['70','70s'],['80','80s'],['90','90s'],['y2k','Y2K'],['00','00s'],['10','10s'],['20','20s']];
  const eraOf = t => t.era === 'Y2K' ? 'y2k' : t.year < 1980 ? '70' : t.year < 1990 ? '80' : t.year < 1999 ? '90' : t.year < 2005 ? 'y2k' : t.year < 2010 ? '00' : t.year < 2020 ? '10' : '20';
  const time = s => {const n=Math.max(0,Math.floor(Number(s)||0));return `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;};
  const set = (id,v) => {const el=$(id);if(el.textContent!==String(v))el.textContent=v;};
  const seek = $('#sa-music-seek'), list = $('#sa-music-library');
  const status = document.createElement('p');
  status.className = 'sa-music-status';
  status.setAttribute('role','status');
  $('.sa-music-controls').after(status);

  function highlightCurrent(){
    const old = list.querySelector('.is-current');
    if(old){
      old.classList.remove('is-current');
      old.removeAttribute('aria-current');
      old.firstElementChild.textContent=String(Number(old.dataset.index)+1);
    }
    const current=list.querySelector(`[data-index="${state.index}"]`);
    if(current){
      current.classList.add('is-current');
      current.setAttribute('aria-current','true');
      current.firstElementChild.textContent='♫';
    }
  }
  function renderLibrary(){
    const terms=query.split(/\s+/).filter(Boolean);
    const matches=tracks.map((t,i)=>({t,i})).filter(({t})=>(filter==='all'||eraOf(t)===filter)&&terms.every(term=>[t.title,t.artist,t.album,t.year].join(' ').toLowerCase().includes(term)));
    matches.sort((a, b) =>
  a.t.title.localeCompare(b.t.title, 'en', {
    sensitivity: 'base',
    numeric: true
  }) || a.t.artist.localeCompare(b.t.artist)
);
    set('#sa-music-count',`${matches.length} tracks`);
    const fragment=document.createDocumentFragment();
    for(const {t,i} of matches){
      const b=document.createElement('button');b.type='button';b.className='sa-music-row';b.dataset.index=i;
      const number=document.createElement('span');number.textContent=String(i+1);
      const info=document.createElement('div'), title=document.createElement('strong'), artist=document.createElement('small'), year=document.createElement('small');
      title.textContent=t.title;artist.textContent=t.artist;year.textContent=t.year;info.append(title,artist);b.append(number,info,year);
      b.addEventListener('click',()=>engine.selectTrack(i));fragment.append(b);
    }
    if(!matches.length){const p=document.createElement('p');p.className='sa-music-empty';p.textContent='No songs in this selection yet.';fragment.append(p);}
    list.replaceChildren(fragment);
    list.scrollTop=0;
    highlightCurrent();
  }
  function renderState(){
    const t=state.track||tracks[0];
    set('#sa-music-title',t.title);set('#sa-music-artist',t.artist);set('#sa-music-album',[t.album,t.year].filter(Boolean).join(' · '));
    if(lastIndex!==state.index){
      const art=$('#sa-music-art');art.hidden=true;art.src=`https://i.ytimg.com/vi/${encodeURIComponent(t.youtubeId)}/hqdefault.jpg`;lastIndex=state.index;
      highlightCurrent();
    }
    const playing=state.state==='playing'||state.state==='buffering';
    set('#sa-music-toggle',playing?'Ⅱ':'▶');$('#sa-music-toggle').setAttribute('aria-label',playing?'Pause':'Play');
    for(const mode of ['shuffle','repeat']) $('#sa-music-'+mode).setAttribute('aria-pressed',String(Boolean(state[mode])));
    const message=['loading','buffering','error','ready'].includes(state.state)?($('#music-test-status')?.textContent||''):'';
    if(status.textContent!==message)status.textContent=message;
    set('#sa-music-elapsed',time(state.elapsed));set('#sa-music-duration',time(state.duration));
    seek.disabled=!(state.duration>0)||typeof engine.seek!=='function';
    if(!seeking)seek.value=state.duration>0?Math.min(100,100*state.elapsed/state.duration):0;
  }
  $('#sa-music-art').addEventListener('load',e=>e.currentTarget.hidden=false);
  $('#sa-music-art').addEventListener('error',e=>e.currentTarget.hidden=true);
  for(const [key,label] of eras){const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',String(key===filter));b.addEventListener('click',()=>{filter=key;for(const x of b.parentNode.children)x.setAttribute('aria-pressed',String(x===b));renderLibrary();});$('.sa-music-filters').append(b);}
  $('#sa-music-search').addEventListener('input',e=>{query=e.target.value.trim().toLowerCase();renderLibrary();});
  $('#sa-music-toggle').addEventListener('click',()=>{if(['playing','buffering'].includes(state.state))engine.pause();else engine.play();});
  $('#sa-music-prev').addEventListener('click',()=>engine.previous());$('#sa-music-next').addEventListener('click',()=>engine.next());
  for(const mode of ['shuffle','repeat']){const b=$(`#sa-music-${mode}`);b.disabled=typeof engine.setMode!=='function';b.addEventListener('click',()=>engine.setMode(mode,!state[mode]));}
  seek.addEventListener('input',()=>{seeking=true;set('#sa-music-elapsed',time(Number(seek.value)/100*state.duration));});
  seek.addEventListener('change',()=>{engine.seek?.(Number(seek.value)/100*state.duration);seeking=false;});
  seek.addEventListener('blur',()=>{seeking=false;});
  document.addEventListener('sa-music-state',e=>{state=e.detail;renderState();});
  renderLibrary();
  renderState();
})();

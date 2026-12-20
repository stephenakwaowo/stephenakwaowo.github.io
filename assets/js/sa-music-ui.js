/* SA Music — editorial interface v2: expanded Now Playing and lazy artwork. */
(() => {
  'use strict';
  const root = document.querySelector('.sa-music-device');
  const engine = window.SA_MUSIC_ENGINE, tracks = window.SA_MUSIC || [];
  if (!root || !engine || !tracks.length || root.dataset.editorialReady) return;
  root.dataset.editorialReady = 'true';
  const $ = s => root.querySelector(s);
  const shell = $('.sa-music-shell'), list = $('#sa-music-library');
  const panel = root.closest('.jukebox-panel');
  const active = () => !panel || panel.dataset.musicSkin === 'streaming';
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };
  const set = (s,v) => { const el=$(s); if(el.textContent!==String(v)) el.textContent=v; };
  const button = (cls,label,fn) => { const b=make('button',cls,label); b.type='button'; b.addEventListener('click',fn); return b; };
  const seek=$('#sa-music-seek'), art=$('#sa-music-art');
  let expanded=false;
  let state=engine.getState(), filter='all', query='', view='songs', group=null, seeking=false, lastIndex=-1;
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const lead=s=>String(s||'').split(/\s+(?:feat\.?|ft\.?|featuring)\s+/i)[0].trim();
  const albumKey=t=>norm(t.album).replace(/ /g,'')+'|'+norm(lead(t.artist)).replace(/ /g,'');
  const time=s=>{const n=Math.max(0,Math.floor(Number(s)||0));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');};
  const cmp=(a,b)=>String(a||'').localeCompare(String(b||''),'en',{sensitivity:'base',numeric:true});
  const eraOf=t=>t.era==='Y2K'?'y2k':t.year<1980?'70':t.year<1990?'80':t.year<1999?'90':t.year<2005?'y2k':t.year<2010?'00':t.year<2020?'10':'20';
  const indexed=tracks.map((t,i)=>({t,i,text:norm([t.title,t.artist,t.album,t.year].join(' '))})).sort((a,b)=>cmp(a.t.title,b.t.title)||cmp(a.t.artist,b.t.artist));
  const eras=[['all','All eras'],['70','70s'],['80','80s'],['90','90s'],['y2k','Y2K'],['00','00s'],['10','10s'],['20','20s']];

  // Recompose only the modern device. Keep IDs, engine, HTML and YouTube station intact.
  const header=$('.sa-music-header');
  header.replaceChildren(make('strong','sa-editorial-brand','SA music.'),make('small','','PERSONAL LIBRARY'));
  const feature=$('.sa-music-feature');
  art.alt=''; art.removeAttribute('src');
  const fallback=art.parentElement.querySelector('span'); fallback.textContent='♪';
  const meta=$('.sa-music-meta');
  meta.firstElementChild.textContent='NOW PLAYING';
  const controls=$('.sa-music-controls'), times=$('.sa-music-times');
  const status=make('p','sa-music-status'); status.setAttribute('role','status');
  const libraryHead=$('.sa-music-library-head'); libraryHead.querySelector('strong').textContent='Library';
  const tabs=make('div','sa-editorial-tabs'); tabs.setAttribute('role','group'); tabs.setAttribute('aria-label','Browse music by');
  const tabButtons=new Map();
  for(const [key,label] of [['songs','Songs'],['artists','Artists'],['albums','Albums']]){
    const b=button('',label,()=>{view=key;group=null;renderLibrary();});
    tabButtons.set(key,b);tabs.append(b);
  }
  const crumb=make('div','sa-editorial-crumb'); crumb.hidden=true;
  const back=button('','‹ Back',()=>{group=null;renderLibrary();});
  const groupLabel=make('strong');crumb.append(back,groupLabel);
  const footer=make('div','sa-editorial-player');
  const footerTitle=button('sa-editorial-playing','',()=>setExpanded(true));
  footerTitle.setAttribute('aria-expanded','false');
  footerTitle.title='Expand Now Playing';
  const mini=make('span','sa-editorial-mini'); mini.setAttribute('aria-hidden','true');
  const miniText=make('div');const miniTitle=make('strong'),miniArtist=make('small');miniText.append(miniTitle,miniArtist);
  footerTitle.append(mini,miniText,make('span','sa-editorial-expand-icon','⌃'));
  const transport=make('div','sa-editorial-transport');
  transport.append(footerTitle,controls);
  footer.append(transport,seek,times,status);
  const close=button('sa-editorial-close','‹ Library',()=>setExpanded(false));
  close.hidden=true;header.append(close);
  shell.append(header,feature,libraryHead,tabs,$('#sa-music-search'),$('.sa-music-filters'),crumb,list,footer);
  function setExpanded(open,quiet=false){
    if(expanded===open)return;
    expanded=open;
    shell.classList.toggle('sa-expanded',open);
    footerTitle.setAttribute('aria-expanded',String(open));
    close.hidden=!open;
    if(open){
      observer?.disconnect();queue=[];
      if(!quiet){
        close.focus({preventScroll:true});
        // Keep the native YouTube station below the card, never cover it with a modal.
        shell.scrollIntoView({block:'start',behavior:'auto'});
      }
    }else{
      if(active())observeRows();
      if(!quiet){footerTitle.focus({preventScroll:true});footerTitle.scrollIntoView({block:'nearest',behavior:'auto'});}
    }
  }
  shell.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded){e.preventDefault();setExpanded(false);}});
  list.setAttribute('aria-label','Music library');
  list.tabIndex=0;
  const icons={
    shuffle:'<path d="M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 4-3 5-5m3-4c1-2 3-3 4-3h3m-4-4 4 4-4 4"/>',
    prev:'<path d="M6 5v14M19 5 8 12l11 7z" fill="currentColor"/>',
    next:'<path d="M18 5v14M5 5l11 7-11 7z" fill="currentColor"/>',
    play:'<path d="m8 4 13 8-13 8z" fill="currentColor" stroke="none"/>',
    pause:'<path d="M8 5v14M16 5v14" stroke-width="3.5"/>',
    repeat:'<path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3"/>'
  };
  function icon(el,key){if(el.dataset.icon===key)return;el.dataset.icon=key;el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>';}
  for(const k of ['shuffle','prev','next','repeat'])icon($('#sa-music-'+k),k);

  // Real album art only: share the Nano's verified cache; lazily resolve visible albums.
  // No API key, no bulk catalog scan, no fake covers / YouTube thumbnails.
  const cacheKey='sa_nano_cover_cache_v2', coverCache=new Map(), failed=new Set(), pending=new Map();
  const validURL=u=>typeof u==='string'&&/^https:\/\/coverartarchive\.org\/(release|release-group)\/[a-f0-9-]{36}\/front-250$/i.test(u);
  function refreshCache(){try{for(const [k,u] of Object.entries(JSON.parse(localStorage.getItem(cacheKey)||'{}')))if(validURL(u))coverCache.set(k,u);}catch(_){}}
  refreshCache();
  function remember(key,url){refreshCache();coverCache.set(key,url);try{localStorage.setItem(cacheKey,JSON.stringify(Object.fromEntries([...coverCache].slice(-1000))));}catch(_){}}
  const coverURL=(type,id)=>/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id||'')?'https://coverartarchive.org/'+type+'/'+id+'/front-250':'';
  const quote=s=>'"'+String(s).replace(/["\\]/g,'\\$&')+'"';
  const equal=(a,b)=>!!norm(a)&&norm(a)===norm(b);
  const artistMatches=(credits,artist)=>(credits||[]).some(c=>[c.name,c.artist?.name,c.artist?.['sort-name']].some(n=>equal(n,artist)))||equal((credits||[]).map(c=>(c.name||c.artist?.name||'')+(c.joinphrase||'')).join(''),artist);
  let nextRequest=0, serial=Promise.resolve();
  const recentMiss=new Map();
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  async function search(type,q){
    await wait(Math.max(0,nextRequest-Date.now())); if(!active())return [];
    nextRequest=Date.now()+1250;
    const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),6500);
    try{const r=await fetch('https://musicbrainz.org/ws/2/'+type+'/?fmt=json&limit=8&query='+encodeURIComponent(q),{signal:controller.signal});if(r.status===429||r.status===503)nextRequest=Math.max(nextRequest,Date.now()+15000);if(!r.ok)return [];const data=await r.json();return data[type==='release-group'?'release-groups':'releases']||[];}
    catch(_){return [];}finally{clearTimeout(timer);}
  }
  function probe(url){return new Promise(resolve=>{const im=new Image();const done=ok=>{clearTimeout(timer);im.onload=im.onerror=null;resolve(ok);};const timer=setTimeout(()=>done(false),4000);im.onload=()=>done(true);im.onerror=()=>done(false);im.src=url;});}
  function requestCover(t,priority=false){
    const key=albumKey(t); refreshCache();
    if(coverCache.has(key)&&!failed.has(coverCache.get(key)))return Promise.resolve(coverCache.get(key));
    if(!active()||!t.album||!lead(t.artist)||['unknown','unknown album','na','n a'].includes(norm(t.album)))return Promise.resolve('');
    if(pending.has(key)){const p=pending.get(key);return priority?p.then(url=>url||((active()&&albumKey(state.track||tracks[0])===key)?requestCover(t,true):'')):p;}
    if(!priority&&(recentMiss.get(key)||0)>Date.now())return Promise.resolve('');
    const job=serial.catch(()=>{}).then(async()=>{
      if(!active()||(priority&&albumKey(state.track||tracks[0])!==key)||(!priority&&expanded))return '';
      const artist=lead(t.artist),album=t.album;
      const groups=await search('release-group','releasegroup:'+quote(album)+' AND artist:'+quote(artist));
      let urls=groups.filter(g=>equal(g.title,album)&&artistMatches(g['artist-credit'],artist)).slice(0,2).map(g=>coverURL('release-group',g.id));
      for(const url of urls.filter(Boolean))if(await probe(url)){remember(key,url);return url;}
      if(!priority||!active()){recentMiss.set(key,Date.now()+300000);return '';}
      const releases=await search('release','release:'+quote(album)+' AND artist:'+quote(artist));
      urls=releases.filter(r=>equal(r.title,album)&&artistMatches(r['artist-credit'],artist)).slice(0,2).map(r=>coverURL('release',r.id));
      for(const url of urls.filter(Boolean))if(await probe(url)){remember(key,url);return url;}
      recentMiss.set(key,Date.now()+300000);return '';
    }).catch(()=>'').finally(()=>pending.delete(key));
    pending.set(key,job);serial=job;return job;
  }
  // Only request covers actually within the page viewport and the scrollable library.
  // The old 18-cover session cap prevented further eras from filling in.
  let observer, queue=[], pumping=false;
  function paintAlbum(key,url){
    for(const el of list.querySelectorAll('.sa-editorial-thumb')){
      if(el._saTrack&&albumKey(el._saTrack)===key)paint(el,url);
    }
  }
  async function pump(){
    if(pumping||!active()||expanded)return;pumping=true;
    try{
      while(queue.length&&active()&&!expanded){
        const {el,t}=queue.shift();
        if(!el.isConnected)continue;
        if(!visible(el)){observer?.observe(el);continue;}
        const url=await requestCover(t);
        if(url)paintAlbum(albumKey(t),url);
      }
    }finally{pumping=false;}
  }
  const visible=el=>{const a=el.getBoundingClientRect(),b=list.getBoundingClientRect();return a.bottom>Math.max(b.top,0)&&a.top<Math.min(b.bottom,innerHeight)&&a.width>0&&a.height>0;};
  if('IntersectionObserver' in window)observer=new IntersectionObserver(entries=>{
    for(const e of entries){
      if(e.isIntersecting){queue.push({el:e.target,t:e.target._saTrack});observer.unobserve(e.target);}
    }
    pump();
  },{root:null,threshold:0.2});
  function observeRows(){
    if(!active()||expanded)return;
    refreshCache();
    for(const el of list.querySelectorAll('.sa-editorial-thumb')){
      if(!el._saTrack)continue;
      const url=coverCache.get(albumKey(el._saTrack));
      if(url&&!failed.has(url))paint(el,url);
      else if(observer)observer.observe(el);
      else if(visible(el))queue.push({el,t:el._saTrack});
    }
    pump();
  }
  if(!observer){list.addEventListener('scroll',observeRows,{passive:true});window.addEventListener('scroll',observeRows,{passive:true});}
  function paint(el,url){
    if(!url||failed.has(url))return;
    let img=el.querySelector('img');if(!img){img=make('img');img.alt='';img.loading='lazy';el.append(img);}
    if(img.getAttribute('src')===url)return;
    img.hidden=true;img.onload=()=>{img.hidden=false;};img.onerror=()=>{img.hidden=true;failed.add(url);};img.src=url;
  }
  function thumb(t,cls='sa-editorial-thumb'){
    const el=make('span',cls,'♪');el.setAttribute('aria-hidden','true');
    if(t){el._saTrack=t;const url=coverCache.get(albumKey(t));if(url)paint(el,url);}
    return el;
  }
  function atmosphere(url,token){
    // Cross-origin pixel access can be unavailable; neutral palette is the fallback.
    const im=new Image();im.crossOrigin='anonymous';
    im.onload=()=>{if(token!==art.dataset.token)return;try{
      const c=document.createElement('canvas');c.width=c.height=20;const ctx=c.getContext('2d');ctx.drawImage(im,0,0,20,20);
      const pixels=ctx.getImageData(0,0,20,20).data;let r=0,g=0,b=0,w=0;
      for(let i=0;i<pixels.length;i+=4){const a=pixels[i],d=pixels[i+1],e=pixels[i+2],weight=1+(Math.max(a,d,e)-Math.min(a,d,e))/50;r+=a*weight;g+=d*weight;b+=e*weight;w+=weight;}
      if(w)shell.style.setProperty('--sa-atmosphere',Math.round(r/w)+' '+Math.round(g/w)+' '+Math.round(b/w));
    }catch(_){}};
    im.onerror=()=>{};im.src=url;
  }
  let featureRequested='';
  function updateCover(t){
    const token=String(state.index)+'|'+albumKey(t);
    if(featureRequested===token||!active())return;
    featureRequested=token;art.dataset.token=token;
    art.hidden=true;art.removeAttribute('src');mini.replaceChildren(document.createTextNode('♪'));shell.style.removeProperty('--sa-atmosphere');
    requestCover(t,true).then(url=>{
      if(art.dataset.token!==token||!active()||!url)return;
      art.onload=()=>{if(art.dataset.token===token){art.hidden=false;art.classList.remove('sa-art-in');void art.offsetWidth;art.classList.add('sa-art-in');}};
      art.onerror=()=>{
        if(art.dataset.token!==token)return;
        // High-resolution artwork may not exist for every release; use verified 250px fallback.
        if(art.getAttribute('src')!==url){art.src=url;return;}
        art.hidden=true;failed.add(url);
      };
      art.src=url.replace(/front-250$/,'front-500');paint(mini,url);atmosphere(url,token);
      paintAlbum(albumKey(t),url);
    });
  }
  function highlightCurrent(){
    const old=list.querySelector('.is-current');
    if(old){old.classList.remove('is-current');old.removeAttribute('aria-current');}
    const current=list.querySelector('[data-index="'+state.index+'"]');
    if(current){current.classList.add('is-current');current.setAttribute('aria-current','true');}
    shell.classList.toggle('sa-is-playing',state.state==='playing');
  }
  function select(i){if(!active())return;if(engine.getState().queueEra!=='all')engine.setQueueEra?.('all');engine.selectTrack(i);}
  function songRow({t,i}){
    const b=button('sa-music-row','',()=>select(i));b.dataset.index=i;
    const info=make('div','sa-editorial-row-text');info.append(make('strong','',t.title),make('small','',t.artist));
    const tail=make('span','sa-editorial-tail');tail.append(make('span','sa-editorial-year',String(t.year||'')));
    const eq=make('span','sa-editorial-eq');eq.setAttribute('aria-hidden','true');for(let j=0;j<3;j++)eq.append(make('i'));tail.append(eq);
    b.append(thumb(t),info,tail);return b;
  }
  const groupKey=(t)=>view==='artists'?String(t.artist||'Unknown artist'):String(t.album||'Unknown album')+'\u0000'+String(t.artist||'Unknown artist');
  function renderLibrary(){
    observer?.disconnect();queue=[];refreshCache();
    const terms=norm(query).split(/\s+/).filter(Boolean);
    const matches=indexed.filter(({t,text})=>(filter==='all'||eraOf(t)===filter)&&terms.every(q=>text.includes(q)));
    for(const [k,b] of tabButtons)b.setAttribute('aria-pressed',String(view===k));
    const fragment=document.createDocumentFragment();
    crumb.hidden=!group; if(group)groupLabel.textContent=group.label;
    let count=0,unit='tracks';
    if(view==='songs'||group){
      const rows=group?matches.filter(({t})=>groupKey(t)===group.key):matches;
      count=rows.length;for(const row of rows)fragment.append(songRow(row));
    }else{
      const groups=new Map();for(const row of matches){const key=groupKey(row.t);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(row);}
      count=groups.size;unit=view==='artists'?'artists':'albums';
      const pairs=[...groups].sort((a,b)=>cmp(a[0],b[0]));
      for(const [key,rows] of pairs){
        const t=rows[0].t,label=view==='artists'?t.artist:(t.album||'Unknown album');
        const b=button('sa-music-row sa-editorial-group','',()=>{group={key,label};renderLibrary();});
        const info=make('div','sa-editorial-row-text');info.append(make('strong','',label),make('small','',view==='artists'?rows.length+' tracks':t.artist+' · '+rows.length+' tracks'));
        b.append(thumb(view==='albums'?t:null),info,make('span','sa-editorial-chevron','›'));fragment.append(b);
      }
    }
    if(!count)fragment.append(make('p','sa-music-empty','No matches. Try another search or era.'));
    set('#sa-music-count',count+' '+unit);list.replaceChildren(fragment);list.scrollTop=0;highlightCurrent();observeRows();
  }
  function renderState(){
    const t=state.track||tracks[0];
    if(lastIndex!==state.index){
      lastIndex=state.index;set('#sa-music-title',t.title);set('#sa-music-artist',t.artist);set('#sa-music-album',[t.album,t.year].filter(Boolean).join(' · '));
      miniTitle.textContent=t.title;miniArtist.textContent=t.artist;footerTitle.setAttribute('aria-label','Expand Now Playing: '+t.title+' by '+t.artist);
      art.dataset.token='';art.hidden=true;mini.replaceChildren(document.createTextNode('♪'));shell.style.removeProperty('--sa-atmosphere');
    }
    updateCover(t);highlightCurrent();
    const playing=['playing','buffering'].includes(state.state);
    icon($('#sa-music-toggle'),playing?'pause':'play');$('#sa-music-toggle').setAttribute('aria-label',playing?'Pause':'Play');
    for(const mode of ['shuffle','repeat'])$('#sa-music-'+mode).setAttribute('aria-pressed',String(Boolean(state[mode])));
    const message=['loading','buffering','error','ready'].includes(state.state)?(document.querySelector('#music-test-status')?.textContent||''):'';
    if(status.textContent!==message)status.textContent=message;
    set('#sa-music-elapsed',time(state.elapsed));set('#sa-music-duration',time(state.duration));
    seek.disabled=!(state.duration>0)||typeof engine.seek!=='function';
    if(!seeking)seek.value=state.duration>0?Math.min(100,100*state.elapsed/state.duration):0;
    seek.style.setProperty('--sa-progress',seek.value+'%');
  }
  for(const [key,label] of eras){const b=button('',label,()=>{filter=key;group=null;for(const x of b.parentNode.children)x.setAttribute('aria-pressed',String(x===b));renderLibrary();});b.setAttribute('aria-pressed',String(key===filter));$('.sa-music-filters').append(b);}
  $('#sa-music-search').addEventListener('input',e=>{query=e.target.value;group=null;renderLibrary();});
  $('#sa-music-toggle').addEventListener('click',()=>['playing','buffering'].includes(state.state)?engine.pause():engine.play());
  $('#sa-music-prev').addEventListener('click',()=>engine.previous());$('#sa-music-next').addEventListener('click',()=>engine.next());
  for(const mode of ['shuffle','repeat']){const b=$('#sa-music-'+mode);b.disabled=typeof engine.setMode!=='function';b.addEventListener('click',()=>engine.setMode(mode,!state[mode]));}
  seek.addEventListener('input',()=>{seeking=true;set('#sa-music-elapsed',time(Number(seek.value)/100*state.duration));seek.style.setProperty('--sa-progress',seek.value+'%');});
  seek.addEventListener('change',()=>{engine.seek?.(Number(seek.value)/100*state.duration);seeking=false;});
  seek.addEventListener('blur',()=>{seeking=false;});
  document.addEventListener('sa-music-state',e=>{state=e.detail;renderState();});
  if(panel)new MutationObserver(()=>{if(active()){featureRequested='';renderState();renderLibrary();}else{setExpanded(false,true);observer?.disconnect();queue=[];featureRequested='';}}).observe(panel,{attributes:true,attributeFilter:['data-music-skin']});
  renderLibrary();renderState();
})();

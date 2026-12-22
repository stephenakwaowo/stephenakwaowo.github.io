/* STEPHEN AKWAOWO PORTFOLIO V2 — editable site interactions.
 * Film data is generated from Letterboxd export, never invented.
 * Music playback uses the shared YouTube engine.
 */

(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const yearElement = $('#year');

if (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
}
// Desktop sidebar toggle
const sidebarToggle = $('#sidebar-toggle');

function setSidebar(collapsed) {
    document.body.classList.toggle('sidebar-collapsed', collapsed);

    sidebarToggle.setAttribute('aria-expanded', String(!collapsed));
    sidebarToggle.setAttribute(
        'aria-label',
        collapsed ? 'Expand sidebar' : 'Collapse sidebar'
    );

    localStorage.setItem('sidebarCollapsed', String(collapsed));
}

sidebarToggle.addEventListener('click', () => {
    const collapsed = document.body.classList.contains('sidebar-collapsed');
    setSidebar(!collapsed);
});

// Remember the visitor's sidebar preference
setSidebar(localStorage.getItem('sidebarCollapsed') === 'true');

  // Menu: collapses on mobile.
  const menu = $('#menu-toggle');
  const nav = $('#primary-navigation');
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
  });
  $$('.nav-link').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false');
  }));

    // NBA Project — Daily GIF Rotation
  const gifChoices = [
    'images/lebron_lance.gif',
    'images/dirk.gif',
    'images/brodie.gif',
    'images/brodie_2.gif',
    'images/brodie_3.gif',
    'images/brodie_4.gif',
    'images/brodie_5.gif',
    'images/brodie_6.gif',
    'images/brodie_7.gif',
    'images/brodie_8.webp',
    'images/brodie_9.gif',
    'images/brodie_10.gif',
    'images/luka.gif',
    'images/luka2.gif',
    'images/luka_happy.gif',
    'images/luka_goat.gif',
    'images/luka_alley.webp'
  ];

  let lastGifBlock = null;

  function updateGif() {
    const today = new Date();

    const block = Math.floor(
      Date.UTC(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
      ) / 86400000
    );

    if (block === lastGifBlock) return;
    lastGifBlock = block;

    const img = $('#nba-wip-gif');

    if (img) {
      img.dataset.fallbackUsed = '';
      img.src = gifChoices[block % gifChoices.length];
    }
  }

  // Image fallback
  function bindPreviewFallback(img) {
    const useFallback = () => {
      if (img.dataset.fallbackUsed !== 'yes' && img.dataset.fallback) {
        img.dataset.fallbackUsed = 'yes';
        img.src = img.dataset.fallback;
      }
    };

    img.addEventListener('error', useFallback);

    if (img.complete && img.naturalWidth === 0) useFallback();
  }

  $$('img[data-fallback]').forEach(bindPreviewFallback);

  updateGif();
  setInterval(updateGif, 60000);
  // ----- Jukebox: shared YouTube playback. ----
  //
// ========================================
// STATION 01 — Daily music hardware
// ========================================

let hardwareIntroPlayed = false;
let hardwareIntroAudio = null;
let hardwareIntroTimer = null;
let hardwareIntroFade = null;

function stopHardwareIntro() {
    clearTimeout(hardwareIntroTimer);
    clearInterval(hardwareIntroFade);

    if (hardwareIntroAudio) {
        hardwareIntroAudio.pause();
        hardwareIntroAudio = null;
    }
}

function playHardwareIntro() {
    const skin = $('.jukebox-panel').dataset.musicSkin;

    const sounds = {
        turntable: {
            file: 'freesound_community-turntable-intro-43617.mp3',
            volume: 0.35
        },
        walkman: {
            file: 'soundreality-tape-cassette-insert-172758.mp3',
            volume: 0.55
        }
    };

    const sound = sounds[skin];

    if (!sound || hardwareIntroPlayed) return;

    hardwareIntroPlayed = true;

    const audio = new Audio(`assets/audio/${sound.file}`);
    hardwareIntroAudio = audio;
    audio.volume = sound.volume;

    audio.play().then(() => {
        if (hardwareIntroAudio !== audio) return;

        if (skin === 'turntable') {
            hardwareIntroTimer = setTimeout(() => {
                hardwareIntroFade = setInterval(() => {
                    audio.volume = Math.max(0, audio.volume - 0.05);

                    if (audio.volume === 0) {
                        stopHardwareIntro();
                    }
                }, 60);
            }, 2000);
        }
    }).catch(error => {
        console.warn('Hardware intro failed:', audio.src, error);

        if (hardwareIntroAudio === audio) {
            stopHardwareIntro();
            hardwareIntroPlayed = false;
        }
    });
}

const musicModels = [
    { era: '1970s', skin: 'turntable', name: 'Vinyl Turntable' },
    { era: '1980s', skin: 'walkman', name: 'Cassette Walkman' },
    { era: '1990s', skin: 'boombox', name: 'CD Boombox' },
    { era: 'Y2K', skin: 'discman', name: 'Discman' },
    { era: '2000s', skin: 'ipod', name: 'iPod Mini' },
    { era: '2020s', skin: 'streaming', name: 'SA Music' }
];

let selectedMediaEra = "auto";

function getDailyMusicModel() {
    if (selectedMediaEra !== "auto") return musicModels.find(model => model.era === selectedMediaEra);

    const today = new Date();

    const dayNumber = Math.floor(
        Date.UTC(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
        ) / 86400000
    );

    return musicModels[dayNumber % musicModels.length];
}

function applyMusicModel() {

    const panel = $('.jukebox-panel');
    const model = getDailyMusicModel();

    if(panel.dataset.musicSkin==='walkman' && model.skin!=='walkman') document.dispatchEvent(new Event('sa-stop-wind'));
    if (panel.dataset.musicSkin !== model.skin) {
    stopHardwareIntro();
    hardwareIntroPlayed = false;
}
    panel.dataset.musicSkin = model.skin;
    panel.dataset.musicEra = model.era;
    window.SA_MUSIC_ENGINE?.setQueueEra(['streaming','ipod'].includes(model.skin) ? 'all' : model.era);
    updateEraLabels();

}

applyMusicModel();

setInterval(applyMusicModel, 60000);

// ========================================
// SA Music — Hardware Playback Bridge
// ========================================

const playBtn = $('#jukebox-play');
const pauseBtn = $('#jukebox-pause');

const needle = $('#tonearm-btn');
const record = $('#vinyl-record');

const musicPanel = $('.jukebox-panel');
const musicStatus = $('#jukebox-status');

let playingVisual = false;

// Shared visual playback state

function activateNeedle(playing) {

    playingVisual = playing;

    musicPanel.dataset.playing = String(playing);

    record.classList.toggle(
        'is-spinning',
        playing
    );

    needle.classList.toggle(
        'is-down',
        playing
    );

    needle.setAttribute(
        'aria-pressed',
        String(playing)
    );

    pauseBtn.disabled = !playing;

    $$('[data-music-action="play"]').forEach(button => {

        button.setAttribute(
            'aria-pressed',
            String(playing)
        );

    });

    $$('.music-device-status').forEach(display => {

        display.textContent =
            playing ? 'PLAY' : 'STOP';

    });

}

// ----------------------------------------
// Communicate with music-engine.js
// ----------------------------------------

function startMusic() {

    const engine = window.SA_MUSIC_ENGINE;

    if (!engine) {

        musicStatus.textContent =
            'Music engine unavailable.';

        return;

    }

    const state = engine.getState();
    if (!state.queueTotal && !['playing','buffering'].includes(state.state)) {
        musicStatus.textContent = 'This era is coming soon.';
        return;
    }
    playHardwareIntro();
engine.play();

}

function pauseMusic() {

    window.SA_MUSIC_ENGINE?.pause();
    stopHardwareIntro();

}

// ----------------------------------------
// Historical hardware controls
// ----------------------------------------

playBtn.addEventListener('click', startMusic);

pauseBtn.addEventListener('click', pauseMusic);

needle.addEventListener('click', () => {

    if (playingVisual) {
        pauseMusic();
    } else {
        startMusic();
    }

});

$$('[data-music-action="play"]').forEach(button => {

    button.addEventListener('click', startMusic);

});

$$('[data-music-action="pause"]').forEach(button => {

    button.addEventListener('click', pauseMusic);

});

// Walkman: press or hold to wind silently, then press Play to hear the new position.
const walkmanControls = $('.walkman-controls');
if (walkmanControls) {
    const deck = $('.walkman-device');
    const display = walkmanControls.querySelector('.music-device-status');
    let windTimer = null, windButton = null;
    function stopWind() {
        if(windTimer)clearInterval(windTimer);
        windTimer=null;
        if(windButton) {
            windButton.setAttribute('aria-pressed','false');windButton=null;
            window.SA_MUSIC_ENGINE?.endWind();
            deck.removeAttribute('data-winding');
            display.textContent='STOP';
        }
    }
    for(const [direction,label,short] of [[-1,'Rewind','REW'],[1,'Fast forward','FF']]) {
        const button=document.createElement('button');
        button.type='button';button.textContent=direction<0?'◀◀':'▶▶';
        button.setAttribute('aria-label',label);button.title=label;
        button.setAttribute('aria-pressed','false');button.dataset.wind=short;
        walkmanControls.insertBefore(button,display);
        const start=()=>{
            stopWind();
            const engine=window.SA_MUSIC_ENGINE;
            if(!engine?.beginWind?.()){display.textContent='PLAY FIRST';return;}
            windButton=button;button.setAttribute('aria-pressed','true');deck.dataset.winding=short;
            const tick=()=>{
                if(!engine.wind(direction,8)){stopWind();return;}
                display.textContent=short;
            };
            tick();if(windButton)windTimer=setInterval(tick,320);
        };
        button.addEventListener('pointerdown',event=>{if(event.button!==0)return;event.preventDefault();button.setPointerCapture?.(event.pointerId);start();});
        for(const event of ['pointerup','pointercancel','lostpointercapture','blur'])button.addEventListener(event,stopWind);
        button.addEventListener('keydown',event=>{if([' ','Enter'].includes(event.key)){event.preventDefault();if(!event.repeat)start();}});
        button.addEventListener('keyup',event=>{if([' ','Enter'].includes(event.key)){event.preventDefault();stopWind();}});
    }
    walkmanControls.querySelectorAll('[data-music-action]').forEach(button=>button.addEventListener('pointerdown',stopWind));
    document.addEventListener('sa-stop-wind',stopWind);
    window.addEventListener('blur',stopWind);
}

// ----------------------------------------
// Receive actual playback information
// ----------------------------------------

document.addEventListener('sa-music-state', event => {

    const data = event.detail;

    activateNeedle(data.playing);

    const track = data.track;

    if (track) {

        const title =
            $('.turntable-info > strong');

        if (title) {
            title.textContent = track.title;
        }

    }

    switch (data.state) {

        case 'playing':

            musicStatus.textContent =
                `${track.artist} · ${track.album}`;

            break;

        case 'paused':

            musicStatus.textContent =
                'Music paused.';

            break;

        case 'buffering':

            musicStatus.textContent =
                'Loading music…';

            break;

        case 'error':

            musicStatus.textContent =
                'Recording unavailable. Try another song.';

            break;

        case 'ready':

            musicStatus.textContent =
                'Ready. Press Play to start.';

            break;

        default:

            musicStatus.textContent =
                'Explore the music archive.';

    }

});

// Initialize hardware in its resting state

activateNeedle(false);


// ----- Discman colorway preferences -----

const discmanDevice = $('.discman-device');

const discmanColorButtons =
    $$('.discman-swatches button');

const discmanColorStoreKey =
    'sa_discman_color';

function applyDiscmanColor(color, remember = false) {

    const selected = discmanColorButtons.find(
        button => button.dataset.discColor === color
    );

    if (!selected) return;

    discmanDevice.dataset.discColor = color;

    discmanColorButtons.forEach(button => {

        button.setAttribute(
            'aria-pressed',
            String(button === selected)
        );

    });

    $('#discman-color-name').textContent =
        selected.getAttribute('aria-label');

    if (remember) {

        try {
            localStorage.setItem(
                discmanColorStoreKey,
                color
            );
        } catch (_) {}

    }

}

let savedDiscmanColor = 'glacier-blue';

try {

    savedDiscmanColor =
        localStorage.getItem(discmanColorStoreKey)
        || savedDiscmanColor;

} catch (_) {}

applyDiscmanColor('glacier-blue');
applyDiscmanColor(savedDiscmanColor);

discmanColorButtons.forEach(button => {

    button.addEventListener('click', () => {

        applyDiscmanColor(
            button.dataset.discColor,
            true
        );

    });

});


// ========================================
// AKWA Nano — Library and Now Playing
// ========================================
const ipodDevice = $('.ipod-device');
let nanoDarkMode=false;
try {
    nanoDarkMode=localStorage.getItem('sa_nano_dark_mode') === 'true';
}catch(_){}

function applyNanoTheme() {
    ipodDevice.dataset.nanoTheme =
        nanoDarkMode ? 'dark' : 'light';

    try {
        localStorage.setItem(
            'sa_nano_dark_mode',
            String(nanoDarkMode)
        );
    } catch (_) {}
}

applyNanoTheme();
const ipodContent = $('#ipod-screen-content');
const ipodTitle = $('#ipod-screen-title');
const ipodWheel = $('.ipod-wheel');
const ipodTracks = (window.SA_MUSIC || []).map((track,globalIndex)=>({...track,globalIndex}));
const ipodCollator = new Intl.Collator('en',{sensitivity:'base',numeric:true});
const ipodCompare = (a,b)=>ipodCollator.compare(a,b);
const ipodLabel = (value,fallback)=>String(value||'').trim()||fallback;
const ipodSongSort = (a,b)=>ipodCompare(a.title,b.title)||ipodCompare(a.artist,b.artist);
const ipodSortedSongs = [...ipodTracks].sort(ipodSongSort);
function ipodGroup(tracks,keyFor,labelFor) {
    const groups=new Map();
    for(const track of tracks){
        const key=keyFor(track);
        if(!groups.has(key))groups.set(key,{label:labelFor(track),tracks:[]});
        groups.get(key).tracks.push(track);
    }
    return [...groups.values()].sort((a,b)=>ipodCompare(a.label,b.label));
}
const ipodArtistGroups=ipodGroup(ipodTracks,t=>ipodLabel(t.artist,'Unknown artist').toLowerCase(),t=>ipodLabel(t.artist,'Unknown artist'));
function ipodAlbums(tracks) {
    // Keep same-named albums by different artists distinct.
    return ipodGroup(tracks,t=>JSON.stringify([ipodLabel(t.album,'Unknown album').toLowerCase(),ipodLabel(t.artist,'Unknown artist').toLowerCase()]),t=>ipodLabel(t.album,'Unknown album'));
}
const ipodAlbumGroups=ipodAlbums(ipodTracks);
let ipodState=window.SA_MUSIC_ENGINE?.getState()||{state:'idle',elapsed:0,duration:0};
let ipodPage={type:'menu',title:'AKWA Nano',selection:0};
let ipodBackStack=[];
let ipodEntries=[],ipodScrubbing=false,ipodScrubTrack=-1,ipodVolumeTimer=null,ipodBacklightTimer=null;
let ipodRecent=[];
try{const saved=JSON.parse(localStorage.getItem('sa_nano_recent')||'[]');if(Array.isArray(saved))ipodRecent=saved.filter(x=>typeof x==='string').slice(0,30);}catch(_){}
const ipodTrackKey=t=>String(t?.id||t?.youtubeId||'');
const ipodByKey=new Map(ipodTracks.map(t=>[ipodTrackKey(t),t]));
const ipodNormalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const ipodSearchIndex=ipodSortedSongs.map(t=>({track:t,text:ipodNormalize([t.title,t.artist,t.album,t.year].join(' '))}));
function ipodSearch(query){
    const terms=ipodNormalize(query).split(/\s+/).filter(Boolean);
    return ipodSearchIndex.filter(x=>terms.every(term=>x.text.includes(term))).map(x=>x.track);
}
function ipodRememberTrack(){
    if($('.jukebox-panel').dataset.musicSkin!=='ipod'||ipodState.state!=='playing')return;
    const key=ipodTrackKey(ipodState.track||ipodTracks[ipodState.index]);
    if(!key||ipodRecent[0]===key)return;
    ipodRecent=[key,...ipodRecent.filter(x=>x!==key)].slice(0,30);
    try{localStorage.setItem('sa_nano_recent',JSON.stringify(ipodRecent));}catch(_){}
}
function ipodLight(){
    ipodDevice.classList.add('nano-lit');
    clearTimeout(ipodBacklightTimer);
    ipodBacklightTimer=setTimeout(()=>ipodDevice.classList.remove('nano-lit'),2400);
}
function ipodVolumeBy(direction){
    const engine=ipodEngine();if(!engine?.setVolume)return;
    const state=engine.getState();
    engine.setVolume(Math.max(0,Math.min(100,(Number.isFinite(state.volume)?state.volume:100)+direction*5)));
    const bar=$('#nano-volume-display'),progress=$('#nano-timeline');
    if(bar&&progress){
        bar.hidden=false;progress.hidden=true;
        bar.querySelector('strong').textContent='Volume '+engine.getState().volume+'%';
        bar.querySelector('meter').value=engine.getState().volume;
        clearTimeout(ipodVolumeTimer);
        ipodVolumeTimer=setTimeout(()=>{bar.hidden=true;progress.hidden=false;},1500);
    }
    ipodLight();
}
// AKWA Nano — verified album artwork with release and recording fallbacks.
const ipodCoverCache=new Map();
let ipodCoverTimer=null,ipodCoverNext=0,ipodCoverSerial=Promise.resolve();
const ipodLeadArtist=value=>String(value||'').split(/\s+(?:feat\.?|ft\.?|featuring)\s+/i)[0].trim();
const ipodQuote=value=>String(value||'').replace(/["\\]/g,'\\$&');
const ipodArtNorm=value=>ipodNormalize(String(value||'').replace(/['’‘]/g,'')).replace(/\s+/g,'');
const ipodEditionTitle=value=>String(value||'').trim().replace(/\s*(?:\(|\[|\s[-–—]\s)(?:[^)\]]*?\b(?:deluxe|expanded|remaster(?:ed)?|anniversary|bonus track|special edition|explicit|clean|standard edition)\b[^)\]]*)[)\]]?\s*$/i,'').trim();
const ipodArtMatch=(a,b)=>Boolean(ipodArtNorm(a))&&ipodArtNorm(a)===ipodArtNorm(b);
const ipodAlbumMatch=(a,b)=>ipodArtMatch(a,b)||ipodArtMatch(ipodEditionTitle(a),ipodEditionTitle(b));
const ipodArtistMatch=(credits,artist)=>(credits||[]).some(c=>[c.name,c.artist?.name,c.artist?.['sort-name']].some(n=>ipodArtMatch(n,artist)))||
    ipodArtMatch((credits||[]).map(c=>(c.name||c.artist?.name||'')+(c.joinphrase||'')).join(''),artist);
const ipodArtUUID=id=>typeof id==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id);
const ipodArtURL=(type,id)=>ipodArtUUID(id)?'https://coverartarchive.org/'+type+'/'+id+'/front-250':'';
const ipodArtCacheKey='sa_nano_cover_cache_v2';
try{
    const saved=JSON.parse(localStorage.getItem(ipodArtCacheKey)||'{}');
    for(const [key,url] of Object.entries(saved)){
        if(typeof url==='string'&&/^https:\/\/coverartarchive\.org\/(?:release|release-group)\/[a-f0-9-]{36}\/front-250$/i.test(url))ipodCoverCache.set(key,url);
    }
}catch(_){}
function ipodSaveCover(key,url){
    ipodCoverCache.set(key,url);
    try{localStorage.setItem(ipodArtCacheKey,JSON.stringify(Object.fromEntries([...ipodCoverCache].slice(-1000))));}catch(_){}
}
async function ipodArtSearch(type,query,active){
    if(!active())return [];
    await new Promise(resolve=>setTimeout(resolve,Math.max(0,ipodCoverNext-Date.now())));
    if(!active())return [];
    ipodCoverNext=Date.now()+1200;
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6500);
    try{
        const response=await fetch('https://musicbrainz.org/ws/2/'+type+'/?fmt=json&limit=12&query='+encodeURIComponent(query),{signal:controller.signal});
        if(!response.ok)return [];
        const data=await response.json();
        return data[type==='release-group'?'release-groups':type==='release'?'releases':'recordings']||[];
    }catch(_){return [];}finally{clearTimeout(timer);}
}
function ipodProbeCover(url){
    return new Promise(resolve=>{
        const image=new Image();
        const finish=ok=>{clearTimeout(timer);image.onload=image.onerror=null;resolve(ok);};
        const timer=setTimeout(()=>finish(false),4500);
        image.onload=()=>finish(true);image.onerror=()=>finish(false);image.src=url;
    });
}
function ipodSetCover(track){
    const art=$('#nano-cover-art'),placeholder=$('#nano-cover-placeholder');if(!art||!placeholder)return;
    const album=String(track?.album||'').trim(),artist=ipodLeadArtist(track?.artist);
    const title=ipodLeadArtist(track?.title);
    const key=ipodArtNorm(album)+'|'+ipodArtNorm(artist);
    const requestKey=key+'|'+ipodArtNorm(title);
    if(art.dataset.coverKey===requestKey)return;
    art.dataset.coverKey=requestKey;clearTimeout(ipodCoverTimer);
    art.hidden=true;art.removeAttribute('src');placeholder.hidden=false;
    if(!album||!artist||['unknownalbum','unknown','na'].includes(ipodArtNorm(album)))return;
    const active=()=>art.isConnected&&art.dataset.coverKey===requestKey;
    const show=url=>{
        if(!active())return;
        art.onload=()=>{if(active()){art.hidden=false;placeholder.hidden=true;}};
        art.onerror=()=>{if(active()){art.hidden=true;placeholder.hidden=false;ipodCoverCache.delete(key);}};
        art.src=url;
    };
    ipodCoverTimer=setTimeout(()=>{
        ipodCoverSerial=ipodCoverSerial.catch(()=>{}).then(async()=>{
            if(!active())return;
            const seen=new Set();
            async function tryURLs(urls){
                for(const url of urls.filter(Boolean)){
                    if(!active())return false;
                    if(seen.has(url))continue;seen.add(url);
                    if(await ipodProbeCover(url)){
                        ipodSaveCover(key,url);show(url);return true;
                    }
                }
                return false;
            }
            const cached=ipodCoverCache.get(key);
            if(cached){
                if(await tryURLs([cached]))return;
                ipodCoverCache.delete(key);
            }
            const albumQuery=ipodEditionTitle(album)||album;
            const quotedAlbum='"'+ipodQuote(albumQuery)+'"',quotedArtist='"'+ipodQuote(artist)+'"';
            const credit=' AND artist:'+quotedArtist;
            const groups=await ipodArtSearch('release-group','releasegroup:'+quotedAlbum+credit,active);
            const matchingGroups=groups.filter(g=>ipodAlbumMatch(g.title,album)&&ipodArtistMatch(g['artist-credit'],artist))
                .sort((a,b)=>Number(ipodArtMatch(b.title,album))-Number(ipodArtMatch(a.title,album)));
            if(await tryURLs(matchingGroups.slice(0,3).map(g=>ipodArtURL('release-group',g.id))))return;
            if(!active())return;
            // Some albums have individual release artwork but no group image.
            const releases=await ipodArtSearch('release','release:'+quotedAlbum+credit,active);
            const matchingReleases=releases.filter(r=>ipodAlbumMatch(r.title,album)&&ipodArtistMatch(r['artist-credit'],artist))
                .sort((a,b)=>Number(ipodArtMatch(b.title,album))-Number(ipodArtMatch(a.title,album))||Number(b.status==='Official')-Number(a.status==='Official'));
            if(await tryURLs(matchingReleases.slice(0,3).flatMap(r=>[ipodArtURL('release-group',r['release-group']?.id),ipodArtURL('release',r.id)])))return;
            if(!active()||!title)return;
            // Featured artists and soundtracks can be credited differently at album level.
            // Accept only an exact song/artist and matching catalog album.
            const recordingTitle=ipodEditionTitle(title)||title;
            const recordings=await ipodArtSearch('recording','recording:"'+ipodQuote(recordingTitle)+'"'+credit+' AND release:'+quotedAlbum,active);
            const recordingReleases=recordings.filter(r=>ipodAlbumMatch(r.title,title)&&ipodArtistMatch(r['artist-credit'],artist))
                .flatMap(r=>r.releases||[]).filter(r=>ipodAlbumMatch(r.title,album));
            await tryURLs(recordingReleases.slice(0,3).flatMap(r=>[ipodArtURL('release-group',r['release-group']?.id),ipodArtURL('release',r.id)]));
            // A miss is deliberately not cached: temporary service errors can recover.
        });
    },250);
}

function ipodTime(seconds){
    const total=Math.max(0,Math.floor(Number(seconds)||0));
    return `${Math.floor(total/60)}:${String(total%60).padStart(2,'0')}`;
}
function ipodEngine(){return window.SA_MUSIC_ENGINE;}
function ipodPush(type,title,tracks=null){
    ipodBackStack.push(ipodPage);
    ipodPage={type,title,tracks,selection:0};
    renderIpod();
}
function ipodBack(){
    if(ipodBackStack.length)ipodPage=ipodBackStack.pop();
    else ipodPage={type:'menu',title:'AKWA Nano',selection:0};
    renderIpod();
}
function ipodPlaying(){
    if(ipodPage.type!=='playing')ipodPush('playing','Now Playing');
    else updateIpodNowPlaying();
}
function ipodChooseTrack(index,shuffle=false){
    const engine=ipodEngine();
    if(!engine||!Number.isInteger(index)||!ipodTracks[index])return;
    const state=engine.getState();

    // Only the active Nano may broaden the shared queue.
    if($('.jukebox-panel').dataset.musicSkin!=='ipod')return;
    if(state.queueEra!=='all')engine.setQueueEra('all');
    engine.setMode?.('shuffle',shuffle||Boolean(state.shuffle));
    engine.selectTrack(index);
    ipodState=engine.getState();
    ipodPlaying();
}
function ipodShuffle(){
    if(!ipodTracks.length)return;
    const current=ipodEngine()?.getState().index;
    const options=ipodTracks.length>1?ipodTracks.filter(t=>t.globalIndex!==current):ipodTracks;
    const pick=options[Math.floor(Math.random()*options.length)];
    if(pick)ipodChooseTrack(pick.globalIndex,true);
}
function ipodMenuEntries(){
    const entry=(label,action,detail='',arrow='›')=>({label,action,detail,arrow});
    switch(ipodPage.type){
      case 'menu':return [
        entry('Now Playing',ipodPlaying),
        entry('Artists',()=>ipodPush('artists','Artists')),
        entry('Albums',()=>ipodPush('albums','Albums')),
        entry('Songs',()=>ipodPush('songs','Songs',ipodSortedSongs)),
        entry('Search',()=>ipodPush('search','Search')),
        entry('Recently Played',()=>ipodPush('songs','Recently Played',ipodRecent.map(k=>ipodByKey.get(k)).filter(Boolean))),
        entry('Shuffle Songs',ipodShuffle,'',''),
        entry('Settings',()=>ipodPush('settings','Settings'))
    ];
      case 'artists':return ipodArtistGroups.map(g=>entry(g.label,()=>ipodPush('artist',g.label,g.tracks),g.tracks.length+' songs'));
      case 'artist':return [
        entry('All Songs',()=>ipodPush('songs','All Songs',[...ipodPage.tracks].sort(ipodSongSort))),
        ...ipodAlbums(ipodPage.tracks).map(g=>entry(g.label,()=>ipodPush('songs',g.label,[...g.tracks].sort(ipodSongSort)),g.tracks.length+' songs'))
      ];
      case 'albums':return ipodAlbumGroups.map(g=>entry(g.label,()=>ipodPush('songs',g.label,[...g.tracks].sort(ipodSongSort)),ipodLabel(g.tracks[0]?.artist,'Unknown artist')));
      case 'search':
      case 'songs':return (ipodPage.type==='search'?ipodSearch(ipodPage.query||''):(ipodPage.tracks||ipodSortedSongs)).map(t=>entry(ipodLabel(t.title,'Untitled'),()=>ipodChooseTrack(t.globalIndex),ipodLabel(t.artist,'Unknown artist'),''));
      case 'settings':return [
        entry('Shuffle',()=>{const e=ipodEngine();e?.setMode?.('shuffle',!e.getState().shuffle);renderIpod();},'',ipodState.shuffle?'On':'Off'),
        entry('Repeat',()=>{const e=ipodEngine();e?.setMode?.('repeat',!e.getState().repeat);renderIpod();},'',ipodState.repeat?'One':'Off'),
        entry('Dark Mode', () => {
        nanoDarkMode = !nanoDarkMode;
        applyNanoTheme();
        renderIpod();
    }, '', nanoDarkMode ? 'On' : 'Off'),
        entry('About',()=>ipodPush('about','About'))
      ];
      default:return [];
    }
}
function updateIpodNowPlaying(){
    if(ipodPage.type!=='playing')return;
    const track=ipodState.track||ipodTracks[ipodState.index]||ipodTracks[0];
    const set=(id,value)=>{const el=$(id);if(el&&el.textContent!==String(value))el.textContent=value;};
    const state=ipodState.state;
    const indicator=state==='playing'?'▶':state==='buffering'||state==='loading'?'Loading…':state==='error'?'Unavailable':state==='ready'?'Press Play':state==='paused'?'Ⅱ':'Ready';
    const pos=Number.isInteger(ipodState.index)&&ipodTracks[ipodState.index]?ipodState.index+1:0;
    set('#ipod-track-count',`${pos||'—'} of ${ipodTracks.length} · ${indicator}`);
    set('#ipod-track-title',track?.title||'No songs available');
    set('#ipod-track-artist',track?.artist||'');
    set('#ipod-track-album',track?.album||'');
    set('#ipod-elapsed',ipodTime(ipodState.elapsed));
    set('#ipod-duration',ipodState.duration>0?ipodTime(ipodState.duration):'—:—');
    if(ipodScrubbing&&ipodScrubTrack!==ipodState.index)ipodScrubbing=false;
    const progress=$('#ipod-progress');
    if(progress){
        progress.disabled=!(ipodState.duration>0&&ipodState.ready);
        if(!ipodScrubbing){progress.max=ipodState.duration>0?ipodState.duration:1;progress.value=ipodState.duration>0?Math.max(0,Math.min(ipodState.duration,ipodState.elapsed||0)):0;}
        else set('#ipod-elapsed',ipodTime(progress.value));
    }
    ipodSetCover(track);
}
function ipodHighlight(){
    const list=ipodContent.querySelector('.nano-results')||ipodContent;
    const current=list.children[ipodPage.selection];
    const old=list.querySelector('.is-selected');
    if(old&&old!==current){old.classList.remove('is-selected');old.removeAttribute('aria-current');}
    if(!current||!current.matches('.ipod-menu-item'))return;
    current.classList.add('is-selected');current.setAttribute('aria-current','true');
    const a=current.getBoundingClientRect(),b=list.getBoundingClientRect();
    if(a.top<b.top)list.scrollTop-=b.top-a.top;
    else if(a.bottom>b.bottom)list.scrollTop+=a.bottom-b.bottom;
}
function renderIpod(){
    ipodScrubbing=false;clearTimeout(ipodVolumeTimer);
    ipodTitle.textContent=ipodPage.title;
    ipodTitle.title=ipodPage.title;
    ipodContent.replaceChildren();ipodContent.scrollTop=0;
    ipodContent.dataset.miniPage=ipodPage.type;
    // Avoid announcements on every 500ms progress update.
    ipodContent.setAttribute('aria-live','off');
    ipodEntries=ipodMenuEntries();
    if(ipodPage.type==='playing'){
        const display=document.createElement('div');display.className='ipod-now-playing ipod-live';
        display.innerHTML=`<span id="ipod-track-count"></span>
          <div class="nano-playing-main">
          <div class="nano-cover"><span id="nano-cover-placeholder" aria-hidden="true">♫</span><img id="nano-cover-art" alt="Album artwork" hidden></div>
          <div class="nano-track-meta"><strong id="ipod-track-title"></strong>
          <span id="ipod-track-artist"></span><small id="ipod-track-album"></small></div>
          </div>
          <div id="nano-timeline"><input type="range" id="ipod-progress" min="0" max="1" value="0" step="0.1" aria-label="Seek playback" disabled>
          <div class="ipod-time"><span id="ipod-elapsed">0:00</span><span id="ipod-duration">—:—</span></div></div>
          <div id="nano-volume-display" hidden><strong>Volume</strong><meter min="0" max="100" value="100"></meter></div>`;
        ipodContent.append(display);
        const seek=$('#ipod-progress');
        seek.addEventListener('input',()=>{if(seek.disabled)return;ipodScrubbing=true;ipodScrubTrack=ipodState.index;$('#ipod-elapsed').textContent=ipodTime(seek.value);ipodLight();});
        seek.addEventListener('change',()=>{if(!seek.disabled&&ipodScrubTrack===ipodState.index)ipodEngine()?.seek?.(Number(seek.value));ipodScrubbing=false;});
        seek.addEventListener('blur',()=>{ipodScrubbing=false;});
        updateIpodNowPlaying();return;
    }
    if(ipodPage.type==='about'){
        const about=document.createElement('div');about.className='ipod-about';
        about.innerHTML=`<strong>AKWA Nano</strong><br>${ipodTracks.length} songs<br>6 eras<br>Curated by Stephen`;
        ipodContent.append(about);return;
    }
    if(ipodPage.type==='search'){
        const input=document.createElement('input');input.type='search';input.className='nano-search';input.placeholder='Song, artist, year…';input.setAttribute('aria-label','Search songs, artists, albums or years');input.value=ipodPage.query||'';
        const results=document.createElement('div');results.className='nano-results';
        ipodContent.append(input,results);
        const refresh=()=>{ipodPage.query=input.value;ipodPage.selection=0;ipodEntries=ipodMenuEntries();renderIpodRows(results);};
        input.addEventListener('input',refresh);
        input.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();selectIpodItem();}});
        renderIpodRows(results);input.focus({preventScroll:true});return;
    }
    renderIpodRows(ipodContent);
}
function renderIpodRows(list){
    list.replaceChildren();list.scrollTop=0;
    if(!ipodEntries.length){
        const empty=document.createElement('p');empty.textContent=ipodPage.type==='search'?'No matches':'No songs available';list.append(empty);return;
    }
    ipodPage.selection=Math.max(0,Math.min(ipodPage.selection,ipodEntries.length-1));
    const fragment=document.createDocumentFragment();
    ipodEntries.forEach((entry,index)=>{
        const item=document.createElement('button');item.type='button';item.className='ipod-menu-item';
        const label=document.createElement('span');label.textContent=entry.label;
        const arrow=document.createElement('span');arrow.className='ipod-menu-arrow';arrow.textContent=entry.arrow;
        item.append(label,arrow);
        item.title=[entry.label,entry.detail].filter(Boolean).join(' — ');
        if(entry.detail)item.setAttribute('aria-label',item.title);
        item.addEventListener('click',()=>{ipodPage.selection=index;selectIpodItem();});
        fragment.append(item);
    });
    list.append(fragment);ipodHighlight();
}
function navigateIpod(direction){
    if(ipodPage.type==='playing'){ipodVolumeBy(direction);return;}
    if(!ipodEntries.length)return;
    ipodPage.selection=(ipodPage.selection+direction+ipodEntries.length)%ipodEntries.length;
    ipodHighlight();
}
function selectIpodItem(){
    if(ipodPage.type==='playing'){toggleIpodPlayback();return;}
    ipodEntries[ipodPage.selection]?.action();
}
function toggleIpodPlayback(){
    const engine=ipodEngine();if(!engine)return;
    // No auto-selection from the root menu before the listener chooses a song.
    if(ipodPage.type!=='playing'&&ipodPage.type==='songs'&&ipodEntries.length){selectIpodItem();return;}
    if(ipodPage.type!=='playing'){ipodPlaying();return;}
    const state=engine.getState();
    if(['playing','buffering'].includes(state.state))engine.pause();
    else engine.play();
}
function skipIpod(direction){
    if(ipodPage.type!=='playing'){navigateIpod(direction);return;}
    const engine=ipodEngine();
    if(direction>0)engine?.next();else engine?.previous();
}
$('#ipod-menu').addEventListener('click',ipodBack);
$('#ipod-prev').addEventListener('click',()=>skipIpod(-1));
$('#ipod-next').addEventListener('click',()=>skipIpod(1));
$('#ipod-select').addEventListener('click',selectIpodItem);
$('#ipod-play-toggle').addEventListener('click',toggleIpodPlayback);
let nanoScrollCarry = 0;

ipodWheel.addEventListener('wheel', event => {
    if ((!ipodEntries.length && ipodPage.type !== 'playing')
        || !event.deltaY) return;

    event.preventDefault();

    const delta = event.deltaMode === 1
        ? event.deltaY * 16
        : event.deltaY;

    nanoScrollCarry += delta;

    if (Math.abs(nanoScrollCarry) >= 90) {
        navigateIpod(Math.sign(nanoScrollCarry));
        nanoScrollCarry = 0;
    }
}, { passive: false });
function ipodKeyboard(event){
    if(event.target.matches('input,textarea')){if(event.key==='Escape'){event.preventDefault();ipodBack();}return;}
    if(['ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].includes(event.key)){
        event.preventDefault();
        if(ipodPage.type==='playing'&&['ArrowUp','ArrowDown'].includes(event.key))ipodVolumeBy(event.key==='ArrowUp'?1:-1);
        else skipIpod(['ArrowUp','ArrowLeft'].includes(event.key)?-1:1);
        if(event.currentTarget===ipodContent)(ipodContent.querySelector('.nano-results')||ipodContent).children[ipodPage.selection]?.focus({preventScroll:true});
    }else if(event.key==='Escape'){event.preventDefault();ipodBack();}
}
ipodWheel.addEventListener('keydown',ipodKeyboard);
ipodContent.addEventListener('keydown',ipodKeyboard);
// Circular drag gestures move the menu on desktop and touch screens.
// A short tap on any printed control still uses its ordinary button action.
let ipodGesture=null,ipodSuppressClick=false;
function ipodAngle(event){
    const box=ipodWheel.getBoundingClientRect(),x=event.clientX-box.left-box.width/2,y=event.clientY-box.top-box.height/2;
    return Math.hypot(x,y)<box.width*.19?null:Math.atan2(y,x);
}
ipodWheel.addEventListener('pointerdown',event=>{
    ipodSuppressClick=false;
    if((!ipodEntries.length&&ipodPage.type!=='playing')||event.button!==0||event.target.closest('#ipod-select'))return;
    const angle=ipodAngle(event);if(angle===null)return;
    ipodSuppressClick=false;ipodGesture={id:event.pointerId,angle,carry:0,drag:false};
});
ipodWheel.addEventListener('pointermove',event=>{
    const g=ipodGesture;if(!g||g.id!==event.pointerId)return;
    const angle=ipodAngle(event);if(angle===null)return;
    let delta=angle-g.angle;
    if(delta>Math.PI)delta-=2*Math.PI;if(delta< -Math.PI)delta+=2*Math.PI;
    g.angle=angle;g.carry+=delta;
    const step=Math.PI/5;
    if(Math.abs(g.carry)>=step){
        if(!g.drag){g.drag=true;ipodWheel.setPointerCapture?.(event.pointerId);}
        ipodSuppressClick=true;
        while(Math.abs(g.carry)>=step){const dir=Math.sign(g.carry);navigateIpod(dir);g.carry-=dir*step;}
    }
});
function endIpodGesture(){ipodGesture=null;}
ipodWheel.addEventListener('pointerup',endIpodGesture);
ipodWheel.addEventListener('pointercancel',()=>{endIpodGesture();ipodSuppressClick=false;});
ipodWheel.addEventListener('lostpointercapture',endIpodGesture);
window.addEventListener('pointerup',endIpodGesture);
ipodWheel.addEventListener('click',event=>{
    if(ipodSuppressClick){event.preventDefault();event.stopImmediatePropagation();ipodSuppressClick=false;}
},true);
ipodDevice.addEventListener('pointerdown',ipodLight);
ipodDevice.addEventListener('keydown',ipodLight);
ipodWheel.addEventListener('wheel',ipodLight,{passive:true});
const nanoBrand=ipodDevice.querySelector('.ipod-brand');if(nanoBrand)nanoBrand.textContent='AKWA nano';
document.addEventListener('sa-music-state',event=>{ipodState=event.detail;ipodRememberTrack();updateIpodNowPlaying();});
renderIpod();

// ========================================
// AKWA Nano — Saved finish and color
// ========================================
{
    const picker = ipodDevice.querySelector('.ipod-color-picker');
    const finishButtons = [...picker.querySelectorAll('.ipod-finish-options button')];
    const colorButtons = [...picker.querySelectorAll('.ipod-swatches button')];
    const colorName = picker.querySelector('#ipod-color-name');
    const palettes = {
        metallic: ['silver', 'black', 'purple', 'blue', 'green', 'yellow', 'orange', 'red', 'pink'],
        gloss: ['silver', 'blue', 'pink', 'green', 'gold']
    };
    const get = key => {
        try { return localStorage.getItem(key); } catch (_) { return null; }
    };
    const put = (key, value) => {
        try { localStorage.setItem(key, value); } catch (_) {}
    };
    // Retain the previous metallic color storage key.
    const keys = { metallic: 'sa_ipod_color', gloss: 'sa_ipod_gloss_color' };
    const legacyColor = get(keys.metallic);
    let finish = get('sa_ipod_finish');
    if (!Object.prototype.hasOwnProperty.call(palettes, finish)) {
        finish = legacyColor === 'gold' ? 'gloss' : 'metallic';
    }
    const remembered = {
        metallic: palettes.metallic.includes(legacyColor) ? legacyColor : 'blue',
        gloss: palettes.gloss.includes(get(keys.gloss)) ? get(keys.gloss) :
               (palettes.gloss.includes(legacyColor) ? legacyColor : null)
    };

    function applyFinish(next, persist = false) {
        if (!Object.prototype.hasOwnProperty.call(palettes, next)) return;
        const previousColor = ipodDevice.dataset.ipodColor;
        finish = next;
        const allowed = palettes[finish];
        const color = remembered[finish] ||
            (allowed.includes(previousColor) ? previousColor : 'blue');

        remembered[finish] = color;
        ipodDevice.dataset.ipodFinish = finish;
        ipodDevice.dataset.ipodColor = color;

        finishButtons.forEach(button => {
            button.setAttribute('aria-pressed',
                String(button.dataset.ipodFinish === finish));
        });
        // Reorder the visible buttons to match each original palette.
        const swatches = picker.querySelector('.ipod-swatches');
        allowed.forEach(key => {
            const button = colorButtons.find(b => b.dataset.ipodColor === key);
            if (button) swatches.append(button);
        });
        colorButtons.forEach(button => {
            const key = button.dataset.ipodColor;
            button.hidden = !allowed.includes(key);
            button.setAttribute('aria-pressed', String(key === color));
        });
        const selected = colorButtons.find(b => b.dataset.ipodColor === color);
        colorName.textContent = selected ? selected.getAttribute('aria-label') : color;

        if (persist) {
            put('sa_ipod_finish', finish);
            put(keys[finish], color);
        }
    }

    finishButtons.forEach(button => {
        button.addEventListener('click', () => applyFinish(button.dataset.ipodFinish, true));
    });
    colorButtons.forEach(button => {
        button.addEventListener('click', () => {
            const color = button.dataset.ipodColor;
            if (!palettes[finish].includes(color)) return;
            remembered[finish] = color;
            applyFinish(finish, true);
        });
    });

    applyFinish(finish);
}


  // ----- Archive Television: catalog and era-specific tuning -----
  const tvCatalog = Array.isArray(window.SA_TV) ? window.SA_TV : [];
  let channels = [];
  let activeTvEra = null;
  const rememberedChannels = new Map();
  // A station is a stable channel; its program rotates by local calendar day.
  let activeTvDay = null;
  function tvDayNumber() {
    const d = new Date();
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }
  function buildTvChannels(era, day) {
    const catalog = tvCatalog.filter(p => era === '2020s' || p.era === era);
    if (era === '2020s') return catalog.map((p,i) => ({...p, label: `CH ${String(i+1).padStart(2,'0')} / ${p.category}`}));
    const groups = new Map();
    catalog.forEach((p,i) => {
      const key = p.station == null ? `legacy-${i}` : `station-${p.station}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(p);
    });
    return [...groups.values()].sort((a,b) => (a[0].station ?? 99) - (b[0].station ?? 99)).map((programs,i) => {
      const p = programs[((day % programs.length) + programs.length) % programs.length];
      return {...p, label: `CH ${String(i+1).padStart(2,'0')} / ${p.stationName || p.category}`};
    });
  }
  function syncTvChannels(era) {
    const day = tvDayNumber();
    if (era === activeTvEra && (day === activeTvDay || era === '2020s')) return;
    const sameEra = era === activeTvEra;
    if (activeTvEra) rememberedChannels.set(activeTvEra, channelIndex);
    activeTvEra = era;
    activeTvDay = day;
    channels = buildTvChannels(era, day);
    channelIndex = Math.min(rememberedChannels.get(era) || 0, Math.max(0, channels.length - 1));
    if (!sameEra) {
      streamHome = tvOn && era === '2020s';
      streamCategory = 'ALL';
      streamEra = 'all';
      streamQuery = '';
      streamSelection = 0; streamTileSelection = 0; streamView = 'home'; streamPlaybackQueue = [];
    }
    $$('.remote-keypad button').forEach(button => {
      const number = Number(button.dataset.channel);
      button.disabled = number < 1 || number > channels.length;
    });
    if (streamHome) renderStreamHome();
    else renderChannel();
  }

// ----- Daily television design rotation -----

const televisionModels = [
    { era: '1970s', skin: 'woodgrain' },
    { era: '1980s', skin: 'portable' },
    { era: '1990s', skin: 'classic' },
    { era: 'Y2K', skin: 'translucent' },
    { era: '2000s', skin: 'silver' },
    { era: '2020s', skin: 'modern' }
];

function getDailyTelevision() {
    if (selectedMediaEra !== "auto") return televisionModels.find(model => model.era === selectedMediaEra);
    const today = new Date();

    const dayNumber = Math.floor(
        Date.UTC(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
        ) / 86400000
    );

    const modelIndex = dayNumber % televisionModels.length;

    return televisionModels[modelIndex];
}

function applyTelevisionModel() {
    const model = getDailyTelevision();
    const panel = $('.tv-panel');

    if (panel.dataset.tvSkin !== model.skin) clearPowerEffect();
    panel.dataset.tvSkin = model.skin;
    panel.dataset.tvEra = model.era;
    updateEraLabels();
    if (panel.querySelector(".tv-standby")) renderStandbyHint();
    syncTvChannels(model.era);
}

// Y2K color preference is independent of the daily hardware rotation.
const tvColorPanel = $('.tv-panel');
const tvColorButtons = $$('.tv-color-swatch');
const tvColorStoreKey = 'sa_tv_translucent_color';

function applyTvColor(color, remember = false) {
    const selected = tvColorButtons.find(button => button.dataset.color === color);
    if (!selected) return;

    tvColorPanel.dataset.tvColor = color;
    tvColorButtons.forEach(button => {
        button.setAttribute('aria-pressed', String(button === selected));
    });
    $('#tv-color-name').textContent = selected.getAttribute('aria-label');

    if (remember) {
        try { localStorage.setItem(tvColorStoreKey, color); } catch (_) {}
    }
}

let savedTvColor = 'glacier-blue';
try { savedTvColor = localStorage.getItem(tvColorStoreKey) || savedTvColor; } catch (_) {}
applyTvColor('glacier-blue');
applyTvColor(savedTvColor);

tvColorButtons.forEach(button => {
    button.addEventListener('click', () => applyTvColor(button.dataset.color, true));
});

// Initial tuning is deferred until all television controls are initialized.

  let channelIndex=0, tvOn=false;

// ----- Analog television controls -----

const analogDial = $('#analog-channel-dial');
const analogPower = $('#analog-power');

let dialAngle = 0;

function updateAnalogControls() {

    $('#analog-channel-number').textContent =
        channels.length ? String(channelIndex + 1).padStart(2, '0') : '--';

    analogDial.style.setProperty(
        '--dial-angle',
        `${dialAngle}deg`
    );

    analogPower.setAttribute(
        'aria-pressed',
        String(tvOn)
    );
}

function tuneAnalog(direction) {
    if (!channels.length) return;

    channelIndex =
        (channelIndex + direction + channels.length)
        % channels.length;

    dialAngle += direction * 30;

    renderChannel();
}

analogDial.addEventListener('click', () => {
    tuneAnalog(1);
});

$('#analog-next').addEventListener('click', () => {
    tuneAnalog(1);
});

$('#analog-prev').addEventListener('click', () => {
    tuneAnalog(-1);
});

analogDial.addEventListener('keydown', event => {

    if (event.key === 'ArrowRight' ||
        event.key === 'ArrowUp') {

        event.preventDefault();
        tuneAnalog(1);

    } else if (event.key === 'ArrowLeft' ||
               event.key === 'ArrowDown') {

        event.preventDefault();
        tuneAnalog(-1);
    }
});

analogPower.addEventListener('click', powerToggle);

  const tvScreen=$('#tv-screen'), tvPower=$('#tv-power');
  // Independent television cabinet enclosure
const tvCabinet = $('.tv-panel .crt-tv');

if (tvCabinet && !tvCabinet.parentElement.classList.contains('tv-cabinet-shell')) {
    const shell = document.createElement('div');

    shell.className = 'tv-cabinet-shell';

    tvCabinet.before(shell);
    shell.appendChild(tvCabinet);
}
  // Keep station tuning separate from browsing programs within a station.
  const programNav = document.createElement('div');
  programNav.className = 'tv-program-nav';
  programNav.hidden = true;
  const programPrev = document.createElement('button');
  programPrev.type = 'button';
  programPrev.textContent = '← Previous program';
  const programCount = document.createElement('span');
  programCount.setAttribute('aria-live', 'polite');
  const programNext = document.createElement('button');
  programNext.type = 'button';
  programNext.textContent = 'Next program →';
  programNav.append(programPrev, programCount, programNext);
  $('#tv-program-name').closest('.tv-program').after(programNav);

  function stationPrograms(current) {
    if (!current || activeTvEra === '2020s' || current.station == null) return [];
    return tvCatalog.filter(p => p.era === activeTvEra && p.station === current.station);
  }
  function updateProgramNav(current) {
    const programs = stationPrograms(current);
    programNav.hidden = programs.length < 2;
    if (!programNav.hidden) {
      const index = programs.findIndex(p => p.id === current.id);
      programCount.textContent = `${index + 1} / ${programs.length}`;
    }
  }
  function browseStation(direction) {
    const current = channels[channelIndex];
    const programs = stationPrograms(current);
    if (programs.length < 2) return;
    const index = programs.findIndex(p => p.id === current.id);
    const next = programs[(index + direction + programs.length) % programs.length];
    channels[channelIndex] = {...next, label: current.label};
    renderChannel();
  }
  programPrev.addEventListener('click', () => browseStation(-1));
  programNext.addEventListener('click', () => browseStation(1));
  function replaceTvContent(...children) {
    disposeStreamPlayer();
    const effect = tvScreen.querySelector('.sa-power-fx');
    tvScreen.replaceChildren(...children);
    if (effect) tvScreen.append(effect);
  }
  function renderChannel() {
    updateAnalogControls();
    const current = channels[channelIndex];
    updateProgramNav(current);
    const link = $('#tv-open-youtube');
    link.hidden = !current;
    if (!current) {
      $('#tv-channel-number').textContent = 'ARCHIVE / ' + eraDisplayName(activeTvEra);
      $('#tv-program-name').textContent = 'Programming coming soon';
      link.removeAttribute('href');
      if (tvOn) {
        const empty = document.createElement('div');
        empty.className = 'tv-standby';
        const message = document.createElement('small');
        message.textContent = 'Programming coming soon';
        empty.append(message);
        replaceTvContent(empty);
      }
      return;
    }
    $('#tv-channel-number').textContent=current.label;
    $('#tv-program-name').textContent=current.title;
    $('#tv-open-youtube').href=`https://www.youtube.com/watch?v=${encodeURIComponent(current.id)}${current.start?'&t='+current.start+'s':''}`;
    if (!tvOn) return;
    const iframe=document.createElement('iframe');
    iframe.title=`Television archive: ${current.title}`;
    // YouTube's privacy-enhanced domain; external player may decline embedding.

    const apiParams = isModernTV() ? '&enablejsapi=1&origin='+encodeURIComponent(location.origin) : '';
    iframe.src=`https://www.youtube-nocookie.com/embed/${current.id}?autoplay=1&controls=1&rel=0&playsinline=1${current.start?'&start='+current.start:''}${apiParams}`;    iframe.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    iframe.referrerPolicy='strict-origin-when-cross-origin';
    iframe.allowFullscreen=true;

    const channelOverlay = document.createElement('div');
    channelOverlay.className = 'tv-channel-overlay';

    const channelLabel = document.createElement('strong');
    channelLabel.textContent = current.label;

    const channelTitle = document.createElement('span');
    channelTitle.textContent = current.title;

    channelOverlay.append(channelLabel, channelTitle);

    replaceTvContent(iframe, channelOverlay);
    if(isModernTV())attachStreamPlayer(iframe);

    window.SA_ANALYTICS?.track('tv_program_load', {
    program_title: current.title,
    tv_channel: current.label,
    tv_era: current.era || activeTvEra
});

  }
  // Power transitions live on the screen itself, outside replaceChildren().
const powerTimings = {
    woodgrain: [1650, 850],
    portable: [1000, 550],
    classic: [900, 550],
    translucent: [1100, 350],
    silver: [3000, 450],
    modern: [2000, 180]
};  let powerTimer;
  function clearPowerEffect() {
    clearTimeout(powerTimer);
    tvScreen.querySelector('.sa-power-fx')?.remove();
    tvScreen.removeAttribute('data-power-transition');
  }
  function showPowerEffect(on) {
    clearPowerEffect();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const skin = $('.tv-panel').dataset.tvSkin;
    const duration = (powerTimings[skin] || powerTimings.classic)[on ? 0 : 1];
    const fx = document.createElement('div');
    fx.className = 'sa-power-fx';
    fx.setAttribute('aria-hidden','true');
    fx.dataset.skin = skin;
    fx.dataset.motion = on ? 'on' : 'off';
    fx.style.setProperty('--power-duration', `${duration}ms`);
    if (on && ['silver','modern'].includes(skin)) {
      fx.innerHTML = skin === 'silver' ? `<svg viewBox="0 0 260 100"><text x="130" y="57" font-size="49">Akwa</text><path d="M62 70 Q130 52 201 65"/><text class="sa-boot-sub" x="130" y="88">FLATVISION</text></svg>` : `<svg viewBox="0 0 260 100"><text x="130" y="61" font-size="57">SA</text><path d="M90 70 Q140 53 186 66" stroke="#9b5cff"/><text class="sa-boot-sub" x="130" y="88">STREAM</text></svg>`;
    }
    tvScreen.dataset.powerTransition = on ? 'on' : 'off';
    tvScreen.append(fx);
    powerTimer = setTimeout(clearPowerEffect, duration);
  }
  function powerToggle() {
    clearPowerEffect();
    tvOn = !tvOn;
    tvPower.setAttribute('aria-pressed', String(tvOn));
    updateAnalogControls();
    $('#tv-live-indicator').textContent = tvOn ? 'ON AIR' : 'POWER OFF';
    $('.tv-status-light').style.background = tvOn ? '#a9ddc0' : '#ba693f';
    if (tvOn) {
      if (isModernTV()) {
        resetStreamHome(); streamPlaybackQueue = [];
        renderStreamHome();
      } else renderChannel();
    } else {
      streamHome = false;
      const standby = document.createElement('div');
      standby.className = 'tv-standby';
      standby.innerHTML = '<small class="tv-power-hint">Press power on the remote</small>';
      disposeStreamPlayer();
      tvScreen.replaceChildren(standby); // Stop YouTube immediately.
      renderStandbyHint();
    }
    showPowerEffect(tvOn);
  }

// Direct channel selection using the remote keypad

$$('.remote-keypad button').forEach(button => {
    const number = Number(button.dataset.channel);

    button.disabled = number < 1 || number > channels.length;

    button.addEventListener('click', () => {
        if (number < 1 || number > channels.length) return;
        channelIndex = number - 1;
        renderChannel();
    });
});


// ----- SA Stream: app launcher and on-demand television -----
let streamHome = false, streamView = 'home', streamCategory = 'ALL', streamEra = 'all';
let streamQuery = '', streamSelection = 0, streamTileSelection = 0, streamPlaybackQueue = [];
let streamPlayer = null, streamPlayerReady = false, streamPlayerToken = 0;
const streamApps = [
    ['SPORTS','Sports','01','sports'], ['FILM','Cinema','02','cinema'],
    ['TV','Television','03','television'], ['MUSIC','Music','04','music'],
    ['POP','Pop Culture','05','pop'], ['COMMERCIALS','Commercials','06','commercials']
];
const streamEras = ['1970s','1980s','1990s','Y2K','2000s','2020s'];
const streamYears = ['1970–1979','1980–1989','1990–1998','1999–2004','2005–2009','2010–Present'];
const popTitles = /viral|internet craze|internet culture|challenge|\bvine\b|\bsnapchat\b|\btiktok\b|\bstreamers?\b|kai cenat|druski|standing on business|double rainbow|bbc dad|hide yo kids|sweet brown|ain.t nobody got time|the dress|yanny or laurel|salt bae|cash me outside|steve jobs introduces|apple watch unveiled|apple vision pro revealed|\boscars?\b|oscar history|obama out|obama sings|president obama|election night|covid-19|barbenheimer|kanye west and sway|shia labeouf|harlem shake|rebecca black|\bchocolate rain\b|charlie bit my finger|dramatic chipmunk|evolution of dance|susan boyle|jk wedding|harambe|puppet pals/i;
function isModernTV() { return $('.tv-panel').dataset.tvSkin === 'modern'; }
function getChannelCategory(channel) { return String(channel.category || '').toUpperCase(); }
function streamAppOf(channel) {
    const c = getChannelCategory(channel);
    if (channel.station === 1 || ['NBA','MLB','WWE','WWF','NCAA','BOXING','OLYMPICS','GOLF','TENNIS','ABA','TRACK & FIELD','HORSE RACING','ESPN'].includes(c)) return 'SPORTS';
    if (c === 'MUSIC' || channel.station === 2) return 'MUSIC';
    if (c === 'FILM') return 'FILM';
    if (c === 'COMMERCIALS') return 'COMMERCIALS';
    if (['INTERNET','NEWS'].includes(c) || popTitles.test(channel.title)) return 'POP';
    return 'TV';
}
function getStreamLibrary() {
    const terms = streamQuery.toLowerCase().split(/\s+/).filter(Boolean);
    return channels.map((channel, originalIndex) => ({...channel, originalIndex})).filter(channel => {
        const app = streamAppOf(channel);
        if (streamCategory !== 'ALL' && app !== streamCategory && getChannelCategory(channel) !== streamCategory) return false;
        // TV is distinct from Pop Culture even when both share older TV metadata.
        if (streamCategory === 'TV' && app !== 'TV') return false;
        if (streamEra !== 'all' && channel.era !== streamEra) return false;
        const searchable = [channel.title, channel.category, channel.stationName, channel.year, eraDisplayName(channel.era),
            streamApps.find(a=>a[0]===app)?.[1], app==='FILM'?'film movie cinema':''].join(' ').toLowerCase();
        return terms.every(term=>searchable.includes(term));
    });
}
function resetStreamHome() {
    streamHome = true; streamView = 'home'; streamCategory = 'ALL'; streamEra = 'all'; streamQuery = ''; streamSelection = 0;
    streamTileSelection = 0;
}
function openStreamHome(category = 'ALL', era = 'all') {
    if (!isModernTV()) return;
    if (!tvOn) powerToggle();
    if (!tvOn) return;
    resetStreamHome();
    if (category !== 'ALL' || era !== 'all') {
        streamView = 'library'; streamCategory = category; streamEra = era;
    }
    renderStreamHome();
}
function openStreamLibrary(category = 'ALL', era = 'all') {
    streamCategory = category; streamEra = era; streamQuery = ''; streamSelection = 0;
    streamView = 'library'; renderStreamHome();
}
function streamElement(tag, cls, value) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (value != null) el.textContent = value;
    return el;
}
function streamSelectedItems() {
    return [...tvScreen.querySelectorAll(streamView === 'home' ? '.stream-tile' : '.stream-library-item')];
}
function updateStreamHighlight(scroll = true) {
    const items = streamSelectedItems();
    const selected = streamView === 'home' ? streamTileSelection : streamSelection;
    items.forEach((item,i) => {
        item.classList.toggle('is-selected',i===selected);
        if(i===selected)item.setAttribute('aria-current','true');else item.removeAttribute('aria-current');
    });
    const active = items[selected];
    const container = tvScreen.querySelector('.stream-content');
    if (scroll && active && container) {
        const a=active.getBoundingClientRect(), b=container.getBoundingClientRect();
        if(a.top<b.top)container.scrollTop-=b.top-a.top;
        else if(a.bottom>b.bottom)container.scrollTop+=a.bottom-b.bottom;
    }
}
function makeStreamTile(label, subtitle, kind, action, cover) {
    const tile=streamElement('button','stream-tile');
    tile.type='button'; tile.dataset.kind=kind;
    if(cover) {
        const art=streamElement('img','stream-tile-art'); art.alt=''; art.loading='lazy';
        art.src='https://i.ytimg.com/vi/'+encodeURIComponent(cover.id)+'/mqdefault.jpg';
        art.addEventListener('error',()=>art.remove(),{once:true}); tile.append(art);
    }
    const copy=streamElement('span','stream-tile-copy');
    copy.append(streamElement('strong','',label));
    if(subtitle)copy.append(streamElement('small','',subtitle));
    tile.append(copy);
    tile.addEventListener('click',()=>{ streamTileSelection=streamSelectedItems().indexOf(tile); action(); });
    return tile;
}
function renderStreamContent(screen) {
    const content=screen.querySelector('.stream-content');
    const count=screen.querySelector('.stream-result-count');
    const heading=screen.querySelector('.stream-category-title');
    content.replaceChildren(); content.scrollTop=0;
    if(streamView==='home') {
        heading.textContent='Your apps'; count.textContent=channels.length+' programs';
        const apps=streamElement('div','stream-tile-grid');
        for(const [key,label,,kind] of streamApps) {
            const matches=channels.filter(c=>streamAppOf(c)===key);
            const cover=matches.find(c=>c.era==='2020s')||matches[0];
            apps.append(makeStreamTile(label,matches.length+' programs',kind,()=>openStreamLibrary(key),cover));
        }
        content.append(apps,streamElement('div','stream-section-label','Explore an era'));
        const eras=streamElement('div','stream-tile-grid stream-era-grid');
        streamEras.forEach((era,i)=>eras.append(makeStreamTile(eraDisplayName(era),streamYears[i],'era-'+i,()=>openStreamLibrary('ALL',era))));
        content.append(eras);
        const all=streamElement('div','stream-tile-grid');
        all.append(makeStreamTile('All programs','Complete archive','archive',()=>openStreamLibrary()));
        content.append(all);
    } else {
        const library=getStreamLibrary();
        const category=streamApps.find(a=>a[0]===streamCategory)?.[1]||({NBA:'Basketball',MLB:'Baseball',ALL:'All programs'}[streamCategory]||streamCategory);
        heading.textContent=category+(streamEra==='all'?'':' · '+eraDisplayName(streamEra));
        count.textContent=library.length+(library.length===1?' program':' programs');
        streamSelection=Math.max(0,Math.min(streamSelection,library.length-1));
        const list=streamElement('div','stream-library');
        if(!library.length)list.append(streamElement('p','stream-empty','No programs match. Try another search or era.'));
        library.forEach((channel,index)=>{
            const item=streamElement('button','stream-library-item');item.type='button';
            item.append(streamElement('small','',[channel.year,eraDisplayName(channel.era),getChannelCategory(channel)].filter(Boolean).join(' · ')),
                streamElement('strong','',channel.title));
            item.addEventListener('click',()=>{streamSelection=index;playStreamSelection();});
            list.append(item);
        });
        content.append(list);
    }
    updateStreamHighlight();
}
function renderStreamHome() {
    const screen=streamElement('div','stream-home-screen');
    const header=streamElement('div','stream-screen-header');
    const brand=streamElement('div','stream-screen-brand');brand.innerHTML='SA <span>stream</span>';
    const count=streamElement('small','stream-result-count');count.setAttribute('aria-live','polite');
    header.append(brand,count);
    const filters=streamElement('div','stream-filters');
    const search=streamElement('input');search.type='search';search.placeholder='Search titles, people, years';
    search.setAttribute('aria-label','Search television archive');search.value=streamQuery;
    const era=streamElement('select');era.setAttribute('aria-label','Filter by era');
    for(const key of ['all',...streamEras]){
        const option=streamElement('option','',key==='all'?'All eras':eraDisplayName(key));option.value=key;era.append(option);
    }
    era.value=streamEra;
    const searchRefresh=()=>{streamView='library';streamSelection=0;renderStreamContent(screen);};
    search.addEventListener('input',()=>{streamQuery=search.value.trim();searchRefresh();});
    era.addEventListener('change',()=>{streamEra=era.value;searchRefresh();});
    filters.append(search,era);
    screen.append(header,filters,streamElement('div','stream-category-title'),streamElement('div','stream-content'));
    replaceTvContent(screen);
    $('#tv-channel-number').textContent='SA STREAM / ARCHIVE';
    $('#tv-program-name').textContent='Browse the collection';
    $('#tv-open-youtube').hidden=true;
    $('#tv-live-indicator').textContent='ON AIR';
    renderStreamContent(screen);
}
function playStreamSelection() {
    if(!tvOn||!streamHome)return;
    if(streamView==='home'){streamSelectedItems()[streamTileSelection]?.click();return;}
    const library=getStreamLibrary(), selected=library[streamSelection];if(!selected)return;
    streamPlaybackQueue=library.map(c=>c.originalIndex);
    channelIndex=selected.originalIndex;streamHome=false;$('#tv-live-indicator').textContent='ON AIR';renderChannel();
}
function stepStreamVideo(direction){
    const queue=streamPlaybackQueue.length?streamPlaybackQueue:channels.map((_,i)=>i);
    if(!queue.length)return;
    const pos=queue.indexOf(channelIndex);
    const index=pos<0?(direction>0?0:queue.length-1):(pos+direction+queue.length)%queue.length;
    channelIndex=queue[index];streamSelection=index;renderChannel();
}
function disposeStreamPlayer(){
    streamPlayerToken++;streamPlayerReady=false;
    if(streamPlayer){try{streamPlayer.destroy();}catch(_){}streamPlayer=null;}
}
async function attachStreamPlayer(iframe) {
    const token=streamPlayerToken;
    try {
        await window.SA_LOAD_YOUTUBE();
        if(token!==streamPlayerToken||!iframe.isConnected)return;
        streamPlayer=new YT.Player(iframe,{events:{
            onReady:()=>{if(token===streamPlayerToken)streamPlayerReady=true;},
            onError:()=>{if(token===streamPlayerToken)streamPlayerReady=false;}
        }});
    } catch (_) { /* Native embedded controls remain available. */ }
}
function toggleStreamVideo(){
    if(!streamPlayerReady||!streamPlayer){
        $('#tv-live-indicator').textContent='USE PLAYER CONTROLS';return;
    }
    try {
        const state=streamPlayer.getPlayerState();
        if(state===1||state===3)streamPlayer.pauseVideo();
        else streamPlayer.playVideo();
        $('#tv-live-indicator').textContent='ON AIR';
    }catch(_){$('#tv-live-indicator').textContent='USE PLAYER CONTROLS';}
}
$('#stream-home').addEventListener('click',()=>openStreamHome());
$('#stream-back').addEventListener('click',()=>{
    if(!tvOn||!isModernTV())return;
    if(!streamHome){streamHome=true;streamView='library';renderStreamHome();}
    else if(streamView==='library')openStreamHome();
});
function navigateStream(key) {
    if(!tvOn||!isModernTV())return;
    if(!streamHome){
        if(key==='left'||key==='right')stepStreamVideo(key==='left'?-1:1);
        else if(key==='ok')toggleStreamVideo();
        return;
    }
    if(key==='ok'){playStreamSelection();return;}
    const items=streamSelectedItems();if(!items.length)return;
    if(streamView==='home'){
        const jump=key==='up'?-3:key==='down'?3:key==='left'?-1:1;
        streamTileSelection=Math.max(0,Math.min(items.length-1,streamTileSelection+jump));
    }else{
        const jump=key==='up'||key==='left'?-1:1;
        streamSelection=(streamSelection+jump+items.length)%items.length;
    }
    updateStreamHighlight();
}
$$('.stream-dpad [data-nav]').forEach(button=>button.addEventListener('click',()=>navigateStream(button.getAttribute('aria-label').toLowerCase())));
$('#stream-ok').addEventListener('click',()=>navigateStream('ok'));
$$('.stream-shortcuts button').forEach(button=>{
    if(button.dataset.category==='FC'){button.dataset.category='POP';button.textContent='POP';}
    button.addEventListener('click',()=>openStreamHome(button.dataset.category));
});
$('.tv-panel').addEventListener('keydown',event=>{
    if(!tvOn||!isModernTV()||event.target.matches('input,select,textarea,iframe'))return;
    const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};
    if(keys[event.key]){event.preventDefault();navigateStream(keys[event.key]);}
});

// Era changes are handled synchronously by syncTvChannels.
  tvPower.addEventListener('click',powerToggle);
  $('#tv-next').addEventListener('click',()=>{if(isModernTV()&&tvOn){if(!streamHome)stepStreamVideo(1);return;}if(channels.length){channelIndex=(channelIndex+1)%channels.length;renderChannel();}});
  $('#tv-prev').addEventListener('click',()=>{if(isModernTV()&&tvOn){if(!streamHome)stepStreamVideo(-1);return;}if(channels.length){channelIndex=(channelIndex+channels.length-1)%channels.length;renderChannel();}});
  applyTelevisionModel();
  setInterval(applyTelevisionModel, 60000);

  // ----- Film shelf: exact titles, years, URL, and edition notes from Letterboxd. -----
  const films=Array.isArray(window.PHYSICAL_FILMS)?window.PHYSICAL_FILMS:[];
  const featuredPositions=[1,2,3,4,5,9,11,13,18,24,31,34,45,53,59,60,61,77];
  const filmRail=$('#film-rail'), filmGrid=$('#film-grid'), dialog=$('#film-dialog');
  $('#film-count').textContent=`${films.length} FILMS`;
  $('#film-dialog-title').textContent=`${films.length} films on the wall.`;
  function sleeveColors(name){
    let hash=2166136261;
    for (const character of name) hash=(Math.imul(hash^character.charCodeAt(0),16777619))>>>0;
    const hue=hash%360;
    return [`hsl(${hue} 28% 29%)`,`hsl(${(hue+42)%360} 34% 12%)`];
  }
  function makeFilmSlot(film){
    const slot=document.createElement('a');slot.className='film-slot';slot.href=film.url;
    slot.target='_blank';slot.rel='noopener noreferrer';slot.title=`${film.name} (${film.year}) — open Letterboxd`;
    const sleeve=document.createElement('span');sleeve.className='film-sleeve';
    const [a,b]=sleeveColors(film.name);sleeve.style.setProperty('--sleeve-a',a);sleeve.style.setProperty('--sleeve-b',b);
    const yr=document.createElement('span');yr.className='film-year';yr.textContent=film.year;
    const title=document.createElement('span');title.className='film-title';title.textContent=film.name;
    if(film.name.length>49) title.style.fontSize='12px';
    else if(film.name.length>29) title.style.fontSize='15px';
    const format=document.createElement('span');format.className='film-format';format.textContent=film.criterion?'CRITERION COLLECTION':film.steelbook?'STEELBOOK':'PHYSICAL EDITION';
    sleeve.append(yr,title,format);
    const label=document.createElement('span');label.className='film-slot-label';label.textContent=film.name;
    slot.append(sleeve,label);return slot;
  }
  featuredPositions.forEach(n=>{const f=films.find(x=>x.position===n);if(f)filmRail.append(makeFilmSlot(f));});
  function renderFilmGrid(){
    const search=$('#film-search').value.trim().toLowerCase();const filter=$('#film-filter').value;
    const matches=films.filter(f=>{
      const q=f.name.toLowerCase().includes(search)||String(f.year).includes(search);
      return q&&(filter==='all'||(filter==='criterion'&&f.criterion)||(filter==='steelbook'&&f.steelbook));
    });
    filmGrid.replaceChildren(...matches.map(makeFilmSlot));
    $('#dialog-count').textContent=`SHOWING ${matches.length} OF ${films.length} TITLES`;
  }
  $('#browse-films').addEventListener('click',()=>{renderFilmGrid();dialog.showModal();});
  $('#film-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  $('#film-search').addEventListener('input',renderFilmGrid);
  $('#film-filter').addEventListener('change',renderFilmGrid);

function eraDisplayName(era) {
    return era === '2020s' ? 'Modern' : era;
}
function eraDisplayLabel(era) {
    const dates = {'1970s':'1970–1979','1980s':'1980–1989','1990s':'1990–1998',Y2K:'1999–2004','2000s':'2005–2009','2020s':'2010–Present'};
    const name = eraDisplayName(era);
    return dates[era] ? `${name} (${dates[era]})` : name;
}
function updateEraLabels() {
    const music = $('.jukebox-panel');
    const tv = $('.tv-panel');
    const musicNames = {turntable:'AKWA Hi-Fi 33',walkman:'AKWA Stereo 80',boombox:'AKWA Mega Bass',discman:'AKWA CD Digital',ipod:'AKWA Nano',streaming:'SA Music'};
    const tvNames = {woodgrain:'AKWA Colorvision',portable:'AKWA Portable Color',classic:'AKWA Vision',translucent:'AKWA Crystal',silver:'AKWA Flatvision',modern:'SA Stream'};
    const musicName = musicNames[music.dataset.musicSkin];
    const tvName = tvNames[tv.dataset.tvSkin];
    if (musicName) $('#jukebox-era-label').textContent = `${eraDisplayName(music.dataset.musicEra)} / ${musicName}`;
    if (tvName) {
        $('#tv-era-label').textContent = `${eraDisplayName(tv.dataset.tvEra)} / ${tvName}`;
        $('.tv-under > span:first-child').textContent = tvName.toUpperCase();
    }
    $('#era-selection-note').textContent = selectedMediaEra === 'auto' ? `Daily rotation · ${eraDisplayLabel(music.dataset.musicEra)}` : `${eraDisplayLabel(selectedMediaEra)} selected`;
}
function renderStandbyHint() {
    const hint = $('.tv-power-hint');
    if (hint) hint.textContent = $('.tv-panel').dataset.tvSkin === 'woodgrain' ? 'Turn the power dial to ON' : 'Press power on the remote';
}
$$('[data-era-choice]').forEach(button => button.addEventListener('click', () => {
    selectedMediaEra = button.dataset.eraChoice;
    $$('[data-era-choice]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    applyMusicModel();
    applyTelevisionModel();
    const model = getDailyMusicModel();

window.SA_ANALYTICS?.track('device_change', {
    device_name: model.name,
    music_era: model.era
});
}));

})();

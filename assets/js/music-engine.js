/* SA MUSIC — Shared YouTube playback engine v4 — era queues and cassette transport */
(() => {
  'use strict';
  // One API loader for both music and SA Stream. Does not replace the global callback.
  let apiPromise;
  window.SA_LOAD_YOUTUBE = () => {
    if(window.YT && window.YT.Player) return Promise.resolve();
    if(apiPromise)return apiPromise;
    apiPromise=new Promise((resolve,reject)=>{
      let script=document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
      const start=Date.now(); let timer;
      const fail=()=>{clearInterval(timer);if(script)script.remove();reject(new Error('YouTube API unavailable'));};
      if(!script){
        script=document.createElement('script');
        script.src='https://www.youtube.com/iframe_api';
        script.async=true;document.head.append(script);
      }
      script.addEventListener('error',fail,{once:true});
      timer=setInterval(()=>{
        if(window.YT&&window.YT.Player){clearInterval(timer);script.removeEventListener('error',fail);resolve();}
        else if(Date.now()-start>12000){script.removeEventListener('error',fail);fail();}
      },100);
    }).catch(e=>{apiPromise=null;throw e;});
    return apiPromise;
  };
  const $=s=>document.querySelector(s), tracks=window.SA_MUSIC||[];
  if(!tracks.length)return;
  let trackIndex=0,player=null,playerReady=false,apiLoading=false,initializing=false;
  let playbackState='idle',shuffle=false,repeat=false,history=[];
  let elapsed=0,duration=0,progressTimer=null,queueEra='all',queue=tracks.map((_,i)=>i);
  let visitedEras=new Set(), winding=false;
  // Shared persisted volume: applies to music, never to the separate TV player.
  let volume=100;
  try{const saved=localStorage.getItem('sa_music_volume');if(saved!==null&&Number.isFinite(Number(saved)))volume=Math.max(0,Math.min(100,Math.round(Number(saved))));}catch(_){}
  function rememberVolume(value){
    volume=value;try{localStorage.setItem('sa_music_volume',String(volume));}catch(_){}
  }
  function setVolume(value){
    if(!Number.isFinite(Number(value)))return;
    const target=Math.max(0,Math.min(100,Math.round(Number(value))));
    if(playerReady&&player&&typeof player.setVolume==='function'){
      try{player.setVolume(target);if(target>0&&player.isMuted?.())player.unMute?.();}catch(_){}
    }
    rememberVolume(target);publish();
  }
  function syncVolume(){
    if(!playerReady||!player||typeof player.getVolume!=='function')return;
    try{const actual=player.getVolume();if(Number.isFinite(actual)&&Math.abs(actual-volume)>=1)rememberVolume(Math.max(0,Math.min(100,Math.round(actual))));}catch(_){}
  }
  const preferred={
    '1970s':['Stevie Wonder','As'],
    '1980s':['Michael Jackson','Billie Jean'],
    '1990s':['Montell Jordan','This Is How We Do It'],
    Y2K:['Outkast','Ms. Jackson'],
    '2000s':['Kanye West','Good Life']
  };
  const normalize=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
  function preferredIndex(era){
    const pick=preferred[era];if(!pick)return -1;
    return tracks.findIndex(t=>t.era===era&&normalize(t.artist).includes(normalize(pick[0]))&&normalize(t.title)===normalize(pick[1]));
  }
  function buildQueue(era){
    const q=tracks.map((t,i)=>({t,i})).filter(({t})=>era==='all'||t.era===era).map(({i})=>i);
    const first=preferredIndex(era),pos=q.indexOf(first);
    if(pos>0){q.splice(pos,1);q.unshift(first);}
    return q;
  }
  const currentTrack=()=>tracks[trackIndex];
  const getState=()=>({track:currentTrack(),index:trackIndex,total:tracks.length,queueEra,queueTotal:queue.length,queuePosition:queue.indexOf(trackIndex),state:playbackState,playing:playbackState==='playing',elapsed,duration,ready:playerReady,shuffle,repeat,winding,volume});
  const publish=()=>document.dispatchEvent(new CustomEvent('sa-music-state',{detail:getState()}));
  const formatTime=s=>{const n=Math.max(0,Math.floor(Number(s)||0));return `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;};
  function renderProgress(){
    $('#music-test-elapsed').textContent=formatTime(elapsed);
    $('#music-test-duration').textContent=formatTime(duration);
    $('#music-test-progress').value=duration>0?Math.min(100,100*elapsed/duration):0;
  }
  function renderTrack(){
    const t=currentTrack();
    $('#music-test-title').textContent=t.title;
    $('#music-test-artist').textContent=t.artist;
    $('#music-test-album').textContent=[t.album,t.year].filter(Boolean).join(' · ');
    $('#music-test-link').href='https://www.youtube.com/watch?v='+encodeURIComponent(t.youtubeId);
    elapsed=duration=0;renderProgress();publish();
  }
  function status(state,message){playbackState=state;$('#music-test-status').textContent=message;publish();}
  function setQueueEra(era){
    if(era===queueEra)return;
    queueEra=era;queue=buildQueue(era);history=[];
    // Preserve active audio across cabinet changes. A silent device starts its own era.
    const active=['playing','buffering'].includes(playbackState);
    if(queue.length&&!active&&!initializing&&!apiLoading&&(!queue.includes(trackIndex)||(!visitedEras.has(era)&&era!=='all'))){
      switchTrack(queue[0],false,false);
    }else publish();
    if(!queue.length)$('#music-test-status').textContent='This era is coming soon. Current audio, if any, can finish.';
  }
  function updateProgress(){
    if(winding||!playerReady||!player||!['playing','paused','ready'].includes(playbackState))return;
    syncVolume();elapsed=player.getCurrentTime()||0;duration=player.getDuration()||0;renderProgress();publish();
  }
  function reveal(){$('.jukebox-panel').classList.add('music-player-open');}
  function onPlayerStateChange(event){
    switch(event.data){
      case YT.PlayerState.PLAYING:visitedEras.add(queueEra);status('playing','Playing through YouTube.');updateProgress();break;
      case YT.PlayerState.PAUSED:status('paused','Paused.');updateProgress();break;
      case YT.PlayerState.BUFFERING:status('buffering','Buffering…');break;
      case YT.PlayerState.CUED:status('ready','Ready to play.');updateProgress();break;
      case YT.PlayerState.ENDED:
        status('ended','Song finished.');
        if(repeat&&queue.includes(trackIndex)){player.seekTo(0,true);player.playVideo();}else changeTrack(1);
        break;
    }
  }
  function onPlayerError(event){
    const errors={2:'Invalid YouTube video ID.',5:'HTML5 playback error.',100:'Video removed or unavailable.',101:'Embedding is disabled.',150:'Embedding is disabled.',153:'YouTube could not identify the client.'};
    status('error',errors[event.data]||`YouTube error: ${event.data}`);
    console.warn('SA Music playback error:',event.data,currentTrack());
  }
  function createPlayer(){
    if(player||initializing)return;
    initializing=true;
    player=new YT.Player('music-youtube-player',{
      width:'100%',height:'200',videoId:currentTrack().youtubeId,
      playerVars:{autoplay:0,controls:1,playsinline:1,origin:window.location.origin},
      events:{onReady:()=>{playerReady=true;initializing=false;setVolume(volume);status('ready','Player ready. Press Play to start.');if(!progressTimer)progressTimer=setInterval(updateProgress,500);},onStateChange:onPlayerStateChange,onError:onPlayerError,onAutoplayBlocked:()=>status('ready','Press Play inside YouTube to start.')}
    });
  }
  async function initializeYouTube(){
    if(apiLoading||initializing)return;
    apiLoading=true;status('loading','Initializing YouTube…');
    try{await window.SA_LOAD_YOUTUBE();apiLoading=false;createPlayer();}
    catch(_){apiLoading=false;initializing=false;status('error','Unable to load the YouTube API.');}
  }
  function play(){
    if(initializing||apiLoading)return;
    winding=false;
    if(!queue.includes(trackIndex)&&!['playing','buffering'].includes(playbackState)){
      if(!queue.length){status('idle','This era is coming soon.');return;}
      switchTrack(queue[0],true);return;
    }
    reveal();
    if(!playerReady){initializeYouTube();return;}
    player.playVideo();
  }
  function pause(){if(playerReady)player.pauseVideo();}
  function switchTrack(index,autoplay,remember=true){
    if(!Number.isInteger(index)||!queue.includes(index)||initializing||apiLoading)return;
    if(remember&&index!==trackIndex)history.push(trackIndex);
    winding=false;trackIndex=index;playbackState=autoplay?'buffering':'idle';renderTrack();
    if(!playerReady){if(autoplay)play();return;}
    if(autoplay){status('buffering','Loading music…');player.loadVideoById(currentTrack().youtubeId);}
    else{status('ready','Ready to play.');player.cueVideoById(currentTrack().youtubeId);}
  }
  function changeTrack(direction){
    if(initializing||apiLoading)return;
    const autoplay=['playing','ended','buffering'].includes(playbackState);
    if(!queue.length){$('#music-test-status').textContent='This era is coming soon.';return;}
    const pos=queue.indexOf(trackIndex);
    let index=queue[pos<0?(direction>0?0:queue.length-1):(pos+direction+queue.length)%queue.length];
    if(shuffle&&direction<0){
      while(history.length){const previous=history.pop();if(queue.includes(previous)){switchTrack(previous,autoplay,false);return;}}
    }
    if(shuffle&&direction>0&&queue.length>1){
      const choices=queue.filter(i=>i!==trackIndex);index=choices[Math.floor(Math.random()*choices.length)];
    }
    switchTrack(index,autoplay);
  }
  function selectTrack(index){reveal();switchTrack(index,true);}
  function seek(seconds){
    if(playerReady&&duration>0&&Number.isFinite(seconds)){
      elapsed=Math.max(0,Math.min(duration,seconds));player.seekTo(elapsed,true);renderProgress();publish();
    }
  }
  // Manual winding is silent; use the loaded track's duration instead of guessing lengths.
  function beginWind(){
    if(!playerReady||!duration||!queue.includes(trackIndex))return false;
    player.pauseVideo();winding=true;publish();return true;
  }
  function wind(direction,seconds=8){
    if(!winding||!playerReady||!duration)return false;
    const target=elapsed+direction*seconds;
    if(target>=duration){
      const p=queue.indexOf(trackIndex);
      if(p>=0&&p<queue.length-1){switchTrack(queue[p+1],false);return false;}
    }
    seek(target);
    return target>0&&target<duration;
  }
  function endWind(){winding=false;publish();}
  function setMode(mode,enabled){if(mode==='shuffle')shuffle=Boolean(enabled);if(mode==='repeat')repeat=Boolean(enabled);publish();}
  $('#music-test-play').addEventListener('click',play);
  $('#music-test-pause').addEventListener('click',pause);
  $('#music-test-next').addEventListener('click',()=>changeTrack(1));
  $('#music-test-prev').addEventListener('click',()=>changeTrack(-1));
  window.SA_MUSIC_ENGINE={play,pause,next:()=>changeTrack(1),previous:()=>changeTrack(-1),selectTrack,seek,setMode,getState,setQueueEra,beginWind,wind,endWind,setVolume};
  renderTrack();
})();

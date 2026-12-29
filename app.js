(()=>{
'use strict';
const tracks=[
{id:'weeknd',title:'Blinding Lights',artist:'The Weeknd',album:'After Hours',video:'4NRXx6U8ABQ',genre:'pop',realm:'neon',glyph:'◉',tone:['#8e243c','#e47d57'],official:'https://www.youtube.com/watch?v=4NRXx6U8ABQ'},
{id:'billie',title:'BIRDS OF A FEATHER',artist:'Billie Eilish',album:'HIT ME HARD AND SOFT',video:'V9PVRfjEBTI',genre:'alt',realm:'cold',glyph:'✧',tone:['#264a56','#9dbdb0'],official:'https://www.youtube.com/watch?v=V9PVRfjEBTI'},
{id:'dua',title:'Houdini',artist:'Dua Lipa',album:'Radical Optimism',video:'suAR1PYFNYA',genre:'pop',realm:'neon',glyph:'✺',tone:['#225c66','#d66c81'],official:'https://www.youtube.com/watch?v=suAR1PYFNYA'},
{id:'gaga',title:'Abracadabra',artist:'Lady Gaga',album:'MAYHEM',video:'vBynw9Isr28',genre:'pop',realm:'gothic',glyph:'✥',tone:['#5c1f30','#d74d53'],official:'https://www.youtube.com/watch?v=vBynw9Isr28'},
{id:'taylor',title:'Anti-Hero',artist:'Taylor Swift',album:'Midnights',video:'b1kbLwvqugk',genre:'pop',realm:'cold',glyph:'☾',tone:['#314466','#a77aa0'],official:'https://www.youtube.com/watch?v=b1kbLwvqugk'},
{id:'linkin',title:'Numb',artist:'Linkin Park',album:'Meteora',video:'kXYiU_JCYtU',genre:'rock',realm:'gothic',glyph:'✕',tone:['#272d39','#9a433f'],official:'https://www.youtube.com/watch?v=kXYiU_JCYtU'},
{id:'arctic',title:'Do I Wanna Know?',artist:'Arctic Monkeys',album:'AM',video:'bpOSxM0rNPM',genre:'alt',realm:'gothic',glyph:'⌁',tone:['#202633','#8793a9'],official:'https://www.youtube.com/watch?v=bpOSxM0rNPM'},
{id:'bruno',title:"That's What I Like",artist:'Bruno Mars',album:'24K Magic',video:'PMivT7MJ41M',genre:'pop',realm:'neon',glyph:'✦',tone:['#704528','#c78b7d'],official:'https://www.youtube.com/watch?v=PMivT7MJ41M'},
{id:'kendrick',title:'Not Like Us',artist:'Kendrick Lamar',album:'Single',video:'H58vbez_m4E',genre:'hip-hop',realm:'gothic',glyph:'♟',tone:['#28131e','#c75d74'],official:'https://www.youtube.com/watch?v=H58vbez_m4E'},
{id:'apt',title:'APT.',artist:'ROSÉ & Bruno Mars',album:'rosie',video:'ekr2nIex040',genre:'k-pop',realm:'neon',glyph:'✷',tone:['#8e3952','#e0a4a7'],official:'https://www.youtube.com/watch?v=ekr2nIex040'}
];
const $=id=>document.getElementById(id);
const AUDIUS='https://api.audius.co/v1',APP='app_name=AFTERHOURS';
try{JSON.parse(localStorage.getItem('ah3-added')||'[]').forEach(t=>{if(t.source==='audius'?/^\w+$/.test(t.aid):/^[\w-]{11}$/.test(t.video))tracks.push(t)})}catch{}
let results=[];
const safe=(fn,fallback)=>{try{return fn()}catch{return fallback}};const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// The YouTube IFrame API now owns the player mount; no stale iframe listener remains.
let view='discover',genre='all',realm='all',query='',current=null,queue=safe(()=>JSON.parse(localStorage.getItem('ah3-queue')||'[]'),[]),likedData=safe(()=>JSON.parse(localStorage.getItem('ah3-liked')||'[]'),[]),liked=new Set(Array.isArray(likedData)?likedData:[]),shuffle=false,toastTimer=null;
queue=Array.isArray(queue)?queue.filter(id=>tracks.some(t=>t.id===id)):[];
let lists=safe(()=>JSON.parse(localStorage.getItem('ah3-lists')||'[]'),[]);if(!Array.isArray(lists))lists=[];
function store(){safe(()=>{localStorage.setItem('ah3-lists',JSON.stringify(lists));localStorage.setItem('ah3-added',JSON.stringify(tracks.filter(t=>(t.genre==='youtube'||t.genre==='audius')&&(t.keep||liked.has(t.id)||queue.includes(t.id)||lists.some(l=>l.ids.includes(t.id))))));localStorage.setItem('ah3-queue',JSON.stringify(queue));localStorage.setItem('ah3-liked',JSON.stringify([...liked]))},null)}
function svgCover(t,i){const [a,b]=t.tone;const forms=[`<path d="M0 190L38 132 72 153 117 91 152 139 206 57 240 140 281 105 340 153V220H0Z" fill="#161820"/><path d="M70 220V134L107 96 144 134V220M185 220V111L216 74 247 111V220" fill="#090d12"/><path d="M84 143L107 115 130 143M196 121L216 91 236 121" stroke="#c78b7d" stroke-opacity=".7" fill="none" stroke-width="2"/>`,`<path d="M0 220V154L52 122 98 157 146 98 193 149 248 104 291 143 340 126V220Z" fill="#131923"/><path d="M45 220V137L83 108 121 137V220M207 220V124L243 91 279 124V220" fill="#0a1017"/>`,`<path d="M0 220V156L62 125 105 146 151 102 199 150 245 113 287 151 340 132V220Z" fill="#181522"/><path d="M105 220V135L145 86 185 135V220" fill="#0a0d13"/><path d="M121 144L145 112 169 144" stroke="#cb8084" fill="none" stroke-width="2"/>`,`<path d="M0 220V143L49 120 86 150 136 90 178 149 227 110 280 151 340 127V220Z" fill="#19171c"/><path d="M28 220V137L67 104 106 137V220M208 220V131L245 96 282 131V220" fill="#0c0e14"/>`];const x=[244,86,253,96][i%4],y=[55,64,57,46][i%4];return `<svg viewBox="0 0 340 220" role="img" aria-label="Original gothic signal artwork for ${escapeHtml(t.title)}"><defs><linearGradient id="cover-${i}" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><radialGradient id="moon-${i}"><stop stop-color="#edd6e0"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></radialGradient></defs><rect width="340" height="220" fill="url(#cover-${i})"/><circle cx="${x}" cy="${y}" r="42" fill="#e7c0c9" opacity=".12"/><circle cx="${x}" cy="${y}" r="27" fill="url(#moon-${i})"/>${forms[i%4]}<path d="M0 192H340" stroke="#d5a6a0" stroke-opacity=".25"/><path d="M170 0V220M0 110H340" stroke="#fff" stroke-opacity=".07" stroke-dasharray="3 8"/><text x="14" y="18" fill="#fff" opacity=".8" font-size="8" font-family="Orbitron, sans-serif" letter-spacing="2">AFTERHOURS / 0${i+1}</text></svg>`}
function filtered(){let list=view==='results'?results.slice():view==='saved'?tracks.filter(t=>liked.has(t.id)):view==='queue'?queue.map(id=>tracks.find(t=>t.id===id)).filter(Boolean):tracks.slice();if(genre!=='all')list=list.filter(t=>t.genre===genre);if(realm!=='all')list=list.filter(t=>t.realm===realm);if(query)list=list.filter(t=>(t.title+' '+t.artist+' '+t.album+' '+t.genre).toLowerCase().includes(query));return list}
function render(){const items=filtered();$('catalog').innerHTML=items.length?items.map((t,i)=>{const n=tracks.indexOf(t);return `<article class="track-card ${current?.id===t.id?'current':''}" data-track-card="${t.id}"><div class="cover">${discMarkup(t,false,'cover-disc')}<button class="cover-play" data-play="${t.id}" type="button" aria-label="Play ${escapeHtml(t.title)}">▶</button></div><div class="track-copy"><strong>${escapeHtml(t.title)}</strong><small>${escapeHtml(t.artist)} <span class="track-album">· ${escapeHtml(t.album)}</span></small></div><div class="track-actions"><button data-play="${t.id}" title="Play ${escapeHtml(t.title)}" aria-label="Play ${escapeHtml(t.title)}">▶</button><button class="${liked.has(t.id)?'saved':''}" data-like="${t.id}" title="Save track" aria-label="Save ${escapeHtml(t.title)}">${liked.has(t.id)?'♥':'♡'}</button><button data-add="${t.id}" title="Add to queue" aria-label="Add ${escapeHtml(t.title)} to queue">＋</button><button data-inspect="${t.id}" title="Inspect disc" aria-label="Inspect ${escapeHtml(t.title)}">ⓘ</button><span class="tag">${t.genre.toUpperCase()}</span></div></article>`}).join(''):`<div class="empty-state">NO SIGNAL FOUND AT THIS FREQUENCY.<br>Try another search, genre or district.</div>`;$('resultCount').textContent=`${String(items.length).padStart(2,'0')} / ${view==='saved'?'SAVED RELICS':view==='queue'?'UP NEXT':'OFFICIAL SOURCES'}`;$('catalogTitle').textContent=view==='saved'?'My relics':view==='queue'?'Up next':view==='results'?'Search results':'Signal archive';$('viewLabel').textContent=view==='saved'?'MY RELICS':view==='queue'?'UP NEXT':'CITY MAP';document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));document.querySelectorAll('[data-genre]').forEach(b=>b.classList.toggle('active',b.dataset.genre===genre));document.querySelectorAll('[data-realm]').forEach(b=>b.classList.toggle('active',b.dataset.realm===realm));syncDock();renderQueue()}
function renderQueue(){const q=queue.map(id=>tracks.find(t=>t.id===id)).filter(Boolean);$('queueCount').textContent=`${String(q.length).padStart(2,'0')} IN LINE`;$('queueList').innerHTML=q.length?q.map((t,i)=>`<div class="queue-row"><span class="num">${String(i+1).padStart(2,'0')}</span><div class="q-name"><strong>${escapeHtml(t.title)}</strong><small>${escapeHtml(t.artist)}</small></div><button data-qplay="${t.id}" aria-label="Play ${escapeHtml(t.title)}" title="Play">▶</button><button data-remove="${t.id}" aria-label="Remove ${escapeHtml(t.title)}" title="Remove">×</button></div>`).join(''):`<div class="queue-empty"><b>∅</b>NOTHING IS WAITING IN THE WINGS.<br>ADD A SONG TO BUILD YOUR ROUTE.</div>`}
const discStyles={weeknd:['#ff2d55','sun'],billie:['#2fd6c3','waves'],dua:['#ff4fc3','dots'],gaga:['#e01b24','checker'],taylor:['#7b7cff','stars'],linkin:['#9aa4b2','stripes'],arctic:['#4b8dff','scope'],bruno:['#ffb627','rings'],kendrick:['#9b3dff','grid'],apt:['#ff7ab8','hearts']};
const coverUrl=t=>!t?'':t.source==='audius'?(/^https:/.test(t.art||'')?t.art:''):`https://i.ytimg.com/vi/${t.video}/hqdefault.jpg`;
function discMarkup(track, spinning=false, size='mini'){
  const list=Object.values(discStyles);const [color,pattern]=discStyles[track?.id]||(track?list[[...track.id].reduce((n,c)=>n+c.charCodeAt(0),0)%list.length]:['#ff385d','rings']);
  const no=track?String(tracks.indexOf(track)+1).padStart(2,'0'):'--';
  return `<span class="cd-record md ${spinning?'is-spinning':''} ${size}" style="--tone:${color}"><span class="md-disc pat-${pattern}">${coverUrl(track)?`<img class="md-art" alt="" loading="lazy" src="${escapeHtml(coverUrl(track))}" onerror="this.remove()">`:''}</span><span class="md-hub"></span><span class="md-shutter"><b>${no}</b></span></span>`;
}
function updateDiscs(){
  const spinning=videoPlaying;
  if(current){
    $('nowGlyph').innerHTML=discMarkup(current,spinning,'dock');
    $('terminalGlyph').innerHTML=discMarkup(current,spinning,'tile');
    $('featuredGlyph').innerHTML=discMarkup(current,spinning,'tile');
  }else{
    $('nowGlyph').textContent='✣';$('terminalGlyph').textContent='✣';$('featuredGlyph').innerHTML=discMarkup(tracks[0],false,'tile');
  }
  const side=$('sideDisc');if(current){side.outerHTML=discMarkup(current,spinning,'large').replace('<span class="cd-record','<span id="sideDisc" class="cd-record')}else{side.outerHTML=discMarkup(null,false,'large').replace('<span class="cd-record','<span id="sideDisc" class="cd-record')}
  $('discState').textContent=!current?'WAITING FOR SIGNAL':spinning?'DISC SPINNING / PLAYING':loadedVideoId===current.id?'DISC PAUSED':'DISC READY';
  
}
function syncDock(){
  if(current){
    $('nowTitle').textContent=current.title;
    $('nowArtist').textContent=current.artist.toUpperCase()+' / '+current.album.toUpperCase();
    $('terminalTitle').textContent=current.title;
    $('terminalArtist').textContent=current.artist+' · '+current.album;
    $('featuredTitle').textContent=current.title;
    $('featuredArtist').textContent=current.artist.toUpperCase()+' · '+current.album.toUpperCase();
    $('featureIndex').textContent=`${String(tracks.indexOf(current)+1).padStart(2,'0')} / ${tracks.length}`;
    const videoLoaded=Boolean((ytPlayer||current.source==='audius')&&loadedVideoId===current.id);
    $('playState').textContent=videoPlaying?'PLAYING / OFFICIAL YOUTUBE VIDEO':videoLoaded?'VIDEO LOADED / USE IN-PLAYER CONTROLS':'SELECTED / READY FOR DISC SCAN';
    $('terminalPlay').textContent=videoLoaded?'SHOW VIDEO ↑':'PLAY ↓';
    $('playBtn').textContent=videoLoaded?'SHOW VIDEO ↑':'PLAY';
    $('playBtn').setAttribute('aria-label','Inspect or show selected video inside AFTERHOURS');
  }else{
    $('nowTitle').textContent='NO SIGNAL SELECTED';
    $('nowArtist').textContent='CHOOSE A SONG FROM THE ARCHIVE';
    $('terminalTitle').textContent='NO SIGNAL SELECTED';
    $('terminalArtist').textContent='Choose a song to inspect its details and play its official video here.';
    $('playState').textContent='READY / SELECT A TRACK';
    $('terminalPlay').textContent='INSPECT A TRACK ↓';
    $('playBtn').textContent='SELECT A TRACK';
  }
  document.querySelectorAll('[data-track-card]').forEach(c=>c.classList.toggle('current',c.dataset.trackCard===current?.id));
  updateDiscs();
}

function toast(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2300)}
let scanTrack=null,previousFocus=null,ytPlayer=null,ytApiPromise=null,loadedVideoId=null,videoPlaying=false,playerReady=false;
const realmLabels={all:'THE OLD QUARTER',neon:'NEON MILE',cold:'MOONWATER',gothic:'THE ABYSS'};
function openTrackScan(track){
  if(!track)return;
  if(location.protocol!=='file:')loadYouTubeAPI().catch(()=>{});
  scanTrack=track;previousFocus=document.activeElement;
  $('scanTitle').textContent=track.title;
  $('scanArtist').textContent=track.artist.toUpperCase();
  $('scanAlbum').textContent=track.album;
  $('scanGenre').textContent=track.genre.toUpperCase();
  $('scanRealm').textContent=realmLabels[track.realm]||'THE OLD QUARTER';
  $('scanDisc').innerHTML=discMarkup(track,true,'scan');
  $('scanDisc').style.setProperty('--disc-tone',track.tone[0]);
  $('trackScan').classList.add('open');$('trackScan').setAttribute('aria-hidden','false');
  document.body.classList.add('scan-open');
  $('scanPlay').focus();
}
function closeTrackScan(){
  $('trackScan').classList.remove('open');$('trackScan').setAttribute('aria-hidden','true');document.body.classList.remove('scan-open');
  if(previousFocus?.focus)previousFocus.focus();scanTrack=null;$('scanDisc').classList.remove('is-spinning');
}
function youtubeErrorMessage(code){
  const messages={2:'The video ID is invalid. Choose another track.',5:'The embedded player could not decode this video. Try another official upload.',100:'This video is unavailable, private or removed.',101:'The rights holder does not allow this video to play inside other websites.',150:'The rights holder does not allow this video to play inside other websites.',153:'YouTube did not receive a valid HTTP Referer. Run AFTERHOURS through START-AFTERHOURS.bat or a hosted HTTPS website—not by opening index.html directly. The page must be served over HTTP/HTTPS so YouTube receives an HTTP Referer header.'};
  return messages[code]||'YouTube could not load this video. Check your connection or try another track.';
}
function showEmbedError(message,code=null){
  const chooseAnother=(code===101||code===150)?'<button class="embed-retry embed-next" id="chooseAnotherTrack" type="button">↗ SELECT ANOTHER TRACK</button>':'';
  $('embedError').innerHTML=`<b>TRANSMISSION INTERRUPTED</b><span>${escapeHtml(message)}</span><div class="embed-error-actions">${window.self!==window.top?'<span>This preview window cannot play YouTube. Download the site and open it with START-AFTERHOURS.bat, or host it online.</span>':''}${current?`<a class="embed-retry" style="display:inline-flex;align-items:center" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${current.video}">OPEN ON YOUTUBE ↗</a>`:''}<button class="embed-retry" id="retryEmbed" type="button">↻ RETRY IN-PAGE PLAYER</button>${chooseAnother}</div><small>AFTERHOURS / YOUTUBE PLAYER DIAGNOSTICS</small>`;
  $('embedError').hidden=false;$('embedPlaceholder').hidden=true;$('embedStatus').textContent='PLAYER ERROR';$('connection').textContent='VIDEO ERROR';$('playState').textContent='VIDEO FAILED / SEE PLAYER DIAGNOSTICS';
  $('chooseAnotherTrack')?.addEventListener('click',()=>nextTrack());
  $('retryEmbed').addEventListener('click',()=>{
    if(location.protocol==='file:'){toast('RUN START-AFTERHOURS.BAT FIRST');return}
    const retryTrack=current;
    if(!retryTrack)return;
    $('embedError').hidden=true;
    if(!window.YT?.Player){ytApiPromise=null;document.querySelector('script[data-youtube-iframe-api]')?.remove();}
    startTrack(retryTrack);
  });
  videoPlaying=false;updateDiscs();
}
function loadYouTubeAPI(){
  if(window.YT&&window.YT.Player)return Promise.resolve(window.YT);
  if(ytApiPromise)return ytApiPromise;
  ytApiPromise=new Promise((resolve,reject)=>{
    let script=document.querySelector('script[data-youtube-iframe-api]');
    const previous=window.onYouTubeIframeAPIReady;
    let timeout=0;
    const fail=message=>{
      clearTimeout(timeout);
      ytApiPromise=null;
      if(script&&!window.YT?.Player)script.remove();
      window.onYouTubeIframeAPIReady=previous||null;
      reject(new Error(message));
    };
    timeout=setTimeout(()=>fail('YouTube player API timed out. Check the network, privacy settings or content blocker, then retry.'),15000);
    window.onYouTubeIframeAPIReady=()=>{
      clearTimeout(timeout);
      try{if(typeof previous==='function')previous()}catch(error){console.warn('Previous YouTube API callback failed:',error)}
      if(window.YT?.Player)resolve(window.YT);
      else fail('YouTube player API did not initialize. Retry the connection.');
    };
    if(!script){
      script=document.createElement('script');
      script.src='https://www.youtube.com/iframe_api';
      script.async=true;
      script.dataset.youtubeIframeApi='true';
      script.onerror=()=>fail('YouTube player API was blocked. Allow youtube.com and youtube-nocookie.com for this site, or check your network, then retry.');
      document.head.appendChild(script);
    }
  });
  return ytApiPromise;
}
async function startTrack(track){
  if(!track)return;
  current=track;
  const before=queue.length;queue=queue.filter(id=>id!==track.id);if(before!==queue.length)store();
  render();$('embedError').hidden=true;$('embedPlaceholder').hidden=true;$('youtubePlayer').style.display='block';
  $('embedStatus').textContent='CONNECTING TO OFFICIAL VIDEO';$('embedTrackName').textContent=`${track.title.toUpperCase()} — ${track.artist.toUpperCase()}`;$('connection').textContent='CONNECTING TO YOUTUBE';$('playState').textContent='CONNECTING / OFFICIAL EMBED';
  $('listenStage').scrollIntoView({behavior:'smooth',block:'center'});
  if(track.source==='audius'){
    safe(()=>ytPlayer.stopVideo(),null);$('youtubePlayer').style.display='none';
    loadedVideoId=track.id;videoPlaying=false;audio.hidden=false;audio.src=`${AUDIUS}/tracks/${track.aid}/stream?${APP}`;
    audio.play().catch(()=>toast('PRESS PLAY ON THE AUDIO BAR'));syncDock();return;
  }
  stopAudio();if(ytPlayer)$('youtubePlayer').style.display='block';
  if(location.protocol==='file:'){
    showEmbedError('This page is open as a local file, so the browser cannot provide YouTube with the required HTTP referrer. Close this tab and run START-AFTERHOURS.bat to serve the page from http://127.0.0.1:8000.');return;
  }
  try{
    const YT=await loadYouTubeAPI();
    if(current!==track)return;
    const playerVars={autoplay:1,controls:1,playsinline:1,rel:0,fs:1,enablejsapi:1,origin:location.origin};
    if(!ytPlayer){
      ytPlayer=new YT.Player('youtubePlayer',{width:'100%',height:'100%',videoId:track.video,playerVars,events:{
        onReady:event=>{playerReady=true;const chosen=current||track;if(chosen.source==='audius'){event.target.stopVideo();return}loadedVideoId=chosen.id;$('embedStatus').textContent='PLAYER READY / PRESS PLAY IF NEEDED';$('connection').textContent='OFFICIAL VIDEO READY';if(chosen.video!==track.video)event.target.loadVideoById({videoId:chosen.video});else event.target.playVideo();syncDock()},
        onStateChange:event=>{videoPlaying=event.data===YT.PlayerState.PLAYING;if(event.data===YT.PlayerState.PLAYING){$('embedStatus').textContent='TRANSMISSION LIVE';$('connection').textContent='NOW PLAYING'}else if(event.data===YT.PlayerState.PAUSED){$('embedStatus').textContent='TRANSMISSION PAUSED';$('connection').textContent='VIDEO PAUSED'}else if(event.data===YT.PlayerState.ENDED){videoPlaying=false;playNextQueued()}updateDiscs();syncDock()},
        onError:event=>{playerReady=true;showEmbedError(youtubeErrorMessage(event.data),event.data)},
        onAutoplayBlocked:()=>{$('embedStatus').textContent='AUTOPLAY BLOCKED / PRESS PLAY';$('playState').textContent='PRESS PLAY INSIDE THE VIDEO';toast('AUTOPLAY BLOCKED — PRESS PLAY INSIDE THE VIDEO')}
      }});
    }else if(playerReady){
      loadedVideoId=track.id;videoPlaying=false;ytPlayer.loadVideoById({videoId:track.video});$('embedStatus').textContent='LOADING SELECTED VIDEO';syncDock();
    }
  }catch(error){showEmbedError(error.message||'Unable to initialize YouTube.');}
}
function addVideo(video,title,artist){let t=tracks.find(x=>x.video===video);if(!t){const realms=['neon','cold','gothic'];t={id:'yt_'+video,video,title,artist,album:'YouTube',genre:'youtube',realm:realms[tracks.length%3],glyph:'♪',tone:['#8e243c','#e47d57']};tracks.push(t)}return t}
const decode=x=>new DOMParser().parseFromString(x,'text/html').documentElement.textContent;
function showResults(list){results=list;view='results';genre='all';realm='all';query='';$('search').value='';render();$('catalogSection').scrollIntoView({behavior:'smooth'})}
async function findMusic(){
  const text=$('ytQuery').value.trim();if(!text){$('ytQuery').focus();return}
  const link=text.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/)([\w-]{11})/);
  if(link){let info={};try{const r=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+link[1]));info=await r.json()}catch{}
    const t=addVideo(link[1],info.title||'YouTube track '+link[1],info.author_name||'YouTube');t.keep=true;store();showResults([t]);toast('SONG ADDED');return}
  $('ytGo').disabled=true;
  try{const list=await audius('/tracks/search?query='+encodeURIComponent(text)+'&limit=30&');showResults(list);if(!list.length)toast('NO SONGS FOUND')}
  catch{toast('SEARCH FAILED. CHECK YOUR CONNECTION')}
  finally{$('ytGo').disabled=false}
}
async function audius(path){
  const r=await fetch(AUDIUS+path+APP);if(!r.ok)throw new Error(r.status);
  return (await r.json()).data.filter(d=>d.is_streamable!==false&&/^\w+$/.test(d.id)).map(d=>{let t=tracks.find(x=>x.aid===d.id);if(!t){t={id:'au_'+d.id,aid:d.id,source:'audius',art:d.artwork?.['150x150'],title:d.title,artist:d.user?.name||'Unknown artist',album:'Audius',genre:'audius',realm:['neon','cold','gothic'][tracks.length%3],glyph:'♪',tone:['#8e243c','#e47d57']};tracks.push(t)}return t});
}
audius('/tracks/trending?limit=20&').then(()=>render()).catch(()=>{});
const audio=new Audio();audio.controls=true;audio.hidden=true;audio.style.cssText='position:absolute;left:5%;width:90%;bottom:18px;z-index:3';$('videoFrame').appendChild(audio);
function stopAudio(){audio.pause();audio.hidden=true}
audio.addEventListener('playing',()=>{videoPlaying=true;$('embedStatus').textContent='TRANSMISSION LIVE';$('connection').textContent='NOW PLAYING';syncDock()});
audio.addEventListener('pause',()=>{if(current?.source!=='audius')return;videoPlaying=false;$('embedStatus').textContent='TRANSMISSION PAUSED';$('connection').textContent='PAUSED';syncDock()});
audio.addEventListener('ended',()=>playNextQueued());
audio.addEventListener('error',()=>{if(current?.source==='audius'){videoPlaying=false;$('embedStatus').textContent='SONG UNAVAILABLE';toast('THIS SONG WOULD NOT LOAD. TRY ANOTHER');syncDock()}});
$('ytGo').addEventListener('click',findMusic);$('ytQuery').addEventListener('keydown',e=>{if(e.key==='Enter')findMusic()});
function playTrack(track){startTrack(track)}
function currentToggle(){if(!current){openTrackScan(tracks[0]);return}if(current.source==='audius'&&loadedVideoId===current.id){audio.paused?audio.play().catch(()=>{}):audio.pause();return}if(loadedVideoId===current.id&&ytPlayer){$('listenStage').scrollIntoView({behavior:'smooth',block:'center'});if(playerReady&&!videoPlaying)safe(()=>ytPlayer.playVideo(),null);return}startTrack(current)}
function playNextQueued(){if(queue.length){const next=tracks.find(t=>t.id===queue.shift());store();if(next)startTrack(next)}}

function nextTrack(){let next;if(queue.length){const id=queue.shift();store();next=tracks.find(t=>t.id===id);renderQueue()}else if(shuffle){const pool=tracks.filter(t=>t.id!==current?.id);next=pool[Math.floor(Math.random()*pool.length)]}else{const index=tracks.findIndex(t=>t.id===current?.id);next=tracks[(index+1+tracks.length)%tracks.length]}if(next)startTrack(next)}
function previousTrack(){const i=tracks.findIndex(t=>t.id===current?.id);startTrack(i<0?tracks[0]:tracks[(i-1+tracks.length)%tracks.length])}
function addQueue(id){if(!queue.includes(id)){queue.push(id);store();render();toast('ADDED TO TRANSMISSION QUEUE')}else toast('ALREADY WAITING IN THE QUEUE')}
function buildNight(){let pool=[...tracks.filter(t=>realm==='all'||t.realm===realm)].sort(()=>Math.random()-.5).slice(0,4);if(!pool.length)return;queue=pool.slice(1).map(t=>t.id);store();renderQueue();playTrack(pool[0]);toast(`YOUR ${pool.length}-TRACK NIGHT ROUTE IS READY`)}
function toggleLike(id){if(liked.has(id))liked.delete(id);else liked.add(id);store();render();toast(liked.has(id)?'SAVED TO MEMORY CARD':'REMOVED FROM MEMORY CARD')}
function setView(next){view=next;document.body.dataset.view=next;genre='all';realm='all';query='';$('search').value='';document.body.dataset.realm='all';$('realmName').textContent='THE OLD QUARTER';$('realmDesc').textContent='Stone streets, distant thunder, and the sound of the city breathing.';render();$('catalogSection').scrollIntoView({behavior:'smooth',block:'start'})}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.inspect)openTrackScan(tracks.find(t=>t.id===b.dataset.inspect));if(b.dataset.play)playTrack(tracks.find(t=>t.id===b.dataset.play));if(b.dataset.qplay)playTrack(tracks.find(t=>t.id===b.dataset.qplay));if(b.dataset.like)toggleLike(b.dataset.like);if(b.dataset.add)addQueue(b.dataset.add);if(b.dataset.remove){queue=queue.filter(id=>id!==b.dataset.remove);store();renderQueue();render();toast('REMOVED FROM QUEUE')}if(b.dataset.view)setView(b.dataset.view);if(b.dataset.genre){genre=b.dataset.genre;render()}if(b.dataset.realm){realm=b.dataset.realm;genre='all';query='';$('search').value='';document.body.dataset.realm=realm;if(reduced)drawScene(0);const names={all:['THE OLD QUARTER','Stone streets, distant thunder, and the sound of the city breathing.'],neon:['NEON MILE','Rain-slick roads, warm lights, and a city running on electricity.'],cold:['MOONWATER','Quiet rooftops, pale skies, and songs that drift slowly.'],gothic:['THE ABYSS','Broken towers, heavy guitars, and the long way home.']};$('realmName').textContent=names[realm][0];$('realmDesc').textContent=names[realm][1];view='discover';render()}});
$('enterArchive').addEventListener('click',()=>$('catalogSection').scrollIntoView({behavior:'smooth'}));$('buildNight').addEventListener('click',buildNight);$('randomTrack').addEventListener('click',()=>playTrack(tracks[Math.floor(Math.random()*tracks.length)]));$('featuredPlay').addEventListener('click',()=>playTrack(current||tracks[0]));$('terminalPlay').addEventListener('click',currentToggle);$('playBtn').addEventListener('click',currentToggle);$('scanPlay').addEventListener('click',()=>{const chosen=scanTrack;closeTrackScan();startTrack(chosen)});$('scanQueue').addEventListener('click',()=>{if(scanTrack){addQueue(scanTrack.id);closeTrackScan()}});$('scanClose').addEventListener('click',closeTrackScan);$('trackScan').addEventListener('click',e=>{if(e.target===$('trackScan'))closeTrackScan()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('trackScan').classList.contains('open')){e.preventDefault();closeTrackScan()}});$('nextBtn').addEventListener('click',nextTrack);$('prevBtn').addEventListener('click',previousTrack);$('shuffleBtn').addEventListener('click',()=>{shuffle=!shuffle;$('shuffleBtn').classList.toggle('on',shuffle);toast(shuffle?'SHUFFLE ENABLED FOR NEXT SELECTION':'SHUFFLE DISABLED')});$('dockOpenPlayer').addEventListener('click',()=>$('listenStage').scrollIntoView({behavior:'smooth',block:'center'}));$('clearQueue').addEventListener('click',()=>{queue=[];store();renderQueue();render();toast('TRANSMISSION QUEUE CLEARED')});$('crtToggle').addEventListener('click',()=>{document.body.classList.toggle('no-crt');const on=!document.body.classList.contains('no-crt');$('crtToggle').textContent='CRT / '+(on?'ON':'OFF');$('crtToggle').classList.toggle('active',on)});$('search').addEventListener('input',e=>{query=e.target.value.trim().toLowerCase();render()});$('searchAll').addEventListener('click',()=>{if(!$('search').value.trim()){$('search').focus();toast('TYPE A TRACK OR ARTIST TO SEARCH THIS ARCHIVE')}else{$('catalogSection').scrollIntoView({behavior:'smooth',block:'start'});toast('FILTERING THE AFTERHOURS ARCHIVE')}});
document.addEventListener('keydown',e=>{if(document.body.classList.contains('menu-mode'))return;if(e.target.matches('input,textarea,select')||e.ctrlKey||e.metaKey||e.altKey||$('trackScan').classList.contains('open'))return;if(e.code==='Space'&&e.target.closest('button,a'))return;if(e.code==='Space'){e.preventDefault();currentToggle()}if(e.key.toLowerCase()==='n')nextTrack()});
function clock(){const d=new Date();$('clock').textContent=[d.getHours(),d.getMinutes(),d.getSeconds()].map(n=>String(n).padStart(2,'0')).join(':')}clock();setInterval(clock,1000);// Low-resolution, hand-built city scene. It uses original geometry rather than third-party screenshots.
const canvas=$('world'),ctx=canvas.getContext('2d');let px=0,py=0,targetX=0,targetY=0;const cw=640,ch=400;function poly(points,color,alpha=1){ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill();ctx.globalAlpha=1}
function drawScene(ms){px+=(targetX-px)*.03;py+=(targetY-py)*.03;const t=ms*.00013,palettes={all:['#11131c','#25151d','#a4484d','#cc7770','#c87b87'],neon:['#11131a','#342027','#a96b4e','#bf546b','#e78e9f'],cold:['#0c1420','#172b3b','#6485a6','#91b2c9','#d2dfeb'],gothic:['#100d17','#2d1421','#85354a','#bd6372','#e3a6a7']},p=palettes[realm]||palettes.all;ctx.clearRect(0,0,cw,ch);ctx.save();ctx.translate(px,py);const bg=ctx.createLinearGradient(0,0,0,ch);bg.addColorStop(0,p[0]);bg.addColorStop(.54,p[1]);bg.addColorStop(1,'#080a0e');ctx.fillStyle=bg;ctx.fillRect(-20,-10,cw+40,ch+20);
// Moon, clouds and distant skyline.
ctx.fillStyle=p[2]+'22';ctx.beginPath();ctx.arc(474,94,81,0,Math.PI*2);ctx.fill();ctx.fillStyle=p[2];ctx.beginPath();ctx.arc(474,94,48,0,Math.PI*2);ctx.fill();ctx.fillStyle=p[4]+'bb';ctx.beginPath();ctx.arc(463,84,34,0,Math.PI*2);ctx.fill();
for(let i=0;i<5;i++){const x=((i*151+t*8)%760)-60,y=45+i*31;poly([[x,y+20],[x+45,y+4],[x+94,y+16],[x+160,y-2],[x+205,y+17],[x+205,y+53],[x,y+53]],'#69717c',.06)}
poly([[0,249],[43,210],[84,231],[132,174],[181,223],[226,188],[275,229],[333,176],[381,223],[433,184],[482,225],[540,173],[590,216],[640,195],[640,400],[0,400]],'#171b25');
// Tall urban gothic facades and rooftop spires.
const buildings=[[0,205,92,195],[70,167,92,233],[145,194,83,206],[218,145,104,255],[309,188,96,212],[391,153,104,247],[486,179,92,221],[565,204,75,196]];buildings.forEach(([x,y,w,h],i)=>{poly([[x,y+28],[x+w*.16,y],[x+w*.84,y],[x+w,y+28],[x+w,400],[x,400]],i%2?'#0b1016':'#10141b');poly([[x+w*.16,y],[x+w*.5,y-26-(i%3)*12],[x+w*.84,y]],'#171c24');poly([[x+w*.48,y-24-(i%3)*12],[x+w*.5,y-42-(i%2)*8],[x+w*.53,y-24-(i%3)*12]],'#25252d');for(let wy=y+53;wy<360;wy+=45){for(let wx=x+15;wx<x+w-10;wx+=27){ctx.fillStyle=((Math.floor(wx+wy+i)%4)===0)?p[3]+'77':'#302b30';ctx.fillRect(wx,wy,8,18);ctx.fillStyle='#090c11';ctx.fillRect(wx+2,wy+2,4,14)}}});
// A distant cathedral tower, the city's visual anchor.
poly([[265,315],[265,201],[286,177],[305,119],[324,177],[344,201],[344,315]],'#080b10');poly([[281,204],[305,150],[328,204]],'#211921');poly([[302,149],[305,82],[308,149]],'#171b23');ctx.strokeStyle=p[3]+'aa';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(305,82);ctx.lineTo(305,62);ctx.moveTo(296,72);ctx.lineTo(314,72);ctx.stroke();
// Street perspective: slabs, gutters and vanishing point.
poly([[0,326],[202,287],[320,279],[437,291],[640,336],[640,400],[0,400]],'#090c11');ctx.strokeStyle='#8c777244';ctx.lineWidth=1;for(let i=0;i<6;i++){const y=329+i*14;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(640,y);ctx.stroke()}ctx.strokeStyle=p[3]+'55';ctx.beginPath();ctx.moveTo(0,400);ctx.lineTo(320,280);ctx.lineTo(640,400);ctx.stroke();ctx.beginPath();ctx.moveTo(110,400);ctx.lineTo(320,280);ctx.lineTo(530,400);ctx.stroke();
// Moving mist and rain, deliberately sparse for retro atmosphere.
for(let i=0;i<8;i++){const x=(i*103+Math.sin(t*2+i)*13)%700-30,y=294+(i%4)*21;poly([[x,y],[x+65,y-7],[x+132,y+2],[x+170,y+16],[x+10,y+22]],'#a2a8b11a')}
for(let i=0;i<35;i++){const x=(i*71+(t*100*(i%3+1))%680)%680,y=(i*47+(t*130*(i%4+1))%430)%430;ctx.strokeStyle='#b9c2c955';ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-2,y+6+(i%4));ctx.stroke()}
ctx.restore();const vignette=ctx.createRadialGradient(320,170,50,320,190,440);vignette.addColorStop(0,'#0000');vignette.addColorStop(1,'#020307c9');ctx.fillStyle=vignette;ctx.fillRect(0,0,cw,ch);ctx.fillStyle='#07090b22';for(let y=0;y<ch;y+=3)ctx.fillRect(0,y,cw,1);if(!reduced&&!document.hidden){cancelAnimationFrame(sceneFrame);sceneFrame=requestAnimationFrame(drawScene)}}
let sceneFrame=0;const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;function resizeScene(){const box=canvas.getBoundingClientRect();const dpr=Math.min(window.devicePixelRatio||1,1.5);canvas.width=cw*dpr;canvas.height=ch*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}resizeScene();window.addEventListener('resize',()=>{resizeScene();if(reduced)drawScene(0)},{passive:true});document.addEventListener('visibilitychange',()=>{if(!reduced&&!document.hidden){cancelAnimationFrame(sceneFrame);sceneFrame=requestAnimationFrame(drawScene)}});window.addEventListener('pointermove',e=>{if(window.menuSwayEnabled===false)return;const r=canvas.getBoundingClientRect();targetX=((e.clientX-r.left)/r.width-.5)*7;targetY=((e.clientY-r.top)/r.height-.5)*4;if(reduced)drawScene(performance.now())},{passive:true});requestAnimationFrame(()=>drawScene(0));

// Main-menu controller: keyboard, mouse, touch and optional gamepad.
let menuIndex=0,menuSound=false,menuToneContext=null,lastPadAction=0;
const menuButtons=[...document.querySelectorAll('.game-menu-item')];
function updateMenuSelection(next,focus=false){menuIndex=(next+menuButtons.length)%menuButtons.length;menuButtons.forEach((button,index)=>{const active=index===menuIndex;button.classList.toggle('selected',active);if(active)button.setAttribute('aria-current','true');else button.removeAttribute('aria-current')});if(focus)menuButtons[menuIndex].focus();if(menuSound)playMenuTone(0);}
function playMenuTone(kind=0){if(!menuSound)return;try{const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;menuToneContext=menuToneContext||new AudioCtx();if(menuToneContext.state==='suspended')menuToneContext.resume();const osc=menuToneContext.createOscillator(),gain=menuToneContext.createGain();osc.type='square';osc.frequency.value=kind===1?660:kind===2?420:520;gain.gain.setValueAtTime(.0001,menuToneContext.currentTime);gain.gain.exponentialRampToValueAtTime(.035,menuToneContext.currentTime+.008);gain.gain.exponentialRampToValueAtTime(.0001,menuToneContext.currentTime+.075);osc.connect(gain);gain.connect(menuToneContext.destination);osc.start();osc.stop(menuToneContext.currentTime+.08)}catch{}}
function openMenuPanel(type){const panel=$('menuPanel'),content=$('menuPanelContent');if(type==='options'){$('menuPanelTitle').textContent='SYSTEM OPTIONS';content.innerHTML=`<div class="setting-row"><div><strong>CRT SCANLINES</strong><small>Simulate a curved phosphor display across the interface.</small></div><input type="checkbox" id="optCrt" ${document.body.classList.contains('no-crt')?'':'checked'}></div><div class="setting-row"><div><strong>MENU SOUND</strong><small>Enable quiet 8-bit selection and confirm tones.</small></div><input type="checkbox" id="optSound" ${menuSound?'checked':''}></div><div class="setting-row"><div><strong>CAMERA SWAY</strong><small>Allow the low-poly scene to react to pointer movement.</small></div><input type="checkbox" id="optSway" ${window.menuSwayEnabled===false?'':'checked'}></div><div class="credits-copy">ARROW KEYS / W S — MOVE<br>ENTER / SPACE — SELECT<br>ESC / CONTROLLER B — CLOSE THIS PANEL<br>THE EMBEDDED VIDEO USES YOUTUBE'S NATIVE CONTROLS.</div>`;content.querySelector('#optCrt').addEventListener('change',e=>{document.body.classList.toggle('no-crt',!e.target.checked);$('crtToggle').textContent='CRT / '+(e.target.checked?'ON':'OFF');$('crtToggle').classList.toggle('active',e.target.checked)});content.querySelector('#optSound').addEventListener('change',e=>{menuSound=e.target.checked;if(menuSound)playMenuTone(1)});content.querySelector('#optSway').addEventListener('change',e=>{window.menuSwayEnabled=e.target.checked;if(!e.target.checked){targetX=0;targetY=0}})}else{$('menuPanelTitle').textContent='ARCHIVE / CREDITS';content.innerHTML=`<div class="credits-copy"><strong>AFTERHOURS — NIGHT SHIFT</strong><br>AN INTERACTIVE MUSIC ARCHIVE<br><br>ART DIRECTION<br>PS1-ERA CRT HARDWARE, RED-LIT ROOMS, LOW-POLYGON GAME ATMOSPHERE AND ANGULAR CYBER DISPLAY TYPE.<br><br>TYPEFACE<br>ORBITRON — SIL OPEN FONT LICENSE. THE LOGO TREATMENT IS CUSTOM-STYLED FOR THIS PROJECT.<br><br>MUSIC<br>OFFICIAL YOUTUBE EMBEDS. TRACK RIGHTS REMAIN WITH THEIR RESPECTIVE ARTISTS AND LABELS.<br><br>BUILT AS AN ORIGINAL HTML / CSS / JAVASCRIPT EXPERIENCE.</div>`}panel.classList.add('open');panel.setAttribute('aria-hidden','false');$('closeMenuPanel').focus();}
function closeMenuPanel(){const panel=$('menuPanel');panel.classList.remove('open');panel.setAttribute('aria-hidden','true');menuButtons[menuIndex]?.focus()}
function launchExperience(destination='discover',target=''){document.body.classList.remove('menu-mode');document.body.classList.add('app-mode');const screen=$('titleScreen');screen.classList.add('leaving');setTimeout(()=>{screen.hidden=true;screen.classList.remove('leaving')},720);setView(destination);window.scrollTo({top:0,behavior:'instant'});if(target)setTimeout(()=>$ (target).scrollIntoView({behavior:'smooth',block:'start'}),120);if(menuSound)playMenuTone(1)}
function activateMenu(action){if(action==='enter')launchExperience('discover');else if(action==='songs')launchExperience('discover','catalogSection');else if(action==='memory')launchExperience('saved');else if(action==='options'||action==='credits')openMenuPanel(action)}
menuButtons.forEach((button,index)=>{button.addEventListener('pointerenter',()=>updateMenuSelection(index,true));button.addEventListener('focus',()=>updateMenuSelection(index));button.addEventListener('click',()=>{updateMenuSelection(index);activateMenu(button.dataset.menuAction)})});
$('closeMenuPanel').addEventListener('click',closeMenuPanel);
$('menuPanel').addEventListener('click',e=>{if(e.target===$('menuPanel'))closeMenuPanel()});
document.addEventListener('keydown',e=>{if(document.body.classList.contains('menu-mode')){if($('menuPanel').classList.contains('open')){if(e.key==='Escape'){e.preventDefault();closeMenuPanel()}return}if(['ArrowDown','ArrowRight','s','S'].includes(e.key)){e.preventDefault();updateMenuSelection(menuIndex+1,true)}else if(['ArrowUp','ArrowLeft','w','W'].includes(e.key)){e.preventDefault();updateMenuSelection(menuIndex-1,true)}else if(e.key==='Enter'||e.code==='Space'){e.preventDefault();menuButtons[menuIndex].click()}else if(e.key==='Escape'){updateMenuSelection(0,true)}}});
let gamepadFrame=0;function pollMenuGamepad(){if(document.body.classList.contains('menu-mode')){let pads=[];try{pads=navigator.getGamepads?.()||[]}catch{return}const pad=[...pads].find(Boolean);if(pad){const now=performance.now(),panelOpen=$('menuPanel').classList.contains('open');const up=pad.buttons[12]?.pressed||pad.axes[1]<-.65;const down=pad.buttons[13]?.pressed||pad.axes[1]>.65;const select=pad.buttons[0]?.pressed;const back=pad.buttons[1]?.pressed;if(now-lastPadAction>210){if(panelOpen&&back){closeMenuPanel();lastPadAction=now}else if(!panelOpen&&up){updateMenuSelection(menuIndex-1,true);lastPadAction=now}else if(!panelOpen&&down){updateMenuSelection(menuIndex+1,true);lastPadAction=now}else if(!panelOpen&&select){menuButtons[menuIndex].click();lastPadAction=now}}}gamepadFrame=requestAnimationFrame(pollMenuGamepad)}else{setTimeout(()=>{gamepadFrame=requestAnimationFrame(pollMenuGamepad)},500)}}pollMenuGamepad();
function menuClock(){const d=new Date();$('menuClock').textContent=[d.getHours(),d.getMinutes(),d.getSeconds()].map(n=>String(n).padStart(2,'0')).join(':')}menuClock();setInterval(menuClock,1000);
$('returnTitle').addEventListener('click',()=>{stopAudio();if(ytPlayer)safe(()=>ytPlayer.stopVideo(),null);videoPlaying=false;loadedVideoId=null;$('youtubePlayer').style.display='none';$('embedError').hidden=true;$('embedPlaceholder').hidden=false;$('embedStatus').textContent='AWAITING A SIGNAL';$('embedTrackName').textContent='NO TRANSMISSION SELECTED';$('connection').textContent='SIGNAL READY';if(current){$('playState').textContent='SELECTED / READY FOR DISC SCAN';$('playBtn').textContent='PLAY';$('terminalPlay').textContent='PLAY ↓'}document.body.classList.remove('app-mode');document.body.classList.add('menu-mode');$('titleScreen').hidden=false;requestAnimationFrame(()=>$('titleScreen').classList.remove('leaving'));updateMenuSelection(0);window.scrollTo({top:0,behavior:'instant'})});
window.menuSwayEnabled=!reduced;

// Every button press gets a small floating hardware OSD and tactile press animation.
const pressWindow=$('pressWindow');let pressWindowTimer=0;
function showInputFeedback(button){if(!button||button.disabled)return;button.classList.remove('tap-feedback');void button.offsetWidth;button.classList.add('tap-feedback');const label=(button.getAttribute('aria-label')||button.title||button.innerText||'SYSTEM INPUT').replace(/\s+/g,' ').trim().slice(0,34);$('pressWindowText').textContent=label.toUpperCase();pressWindow.classList.remove('show');void pressWindow.offsetWidth;pressWindow.classList.add('show');clearTimeout(pressWindowTimer);pressWindowTimer=setTimeout(()=>pressWindow.classList.remove('show'),760);setTimeout(()=>button.classList.remove('tap-feedback'),220)}
document.addEventListener('pointerdown',event=>showInputFeedback(event.target.closest('button')),true);
document.addEventListener('keydown',event=>{if((event.key==='Enter'||event.key===' ')&&event.target.matches('button'))showInputFeedback(event.target)},true);
queue=[...new Set(queue)];
function renderLists(){$('plList').innerHTML=lists.length?lists.map((l,i)=>`<div class="queue-row"><div class="q-name"><strong>${escapeHtml(l.name)}</strong><small>${l.ids.length} SONGS</small></div><button data-plplay="${i}" aria-label="Play playlist">▶</button><button data-pldel="${i}" aria-label="Delete playlist">×</button></div>`).join(''):'<p class="terminal-note">No playlists yet. Queue songs, then save them.</p>'}
$('plSave').addEventListener('click',()=>{const name=$('plName').value.trim();if(!name||!queue.length){toast(name?'QUEUE A SONG FIRST':'NAME THE PLAYLIST');return}lists.push({name,ids:[...queue]});$('plName').value='';store();renderLists();toast('PLAYLIST SAVED')});
$('plList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.pldel){lists.splice(+b.dataset.pldel,1);store();renderLists();return}const ids=lists[+b.dataset.plplay].ids.filter(id=>tracks.some(t=>t.id===id));if(!ids.length)return;queue=ids.slice(1);store();render();startTrack(tracks.find(t=>t.id===ids[0]))});
// display settings persist in this browser only
const saved=safe(()=>JSON.parse(localStorage.getItem('ah3-settings')),null)||{};
function applyCrt(on){document.body.classList.toggle('no-crt',!on);$('crtToggle').textContent='CRT / '+(on?'ON':'OFF');$('crtToggle').classList.toggle('active',on)}
applyCrt(saved.crt!==false);menuSound=!!saved.sound;if(saved.sway===false)window.menuSwayEnabled=false;
const saveSettings=()=>safe(()=>localStorage.setItem('ah3-settings',JSON.stringify({crt:!document.body.classList.contains('no-crt'),sound:menuSound,sway:window.menuSwayEnabled!==false})),null);
document.addEventListener('change',saveSettings);$('crtToggle').addEventListener('click',saveSettings);
// keep keyboard focus inside open dialogs
const lock=()=>{const scan=$('trackScan').classList.contains('open');document.querySelectorAll('.topbar,.app-shell,.player-dock').forEach(n=>n.inert=scan);document.querySelector('.title-frame').inert=$('menuPanel').classList.contains('open')};
['trackScan','menuPanel'].forEach(id=>new MutationObserver(lock).observe($(id),{attributeFilter:['class']}));
renderLists();render();
})();

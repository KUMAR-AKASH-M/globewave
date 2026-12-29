import {useEffect,useRef,useState,useMemo,useCallback} from 'react'
import Hls from 'hls.js'
import {CAMS,HLS_CAMS,CAMS_CHECKED} from './cams.js'

const COUNTRIES=[['in','India',28],['us','United States',220],['gb','United Kingdom',230],['ae','UAE',150],['pk','Pakistan',140],['bd','Bangladesh',160],['np','Nepal',350],['lk','Sri Lanka',45],['au','Australia',200],['ca','Canada',355],['de','Germany',45],['fr','France',225],['es','Spain',40],['it','Italy',140],['jp','Japan',350],['kr','South Korea',215],['br','Brazil',130],['mx','Mexico',145],['za','South Africa',120],['ng','Nigeria',135],['tr','Türkiye',355],['id','Indonesia',0],['my','Malaysia',210],['sg','Singapore',0]]
const CATS=['news','sports','music','movies','kids','documentary','entertainment','business','travel','cooking']
const CAM_CATS=['Cities','Beaches','Mountains','Airports','Nature','Landmarks','Traffic','Space']
const MODES=[['tv','TV'],['radio','Radio'],['webcam','Cams']]
const pad=(n,w=2)=>String(n).padStart(w,'0')

function parseM3u(text){
  const out=[];let meta=null
  for(const line of text.split('\n')){
    if(line.startsWith('#EXTINF')){let q=false,idx=-1;for(let i=0;i<line.length;i++){if(line[i]==='"')q=!q;else if(line[i]===','&&!q){idx=i;break}}const name=(idx>=0?line.slice(idx+1):'').trim();const logo=(line.match(/tvg-logo="([^"]*)"/)||[])[1]||'';const cats=((line.match(/group-title="([^"]*)"/)||[])[1]||'').split(';').map(x=>x.trim().toLowerCase()).filter(Boolean);meta=name?{name,logo,cats}:null}
    else if(line.startsWith('https://')&&meta){out.push({...meta,url:line.trim()});meta=null}
    else if(line.startsWith('http://')){meta=null}
  }
  return out
}

function Logo({src,name}){
  const [bad,setBad]=useState(false)
  if(!src||bad)return <span className="initial">{name.slice(0,2).toUpperCase()}</span>
  const check=()=>{const probe=new Image();probe.crossOrigin='anonymous';probe.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');x.drawImage(probe,0,0,16,16);const d=x.getImageData(0,0,16,16).data;let visible=0;for(let i=0;i<d.length;i+=4){if(d[i+3]>30&&!(d[i]>240&&d[i+1]>240&&d[i+2]>240))visible++}if(!visible)setBad(true)}catch(_){}};probe.src=src}
  return <span className="logo-box"><span className="initial">{name.slice(0,2).toUpperCase()}</span><img src={src} alt="" loading="lazy" onLoad={check} onError={()=>setBad(true)}/></span>
}

function Globe({hue}){
  const ref=useRef();const rot=useRef(0.6);const vel=useRef(0);const drag=useRef(null)
  useEffect(()=>{
    const cv=ref.current,ctx=cv.getContext('2d');let raf
    const pts=[]
    for(let lat=-75;lat<=75;lat+=4)for(let lon=-180;lon<180;lon+=4){
      const n=Math.sin(lat*0.11)+Math.cos(lon*0.07)+Math.sin((lat+lon)*0.05)
      if(n>-0.4)pts.push([lat*Math.PI/180,lon*Math.PI/180])
    }
    const draw=()=>{
      const w=cv.width=cv.offsetWidth*2,h=cv.height=cv.offsetHeight*2,R=Math.min(w,h)*0.42,cx=w/2,cy=h/2
      ctx.clearRect(0,0,w,h)
      ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.strokeStyle='rgba(242,242,235,.18)';ctx.lineWidth=2;ctx.stroke()
      if(!drag.current){rot.current+=0.0016+vel.current;vel.current*=0.95}
      for(const[la,lo]of pts){
        const x=Math.cos(la)*Math.sin(lo+rot.current),y=Math.sin(la),z=Math.cos(la)*Math.cos(lo+rot.current)
        if(z<0)continue
        ctx.fillStyle=z>0.92?'#c6ff2e':`rgba(242,242,235,${0.2+z*0.8})`
        ctx.beginPath();ctx.arc(cx+x*R,cy-y*R,2.4+z*2.2,0,7);ctx.fill()
      }
      raf=requestAnimationFrame(draw)
    }
    draw();return()=>cancelAnimationFrame(raf)
  },[])
  return <div className="globe-wrap" style={{'--halo':`hsla(${hue},85%,55%,.16)`}}>
    <canvas ref={ref} className="globe" aria-label="Interactive globe, drag to rotate"
      onPointerDown={e=>{drag.current=e.clientX;vel.current=0;e.target.setPointerCapture(e.pointerId)}}
      onPointerMove={e=>{if(drag.current!=null){const d=(e.clientX-drag.current)*0.005;rot.current+=d;vel.current=d;drag.current=e.clientX}}}
      onPointerUp={()=>drag.current=null}/>
  </div>
}

function Odometer({value,label}){
  const [shown,setShown]=useState(0)
  useEffect(()=>{const t0=performance.now();let raf
    const tick=t=>{const p=Math.min(1,(t-t0)/400);setShown(Math.round(value*(1-Math.pow(1-p,3))));if(p<1)raf=requestAnimationFrame(tick)}
    raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf)},[value])
  return <div className="odo"><span className="odo-num">{pad(shown,shown>99?3:2)}</span><span className="odo-label">{label}</span></div>
}

function Oscilloscope({playing}){
  const ref=useRef()
  useEffect(()=>{
    const cv=ref.current,ctx=cv.getContext('2d');let raf,t=0
    const draw=()=>{t+=playing?0.06:0
      const w=cv.width=cv.offsetWidth*2,h=cv.height=cv.offsetHeight*2
      ctx.clearRect(0,0,w,h);ctx.strokeStyle='rgba(198,255,46,.25)';ctx.lineWidth=1
      for(let x=0;x<w;x+=w/12){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}
      ctx.beginPath();ctx.strokeStyle='#c6ff2e';ctx.lineWidth=3
      for(let x=0;x<=w;x+=4){const y=playing?h/2+Math.sin(x*0.02+t*3)*h*0.22*Math.sin(x*0.004+t)+Math.sin(x*0.11+t*7)*h*0.05:h/2;x===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}
      ctx.stroke();raf=requestAnimationFrame(draw)}
    draw();return()=>cancelAnimationFrame(raf)},[playing])
  return <canvas ref={ref} className="scope" aria-hidden="true"/>
}

function NoSignal({err,onNext,onRetry,retries,canNext}){
  return <div className="nosignal" role="alert">
    <div className="smpte" aria-hidden="true">{['#c0c0c0','#c0c000','#00c0c0','#00c000','#c000c0','#c00000','#0000c0'].map(c=><i key={c} style={{background:c}}/>)}</div>
    <p className="ns-title">NO SIGNAL</p>
    <p className="ns-err">{err}</p>
    <p className="ns-code">ERR·STREAM · RETRY {pad(retries)}</p>
    <div className="ns-btns"><button className="lime-btn" onClick={onRetry}>↻ RETRY</button>
    <button className="lime-btn ghost" onClick={onNext} disabled={!canNext}>NEXT CHANNEL →</button></div>
  </div>
}

let ytApiPromise=null
function loadYtApi(){if(window.YT?.Player)return Promise.resolve();if(!ytApiPromise)ytApiPromise=new Promise(res=>{const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{prev&&prev();res()};const t=document.createElement('script');t.src='https://www.youtube.com/iframe_api';document.head.appendChild(t)});return ytApiPromise}
function CamPlayer({yt,onPhase,onError,playerRef}){
  const hostRef=useRef()
  useEffect(()=>{let dead=false,player
    const fallback=setTimeout(()=>{if(dead||player||!hostRef.current)return;hostRef.current.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&mute=1&playsinline=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="Live cam"></iframe>`;const f=hostRef.current.querySelector('iframe');f.onload=()=>{if(!dead)onPhase('playing')}},7000)
    loadYtApi().then(()=>{if(dead||!hostRef.current)return;clearTimeout(fallback)
      player=new window.YT.Player(hostRef.current,{videoId:yt,host:'https://www.youtube-nocookie.com',playerVars:{autoplay:1,mute:1,playsinline:1,rel:0},events:{
        onReady:e=>{playerRef.current=e.target;e.target.playVideo()},
        onStateChange:e=>{const S=window.YT.PlayerState;if(e.data===S.PLAYING)onPhase('playing');else if(e.data===S.PAUSED)onPhase('paused');else if(e.data===S.BUFFERING)onPhase('loading');else if(e.data===S.ENDED)onError()},
        onError:()=>onError()}})})
    return()=>{dead=true;clearTimeout(fallback);playerRef.current=null;try{player?.destroy()}catch(_){}}
  },[yt])
  return <div className="cam-embed"><div ref={hostRef}/></div>
}

export default function App(){
  const [mode,setMode]=useState('tv')
  const [country,setCountry]=useState('in')
  const [cat,setCat]=useState('')
  const [items,setItems]=useState([])
  const [loading,setLoading]=useState(false)
  const [loadErr,setLoadErr]=useState('')
  const [q,setQ]=useState('')
  const [now,setNow]=useState(null)
  const [playErr,setPlayErr]=useState('')
  const [retries,setRetries]=useState(0)
  const [phase,setPhase]=useState('loading')
  const [blocked,setBlocked]=useState(false)
  const [reloadKey,setReloadKey]=useState(0)
  const [cinema,setCinema]=useState(false)
  const [drawer,setDrawer]=useState(false)
  const [scrolled,setScrolled]=useState(false)
  const [favs,setFavs]=useState(()=>JSON.parse(localStorage.getItem('gw-favs')||'[]'))
  const [showFavs,setShowFavs]=useState(false)
  const [limit,setLimit]=useState(60)
  const videoRef=useRef();const audioRef=useRef();const searchRef=useRef();const ytRef=useRef(null);const playerSecRef=useRef();const loadSeq=useRef(0)

  useEffect(()=>{const f=()=>setScrolled(scrollY>80);addEventListener('scroll',f);return()=>removeEventListener('scroll',f)},[])
  useEffect(()=>localStorage.setItem('gw-favs',JSON.stringify(favs)),[favs])
  useEffect(()=>{const f=e=>{
    const typing=/input|select|textarea/i.test(document.activeElement?.tagName||'')
    if(e.key==='Escape'){if(cinema)setCinema(false);else if(drawer)setDrawer(false);else if(now){setNow(null)}return}
    if(!now||typing||e.metaKey||e.ctrlKey||e.altKey)return
    if(e.key==='f'||e.key==='F'){const v=now.yt?playerSecRef.current:videoRef.current;if(v?.requestFullscreen)v.requestFullscreen().catch(()=>{})}
    if(e.key==='m'||e.key==='M'){if(now.yt){const y=ytRef.current;if(y)y.isMuted()?y.unMute():y.mute()}else{const m=now.kind==='radio'?audioRef.current:videoRef.current;if(m)m.muted=!m.muted}}
  };addEventListener('keydown',f);return()=>removeEventListener('keydown',f)},[cinema,drawer,now])
  useEffect(()=>{document.body.style.overflow=cinema?'hidden':'';return()=>{document.body.style.overflow=''}},[cinema])
  useEffect(()=>{const f=e=>{if(e.key==='/'&&!/input|select|textarea/i.test(document.activeElement.tagName)){e.preventDefault();searchRef.current?.focus()}};addEventListener('keydown',f);return()=>removeEventListener('keydown',f)},[])

  const load=useCallback(async()=>{
    const seq=++loadSeq.current
    if(mode==='webcam'){setLoadErr('');setLimit(60);setLoading(false);setItems([...(CAMS[country]||[]).map(([yt,name,cat,ch])=>({id:'cam-'+yt,yt,name,kind:'webcam',country,cats:[cat.toLowerCase()],logo:`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`,sub:`${cat} · ${ch}`})),
      ...(HLS_CAMS[country]||[]).map(([url,name,cat,op])=>({id:'cam-hls-'+url,url,name,kind:'webcam',country,cats:[cat.toLowerCase()],logo:'',sub:`${cat} · ${op} · HLS`}))]);return}
    setLoading(true);setLoadErr('');setLimit(60)
    try{
      if(mode==='tv'){
        const r=await fetch(`https://iptv-org.github.io/iptv/countries/${country}.m3u`);if(!r.ok)throw new Error('Playlist request failed ('+r.status+')')
        const txt=await r.text();if(seq!==loadSeq.current)return;setItems(parseM3u(txt).map(x=>({...x,id:'tv-'+x.url,kind:'tv',country})))
      }else{
        const r=await fetch(`https://de1.api.radio-browser.info/json/stations/bycountrycodeexact/${country.toUpperCase()}?hidebroken=true&order=votes&reverse=true&limit=200`)
        if(!r.ok)throw new Error('Radio directory request failed ('+r.status+')')
        const d=await r.json();if(seq!==loadSeq.current)return
        setItems(d.filter(s=>s.url_resolved?.startsWith('https://')).map(s=>({id:'ra-'+s.stationuuid,name:s.name.trim(),logo:s.favicon,url:s.url_resolved,kind:'radio',country,sub:[s.tags?.split(',')[0],s.bitrate?s.bitrate+' kbps':''].filter(Boolean).join(' · ')})))
      }
    }catch(e){if(seq!==loadSeq.current)return;setLoadErr(e.message+'. Check your connection and try again.');setItems([])}
    if(seq===loadSeq.current)setLoading(false)
  },[mode,country])
  useEffect(()=>{load()},[load])

  useEffect(()=>{setPlayErr('');setRetries(0);setPhase('loading');setBlocked(false)},[now])
  useEffect(()=>{
    if(!now)return
    const tryPlay=m=>m.play().catch(e=>{if(e?.name==='NotAllowedError'){setBlocked(true);setPhase('paused')}else if(now.kind==='radio')setPlayErr('This station refused to play. It may be offline or region-locked.')})
    const failSlow=()=>{setPhase('error');setPlayErr('This stream would not play. It may be offline, region-locked, or blocking browsers.')}
    const slowTimer=setTimeout(()=>{if(now.yt)return;const m=now.kind==='radio'?audioRef.current:videoRef.current;if(m&&m.readyState<3)failSlow()},20000)
    if(now.yt)return()=>clearTimeout(slowTimer)
    if(now.kind==='radio'){const a=audioRef.current;if(a){a.src=now.url;tryPlay(a)}return()=>clearTimeout(slowTimer)}
    const v=videoRef.current;if(!v)return
    let hls
    const fail=()=>{setPhase('error');setPlayErr('This stream would not play. It may be offline, region-locked, or blocking browsers.')}
    if(v.canPlayType('application/vnd.apple.mpegurl')){v.src=now.url;tryPlay(v)}
    else if(Hls.isSupported()){hls=new Hls({manifestLoadingMaxRetry:2,manifestLoadingRetryDelay:500,levelLoadingMaxRetry:2,fragLoadingMaxRetry:2});hls.loadSource(now.url);hls.attachMedia(v);hls.on(Hls.Events.MANIFEST_PARSED,()=>tryPlay(v));hls.on(Hls.Events.ERROR,(_,d)=>{if(d.fatal)fail()})}
    else fail()
    return()=>{clearTimeout(slowTimer);hls&&hls.destroy()}
  },[now,reloadKey])

  const catList=mode==='webcam'?CAM_CATS.map(c=>c.toLowerCase()):CATS
  const catCounts=useMemo(()=>{const m={};for(const x of items)for(const c of x.cats||[])if(catList.includes(c))m[c]=(m[c]||0)+1;return m},[items,mode])
  const qTrim=q.trim().toLowerCase()
  const filtered=useMemo(()=>{
    let base=showFavs?favs:items
    if(!showFavs&&mode!=='radio'&&cat)base=base.filter(x=>(x.cats||[]).includes(cat))
    return qTrim?base.filter(x=>x.name.toLowerCase().includes(qTrim)):base
  },[items,qTrim,favs,showFavs,mode,cat])
  const play=(x,i)=>setNow({...x,chNo:i+1})
  const nowInList=filtered.some(x=>x.id===now?.id)
  const canNext=filtered.length>0&&(!nowInList||filtered.length>1)
  const next=()=>{if(!canNext)return;const i=filtered.findIndex(x=>x.id===now?.id);const j=i<0?0:(i+1)%filtered.length;play(filtered[j],j)}
  const retry=()=>{setRetries(r=>r+1);setPlayErr('');setPhase('loading');setBlocked(false);setReloadKey(k=>k+1)}
  const toggleFav=x=>setFavs(f=>f.some(y=>y.id===x.id)?f.filter(y=>y.id!==x.id):[...f,x])
  const countryRow=COUNTRIES.find(c=>c[0]===country)
  const countryName=countryRow?.[1], hue=countryRow?.[2]??80
  const countryIdx=COUNTRIES.findIndex(c=>c[0]===country)

  return <div>
    <nav className={'notch'+(scrolled?' slim':'')}>
      <a className="brand" href="#top">GW<span className="live-dot"/></a>
      <div className="mode-pill" role="tablist" aria-label="Mode">
        <i className="mode-chip" style={{transform:`translateX(${MODES.findIndex(m=>m[0]===mode)*100}%)`}}/>
        {MODES.map(([m,l])=><button key={m} role="tab" aria-selected={mode===m} className={mode===m?'on':''} onClick={()=>{setMode(m);setCat('');setShowFavs(false)}}>{l}</button>)}
      </div>
      <button className="favbtn" onClick={()=>{setShowFavs(!showFavs);document.getElementById('channels')?.scrollIntoView({behavior:'smooth'})}}>♥ {favs.length}</button>
    </nav>

    <header className="hero" id="top">
      <p className="kicker">FREE · NO ACCOUNT · NO SIGNUP</p>
      <div className="hero-stage">
        <h1 className="word word-l">GLOBE</h1>
        <Globe hue={hue}/>
        <h1 className="word word-r">WAVE</h1>
      </div>
      <p className="caption"><em>On air from {countryName} — spin the globe, pick a country, press play.</em></p>
      <div className="telemetry">
        <Odometer value={24} label="COUNTRIES"/>
        <Odometer value={filtered.length} label={mode==='tv'?'CHANNELS':mode==='radio'?'STATIONS':'CAMS'}/>
        <Odometer value={favs.length} label="SAVED"/>
      </div>
    </header>
    <div className="checker" aria-hidden="true"/>

    <main id="channels" className="panel">
      {mode==='webcam'&&!showFavs&&items.length===0?<div className="cam-card">
        <div className="smpte big" aria-hidden="true">{['#c0c0c0','#c0c000','#00c0c0','#00c000','#c000c0','#c00000','#0000c0'].map(c=><i key={c} style={{background:c}}/>)}</div>
        <p className="ns-title">0 CAMS IN {countryName.toUpperCase()}</p>
        <p>No verified embeddable public camera found for {countryName} yet (checked {CAMS_CHECKED}). We would rather show a test card than fake a feed — pick another country from the dock below, {new Set([...Object.keys(CAMS),...Object.keys(HLS_CAMS)]).size} countries have live cams.</p>
      </div>:<>
      <div className="folder-tab"><span>{showFavs?`[♥] FAVORITES — ${filtered.length}`:`[${pad(countryIdx+1)}] ${countryName.toUpperCase()}${cat?' · '+cat.toUpperCase():''} — ${filtered.length}`}</span><span className="spine">{showFavs?'SAVED · LOCAL':'LIVE · '+country.toUpperCase()}</span></div>
      {mode!=='radio'&&!showFavs&&items.length>0&&<div className="chips cats">
        <button className={'chip'+(!cat?' on':'')} onClick={()=>{setCat('');setLimit(60)}}>All · {items.length}</button>
        {catList.filter(c=>catCounts[c]>0).map(c=><button key={c} className={'chip'+(cat===c?' on':'')} onClick={()=>{setCat(c);setLimit(60)}}>{c} · {catCounts[c]}</button>)}
      </div>}
      {loading&&<div className="grid" aria-label="Loading">{Array.from({length:8}).map((_,i)=><div key={i} className="card skeleton" style={{animationDelay:i*70+'ms'}}><span className="sk-bar w40"/><span className="sk-bar w80"/></div>)}</div>}
      {loadErr&&<p className="err">{loadErr} <button className="lime-btn" onClick={load}>RETRY</button></p>}
      {!loading&&filtered.length===0&&!loadErr&&<p className="status">Nothing here yet. Try another country{qTrim?' or clear the search':''}. {qTrim&&<button className="lime-btn" onClick={()=>setQ('')}>CLEAR SEARCH</button>}</p>}
      <div className="grid">
        {filtered.slice(0,limit).map((x,i)=>
          <article key={x.id} className={'card'+(x.kind==='webcam'?' cam':'')+(now?.id===x.id?' playing':'')+(i===0?' lead':'')} style={{animationDelay:Math.min(i,8)*70+'ms'}} onClick={()=>play(x,i)}>
            <span className="ch-no">{x.kind==='webcam'?'CAM':'CH'} {pad(i+1,3)} · {(x.country||(showFavs?'fav':country)).toUpperCase()}</span>
            {x.kind==='webcam'?<span className="cam-thumb"><span className="initial">{x.name.slice(0,2).toUpperCase()}</span><img src={x.logo} alt="" loading="lazy" onError={e=>e.currentTarget.remove()}/></span>:<Logo key={x.id} src={x.logo} name={x.name}/>}
            <div className="card-body"><h3>{x.name}</h3>{x.sub&&<p>{x.sub}</p>}</div>
            {favs.some(f=>f.id===x.id)&&<span className="sticker">FAV</span>}
            <button className="star" aria-label="Save favorite" onClick={e=>{e.stopPropagation();toggleFav(x)}}>{favs.some(f=>f.id===x.id)?'♥':'♡'}</button>
          </article>)}
      </div>
      {filtered.length>limit&&<button className="more" onClick={()=>setLimit(limit+60)}>SHOW MORE ({filtered.length-limit} LEFT)</button>}
      </>}
    </main>

    {now&&cinema&&<div className="cinema-backdrop" onClick={()=>setCinema(false)} aria-hidden="true"/>}
    {now&&<section ref={playerSecRef} className={'player'+(cinema?' cinema':'')} style={{'--halo':`hsla(${hue},85%,55%,.22)`}} aria-label="Player">
      <div className="player-head">
        <span className={'tally '+phase} title={phase}/><span className="ch-no">{(now.country||country).toUpperCase()} · {now.kind==='webcam'?'CAM':'CH'} {pad(now.chNo||1,3)}</span>
        <strong title={now.name}>{now.name}</strong>
        <button onClick={next} disabled={!canNext} aria-label="Next channel">NEXT →</button>
        <button onClick={()=>toggleFav(now)} aria-label={favs.some(f=>f.id===now.id)?'Remove favorite':'Save favorite'}>{favs.some(f=>f.id===now.id)?'♥':'♡'}</button>
        <button onClick={()=>setCinema(!cinema)} aria-label="Toggle cinema">{cinema?'⤡':'⤢'}</button>
        <button onClick={()=>{setNow(null);setCinema(false)}} aria-label="Close player">✕</button>
      </div>
      {playErr?<NoSignal err={playErr} onNext={next} onRetry={retry} retries={retries} canNext={canNext}/>
        :<div className="media-wrap">
          {now.yt
            ?<CamPlayer key={now.id+reloadKey} yt={now.yt} playerRef={ytRef} onPhase={ph=>{setPhase(ph);if(ph==='playing')setBlocked(false)}} onError={()=>{setPhase('error');setPlayErr('This camera would not play. The owner may have ended the stream or disabled embedding.')}}/>
            :now.kind!=='radio'
            ?<video ref={videoRef} controls autoPlay playsInline onLoadStart={()=>setPhase('loading')} onWaiting={()=>setPhase('loading')} onPlaying={()=>{setPhase('playing');setBlocked(false)}} onPause={()=>setPhase(p=>p==='error'||p==='loading'?p:'paused')}/>
            :<><Oscilloscope playing={phase==='playing'}/><audio ref={audioRef} controls autoPlay onLoadStart={()=>setPhase('loading')} onWaiting={()=>setPhase('loading')} onPlaying={()=>{setPhase('playing');setBlocked(false)}} onPause={()=>setPhase(p=>p==='error'||p==='loading'?p:'paused')}/></>}
          {phase==='loading'&&<div className="tuning" role="status"><span className="spinner" aria-hidden="true"/>TUNING…</div>}
          {blocked&&<button className="big-play" aria-label="Play" onClick={()=>{if(now.yt)ytRef.current?.playVideo();else{const m=now.kind==='radio'?audioRef.current:videoRef.current;m?.play().catch(()=>{})}}}>▶</button>}
        </div>}
    </section>}

    <div className="bottom-dock">
      <button className="dock-country" onClick={()=>setDrawer(!drawer)} aria-expanded={drawer}>[{pad(countryIdx+1)}] {countryName} ▾</button>
      <label className="dock-search"><span>/</span>
        <input ref={searchRef} value={q} onChange={e=>setQ(e.target.value)} placeholder={`Search ${mode==='tv'?'channels':mode==='radio'?'stations':'cams'}…`} aria-label="Search"/>
        {q&&<button className="dock-clear" onClick={()=>setQ('')} aria-label="Clear search">✕</button>}
      </label>
    </div>
    {drawer&&<div className="drawer" role="listbox" aria-label="Countries">
      {COUNTRIES.map(([c,n],i)=><button key={c} role="option" aria-selected={c===country} className={c===country?'on':''} style={{animationDelay:Math.min(i,8)*40+'ms'}}
        onClick={()=>{setCountry(c);setCat('');setQ('');setDrawer(false);document.getElementById('channels')?.scrollIntoView({behavior:'smooth'})}}>
        <span className="ch-no">{pad(i+1)}</span>{n}<span className="ch-no">{c.toUpperCase()}</span></button>)}
    </div>}

    <section className="faq" id="faq">
      <h2>QUESTIONS</h2>
      {[['What is GlobeWave?','A free explorer for live TV, radio and public webcams from around the world. Pick a country or category, press play. No account and no signup.'],
        ['Is it really free?','Yes. There is no subscription. Streams come from publicly available sources on the open internet.'],
        ['Does GlobeWave host the streams?','No. Your browser connects directly to the broadcaster or station. GlobeWave only helps you find them, using public directories like IPTV-org and Radio Browser. Webcams are curated public cameras — some embedded through the YouTube player, some direct HLS from the operator — verified live on '+CAMS_CHECKED+'.'],
        ['Why does a channel not play?','Live streams go offline, move, or restrict by region. When that happens we show a No Signal card and offer the next channel instead of spinning forever.'],
        ['Where are my favorites stored?','Only in your own browser, on this device. Nothing is uploaded.']]
        .map(([qq,a],i)=><details key={qq}><summary><span className="ch-no">{pad(i+1)}</span>{qq}</summary><p>{a}</p></details>)}
    </section>

    <footer>
      <div className="foot-word" aria-hidden="true">GLOBEWAVE</div>
      <div className="foot-bar">
        <p><strong>GlobeWave</strong> — built by Kumar Akash. Channel data: IPTV-org. Radio data: Radio Browser. Cams: owners' YouTube live streams + direct HLS operator streams.</p>
        <p>All streams belong to their respective owners. GlobeWave does not host or restream media. Rights holder? Contact the site owner for removal of a listing.</p>
      </div>
    </footer>
  </div>
}

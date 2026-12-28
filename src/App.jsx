import {useEffect,useRef,useState,useMemo,useCallback} from 'react'
import Hls from 'hls.js'

const COUNTRIES=[['in','India'],['us','United States'],['gb','United Kingdom'],['ae','UAE'],['pk','Pakistan'],['bd','Bangladesh'],['np','Nepal'],['lk','Sri Lanka'],['au','Australia'],['ca','Canada'],['de','Germany'],['fr','France'],['es','Spain'],['it','Italy'],['jp','Japan'],['kr','South Korea'],['br','Brazil'],['mx','Mexico'],['za','South Africa'],['ng','Nigeria'],['tr','Türkiye'],['id','Indonesia'],['my','Malaysia'],['sg','Singapore']]
const CATS=['news','sports','music','movies','kids','documentary','entertainment','business','travel','cooking']
const CAM_CATS=['Cities','Beaches','Mountains','Airports','Nature','Landmarks','Traffic','Space']

function parseM3u(text){
  const out=[];let meta=null
  for(const line of text.split('\n')){
    if(line.startsWith('#EXTINF')){const name=line.split(',').slice(1).join(',').trim();const logo=(line.match(/tvg-logo="([^"]*)"/)||[])[1]||'';meta={name,logo}}
    else if(line.startsWith('http')&&meta){out.push({...meta,url:line.trim()});meta=null}
  }
  return out
}

function Globe({onPick}){
  const ref=useRef();const rot=useRef(0.6);const drag=useRef(null)
  useEffect(()=>{
    const cv=ref.current,ctx=cv.getContext('2d');let raf
    const pts=[]
    for(let lat=-75;lat<=75;lat+=4)for(let lon=-180;lon<180;lon+=4){
      // crude land mask via noise bands - dotted sphere look
      const n=Math.sin(lat*0.11)+Math.cos(lon*0.07)+Math.sin((lat+lon)*0.05)
      if(n>-0.4)pts.push([lat*Math.PI/180,lon*Math.PI/180])
    }
    const draw=()=>{
      const w=cv.width=cv.offsetWidth*2,h=cv.height=cv.offsetHeight*2,R=Math.min(w,h)*0.42,cx=w/2,cy=h/2
      ctx.clearRect(0,0,w,h)
      ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.strokeStyle='rgba(190,242,100,.25)';ctx.lineWidth=2;ctx.stroke()
      if(!drag.current)rot.current+=0.0016
      for(const[la,lo]of pts){
        const x=Math.cos(la)*Math.sin(lo+rot.current),y=Math.sin(la),z=Math.cos(la)*Math.cos(lo+rot.current)
        if(z<0)continue
        ctx.fillStyle=`rgba(190,242,100,${0.25+z*0.75})`
        ctx.beginPath();ctx.arc(cx+x*R,cy-y*R,2.4+z*2.2,0,7);ctx.fill()
      }
      raf=requestAnimationFrame(draw)
    }
    draw();return()=>cancelAnimationFrame(raf)
  },[])
  return <canvas ref={ref} className="globe" aria-label="Interactive globe, drag to rotate"
    onPointerDown={e=>{drag.current=e.clientX;e.target.setPointerCapture(e.pointerId)}}
    onPointerMove={e=>{if(drag.current!=null){rot.current+=(e.clientX-drag.current)*0.005;drag.current=e.clientX}}}
    onPointerUp={()=>drag.current=null}/>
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
  const [scrolled,setScrolled]=useState(false)
  const [section,setSection]=useState('Explore')
  const [favs,setFavs]=useState(()=>JSON.parse(localStorage.getItem('gw-favs')||'[]'))
  const [showFavs,setShowFavs]=useState(false)
  const [limit,setLimit]=useState(60)
  const videoRef=useRef();const audioRef=useRef()

  useEffect(()=>{const f=()=>{setScrolled(scrollY>80);setSection(scrollY>innerHeight*1.4?'FAQ':scrollY>innerHeight*0.55?'Channels':'Explore')};addEventListener('scroll',f);return()=>removeEventListener('scroll',f)},[])
  useEffect(()=>localStorage.setItem('gw-favs',JSON.stringify(favs)),[favs])

  const load=useCallback(async()=>{
    if(mode==='webcam'){setItems([]);return}
    setLoading(true);setLoadErr('');setLimit(60)
    try{
      if(mode==='tv'){
        const url=cat?`https://iptv-org.github.io/iptv/categories/${cat}.m3u`:`https://iptv-org.github.io/iptv/countries/${country}.m3u`
        const r=await fetch(url);if(!r.ok)throw new Error('Playlist request failed ('+r.status+')')
        setItems(parseM3u(await r.text()).map((x,i)=>({...x,id:'tv-'+x.url,kind:'tv'})))
      }else{
        const r=await fetch(`https://de1.api.radio-browser.info/json/stations/bycountrycodeexact/${country.toUpperCase()}?hidebroken=true&order=votes&reverse=true&limit=200`)
        if(!r.ok)throw new Error('Radio directory request failed ('+r.status+')')
        const d=await r.json()
        setItems(d.filter(s=>s.url_resolved).map(s=>({id:'ra-'+s.stationuuid,name:s.name.trim(),logo:s.favicon,url:s.url_resolved,kind:'radio',sub:[s.tags?.split(',')[0],s.bitrate?s.bitrate+' kbps':''].filter(Boolean).join(' · ')})))
      }
    }catch(e){setLoadErr(e.message+'. Check your connection and try again.');setItems([])}
    setLoading(false)
  },[mode,country,cat])
  useEffect(()=>{load()},[load])

  useEffect(()=>{
    setPlayErr('')
    if(!now)return
    if(now.kind==='radio'){const a=audioRef.current;if(a){a.src=now.url;a.play().catch(()=>setPlayErr('This station refused to play. It may be offline or region-locked.'))}return}
    const v=videoRef.current;if(!v)return
    let hls
    const fail=()=>setPlayErr('This stream would not play. It may be offline, region-locked, or blocking browsers.')
    if(v.canPlayType('application/vnd.apple.mpegurl')){v.src=now.url;v.play().catch(fail)}
    else if(Hls.isSupported()){hls=new Hls();hls.loadSource(now.url);hls.attachMedia(v);hls.on(Hls.Events.MANIFEST_PARSED,()=>v.play().catch(()=>{}));hls.on(Hls.Events.ERROR,(_,d)=>{if(d.fatal)fail()})}
    else fail()
    return()=>{hls&&hls.destroy()}
  },[now])

  const filtered=useMemo(()=>{
    const base=showFavs?favs:items
    return q?base.filter(x=>x.name.toLowerCase().includes(q.toLowerCase())):base
  },[items,q,favs,showFavs])
  const next=()=>{const i=filtered.findIndex(x=>x.id===now?.id);if(filtered[i+1])setNow(filtered[i+1])}
  const toggleFav=x=>setFavs(f=>f.some(y=>y.id===x.id)?f.filter(y=>y.id!==x.id):[...f,x])
  const countryName=COUNTRIES.find(c=>c[0]===country)?.[1]

  return <div>
    <nav className={'notch'+(scrolled?' wide':'')}>
      <a className="brand" href="#top">◉ GlobeWave</a>
      {scrolled&&<span className="crumb">{section} · {mode==='tv'?'Live TV':mode==='radio'?'Radio':'Webcams'}{mode!=='webcam'?' · '+countryName:''}</span>}
      <button className="favbtn" onClick={()=>{setShowFavs(!showFavs);document.getElementById('channels')?.scrollIntoView({behavior:'smooth'})}}>★ {favs.length}</button>
    </nav>

    <header className="hero" id="top">
      <div className="hero-text">
        <p className="kicker">FREE · NO ACCOUNT · NO SIGNUP</p>
        <h1>The whole<br/>world,<br/><em>live.</em></h1>
        <p className="lede">Spin the globe, pick a country, and watch live TV or listen to radio from there — straight in your browser.</p>
        <div className="modes" role="tablist">
          {[['tv','📺 Live TV'],['radio','📻 Radio'],['webcam','📷 Webcams']].map(([m,l])=>
            <button key={m} className={mode===m?'on':''} onClick={()=>{setMode(m);setShowFavs(false)}}>{l}</button>)}
        </div>
      </div>
      <Globe/>
    </header>

    <main id="channels" className="panel">
      {mode==='webcam'?<div className="empty">
        <h2>Webcams are on the way</h2>
        <p>We are curating public city, beach and nature cameras whose owners allow embedding. Until that list is verified, we would rather show nothing than fake a live feed.</p>
        <div className="chips">{CAM_CATS.map(c=><span key={c} className="chip static">{c}</span>)}</div>
      </div>:<>
      <div className="toolbar">
        <select value={country} onChange={e=>{setCountry(e.target.value);setCat('')}} aria-label="Country">
          {COUNTRIES.map(([c,n])=><option key={c} value={c}>{n}</option>)}
        </select>
        {mode==='tv'&&<div className="chips">
          <button className={'chip'+(!cat?' on':'')} onClick={()=>setCat('')}>All</button>
          {CATS.map(c=><button key={c} className={'chip'+(cat===c?' on':'')} onClick={()=>setCat(c)}>{c}</button>)}
        </div>}
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder={`Search ${mode==='tv'?'channels':'stations'}…`} aria-label="Search"/>
      </div>

      {now&&<section className="player">
        <div className="player-head"><strong>{now.name}</strong><span>{now.kind==='tv'?'Live TV':'Radio'} · {countryName}</span>
          <button onClick={next}>Next ⏭</button>
          <button onClick={()=>toggleFav(now)}>{favs.some(f=>f.id===now.id)?'★ Saved':'☆ Save'}</button>
          <button onClick={()=>setNow(null)}>✕</button></div>
        {now.kind==='tv'
          ?<video ref={videoRef} controls autoPlay playsInline/>
          :<audio ref={audioRef} controls autoPlay/>}
        {playErr&&<p className="err">{playErr} <button onClick={next}>Try next channel</button></p>}
      </section>}

      {loading&&<p className="status">Loading {mode==='tv'?'channels':'stations'}…</p>}
      {loadErr&&<p className="err">{loadErr} <button onClick={load}>Retry</button></p>}
      {!loading&&!loadErr&&<p className="status">{showFavs?'Your favorites':filtered.length+' '+(mode==='tv'?'channels':'stations')+(cat?' in '+cat:' from '+countryName)}</p>}
      {!loading&&filtered.length===0&&!loadErr&&<p className="status">Nothing here yet. Try another country or clear the search.</p>}

      <div className="grid">
        {filtered.slice(0,limit).map((x,i)=>
          <article key={x.id} className={'card'+(now?.id===x.id?' playing':'')} style={{animationDelay:(i%12)*30+'ms'}} onClick={()=>setNow(x)}>
            {x.logo?<img src={x.logo} alt="" loading="lazy" onError={e=>e.target.style.display='none'}/>:<span className="initial">{x.name.slice(0,2).toUpperCase()}</span>}
            <div><h3>{x.name}</h3>{x.sub&&<p>{x.sub}</p>}</div>
            <button className="star" aria-label="Save favorite" onClick={e=>{e.stopPropagation();toggleFav(x)}}>{favs.some(f=>f.id===x.id)?'★':'☆'}</button>
          </article>)}
      </div>
      {filtered.length>limit&&<button className="more" onClick={()=>setLimit(limit+60)}>Show more ({filtered.length-limit} left)</button>}
      </>}
    </main>

    <section className="faq" id="faq">
      <h2>Questions</h2>
      {[['What is GlobeWave?','A free explorer for live TV and radio from around the world. Pick a country or category, press play. No account and no signup.'],
        ['Is it really free?','Yes. There is no subscription. Streams come from publicly available sources on the open internet.'],
        ['Does GlobeWave host the streams?','No. Your browser connects directly to the broadcaster or station. GlobeWave only helps you find them, using public directories like IPTV-org and Radio Browser.'],
        ['Why does a channel not play?','Live streams go offline, move, or restrict by region. When that happens we say so on screen and offer the next channel instead of spinning forever.'],
        ['Where are my favorites stored?','Only in your own browser, on this device. Nothing is uploaded.']]
        .map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}
    </section>

    <footer>
      <p><strong>GlobeWave</strong> — built by Kumar Akash. Channel data: IPTV-org community playlists. Radio data: Radio Browser.</p>
      <p>All streams belong to their respective owners. GlobeWave does not host or restream media. Rights holder? Contact the site owner for removal of a listing.</p>
    </footer>
  </div>
}

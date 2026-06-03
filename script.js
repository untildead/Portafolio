/* =========================================================
   ÁNGEL ORTIZ — Portfolio · interaction & motion
   Vanilla + GSAP/ScrollTrigger (progressive enhancement)
   ========================================================= */
(function(){
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover:hover)").matches;
  const hasGSAP = !!(window.gsap);
  if(hasGSAP && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* play a <video> defensively (autoplay attributes are set in the markup) */
  function playVideo(v){ if(!v) return; try{ const p = v.play(); if(p && p.catch) p.catch(()=>{}); }catch(e){} }

  /* =========================================================
     PRELOADER
     ========================================================= */
  const preloader = document.getElementById("preloader");
  const fill = document.getElementById("preFill");
  const pct  = document.getElementById("prePct");
  const preCat = document.getElementById("preCat");
  const preVideo = preloader.querySelector(".pre-cat-vid");
  const head = document.getElementById("siteHead");

  const DURATION = 2200;          // ~2.2s elegant load
  let start = null;

  function revealHero(){
    const items = document.querySelectorAll(".hr");
    if(hasGSAP && !reduce){
      gsap.to(items,{opacity:1,y:0,duration:1.1,stagger:0.1,ease:"power3.out"});
    } else {
      items.forEach(el=>el.classList.add("in"));
    }
  }

  function startSite(){
    if(startSite.ran) return; startSite.ran = true;
    document.body.classList.remove("lock");
    preloader.classList.add("done");
    head.classList.add("show");
    playVideo(document.querySelector("#eyesFrame video"));
    revealHero();
    if(hasGSAP && window.ScrollTrigger) ScrollTrigger.refresh();
  }

  function tick(ts){
    if(start===null) start = ts;
    const t = Math.min(1,(ts-start)/DURATION);
    const eased = 1-Math.pow(1-t,2.2);                 // ease-out
    fill.style.transform = "scaleX("+eased.toFixed(4)+")";  // bar fills L→R
    pct.textContent = String(Math.round(eased*100));        // 0 → 100
    const travel = preCat ? (preCat.parentElement.offsetWidth - preCat.offsetWidth) : 0;
    if(preCat) preCat.style.transform = "translateX("+(eased*Math.max(travel,0)).toFixed(1)+"px)";
    if(t<1){ requestAnimationFrame(tick); }
    else { setTimeout(startSite, 260); }
  }

  function beginPreloader(){
    if(beginPreloader.ran) return; beginPreloader.ran = true;
    playVideo(preVideo);            // cat walks during the load (small file, autoplays)
    requestAnimationFrame(tick);    // bar fills + counts — runs even under reduced-motion
    setTimeout(()=>{ if(!preloader.classList.contains("done")) startSite(); }, 6000);
  }
  if(document.readyState==="complete") beginPreloader();
  else window.addEventListener("load", beginPreloader);
  setTimeout(()=>{ if(start===null) beginPreloader(); }, 900);

  /* =========================================================
     REVEAL ON SCROLL (robust, no hard GSAP dependency)
     ========================================================= */
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); }
    });
  },{threshold:0.14, rootMargin:"0px 0px -8% 0px"});
  // gentle authored stagger within row groups
  document.querySelectorAll(".cap-list .cap-row, .proj-list .proj-row").forEach((el,i)=>{
    el.style.transitionDelay = (Math.min(i,6)*0.06)+"s";
  });
  document.querySelectorAll(".r:not(.in)").forEach(el=>io.observe(el));

  /* =========================================================
     HERO — eyes drift to cursor + refined frame tilt
     ========================================================= */
  const eyesFrame = document.getElementById("eyesFrame");
  const eyesVideo = eyesFrame ? eyesFrame.querySelector("video") : null;
  let tx=0,ty=0,cx=0,cy=0;          // eye video offset
  let rxT=0,ryT=0,rx=0,ry=0;        // frame tilt
  let lift=0;                        // scroll parallax lift

  if(!reduce && eyesFrame){
    window.addEventListener("pointermove",(e)=>{
      const r = eyesFrame.getBoundingClientRect();
      const ex = r.left + r.width/2, ey = r.top + r.height/2;
      const dx = (e.clientX-ex)/window.innerWidth;
      const dy = (e.clientY-ey)/window.innerHeight;
      tx = Math.max(-1,Math.min(1,dx*2)) * 18;
      ty = Math.max(-1,Math.min(1,dy*2)) * 12;
      ryT = Math.max(-1,Math.min(1,dx*2)) * 2.4;     // deg
      rxT = Math.max(-1,Math.min(1,dy*2)) * -1.8;
    },{passive:true});

    window.addEventListener("scroll",()=>{
      const y = window.scrollY;
      lift = (y < window.innerHeight*1.3) ? y*-0.05 : lift;
    },{passive:true});

    const eyeLoop = ()=>{
      cx += (tx-cx)*0.08; cy += (ty-cy)*0.08;
      rx += (rxT-rx)*0.06; ry += (ryT-ry)*0.06;
      if(eyesVideo) eyesVideo.style.transform = "translate("+cx.toFixed(2)+"px,"+cy.toFixed(2)+"px) scale(1.06)";
      eyesFrame.style.transform = "perspective(1100px) rotateX("+rx.toFixed(2)+"deg) rotateY("+ry.toFixed(2)+"deg) translateY("+lift.toFixed(2)+"px)";
      requestAnimationFrame(eyeLoop);
    };
    eyeLoop();
  }

  /* =========================================================
     BLACK TRANSITION — word-by-word reveal on scroll
     ========================================================= */
  const trLine = document.getElementById("trLine");
  const PHRASE = "I build what looks good and works even better.";
  function buildTransition(){
    if(trLine.childNodes.length) return;
    PHRASE.split(" ").forEach((w)=>{
      const s = document.createElement("span");
      s.className="w"; s.textContent=w;
      trLine.appendChild(s);
      trLine.appendChild(document.createTextNode(" "));
    });
  }
  buildTransition();
  const words = trLine.querySelectorAll(".w");
  const transition = document.getElementById("transition");

  if(hasGSAP && window.ScrollTrigger && !reduce){
    gsap.set(words,{opacity:.12, yPercent:14});
    gsap.to(words,{
      opacity:1, yPercent:0, ease:"none",
      stagger:{each:0.4},
      scrollTrigger:{ trigger:transition, start:"top top", end:"bottom bottom", scrub:0.6 }
    });
  } else if(!reduce){
    window.addEventListener("scroll",()=>{
      const r = transition.getBoundingClientRect();
      const total = transition.offsetHeight - window.innerHeight;
      const p = Math.max(0,Math.min(1,(-r.top)/total));
      words.forEach((el,i)=>{
        const seg = i/words.length;
        const local = Math.max(0,Math.min(1,(p-seg*0.6)/0.24));
        el.style.opacity = (0.12 + local*0.88).toFixed(3);
        el.style.transform = "translateY("+((1-local)*0.14).toFixed(3)+"em)";
      });
    },{passive:true});
  }

  /* =========================================================
     SCROLL CHOREOGRAPHY — about / philosophy / closing
     (initial states are set in JS only, so reduced-motion and
      no-GSAP fallbacks always render fully visible)
     ========================================================= */
  const portrait = document.getElementById("aboutPortrait");
  if(hasGSAP && window.ScrollTrigger && !reduce){

    /* ABOUT — portrait parallax + line/mask text reveal + divider */
    if(portrait){
      gsap.to(portrait.querySelector("img"),{
        yPercent:-6, ease:"none",
        scrollTrigger:{ trigger:"#about", start:"top bottom", end:"bottom top", scrub:true }
      });
    }
    const aLines = gsap.utils.toArray("#aboutCopy .about-hello .line>span");
    const aParas = gsap.utils.toArray("#aboutCopy .about-lead .mask>span, #aboutCopy .about-body .mask>span");
    const aRule  = document.querySelector(".about-rule");
    gsap.set(aLines,{yPercent:118});
    gsap.set(aParas,{yPercent:60,opacity:0});
    if(aRule) gsap.set(aRule,{scaleY:0});
    const aTl = gsap.timeline({scrollTrigger:{trigger:"#aboutCopy",start:"top 78%",once:true}});
    if(aRule) aTl.to(aRule,{scaleY:1,duration:.9,ease:"power3.out"},0);
    aTl.to(aLines,{yPercent:0,duration:1.0,ease:"power4.out",stagger:.1},0.05)
       .to(aParas,{yPercent:0,opacity:1,duration:.9,ease:"power3.out",stagger:.12},0.34);

    /* PHILOSOPHY — staged line reveal (no clip, protects script swashes) */
    const pLines = gsap.utils.toArray("#philStatement .pline");
    if(pLines.length){
      gsap.set(pLines,{yPercent:42,opacity:0});
      gsap.timeline({scrollTrigger:{trigger:"#philosophy",start:"top 70%",once:true}})
        .to(pLines,{yPercent:0,opacity:1,duration:1.05,ease:"power3.out",stagger:.16});
    }

    /* CLOSING — handwriting-style L→R wipe (scrubbed) + gentle drift.
       Driven via a proxy + mask-position (robust across engines). */
    const clSpans = gsap.utils.toArray("#closingPhrase .cl-line>span");
    if(clSpans.length){
      const clTl = gsap.timeline({
        scrollTrigger:{ trigger:"#closing", start:"top 84%", end:"top 30%", scrub:0.6 }
      });
      clSpans.forEach((s,i)=>{
        s.style.maskPosition = "100% 0";
        s.style.webkitMaskPosition = "100% 0";
        const o = {p:100};
        clTl.to(o,{ p:0, ease:"none", duration:1, onUpdate:()=>{
          const v = o.p.toFixed(2)+"% 0";
          s.style.maskPosition = v; s.style.webkitMaskPosition = v;
        }}, i*0.55);
      });
      gsap.to("#closingPhrase",{
        yPercent:-7, ease:"none",
        scrollTrigger:{ trigger:"#closing", start:"top bottom", end:"top top", scrub:true }
      });
    }
  }

  /* =========================================================
     CONTACT — email capture (front-end shell, mailto fallback)
     ========================================================= */
  const cForm = document.getElementById("contactForm");
  const cEmail = document.getElementById("emailInput");
  const cStatus = document.getElementById("contactStatus");
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if(cForm){
    cForm.addEventListener("submit",(e)=>{
      e.preventDefault();
      const val = cEmail.value.trim();
      if(!EMAIL_RE.test(val)){
        cStatus.textContent = "Please enter a valid email address.";
        cStatus.classList.add("show","error");
        cEmail.setAttribute("aria-invalid","true");
        cEmail.focus();
        return;
      }
      cEmail.removeAttribute("aria-invalid");
      cStatus.classList.remove("error");
      cStatus.classList.add("show");
      cStatus.textContent = "Thanks — opening your mail app so we can connect.";
      const subject = encodeURIComponent("Let's build something memorable");
      const body = encodeURIComponent("Hi Ángel,\n\nI'd love to connect. You can reach me at "+val+".\n\n");
      window.location.href = "mailto:angel.ortiz102878@gmail.com?subject="+subject+"&body="+body;
    });
    cEmail.addEventListener("input",()=>{
      if(cStatus.classList.contains("error")){
        cStatus.classList.remove("show","error");
        cStatus.textContent = "";
        cEmail.removeAttribute("aria-invalid");
      }
    });
  }

  /* =========================================================
     TOOLS MARQUEE (alternating filled / outline, seamless)
     ========================================================= */
  const TOOLS = ["React","Next.js","TypeScript","Python","Pandas","SQL","Tailwind","GSAP","Framer Motion","APIs","Supabase","Figma","Claude Code"];
  const marquee = document.getElementById("marquee");
  function buildMarquee(){
    const unit = TOOLS.map((t,i)=>
      '<span class="item'+(i%2?" item--out":"")+'"><span class="t">'+t+'</span><span class="dot" aria-hidden="true"></span></span>'
    ).join("");
    marquee.innerHTML = unit+unit;   // identical halves → seamless -50% loop & pattern
  }
  buildMarquee();

  /* =========================================================
     PROJECTS — floating preview following the cursor
     ========================================================= */
  const preview = document.getElementById("projPreview");
  const previewLabel = document.getElementById("projPreviewLabel");
  const rows = document.querySelectorAll(".proj-row");
  let ptx=0,pty=0,pvx=0,pvy=0;
  if(canHover){
    rows.forEach(row=>{
      row.addEventListener("pointerenter",()=>{
        previewLabel.textContent = row.dataset.preview || "Preview";
        preview.classList.add("show");
      });
      row.addEventListener("pointerleave",()=>{ preview.classList.remove("show"); });
    });
    window.addEventListener("pointermove",(e)=>{ ptx=e.clientX; pty=e.clientY; },{passive:true});
    const pvLoop = ()=>{
      pvx += (ptx-pvx)*0.14; pvy += (pty-pvy)*0.14;
      preview.style.left = pvx+"px"; preview.style.top = pvy+"px";
      requestAnimationFrame(pvLoop);
    };
    pvLoop();
  }

  /* =========================================================
     MOBILE NAV
     ========================================================= */
  const navToggle = document.getElementById("navToggle");
  const navOverlay = document.getElementById("navOverlay");
  function setNav(open){
    document.body.classList.toggle("nav-open", open);
    navToggle.setAttribute("aria-expanded", open?"true":"false");
    navToggle.setAttribute("aria-label", open?"Close menu":"Open menu");
    navOverlay.setAttribute("aria-hidden", open?"false":"true");
    if(open){ const f = navOverlay.querySelector("a"); if(f) f.focus({preventScroll:true}); }
  }
  if(navToggle){
    navToggle.addEventListener("click",()=>setNav(!document.body.classList.contains("nav-open")));
    document.addEventListener("keydown",(e)=>{ if(e.key==="Escape" && document.body.classList.contains("nav-open")) setNav(false); });
  }

  /* =========================================================
     SMOOTH ANCHOR + BACK TO TOP
     ========================================================= */
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener("click",(e)=>{
      const id = a.getAttribute("href");
      if(id.length<2) return;
      const el = document.querySelector(id);
      if(el){
        e.preventDefault();
        if(document.body.classList.contains("nav-open")) setNav(false);
        const y = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({top:y, behavior:reduce?"auto":"smooth"});
      }
    });
  });
  const toTop = document.getElementById("toTop");
  if(toTop) toTop.addEventListener("click",()=>window.scrollTo({top:0,behavior:reduce?"auto":"smooth"}));

})();

// Landing-only UI sounds for Escola Viva.
//
// The delegated Kenney sound layer below is injected by the root layout,
// but it only activates while the presentation/login screen is on screen
// (LoginScreen marks its root with data-escola-landing) and its mute
// toggle is the header button rendered by that screen. Inside the
// functional app (dashboard and its views) there are no sounds and no
// floating button: every listener and the audio unlock check landing().
export const LANDING_SOUND_SCRIPT = `
/* Sem gate de animação: loops e entradas rodam só com CSS (animation-delay), sem depender de rAF/timer/classe JS. */

/* ===== Universal soft UI sounds — full-coverage delegated layer =====
   Synthesized WebAudio, no files. ONE delegated listener set on the
   document covers every interactive element — including ones created
   later by the app — with exactly one sound per interaction:
   buttons, links, inputs, selects, textareas, labels, summary/details,
   ARIA roles (button/tab/menuitem/option/switch/checkbox/radio/link/
   treeitem), [tabindex], [onclick], [contenteditable] and clickable
   cards/rows detected by cursor:pointer. Plain text / non-interactive
   areas stay silent. Hover only on fine pointers (throttled); click,
   touch, keyboard activation, change and range-drag all sound.
   Nothing plays on load: audio starts after the first interaction. */
(function(){try{
  if(window.__somUniversal)return; window.__somUniversal=1;
  var KEY='luke-sound', TOGGLE_ID='luke-sound-toggle', CREATE_TOGGLE=false,
      HOVER=true, CURSOR_CARDS=true, SUCCESS_WATCH=false,
      BOTTOM=16, INLINE_STYLE=false;
  /* ================================================================
     TIMBRE — ponto único de troca do som (single place to retune).
     Frequências, ondas, envelope e volumes vivem SÓ aqui: para o
     timbre final aprovado pelo dono, edite apenas este objeto.
     ================================================================ */
  var TIMBRE={
    scale:[523.25,587.33,659.25,783.99,880.00], /* C5 D5 E5 G5 A5 pentatonic */
    successNotes:[523.25,659.25,783.99,1046.50], /* C5 E5 G5 C6 arpeggio */
    hoverWave:'sine', clickWave:'triangle', successWave:'triangle',
    shimmerWave:'triangle', shimmerGain:0.18, shimmerOctave:2,
    hoverOctave:1,
    attack:0.012,                 /* soft envelope attack (s) */
    hoverVol:0.028, hoverDur:0.32,
    clickVol:0.055, clickDur:0.42,
    successVol:0.07, successDur:0.55, successStep:0.09,
    lowpass:2600, masterVol:0.5,
    echo:true, echoDelay:0.19, echoFeedback:0.22, echoWet:0.16,
    hoverThrottleMs:110, dedupeMs:700,
    sampleClickVol:0.70, sampleHoverVol:0.55,
    samples:{clickOgg:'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',clickMp3:'SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYyLjEyLjEwMgAAAAAAAAAAAAAA//tQwAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAACAAACcQCqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq//////////////////////////////////////////////////////////////////8AAAAATGF2YzYyLjI4AAAAAAAAAAAAAAAAJATAAAAAAAAAAnE15WsCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/7UMQAAAoUW1k0l4ABfZmqwzFAAAFgAAKrwTFYrRznvzd8FECDEaGMlU+c5pqOEcgm4m4m4m4m4m4uZCy5lwNA0EMQxWKx5EB8HwfD9QIO+X85y/hjl/d0+7lwfyYIOwGf4Y6fcDVFukrHBazRI3Akq5Xhy0WcBE3liWWIWWgHAC6arYDNtAMERC7TI2WkZHQFwgWShaKDdVST0OKSEpCFiGi5f/Fyk0RYgRiRX/8ipkXi8Yl0u//6SRkJQkDX/EoSBoqdWCAoDGAuM2z6tdj/+1LEBYPIaFMYHYMAAAAANIAAAAStzmXccceY+aAQlFqc0FBgEAgpLf+cDAIKSg048VBU7g0DU8sFTpWWBrgqd1A1xK7h3lXcj1u7OtVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQ==',hoverOgg:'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',hoverMp3:'SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYyLjEyLjEwMgAAAAAAAAAAAAAA//tQwAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAAJAAAIKAAzMzMzMzMzMzMzM0xMTExMTExMTExMZmZmZmZmZmZmZmZ/f39/f39/f39/f5mZmZmZmZmZmZmZs7Ozs7Ozs7Ozs7PMzMzMzMzMzMzMzObm5ubm5ubm5ubm//////////////8AAAAATGF2YzYyLjI4AAAAAAAAAAAAAAAAJAXVAAAAAAAACCjhH22VAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/7UMQAAAp4VT5VtIABdhVudzKgAgBVg0lFM9MzJxsw8HLXq7HAIyJMN8ij19E8m1OXdTVTcx0JQ3XexN+8UAIAAAAAAQJGJzRisVo0c99QQIIBiXB8H8oGP39Hv6Pf0e/o8H9YEOaAfbaAkbEgFAoFAwFAwAAOmg2VJW0izOCGo7YkniIx+2MnGAYoBMi+a/rIgQbd4BUQQX34BYQINoNv+KwihFEI9/8VSIfD403/8RJEPh8Qj0e/xEFQVER7/WCoiCoKiJUwgoBZMBcAGzD/+1LEBIPK7DcUHfwAAWyG4kHf6MgEwDwwFMA2AgD2YIwDwmFCBP5iUgTmYgAFvmBBiuRvPqrkYK+KUGJohVRg14H4OAO5gQQCOYCgAlmAOgKhwaKkURGhUbPY241oFQ1///1CZGKLEQBEQAhwPGFADmHKlGhzTmDrAi5gmwnOZaovkmY9Bsh8bxtFpsZy9gMGHAKRYYJn8Pglrt7//9YVSeGIB9Fc+44d38eZOWdL7VOidQvj5+GNGjJK1OTxZQAAAAK/jKj5Bwm441VKYwuPTP/7UsQJAwlodx2OeKiByI/hwd8VGchNMMh4yqTjDoLnNiBPMxkQZQEA8DgEVJNRh8Bxi/T+p9P/6NjRg0PmCZr9Dnpu/qd3Wt/+j/+7xUnglvLl58zAABRUNAwkjDoJTCIbTAFF+MvlZ453xSzCrCbGAOBEAmh8tN13tkV7/8qB0HtROeTe0tTOYVOva7+83fiuQPm+TnpNqPdlOAO2I1evfdR1FK7uivcnI3NpGW2BJhG/93/KnN/jv60vsiu0fkoEAAAOfyKJGpbnO5txcB14//tSxAgACHRPG44YrgHXNKGB1A4oSz0GAAMMZrpZHBSOX0YG+kNhaG462Pf6UgzoZKLuNLGwMGyfo9aE/7kWven6u1//0f/qaD7gv87x2oDfiHlUhCAZgUFxmG1x7qbgMB8hABo76SyfsdW6ePqaHzcJJIKRIOx/3+q7TvUxMo1EhwBu/6MudpnelghlOkwAUx0bIs55fPWyCqepOl65Zz2nHyFGsjvuWmvd/aVdabw5l0v+Jplg9eXwU7uH8FUEVRD5kl52KaVQGm4DQ+aYlZj/+1LECQPLNI0QC3ClAXwZYcHdlDC0Aq+luDG2fqRkdH6FlAU2qaW7PVrLOnEgETcfzRxSyBsDC6T8higSeXKJCc0K9dhkyHjJEmEUoJ6Cq0jaKhAQPqsC5tNcmKi8GWu7y7jrmMqlKwRUOzmgRM+k2djvocmzKlbKtHERUHFb8z3352RTI1DCQ4PnfLe7O1kKz3sTjAIkMBUSDEzxqoXYEq7GoHlFvsCqniQRMYDxNA66GmncuQnajcceUlBvzLII7zWtOiqlvVeGAD4I3I7DHP/7UsQKgArwXxbK4KiJcy9h4WyVSe7/RFM36ORHMBQ/QsVYe8EF69/oK4L6WtO3Ikp5anfJtWt9/+7n2QTsjL9P/UO3oIUEA1r+6zf/f/J7vNvA99/f/6AgAYgAGsAmzXakrRzsKVGHBPSgYpdj5EdBIn9eceEgDFxMxJ396CRiP978ziiNfb1lRrbutFUZY7nVf3sqW81Sss7KprHOXrRy1LSnqi7Ox316YiSUp3B/3xzN+moAYAAp8wghqzVWopLOHRagy2Qcbocqqbr1ASDt//tSxA4Cy11lCqscT5lbs+DhZJaC/85XUjKE2Tr9DRFERl/K11CkKIdv/MGHZG/7IZQTn106TG1d+6tCyhWPqlGry7mI3XVDCkeCasw/4UR/mf2MAQHQgCY7yROHkl2vasxEZCrJtFXs6WvlwoJ4bstvRRoCB+236YsMGmbb+hgMxXT7s9sPFY+yuaipMLGKkydHpmMcsrk/2ofbr7FyOpGXp0TuqF/VOb46AABITTayCPMGoNYwlAPjAkAcCgAoKATUHfaTVL18mUDoVJkdDAn/+1LEEwAI7BkBFeGAAhUXJXc28AABSQU8qIiXyISCv4FIt/vDS6j2pf7xEx/6/et7CX6Os7OoAsOBsOCYShIAgAAAABrImoDAMtrW7G3UCAAEAutNzdcWBRCBf5znWW0wv5zLfBzE+EO/7I5pxUBngPoawEj/+hjJpCIKHEhLyT0cP//vqHt/dsYYjFpi///98a9PPCjSwrveUjXnyoBCQSPefslFA2HQkJRL/TfuEICUOCp46d/o//jQlUxBTUUzLjEwMFVVVVVVVVVVVVVVVf/7UsQKg8AAAaQcAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV'}
  };
  function landing(){return !!document.querySelector('[data-escola-landing]')}
  var on=true; try{on=localStorage.getItem(KEY)!=='off'}catch(e){}
  var ctx=null,master=null,step=0,lastHover=0,lastHoverEl=null;
  var lastActEl=null,lastActAt=0,keyboardNav=false,btn=null;

  function ensure(){
    if(!on||!landing())return null;
    if(!ctx){
      var AC=window.AudioContext||window.webkitAudioContext; if(!AC)return null;
      ctx=new AC();
      var comp=ctx.createDynamicsCompressor();
      comp.threshold.value=-24; comp.ratio.value=6;
      comp.connect(ctx.destination);
      master=ctx.createGain(); master.gain.value=TIMBRE.masterVol;
      var lp=ctx.createBiquadFilter(); lp.type='lowpass';
      lp.frequency.value=TIMBRE.lowpass; lp.Q.value=0.4;
      master.connect(lp); lp.connect(comp);
      if(TIMBRE.echo){
        var delay=ctx.createDelay(1); delay.delayTime.value=TIMBRE.echoDelay;
        var fb=ctx.createGain(); fb.gain.value=TIMBRE.echoFeedback;
        var wet=ctx.createGain(); wet.gain.value=TIMBRE.echoWet;
        var dlp=ctx.createBiquadFilter(); dlp.type='lowpass'; dlp.frequency.value=1800;
        master.connect(delay); delay.connect(dlp); dlp.connect(fb);
        fb.connect(delay); dlp.connect(wet); wet.connect(comp);
      }
    }
    if(ctx.state==='suspended')ctx.resume();
    loadSamples();
    return ctx;
  }
  function tone(freq,delay,dur,vol,wave){
    var c=ensure(); if(!c||!master)return;
    var t=c.currentTime+(delay||0);
    var o=c.createOscillator(),o2=c.createOscillator();
    var g=c.createGain(),g2=c.createGain();
    o.type=wave||TIMBRE.hoverWave; o.frequency.value=freq;
    o2.type=TIMBRE.shimmerWave; o2.frequency.value=freq*TIMBRE.shimmerOctave;
    g.gain.setValueAtTime(0.0001,t);
    g.gain.linearRampToValueAtTime(vol,t+TIMBRE.attack);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    g2.gain.setValueAtTime(0.0001,t);
    g2.gain.linearRampToValueAtTime(vol*TIMBRE.shimmerGain,t+TIMBRE.attack);
    g2.gain.exponentialRampToValueAtTime(0.0001,t+dur*0.7);
    o.connect(g); g.connect(master);
    o2.connect(g2); g2.connect(master);
    o.start(t); o2.start(t); o.stop(t+dur+0.05); o2.stop(t+dur+0.05);
  }
  function hoverNote(){playSample('hover',TIMBRE.sampleHoverVol)}
  function clickNote(rich){
    if(rich){successNote();return}
    playSample('click',TIMBRE.sampleClickVol);
  }
  function successNote(){
    TIMBRE.successNotes.forEach(function(f,i){
      tone(f,i*TIMBRE.successStep,TIMBRE.successDur,TIMBRE.successVol,TIMBRE.successWave);
    });
  }
  window.__somSucesso=successNote;

  /* Real UI samples (Kenney Interface Sounds, CC0 — kenney.nl/assets/interface-sounds):
     click = click_002, hover = drop_002, embedded as base64 data (OGG +
     MP3 fallback for Safari/iOS). Success arpeggio stays synthesized. */
  var sampleBufs={},sampleLoading={};
  function sampleData(name){
    var a=document.createElement('audio');
    var ogg=a.canPlayType&&a.canPlayType('audio/ogg; codecs="vorbis"');
    return TIMBRE.samples[name+(ogg?'Ogg':'Mp3')];
  }
  function loadSample(name){
    var c=ctx; /* not ensure(): ensure() preloads samples */ if(!c)return Promise.resolve(null);
    if(sampleBufs[name])return Promise.resolve(sampleBufs[name]);
    if(sampleLoading[name])return sampleLoading[name];
    sampleLoading[name]=new Promise(function(resolve){
      try{
        var bin=atob(sampleData(name)),bytes=new Uint8Array(bin.length);
        for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
        c.decodeAudioData(bytes.buffer.slice(0),function(buf){
          sampleBufs[name]=buf;resolve(buf);
        },function(){resolve(null)}); /* silent fallback, no error */
      }catch(e){resolve(null)}
    });
    return sampleLoading[name];
  }
  function loadSamples(){loadSample('click');loadSample('hover')}
  function playSample(name,vol){
    var c=ensure(); if(!c||!master)return;
    loadSample(name).then(function(buf){
      if(!buf||!on||!landing())return;
      var src=c.createBufferSource(),g=c.createGain();
      src.buffer=buf; g.gain.value=vol;
      src.connect(g); g.connect(master); src.start();
    });
  }


  /* ---- what counts as interactive (delegation, dynamic-safe) ---- */
  var SEL='a[href],button,input,select,textarea,label,summary,'+
    '[role="button"],[role="tab"],[role="menuitem"],[role="menuitemcheckbox"],'+
    '[role="menuitemradio"],[role="option"],[role="switch"],[role="checkbox"],'+
    '[role="radio"],[role="link"],[role="treeitem"],[role="slider"],'+
    '[contenteditable="true"],[contenteditable=""],[tabindex]:not([tabindex="-1"]),'+
    '[onclick],[data-sound]';
  function usable(el){
    if(!el||el===document.body||el===document.documentElement)return false;
    if(el.disabled)return false;
    if(el.getAttribute&&el.getAttribute('aria-disabled')==='true')return false;
    if(el.closest&&el.closest('[aria-disabled="true"]')&&
       el.closest('[aria-disabled="true"]')!==el)return false;
    return true;
  }
  function findInteractive(node){
    if(!node||node.nodeType!==1)return null;
    if(btn&&(node===btn||btn.contains(node)))return null;
    var el=node.closest?node.closest(SEL):null;
    if(el){
      /* a plain <label> with no control and no for= is just text */
      if(el.tagName==='LABEL'&&!el.htmlFor&&
         !el.querySelector('input,select,textarea,button'))el=null;
      else return usable(el)?el:null;
    }
    if(!CURSOR_CARDS)return null;
    /* clickable card/row/chip: highest contiguous cursor:pointer ancestor
       (children inherit the cursor, so this normalizes nested targets
       to the card itself and prevents repeat sounds inside it) */
    var cur=node,found=null,depth=0;
    while(cur&&cur.nodeType===1&&cur!==document.body&&
          cur!==document.documentElement&&depth<8){
      var cs=null; try{cs=window.getComputedStyle(cur)}catch(e){}
      if(cs&&cs.cursor==='pointer'&&cs.visibility!=='hidden'&&cs.display!=='none')
        found=cur;
      else if(found)break;
      cur=cur.parentElement; depth++;
    }
    if(found&&(found.tagName==='HTML'||found.tagName==='BODY'))return null;
    return usable(found)?found:null;
  }
  function isRich(el){
    if(!el)return false;
    if(el.type==='submit')return true;
    var cls=''; try{cls=String(el.className||'')}catch(e){}
    if(/primary|cta|principal|glow/.test(cls))return true;
    var label=((el.getAttribute&&el.getAttribute('aria-label'))||el.textContent||'')
      .toLowerCase();
    return /criar|entrar|começar|comecar|start|mandar|enviar|salvar|confirmar|see the|github/.test(label);
  }
  function act(el,rich){
    var now=performance.now();
    if(el&&el===lastActEl&&now-lastActAt<TIMBRE.dedupeMs)return; /* one sound */
    lastActEl=el; lastActAt=now;
    clickNote(rich);
  }

  /* ---- hover (fine pointer only, throttled, per-element) ---- */
  function finePointer(){
    return window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
  }
  if(HOVER){
    document.addEventListener('pointerover',function(e){
      if(!on||!ctx||!landing())return; /* audio unlocks on first real interaction */
      if(e.pointerType&&e.pointerType!=='mouse'&&e.pointerType!=='pen')return;
      if(!finePointer())return;
      var el=findInteractive(e.target);
      if(!el){lastHoverEl=null;return}
      if(el===lastHoverEl)return;
      if(e.relatedTarget&&el.contains(e.relatedTarget))return;
      var now=performance.now();
      if(now-lastHover<TIMBRE.hoverThrottleMs)return;
      lastHover=now; lastHoverEl=el; hoverNote();
    },{passive:true});
    document.addEventListener('pointerout',function(e){
      if(lastHoverEl&&!(e.relatedTarget&&lastHoverEl.contains(e.relatedTarget)))
        lastHoverEl=null;
    },{passive:true});
  }

  /* ---- click / touch / keyboard / change (delegated) ---- */
  document.addEventListener('pointerdown',function(e){
    keyboardNav=false;
    if(e.button!==undefined&&e.button!==0)return;
    if(!on||!landing())return;
    var el=findInteractive(e.target);
    if(el)act(el,isRich(el));
    else ensure(); /* unlock audio; plain areas stay silent */
  },{passive:true});
  document.addEventListener('click',function(e){
    if(!on||!landing())return;
    var el=findInteractive(e.target);
    if(el)act(el,isRich(el)); /* keyboard/programmatic clicks; deduped vs pointerdown */
  },{passive:true});
  document.addEventListener('change',function(e){
    if(!on||!landing())return;
    var el=findInteractive(e.target);
    if(el)act(el,false); /* select/checkbox/radio/file… confirmed */
  },{passive:true});
  document.addEventListener('input',function(e){
    if(!on||!e.target||e.target.type!=='range')return;
    var now=performance.now();
    if(now-lastHover<TIMBRE.hoverThrottleMs)return;
    lastHover=now; hoverNote(); /* slider drag */
  },{passive:true});
  document.addEventListener('keydown',function(e){
    if(e.key==='Tab')keyboardNav=true;
    if(on)ensure();
  },{passive:true});
  document.addEventListener('focusin',function(e){
    if(!on||!keyboardNav||!ctx||!landing())return; /* keyboard "hover" */
    var el=findInteractive(e.target);
    if(el&&el!==lastHoverEl){lastHoverEl=el;hoverNote()}
  },{passive:true});

  /* ---- richer confirmation where the site already signals success ---- */
  if(SUCCESS_WATCH&&document.body){
    var seen=new WeakSet();
    new MutationObserver(function(muts){
      if(!on||!landing())return;
      muts.forEach(function(m){
        var el=m.target;
        if(el.classList&&((el.classList.contains('feedback')&&el.classList.contains('ok'))||
           (el.id==='toast'&&el.classList.contains('on'))||
           (el.getAttribute&&el.getAttribute('data-type')==='success'))){
          if(!seen.has(el)){seen.add(el);
            setTimeout(function(){seen.delete(el)},1500);successNote()}
        }
      });
    }).observe(document.body,{subtree:true,attributes:true,
      attributeFilter:['class','data-type']});
  }

  /* ---- fixed mute toggle (aria-pressed, saved preference) ---- */
  function paint(){
    if(!btn)return;
    btn.setAttribute('aria-pressed',String(on));
    btn.setAttribute('aria-label',on?'Desativar sons da interface':'Ativar sons da interface');
    if(INLINE_STYLE)btn.style.opacity=on?'1':'0.65';
  }
  function drawIcon(){
    if(!btn)return;
    btn.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" '+
      'stroke="currentColor" stroke-width="2" stroke-linecap="round" '+
      'stroke-linejoin="round" style="flex:none;aspect-ratio:1" aria-hidden="true">'+
      '<path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none"/>'+
      (on?'<path class="som-waves" d="M15.5 8.5a5 5 0 0 1 0 7"/>'+
          '<path class="som-waves" d="M18.4 5.6a9 9 0 0 1 0 12.8"/>'
         :'<path class="som-off" d="m16 9 6 6M22 9l-6 6"/>')+'</svg>';
  }
  function mount(){
    btn=document.getElementById(TOGGLE_ID);
    if(!btn&&CREATE_TOGGLE){
      btn=document.createElement('button');
      btn.id=TOGGLE_ID; btn.type='button'; btn.title='Sons da interface';
      if(INLINE_STYLE)btn.style.cssText='position:fixed;right:14px;bottom:'+BOTTOM+
        'px;z-index:9999;width:44px;height:44px;min-width:44px;aspect-ratio:1;'+
        'flex:none;border-radius:999px;border:1px solid rgba(127,127,127,.45);'+
        'background:rgba(20,24,32,.72);color:#fff;display:flex;align-items:center;'+
        'justify-content:center;cursor:pointer;backdrop-filter:blur(8px);'+
        'box-shadow:0 6px 20px rgba(0,0,0,.28);padding:0';
      document.body.appendChild(btn);
    }
    if(!btn||btn.__somBound)return;
    btn.__somBound=1;
    drawIcon(); paint();
    btn.addEventListener('click',function(ev){
      ev.stopPropagation();
      on=!on;
      try{localStorage.setItem(KEY,on?'on':'off')}catch(e){}
      drawIcon(); paint();
      if(on)successNote();
    });
  }
  /* Landing-only: the toggle lives in the landing header (LoginScreen)
     and appears/disappears with that screen, so re-sync on DOM swaps
     (login <-> dashboard) instead of mounting a floating button. */
  if(document.body)mount();
  else document.addEventListener('DOMContentLoaded',mount);
  new MutationObserver(function(){mount()})
    .observe(document.documentElement,{childList:true,subtree:true});
}catch(e){}})();
`;

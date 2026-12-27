/* v2 enhancement layer — runs after the core app script.
   Keep the core script untouched; add interactivity here. */
(function(){
  'use strict';

  /* ---------- Preserve splash dismissal ---------- */
  const splash=document.getElementById('splash');
  const hideSplash=()=>splash&&splash.classList.add('done');
  if(document.readyState==='complete')setTimeout(hideSplash,900);
  else addEventListener('load',()=>setTimeout(hideSplash,900));

  /* ---------- Shared utilities ---------- */
  const motionMQ=window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReduced=()=>motionMQ.matches;
  const safe=(name,fn)=>{try{fn()}catch(_e){/* isolate feature errors */}};
  const isTypingTarget=el=>{
    if(!el)return false;
    if(el.isContentEditable)return true;
    const tag=el.tagName;
    return tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT';
  };
  const activePageEl=()=>document.querySelector('section.page[data-page]:not([hidden])');
  const getCurrentPageId=()=>{const p=activePageEl();return p?p.dataset.page:'home'};

  function trapFocus(container,e){
    if(e.key!=='Tab')return;
    const focusable=[...container.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')]
      .filter(el=>el.offsetParent!==null&&!el.hidden);
    if(!focusable.length)return;
    const first=focusable[0],last=focusable[focusable.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  }

  /* =========================================================
     1. Ctrl+K Command Palette
     ========================================================= */
  let openPalette=null,closePalette=null,isPaletteOpen=()=>false;
  safe('command-palette',()=>{
    const ICONS={
      home:'⌂',need:'✚',want:'♡',community:'◍',shelter:'🏠',donate:'🎁',
      volunteer:'🤝',inspire:'✦',meet:'🧭',report:'📣',calm:'🌬️',
      path:'🪜',drive:'📦',toolkit:'🧰',more:'🛠️',more2:'⚙️',
      phrases:'🗣️',card:'🪪'
    };

    function collectItems(){
      const map=new Map();
      const ensure=id=>{
        if(!map.has(id))map.set(id,{id,href:'#'+id,title:'',aliases:[],desc:'',icon:ICONS[id]||'→'});
        return map.get(id);
      };

      // Read every [data-page] section first so all 18 pages exist
      document.querySelectorAll('section.page[data-page]').forEach(sec=>{
        const id=sec.dataset.page;
        if(!id)return;
        const item=ensure(id);
        const h=sec.querySelector('h1,h2');
        const note=sec.querySelector(':scope > .note, .tag');
        if(h&&h.textContent.trim())item.title=h.textContent.trim();
        if(note&&note.textContent.trim())item.desc=note.textContent.trim();
      });

      // Collect link texts from .dock a, .more a, .bigopt, .quick a, .choice
      const selectors=['.dock a','.more a','.bigopt','.quick a','.choice'];
      selectors.forEach(sel=>{
        document.querySelectorAll(sel).forEach(a=>{
          const href=a.getAttribute('href')||'';
          if(!href.startsWith('#'))return;
          const id=href.slice(1);
          if(!id)return;
          const item=ensure(id);
          let label='';
          if(a.matches('.choice')){
            const h3=a.querySelector('h3');
            label=h3?h3.textContent.trim():a.textContent.trim();
            const p=a.querySelector('p');
            if(p&&!item.desc)item.desc=p.textContent.trim();
          }else if(a.matches('.bigopt')){
            const t=a.querySelector('.t');
            label=t?t.textContent.trim():a.textContent.trim();
          }else if(a.matches('.dock a')){
            const sp=a.querySelector('span');
            label=sp?sp.textContent.trim():a.textContent.trim();
          }else{
            label=a.textContent.trim();
          }
          if(label){
            if(!item.title)item.title=label;
            if(label!==item.title&&!item.aliases.includes(label))item.aliases.push(label);
          }
        });
      });

      return [...map.values()].map(it=>{
        if(!it.title)it.title=it.id;
        return it;
      });
    }

    function fuzzyScore(query,text){
      if(!query)return{score:1,indices:[]};
      const q=query.toLowerCase();
      const t=text.toLowerCase();
      const subIdx=t.indexOf(q);
      if(subIdx!==-1){
        const indices=[];
        for(let i=0;i<q.length;i++)indices.push(subIdx+i);
        const wordStart=subIdx===0||/[\s\-_/·]/.test(t[subIdx-1]);
        return{score:200+(wordStart?60:0)-subIdx*0.5,indices};
      }
      let qi=0,score=0,prev=-2;
      const indices=[];
      for(let ti=0;ti<t.length&&qi<q.length;ti++){
        if(t[ti]===q[qi]){
          indices.push(ti);
          score+=10;
          if(ti===prev+1)score+=14;
          if(ti===0||/[\s\-_/·]/.test(t[ti-1]))score+=12;
          prev=ti;
          qi++;
        }
      }
      if(qi<q.length)return null;
      return{score:score-(t.length*0.05),indices};
    }

    function renderHighlighted(parent,text,indices){
      if(!indices||!indices.length){parent.textContent=text;return}
      const set=new Set(indices);
      let buf='',inMark=false;
      const flush=()=>{
        if(!buf)return;
        if(inMark){const m=document.createElement('mark');m.textContent=buf;parent.appendChild(m)}
        else parent.appendChild(document.createTextNode(buf));
        buf='';
      };
      for(let i=0;i<text.length;i++){
        const hit=set.has(i);
        if(hit!==inMark){flush();inMark=hit}
        buf+=text[i];
      }
      flush();
    }

    const overlay=document.createElement('div');
    overlay.className='enh-overlay enh-palette-wrap';
    overlay.hidden=true;
    overlay.setAttribute('role','dialog');
    overlay.setAttribute('aria-modal','true');
    overlay.setAttribute('aria-label','Quick jump command palette');
    overlay.innerHTML=`
      <div class="enh-modal enh-palette">
        <div class="enh-pal-head">
          <span class="enh-pal-ico" aria-hidden="true">⌘</span>
          <input class="enh-pal-input" type="search" autocomplete="off" spellcheck="false"
            placeholder="Jump to a page or tool…" aria-label="Search pages"
            aria-controls="enhPalList" aria-autocomplete="list">
          <kbd class="enh-kbd">Esc</kbd>
        </div>
        <ul class="enh-pal-list" id="enhPalList" role="listbox"></ul>
        <div class="enh-pal-foot">
          <span><kbd class="enh-kbd">↑</kbd><kbd class="enh-kbd">↓</kbd> Navigate</span>
          <span><kbd class="enh-kbd">Enter</kbd> Open</span>
          <span><kbd class="enh-kbd">?</kbd> Shortcuts</span>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    const dialog=overlay.querySelector('.enh-palette');
    const input=overlay.querySelector('.enh-pal-input');
    const list=overlay.querySelector('.enh-pal-list');
    let filtered=[],activeIdx=0,lastFocus=null;

    function updateActive(idx){
      if(!filtered.length){activeIdx=-1;input.removeAttribute('aria-activedescendant');return}
      activeIdx=((idx%filtered.length)+filtered.length)%filtered.length;
      const items=list.querySelectorAll('[role="option"]');
      items.forEach((li,i)=>{
        const on=i===activeIdx;
        li.classList.toggle('on',on);
        li.setAttribute('aria-selected',on?'true':'false');
        if(on){
          input.setAttribute('aria-activedescendant',li.id);
          li.scrollIntoView({block:'nearest'});
        }
      });
    }

    function selectItem(item){
      if(!item)return;
      closePalette();
      if(location.hash!==item.href)location.hash=item.href;
      else{window.scrollTo({top:0,behavior:prefersReduced()?'auto':'smooth'})}
    }

    function renderList(){
      const q=input.value.trim();
      const all=collectItems();
      const curId=getCurrentPageId();
      const scored=[];
      all.forEach(it=>{
        if(!q){
          scored.push({item:it,score:it.id===curId?0.5:1,indices:[]});
          return;
        }
        const mTitle=fuzzyScore(q,it.title);
        const aliasBest=it.aliases.reduce((best,a)=>{
          const m=fuzzyScore(q,a);
          return m&&(!best||m.score>best.score)?m:best;
        },null);
        const mDesc=fuzzyScore(q,it.desc);
        const mSlug=fuzzyScore(q,it.id);
        let bestScore=-1;
        if(mTitle)bestScore=Math.max(bestScore,mTitle.score+40);
        if(aliasBest)bestScore=Math.max(bestScore,aliasBest.score+25);
        if(mSlug)bestScore=Math.max(bestScore,mSlug.score+15);
        if(mDesc)bestScore=Math.max(bestScore,mDesc.score);
        if(bestScore>=0){
          scored.push({item:it,score:bestScore,indices:mTitle?mTitle.indices:[]});
        }
      });
      scored.sort((a,b)=>b.score-a.score);
      filtered=scored;
      list.innerHTML='';
      if(!filtered.length){
        const empty=document.createElement('li');
        empty.className='enh-pal-empty';
        empty.textContent='No matching pages found.';
        list.appendChild(empty);
        activeIdx=-1;
        input.removeAttribute('aria-activedescendant');
        return;
      }
      filtered.forEach((entry,i)=>{
        const {item,indices}=entry;
        const li=document.createElement('li');
        li.id='enh-pal-opt-'+i;
        li.className='enh-pal-item';
        li.setAttribute('role','option');
        li.setAttribute('aria-selected',i===0?'true':'false');

        const ico=document.createElement('span');
        ico.className='enh-pal-item-ico';
        ico.setAttribute('aria-hidden','true');
        ico.textContent=item.icon;

        const body=document.createElement('span');
        body.className='enh-pal-item-body';
        const titleEl=document.createElement('strong');
        renderHighlighted(titleEl,item.title,indices);
        body.appendChild(titleEl);

        const subText=item.aliases[0]&&item.aliases[0]!==item.title
          ? item.aliases[0]
          : item.desc;
        if(subText){
          const sub=document.createElement('small');
          sub.textContent=subText;
          body.appendChild(sub);
        }

        const hashTag=document.createElement('span');
        hashTag.className='enh-pal-hash';
        hashTag.textContent=item.id===curId?'Here':item.href;

        li.append(ico,body,hashTag);
        li.addEventListener('mouseenter',()=>updateActive(i));
        li.addEventListener('click',()=>selectItem(item));
        list.appendChild(li);
      });
      updateActive(0);
    }

    isPaletteOpen=()=>!overlay.hidden;
    openPalette=()=>{
      if(isShortcutsOpen&&isShortcutsOpen())closeShortcuts();
      lastFocus=document.activeElement;
      overlay.hidden=false;
      input.value='';
      renderList();
      requestAnimationFrame(()=>input.focus());
    };
    closePalette=()=>{
      if(overlay.hidden)return;
      overlay.hidden=true;
      if(lastFocus&&typeof lastFocus.focus==='function'&&lastFocus.isConnected)lastFocus.focus();
    };

    input.addEventListener('input',renderList);
    overlay.addEventListener('mousedown',e=>{if(e.target===overlay)closePalette()});
    overlay.addEventListener('keydown',e=>{
      trapFocus(dialog,e);
      if(e.key==='Escape'){e.preventDefault();closePalette()}
      else if(e.key==='ArrowDown'){e.preventDefault();updateActive(activeIdx+1)}
      else if(e.key==='ArrowUp'){e.preventDefault();updateActive(activeIdx-1)}
      else if(e.key==='Home'&&filtered.length){e.preventDefault();updateActive(0)}
      else if(e.key==='End'&&filtered.length){e.preventDefault();updateActive(filtered.length-1)}
      else if(e.key==='Enter'){
        e.preventDefault();
        if(filtered[activeIdx])selectItem(filtered[activeIdx].item);
      }
    });
  });

  /* =========================================================
     2. Keyboard Shortcuts + ? Overlay
     ========================================================= */
  let openShortcuts=null,closeShortcuts=null,isShortcutsOpen=()=>false;
  safe('keyboard-shortcuts',()=>{
    const overlay=document.createElement('div');
    overlay.className='enh-overlay';
    overlay.hidden=true;
    overlay.setAttribute('role','dialog');
    overlay.setAttribute('aria-modal','true');
    overlay.setAttribute('aria-labelledby','enhScTitle');
    overlay.innerHTML=`
      <div class="enh-modal enh-shortcuts">
        <div class="enh-sc-head">
          <h3 id="enhScTitle">Keyboard shortcuts</h3>
          <button type="button" class="iconbtn enh-sc-close" aria-label="Close shortcuts">✕</button>
        </div>
        <div class="enh-sc-grid">
          <div class="enh-sc-row"><span>Quick jump palette</span><span><kbd class="enh-kbd">Ctrl</kbd> + <kbd class="enh-kbd">K</kbd></span></div>
          <div class="enh-sc-row"><span>Go to Home</span><kbd class="enh-kbd">H</kbd></div>
          <div class="enh-sc-row"><span>Need help (#need)</span><kbd class="enh-kbd">N</kbd></div>
          <div class="enh-sc-row"><span>Give / I want to help (#want)</span><kbd class="enh-kbd">G</kbd></div>
          <div class="enh-sc-row"><span>Focus helpline search (when visible)</span><kbd class="enh-kbd">/</kbd></div>
          <div class="enh-sc-row"><span>Show or hide this list</span><kbd class="enh-kbd">?</kbd></div>
          <div class="enh-sc-row"><span>Close dialog</span><kbd class="enh-kbd">Esc</kbd></div>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    const dialog=overlay.querySelector('.enh-shortcuts');
    const closeBtn=overlay.querySelector('.enh-sc-close');
    let lastFocus=null;

    isShortcutsOpen=()=>!overlay.hidden;
    openShortcuts=()=>{
      if(isPaletteOpen())closePalette();
      lastFocus=document.activeElement;
      overlay.hidden=false;
      requestAnimationFrame(()=>closeBtn.focus());
    };
    closeShortcuts=()=>{
      if(overlay.hidden)return;
      overlay.hidden=true;
      if(lastFocus&&typeof lastFocus.focus==='function'&&lastFocus.isConnected)lastFocus.focus();
    };

    closeBtn.addEventListener('click',closeShortcuts);
    overlay.addEventListener('mousedown',e=>{if(e.target===overlay)closeShortcuts()});
    overlay.addEventListener('keydown',e=>{
      trapFocus(dialog,e);
      if(e.key==='Escape'){e.preventDefault();closeShortcuts()}
    });

    document.addEventListener('keydown',e=>{
      // Ctrl+K / Cmd+K works even when focused inside inputs
      if((e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()==='k'){
        e.preventDefault();
        if(isPaletteOpen())closePalette();
        else if(openPalette)openPalette();
        return;
      }

      if(isPaletteOpen()||isShortcutsOpen()){
        if(e.key==='?'&&isShortcutsOpen()&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
          e.preventDefault();closeShortcuts();
        }
        return;
      }

      if(e.ctrlKey||e.metaKey||e.altKey)return;
      if(isTypingTarget(document.activeElement))return;

      if(e.key==='?'){
        e.preventDefault();
        openShortcuts();
        return;
      }
      if(e.key==='/'){
        const srch=document.getElementById('srch');
        if(srch&&!srch.closest('[hidden]')&&srch.offsetParent!==null){
          e.preventDefault();
          srch.focus();
          srch.scrollIntoView({block:'center',behavior:prefersReduced()?'auto':'smooth'});
        }
        return;
      }

      const k=e.key.toLowerCase();
      if(k==='h'){e.preventDefault();location.hash='#home'}
      else if(k==='n'){e.preventDefault();location.hash='#need'}
      else if(k==='g'){e.preventDefault();location.hash='#want'}
    });
  });

  /* =========================================================
     3. Material-style Ripple
     ========================================================= */
  safe('ripple',()=>{
    const RIPPLE_SEL='.btn, .big, .chip, .hgrid button, .bigopt, .more a, .choice, .dock a';
    document.addEventListener('pointerdown',e=>{
      if(prefersReduced())return;
      if(e.button!==0&&e.pointerType==='mouse')return;
      const target=e.target&&e.target.closest?e.target.closest(RIPPLE_SEL):null;
      if(!target||target.disabled)return;
      const rect=target.getBoundingClientRect();
      if(!rect.width||!rect.height)return;
      const size=Math.max(rect.width,rect.height)*2.2;
      const x=e.clientX?e.clientX-rect.left:rect.width/2;
      const y=e.clientY?e.clientY-rect.top:rect.height/2;

      const wave=document.createElement('span');
      wave.className='enh-ripple';
      wave.setAttribute('aria-hidden','true');
      wave.style.width=size+'px';
      wave.style.height=size+'px';
      wave.style.left=(x-size/2)+'px';
      wave.style.top=(y-size/2)+'px';
      target.appendChild(wave);

      const cleanup=()=>{if(wave.parentNode)wave.remove()};
      wave.addEventListener('animationend',cleanup,{once:true});
      setTimeout(cleanup,700);
    },{passive:true});
  });

  /* =========================================================
     4. Subtle 3D Tilt + Moving Glare & Home Logo Parallax
     ========================================================= */
  safe('tilt-and-parallax',()=>{
    const TILT_SEL='.more a, .choice, .hgrid button';
    let activeCard=null,cardRaf=0;

    function resetCard(card){
      if(!card)return;
      card.style.transform='';
      card.style.removeProperty('--go');
      card.classList.remove('enh-tilting');
    }

    document.addEventListener('pointermove',e=>{
      if(prefersReduced()||e.pointerType==='touch')return;
      const card=e.target&&e.target.closest?e.target.closest(TILT_SEL):null;
      if(activeCard&&activeCard!==card)resetCard(activeCard);
      activeCard=card;
      if(!card)return;

      const cx=e.clientX,cy=e.clientY;
      if(cardRaf)cancelAnimationFrame(cardRaf);
      cardRaf=requestAnimationFrame(()=>{
        if(activeCard!==card||prefersReduced())return;
        const r=card.getBoundingClientRect();
        if(!r.width||!r.height)return;
        const px=Math.max(0,Math.min(1,(cx-r.left)/r.width));
        const py=Math.max(0,Math.min(1,(cy-r.top)/r.height));
        const rx=(0.5-py)*7;
        const ry=(px-0.5)*9;
        card.classList.add('enh-tilting');
        card.style.transform=`perspective(760px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
        card.style.setProperty('--gx',(px*100).toFixed(1)+'%');
        card.style.setProperty('--gy',(py*100).toFixed(1)+'%');
        card.style.setProperty('--go','1');
      });
    },{passive:true});

    document.addEventListener('pointerover',e=>{
      if(!activeCard)return;
      const card=e.target&&e.target.closest?e.target.closest(TILT_SEL):null;
      if(!card){resetCard(activeCard);activeCard=null}
    },{passive:true});

    document.addEventListener('pointerleave',()=>{
      if(activeCard){resetCard(activeCard);activeCard=null}
    });

    // Home hero logo parallax (uses CSS `translate` so @keyframes float still runs)
    const home=document.querySelector('.home');
    const logo=home?home.querySelector('.logo'):null;
    if(home&&logo){
      let logoRaf=0;
      home.addEventListener('pointermove',e=>{
        if(prefersReduced()||e.pointerType==='touch')return;
        const cx=e.clientX,cy=e.clientY;
        if(logoRaf)cancelAnimationFrame(logoRaf);
        logoRaf=requestAnimationFrame(()=>{
          const r=home.getBoundingClientRect();
          if(!r.width||!r.height)return;
          const nx=(cx-r.left)/r.width-0.5;
          const ny=(cy-r.top)/r.height-0.5;
          logo.style.translate=`${(-nx*22).toFixed(1)}px ${(-ny*18).toFixed(1)}px`;
        });
      },{passive:true});
      home.addEventListener('pointerleave',()=>{
        if(logoRaf)cancelAnimationFrame(logoRaf);
        logo.style.translate='0px 0px';
      });
    }
  });

  /* =========================================================
     5. Sliding Active Indicator ("Pill") in .dock
     ========================================================= */
  safe('dock-pill',()=>{
    const dock=document.querySelector('.dock');
    if(!dock)return;
    const pill=document.createElement('span');
    pill.className='enh-dock-pill';
    pill.setAttribute('aria-hidden','true');
    dock.insertBefore(pill,dock.firstChild);
    dock.classList.add('enh-has-pill');

    function positionPill(immediate){
      const active=dock.querySelector('a.on');
      if(!active){pill.style.opacity='0';return}
      const dr=dock.getBoundingClientRect();
      const ar=active.getBoundingClientRect();
      if(!ar.width||!dr.width)return;
      const x=ar.left-dr.left-dock.clientLeft;
      const y=ar.top-dr.top-dock.clientTop;
      if(immediate)pill.style.transition='none';
      pill.style.width=ar.width+'px';
      pill.style.height=ar.height+'px';
      pill.style.transform=`translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      pill.style.opacity='1';
      if(immediate){
        void pill.offsetWidth;
        pill.style.transition='';
      }
    }

    const schedulePosition=(immediate)=>requestAnimationFrame(()=>positionPill(immediate));
    schedulePosition(true);
    addEventListener('hashchange',()=>schedulePosition(false));
    addEventListener('resize',()=>schedulePosition(true));

    const dockObs=new MutationObserver(()=>schedulePosition(false));
    dockObs.observe(dock,{subtree:true,attributes:true,attributeFilter:['class'],childList:true,characterData:true});
    const rootObs=new MutationObserver(()=>schedulePosition(true));
    rootObs.observe(document.documentElement,{attributes:true,attributeFilter:['dir','class','lang']});
  });

  /* =========================================================
     6. Scroll-Reveal (IntersectionObserver, re-applied on route)
     ========================================================= */
  safe('scroll-reveal',()=>{
    if(!('IntersectionObserver' in window))return;
    const TARGET_SEL='.card, .illo, .sos, .more a, .bigopt, .empty';
    const io=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(!entry.isIntersecting)return;
        revealEl(entry.target,0);
        io.unobserve(entry.target);
      });
    },{threshold:0.06,rootMargin:'0px 0px -20px 0px'});

    function revealEl(el,delayMs){
      if(!el.classList.contains('enh-reveal'))return;
      el.classList.remove('enh-reveal');
      if(prefersReduced())return;
      el.style.animationDelay=delayMs?delayMs+'ms':'';
      el.classList.add('enh-reveal-go');
      const done=()=>{
        el.classList.remove('enh-reveal-go');
        el.style.animationDelay='';
      };
      el.addEventListener('animationend',done,{once:true});
      setTimeout(done,650+delayMs);
    }

    function applyReveal(resetAll){
      const page=activePageEl();
      if(!page)return;
      const nodes=[...page.querySelectorAll(TARGET_SEL)];
      if(resetAll){
        nodes.forEach(el=>{
          io.unobserve(el);
          el.classList.remove('enh-reveal','enh-reveal-go');
          delete el.dataset.enhRev;
        });
      }
      if(prefersReduced())return;
      let stagger=0;
      const vh=window.innerHeight||800;
      nodes.forEach(el=>{
        if(el.dataset.enhRev)return;
        if(el.closest('[hidden]'))return;
        el.dataset.enhRev='1';
        const r=el.getBoundingClientRect();
        if(r.top<vh*0.96&&r.bottom>0){
          el.classList.add('enh-reveal');
          const d=Math.min(stagger*45,270);
          stagger++;
          requestAnimationFrame(()=>revealEl(el,d));
        }else{
          el.classList.add('enh-reveal');
          io.observe(el);
        }
      });
    }

    applyReveal(true);
    addEventListener('hashchange',()=>requestAnimationFrame(()=>applyReveal(true)));

    const wrap=document.querySelector('main.wrap');
    if(wrap){
      const mo=new MutationObserver(()=>applyReveal(false));
      mo.observe(wrap,{childList:true,subtree:true});
    }
  });

  /* =========================================================
     7. Animated Count-Up (.stats .q and .count)
     ========================================================= */
  safe('count-up',()=>{
    const prevVals=new WeakMap();
    const rafMap=new WeakMap();
    const lastWritten=new WeakMap();

    function getNumberHost(el){
      if(el.matches('.count')){
        const sp=el.querySelector('#kitNum, span:first-child');
        return sp||el;
      }
      return el;
    }

    function writeNum(host,val){
      const str=String(val);
      lastWritten.set(host,str);
      host.textContent=str;
      prevVals.set(host,val);
    }

    function animateNum(host,from,to,duration){
      const prevRaf=rafMap.get(host);
      if(prevRaf){cancelAnimationFrame(prevRaf);rafMap.delete(host)}
      if(prefersReduced()||from===to){
        writeNum(host,to);
        return;
      }
      const start=performance.now();
      const step=now=>{
        const t=Math.min(1,(now-start)/duration);
        const eased=1-Math.pow(1-t,3);
        const val=Math.round(from+(to-from)*eased);
        writeNum(host,val);
        if(t<1){
          rafMap.set(host,requestAnimationFrame(step));
        }else{
          rafMap.delete(host);
        }
      };
      rafMap.set(host,requestAnimationFrame(step));
    }

    const lastImpactStat={};
    function checkNumbers(fromRoute){
      const page=activePageEl();
      if(!page)return;
      page.querySelectorAll('.stats .q, .count').forEach((el,idx)=>{
        if(el.closest('[hidden]'))return;
        const host=getNumberHost(el);
        const raw=(host.textContent||'').trim();
        if(!fromRoute&&lastWritten.get(host)===raw)return;
        if(!/^\d+$/.test(raw))return;
        const target=parseInt(raw,10);

        if(el.matches('.stats .q')){
          const key='stat-'+idx;
          const prev=fromRoute?0:(lastImpactStat[key]??0);
          if(fromRoute||lastImpactStat[key]!==target){
            lastImpactStat[key]=target;
            animateNum(host,prev,target,550);
          }else{
            lastWritten.set(host,raw);
          }
        }else{
          const prev=prevVals.has(host)?prevVals.get(host):0;
          if(fromRoute||prev!==target){
            animateNum(host,fromRoute?0:prev,target,260);
          }else{
            lastWritten.set(host,raw);
          }
        }
      });
    }

    checkNumbers(true);
    addEventListener('hashchange',()=>requestAnimationFrame(()=>checkNumbers(true)));
    const wrap=document.querySelector('main.wrap');
    if(wrap){
      const mo=new MutationObserver(()=>checkNumbers(false));
      mo.observe(wrap,{childList:true,subtree:true,characterData:true});
    }
  });

  /* =========================================================
     8. Theme Toggle Button in .appbar before .sosbtn
     ========================================================= */
  safe('theme-toggle',()=>{
    const appbar=document.querySelector('.appbar');
    const sos=appbar?appbar.querySelector('.sosbtn'):null;
    const sel=document.getElementById('selTheme');
    if(!appbar||!sos||!sel)return;

    const SUN_SVG='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
    const MOON_SVG='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/></svg>';

    const btn=document.createElement('button');
    btn.type='button';
    btn.className='iconbtn enh-theme-btn';
    appbar.insertBefore(btn,sos);

    const darkMQ=window.matchMedia('(prefers-color-scheme: dark)');
    function isDarkNow(){
      const attr=document.documentElement.getAttribute('data-theme');
      if(attr==='dark')return true;
      if(attr==='light')return false;
      return darkMQ.matches;
    }

    function syncBtn(){
      const dark=isDarkNow();
      btn.innerHTML=dark?SUN_SVG:MOON_SVG;
      btn.setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme');
      btn.setAttribute('title',dark?'Switch to light theme':'Switch to dark theme');
      btn.setAttribute('aria-pressed',dark?'true':'false');
    }

    btn.addEventListener('click',()=>{
      const next=isDarkNow()?'light':'dark';
      const opt=[...sel.options].find(o=>o.value===next);
      if(opt)sel.value=opt.value;
      else sel.value=next;
      sel.dispatchEvent(new Event('change',{bubbles:true}));
      syncBtn();
    });

    sel.addEventListener('change',syncBtn);
    if(darkMQ.addEventListener)darkMQ.addEventListener('change',syncBtn);
    const rootObs=new MutationObserver(syncBtn);
    rootObs.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    syncBtn();
  });

  /* =========================================================
     9. Hero Shooting Star + Cursor-Following Warm Glow
     ========================================================= */
  safe('hero-fx',()=>{
    const home=document.querySelector('.home');
    if(!home)return;

    const layer=document.createElement('div');
    layer.className='enh-hero-fx';
    layer.setAttribute('aria-hidden','true');

    const glow=document.createElement('div');
    glow.className='enh-hero-glow';
    layer.appendChild(glow);
    home.insertBefore(layer,home.firstChild);

    let glowRaf=0;
    home.addEventListener('pointermove',e=>{
      if(prefersReduced()||e.pointerType==='touch')return;
      const cx=e.clientX,cy=e.clientY;
      if(glowRaf)cancelAnimationFrame(glowRaf);
      glowRaf=requestAnimationFrame(()=>{
        const r=home.getBoundingClientRect();
        glow.style.setProperty('--hx',(cx-r.left).toFixed(1)+'px');
        glow.style.setProperty('--hy',(cy-r.top).toFixed(1)+'px');
        glow.classList.add('on');
      });
    },{passive:true});

    home.addEventListener('pointerleave',()=>{
      if(glowRaf)cancelAnimationFrame(glowRaf);
      glow.classList.remove('on');
    });

    function spawnStar(){
      if(prefersReduced()||document.hidden)return;
      const homePage=home.closest('[data-page="home"]');
      if(homePage&&homePage.hidden)return;
      const star=document.createElement('span');
      star.className='enh-star';
      star.style.left=(12+Math.random()*55).toFixed(1)+'%';
      star.style.top=(6+Math.random()*28).toFixed(1)+'%';
      layer.appendChild(star);
      const rm=()=>{if(star.parentNode)star.remove()};
      star.addEventListener('animationend',rm,{once:true});
      setTimeout(rm,1600);
    }

    function scheduleNextStar(){
      const wait=4500+Math.random()*5500;
      setTimeout(()=>{
        spawnStar();
        scheduleNextStar();
      },wait);
    }
    setTimeout(spawnStar,1800);
    scheduleNextStar();
  });

  /* =========================================================
     10. Back-to-Top Floating Button
     ========================================================= */
  safe('back-to-top',()=>{
    const btn=document.createElement('button');
    btn.type='button';
    btn.className='enh-top-btn';
    btn.hidden=true;
    btn.setAttribute('aria-label','Back to top');
    btn.setAttribute('title','Back to top');
    btn.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>';
    document.body.appendChild(btn);

    const toggle=()=>{btn.hidden=window.scrollY<260};
    addEventListener('scroll',toggle,{passive:true});
    addEventListener('hashchange',()=>setTimeout(toggle,60));
    toggle();

    btn.addEventListener('click',()=>{
      window.scrollTo({top:0,behavior:prefersReduced()?'auto':'smooth'});
    });
  });

  /* =========================================================
     11. "You Lit a Window" Celebration on .check Checkbox Tick
     ========================================================= */
  safe('lit-window-check',()=>{
    const COLS=['--sun','--coral','--green','--sky','--plum'];

    function celebrateAt(rect){
      const cx=rect.left+rect.width/2;
      const cy=rect.top+rect.height/2;

      const badge=document.createElement('div');
      badge.className='enh-lit-badge';
      badge.setAttribute('aria-hidden','true');
      badge.textContent='✦ You lit a window';
      const clampedX=Math.max(90,Math.min(window.innerWidth-90,cx+60));
      const clampedY=Math.max(56,cy-8);
      badge.style.left=clampedX+'px';
      badge.style.top=clampedY+'px';
      document.body.appendChild(badge);
      setTimeout(()=>{if(badge.parentNode)badge.remove()},1400);

      if(prefersReduced())return;

      for(let i=0;i<12;i++){
        const p=document.createElement('i');
        p.className='conf enh-burst';
        const angle=(-Math.PI*0.95)+(i/11)*Math.PI*0.9+(Math.random()-0.5)*0.25;
        const dist=36+Math.random()*48;
        p.style.left=cx+'px';
        p.style.top=cy+'px';
        p.style.background=`var(${COLS[i%COLS.length]})`;
        p.style.setProperty('--bx',(Math.cos(angle)*dist).toFixed(1)+'px');
        p.style.setProperty('--by',(Math.sin(angle)*dist-18).toFixed(1)+'px');
        p.style.setProperty('--br',(Math.round(Math.random()*360-180))+'deg');
        document.body.appendChild(p);
        const rm=()=>{if(p.parentNode)p.remove()};
        p.addEventListener('animationend',rm,{once:true});
        setTimeout(rm,1100);
      }
    }

    // Capture phase ensures we read rect before core handlers re-render innerHTML
    document.addEventListener('change',e=>{
      const cb=e.target;
      if(!cb||cb.tagName!=='INPUT'||cb.type!=='checkbox'||!cb.checked)return;
      const row=cb.closest('.check');
      if(!row)return;
      row.classList.add('enh-lit-flash');
      setTimeout(()=>row.classList.remove('enh-lit-flash'),700);
      celebrateAt(cb.getBoundingClientRect());
    },true);
  });
})();

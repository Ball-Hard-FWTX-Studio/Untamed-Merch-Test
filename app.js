// Untamed Merch v9.0.0 — GTA-style Untamed Pro Shop (ported from Ball Hard Merch v20),
// green/black/white lion theme. v9 GTA green-lion splash (+3s: 5.1s initial / 4.8s entry / ~6.5s cap),
// real Printify mockup image + strict dept on all 42 products.
// v4/v3 notes: — master workflow rules baked in:
// HTML splash (no iOS startup images) • NO service worker • NO redirect
// Store iframe loads immediately behind splash • splash REMOVED from DOM after fade
// v3: Animated fitness-center splash (first-person slow pan scanning the
//     gym/store interior, spinning ring loader with Untamed logo, rising
//     energy particles) on initial load AND when entering the store.
//     Fades when the store iframe loads (min display so the animation reads)
//     or after ~6.5s max, then removed from DOM.
(function () {
  var splash = document.getElementById('splash');
  var center = document.getElementById('center');
  var fitPage = document.getElementById('fitPage');
  var storeBar = document.getElementById('storeBar');
  var storeGate = document.getElementById('storeGate');
  var frameLoaded = true; /* v5: store is in-app; splash ends at its minimum display */
  var cfg = { STORE_URL: 'https://untamed-fitness-training.printify.me/' };
  var catalog = window.UNTAMED_CATALOG || {products:[]};
  var DEPTS=['Tees','Hoodies','Long Sleeve','Bottoms','Shoes','Jackets & Activewear','Dresses & Swim','Socks','Beanies & Hats','Jewelry','Accessories','Keychains & Pins','Bags','Phone Cases','Drinkware','Home & Living','Stationery','Kids','Pets','All Merch'];
  var storeScene = document.getElementById('storeScene');
  var storeGrid = document.getElementById('storeGrid');
  var counterPage = document.getElementById('counterPage');
  var lionsDen = document.getElementById('lionsDen');
  var timeOut = document.getElementById('timeOut');


  function renderProducts(){var pc=document.getElementById('productCount');if(pc)pc.textContent='· '+catalog.products.length+' products';var g0=document.getElementById('productGrid');if(g0)g0.innerHTML='';
    var g=document.getElementById('productGrid');
    catalog.products.forEach(function(p){
      var a=document.createElement('a');a.className='product-card';a.href=p.url;a.target='_blank';a.rel='noopener';
      var img=document.createElement('img');img.src=p.image;img.alt=p.name;img.loading='lazy';
      var b=document.createElement('b');b.textContent=p.name;
      var s=document.createElement('span');s.textContent=p.price+'  ·  '+catOf(p)+'  ·  Buy on Printify ↗';
      a.appendChild(img);a.appendChild(b);a.appendChild(s);g.appendChild(a);
    });
  }
  renderProducts();
  /* Printify API live catalog (local server) — silent fallback to catalog.js on GitHub Pages/file:// */
  if(/^https?:$/.test(location.protocol))fetch('api/catalog').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){if(d&&d.products&&d.products.length){catalog.products=d.products;window.__printifyLive=d.source;renderProducts();}}).catch(function(){});
  function showGrid(){document.body.classList.remove('shopping');storeBar.hidden=true;storeGate.hidden=true;fitPage.hidden=true;center.style.display='none';storeScene.hidden=true;counterPage.hidden=true;if(lionsDen)lionsDen.hidden=true;if(timeOut)timeOut.hidden=true;storeGrid.hidden=false;}
  function showShop(){document.body.classList.remove('shopping');storeBar.hidden=true;storeGate.hidden=true;fitPage.hidden=true;center.style.display='none';storeGrid.hidden=true;counterPage.hidden=true;if(lionsDen)lionsDen.hidden=true;if(timeOut)timeOut.hidden=true;storeScene.hidden=false;}

  /* ================= ANIMATED FITNESS-CENTER SPLASH =================
     One reusable overlay: the node in index.html paints instantly on load;
     a clean clone of it is re-inserted every time the store is entered.
     Dismissal: after a minimum display (so the pan/ring read), fade as
     soon as the store iframe has loaded — or at ~6.5s, whichever first.
     Always removed from DOM after the fade; particle rAF is cancelled. */
  var splashClone = splash.cloneNode(true);
  splashClone.removeAttribute('id');
  var splashActive = false;
  var reducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function startParticles(node) {
    var canvas = node.querySelector('.particles');
    if (!canvas || reducedMotion) return function () {};
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, raf = 0, stopped = false;
    var colors = ['#4ade80', '#16a34a', '#bbf7d0', '#dcfce7', '#ffffff'];
    var motes = [];
    function resize() {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function spawn(anywhere) {
      return {
        x: Math.random() * W,
        y: anywhere ? Math.random() * H : H + 10 + Math.random() * H * 0.2,
        r: 1 + Math.random() * 2.6,
        vy: 26 + Math.random() * 62,           /* px/sec rise */
        sway: 8 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2,
        tw: 1.4 + Math.random() * 2.6,         /* twinkle speed */
        color: colors[(Math.random() * colors.length) | 0]
      };
    }
    resize();
    var count = Math.round(Math.min(90, Math.max(45, W / 6)));
    for (var i = 0; i < count; i++) motes.push(spawn(true));
    var last = performance.now();
    function tick(now) {
      if (stopped) return;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      ctx.clearRect(0, 0, W, H);
      for (var j = 0; j < motes.length; j++) {
        var p = motes[j];
        p.y -= p.vy * dt;
        p.phase += dt * p.tw;
        if (p.y < -12) motes[j] = p = spawn(false);
        var x = p.x + Math.sin(p.phase) * p.sway * 0.35;
        ctx.save();
        ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(p.phase));
        ctx.fillStyle = p.color;
        ctx.shadowColor = '#4ade80';
        ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return function stop() {
      stopped = true;
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, W, H);
    };
  }

  /* Show the splash; minMs = shortest time it stays up. Calls onDone after
     it has faded AND been removed from the DOM. */
  function runSplash(node, minMs, onDone) {
    splashActive = true;
    node.classList.remove('fade');
    var stopParticles = startParticles(node);
    var started = Date.now();
    var poll = setInterval(function () {
      var elapsed = Date.now() - started;
      if ((elapsed >= minMs && frameLoaded) || elapsed >= 6500) {
        clearInterval(poll);
        node.classList.add('fade');
        setTimeout(function () {
          stopParticles();
          if (node.parentNode) node.parentNode.removeChild(node);
          splashActive = false;
          if (onDone) onDone();
        }, 650);
      }
    }, 100);
  }

  /* Initial load: splash is already in the DOM painting. */
  runSplash(splash, 5100);

  /* Store entry: fresh clone over everything while the store shows behind. */
  function enterStoreWithSplash() {
    if (splashActive) return;
    var node = splashClone.cloneNode(true);
    document.body.appendChild(node);
    showStore();
    runSplash(node, 4800);
  }

  function showCenter() {
    document.body.classList.remove('shopping', 'zoom-phone', 'door-open');
    fitPage.hidden = true;
    storeBar.hidden = true;
    storeGate.hidden = true;
    storeScene.hidden = true; storeGrid.hidden = true; counterPage.hidden = true; if(lionsDen)lionsDen.hidden=true;if(timeOut)timeOut.hidden=true;
    center.style.display = '';
  }
  function showStore() { showShop(); } /* v5: merch door -> GTA Untamed Pro Shop */

  // Phone on the bench → zoom into the phone → Fit app page
  document.getElementById('phoneChoice').addEventListener('click', function () {
    if (window.__pfStart) window.__pfStart();
  });

  // Merch door → door swings open → animated fitness-center splash covers
  // the store load → store (already loaded behind) fullscreen
  document.getElementById('doorChoice').addEventListener('click', function () {
    if (splashActive) return;
    document.body.classList.add('door-open');
    setTimeout(enterStoreWithSplash, 950);
  });

  var lionsBtn=document.getElementById('lionsDenBtn'); if(lionsBtn&&lionsDen)lionsBtn.addEventListener('click',function(){center.style.display='none';if(timeOut)timeOut.hidden=true;lionsDen.hidden=false;window.scrollTo(0,0);});
  var timeOutBtn=document.getElementById('timeOutBtn'); if(timeOutBtn&&timeOut)timeOutBtn.addEventListener('click',function(){center.style.display='none';if(lionsDen)lionsDen.hidden=true;timeOut.hidden=false;window.scrollTo(0,0);});
  document.getElementById('fitToStore').addEventListener('click', enterStoreWithSplash);
  Array.prototype.forEach.call(document.querySelectorAll('[data-back]'), function (b) {
    b.addEventListener('click', showCenter);
  });

  // Placeholder Fit-app link: gentle message until real link is dropped in.
  var fitLink = document.getElementById('fitAppLink');
  if (fitLink && fitLink.dataset.placeholder === 'true') {
    fitLink.addEventListener('click', function (e) {
      e.preventDefault();
      alert('Untamed Fit app link coming soon — KG & Derrick will drop the real link here.');
    });
  }

  /* ===== v5 GTA STORE (ported from Ball Hard v15-v20) ===== */
  var DEPTS=['Tees','Hoodies','Long Sleeve','Bottoms','Shoes','Jackets & Activewear','Dresses & Swim','Socks','Beanies & Hats','Jewelry','Accessories','Keychains & Pins','Bags','Phone Cases','Drinkware','Home & Living','Stationery','Kids','Pets','All Merch'];
  /* Strict department by Printify product type. An explicit "dept" field
     in catalog.js always wins; new products without one are auto-filed
     by type keywords in the name (order matters: bottoms and hoodies
     before generic tops, long sleeve before tee, tank/polo = Tees). */
  function catOf(p){
    if(p.dept&&DEPTS.indexOf(p.dept)>-1)return p.dept;
    var n=(' '+p.name.toLowerCase()+' ');
    if(/\b(kids?|youth|toddler|infant|onesie|bodysuit)\b/.test(n))return 'Kids';
    if(/\b(pet|dog bandana|cat bandana|pet bowl|leash)\b/.test(n))return 'Pets';
    if(/\b(shorts|joggers?|leggings?|sweatpants|pants|trousers?|jeans|skirt|boxer briefs|boxers|briefs|underwear|swim trunks|trunks)\b/.test(n))return 'Bottoms';
    if(/\b(hoodie|hooded sweatshirt|sweatshirt|crewneck|pullover|quarter[- ]zip)\b/.test(n))return 'Hoodies';
    if(/\b(beanie|hat|cap|snapback|headband|visor)\b/.test(n))return 'Beanies & Hats';
    if(/\b(phone case|phone cover|iphone|samsung case|laptop sleeve|airpods case)\b/.test(n))return 'Phone Cases';
    if(/\b(backpack|tote|duffel|handbag|lunch bag|fanny pack|bag)\b/.test(n))return 'Bags';
    if(/\b(necklace|bracelet|earrings?|pendant|anklet|jewelry|jewellery)\b/.test(n))return 'Jewelry';
    if(/\b(keychain|key ring|enamel pin|patch)\b/.test(n))return 'Keychains & Pins';
    if(/\b(mug|coffee|tumbler|water bottle|bottle|flask|koozie|coaster|wine glass)\b/.test(n))return 'Drinkware';
    if(/\b(sticker|notebook|journal|calendar|greeting card|planner)\b/.test(n))return 'Stationery';
    if(/\b(pillow|blanket|bedding|poster|canvas|tapestry|curtain|rug|towel|clock|lamp|candle|ornament|picture frame|floor mat|apron|magnet|puzzle|flag|banner|decal|wall art)\b/.test(n))return 'Home & Living';
    if(/\b(shoes?|sneakers?|boots?|sandals?|slides?|slippers?)\b/.test(n))return 'Shoes';
    if(/\bsocks?\b/.test(n))return 'Socks';
    if(/\b(dress(?! shirt)|swim|bikini|swimsuit|one-piece)\b/.test(n))return 'Dresses & Swim';
    if(/\b(jacket|coat|windbreaker|puffer|vest|sports bra|activewear)\b/.test(n))return 'Jackets & Activewear';
    if(/long sleeve/.test(n))return 'Long Sleeve';
    if(/\b(watch|sunglasses|wallet|belt|scarf|gloves)\b/.test(n))return 'Accessories';
    return 'Tees'; /* tee / t-shirt / shirt / tank / polo / crop top / baby tee */}
  function descOf(p){return p.desc||('Official Untamed '+catOf(p).toLowerCase()+' — printed to order on Printify. Pick size/color on the product page. Train untamed. 🦁');}
  function wearOf(p){var c=catOf(p),n=p.name.toLowerCase();
    if(c==='Jewelry'||c==='Accessories'||c==='Keychains & Pins')return 'case';
    if(/beanie|hat|cap|headband/.test(n))return 'head';
    if(['Tees','Hoodies','Long Sleeve','Kids','Jackets & Activewear','Dresses & Swim'].indexOf(c)>-1)return 'torso';
    return 'big';}
  var gtaMenu=document.getElementById('gtaMenu'),gtaList=document.getElementById('gtaList');
  var detail=document.getElementById('itemDetail'),curItems=[],curIdx=0;
  var tryOn=document.getElementById('tryOn'),tryImg=document.getElementById('gtaPreviewImg');
  var keyCache={},previewToken=0;
  function keyOut(url,name){ /* v22: white garments skip keying (clean white card, no glitch) */
    if(name&&/\bwhite\b/i.test(name))return Promise.resolve(null);
    if(keyCache[url])return keyCache[url];
    keyCache[url]=new Promise(function(resolve){
      var img=new Image();img.crossOrigin='anonymous';
      img.onload=function(){try{
        var S=512,sc=Math.min(1,S/Math.max(img.width,img.height));
        var w=Math.max(1,Math.round(img.width*sc)),h=Math.max(1,Math.round(img.height*sc));
        var cv=document.createElement('canvas');cv.width=w;cv.height=h;
        var cx=cv.getContext('2d');cx.drawImage(img,0,0,w,h);
        var d=cx.getImageData(0,0,w,h),px=d.data;
        var isBg=function(o){return px[o]>248&&px[o+1]>248&&px[o+2]>248;}; /* v22 stricter: only true bg white */
        /* flood-fill the connected near-white background from the edges */
        var seen=new Uint8Array(w*h),stack=[];
        function seed(x,y){var i=y*w+x;if(!seen[i]&&isBg(i*4)){seen[i]=1;stack.push(i);}}
        for(var x=0;x<w;x++){seed(x,0);seed(x,h-1);}
        for(var y=0;y<h;y++){seed(0,y);seed(w-1,y);}
        while(stack.length){var i=stack.pop(),ix=i%w,iy=(i/w)|0;
          if(ix>0)seed(ix-1,iy);if(ix<w-1)seed(ix+1,iy);
          if(iy>0)seed(ix,iy-1);if(iy<h-1)seed(ix,iy+1);}
        var minX=w,minY=h,maxX=-1,maxY=-1;
        for(var j=0;j<w*h;j++){var o=j*4;
          if(seen[j]){px[o+3]=0;continue;}
          /* erode the light fringe where garment meets keyed background */
          var m=Math.min(px[o],px[o+1],px[o+2]),jx0=j%w,jy0=(j/w)|0;
          var edge=(jx0>0&&seen[j-1])||(jx0<w-1&&seen[j+1])||(jy0>0&&seen[j-w])||(jy0<h-1&&seen[j+w]);
          if(edge&&m>232)px[o+3]=Math.round(px[o+3]*Math.max(0,(252-m))/20);
          /* v22: interior whites keep full alpha — no glitch erosion */
          if(px[o+3]>12){var jx=j%w,jy=(j/w)|0;
            if(jx<minX)minX=jx;if(jx>maxX)maxX=jx;if(jy<minY)minY=jy;if(jy>maxY)maxY=jy;}}
        if(maxX<0){resolve(null);return;}
        cx.putImageData(d,0,0);
        var pad=4;minX=Math.max(0,minX-pad);minY=Math.max(0,minY-pad);
        maxX=Math.min(w-1,maxX+pad);maxY=Math.min(h-1,maxY+pad);
        var out=document.createElement('canvas');
        out.width=maxX-minX+1;out.height=maxY-minY+1;
        out.getContext('2d').drawImage(cv,minX,minY,out.width,out.height,0,0,out.width,out.height);
        resolve(out.toDataURL('image/png'));
      }catch(e){resolve(null);}};
      img.onerror=function(){resolve(null);};
      img.src=url;
    });
    return keyCache[url];
  }
  function preview(i){curIdx=i;var p=curItems[i];if(!p)return;
    Array.prototype.forEach.call(gtaList.children,function(el,j){el.classList.toggle('sel',j===i);});
    document.getElementById('gtaPreviewName').textContent=p.name.trim();
    document.getElementById('gtaPreviewPrice').textContent=p.price;
    document.getElementById('gtaItemInfo').innerHTML='<b>'+p.price+'</b> · '+catOf(p)+' · 🚚 Shipping calculated at Printify checkout<br><small>'+descOf(p)+'</small>';
    var wear=wearOf(p);
    document.getElementById('tryOnNote').textContent=
      wear==='case'?'💎 On the glass counter… tap item for details':
      wear==='head'?'🧢 On your head… tap item for details':
      wear==='big'?'✨ Big preview… tap item for details':
      '👤 Trying it on… tap item for details';
    document.getElementById('jewelCase').hidden=wear!=='case';
    var tag=document.getElementById('priceTag');tag.hidden=wear!=='case';tag.textContent='🏷️ '+p.price;
    tryOn.className='wear-'+wear;tryOn.hidden=false;
    var token=++previewToken;
    /* local fallback art is already transparent — use as-is (file:// canvas keying is blocked) */
    (p.image.indexOf('assets/')===0?Promise.resolve(p.image):keyOut(p.image,p.name)).then(function(src){
      if(token!==previewToken)return; /* user already switched items */
      tryImg.classList.toggle('raw',!src);
      tryImg.src=src||p.image;
      tryOn.classList.remove('pop');void tryOn.offsetWidth; /* restart anim */
      tryOn.classList.add('pop');
    });}
  function hideTryOn(){previewToken++;tryOn.hidden=true;tryOn.classList.remove('pop');document.getElementById('jewelCase').hidden=true;document.getElementById('priceTag').hidden=true;}
  function openDetail(p){detail.hidden=false;
    document.getElementById('detailImg').src=p.image;
    document.getElementById('detailName').textContent=p.name.trim();
    document.getElementById('detailDesc').textContent=descOf(p);
    document.getElementById('detailPrice').textContent=p.price;
    document.getElementById('detailBuy').href=p.url;}
  var SECTION_SCENES={'Tees':'apparel','Hoodies':'apparel','Long Sleeve':'apparel','Bottoms':'apparel','Shoes':'apparel','Jackets & Activewear':'apparel','Dresses & Swim':'apparel','Socks':'apparel','Beanies & Hats':'accessories','Jewelry':'accessories','Accessories':'accessories','Keychains & Pins':'accessories','Bags':'home','Phone Cases':'home','Drinkware':'home','Home & Living':'home','Stationery':'home','Kids':'kids-pets','Pets':'kids-pets'};
  function showSectionScene(sec){var img=document.getElementById('sectionScene'),g=SECTION_SCENES[sec];
    if(!g){img.hidden=true;img.removeAttribute('src');return;}
    img.src='assets/section-'+g+'-scene.jpg';img.alt=sec+' department close-up';
    img.hidden=false;img.classList.remove('on');void img.offsetWidth;img.classList.add('on');}
  function openSection(sec){document.getElementById('storeScene').classList.toggle('whole-tryon',sec==='All Merch');showSectionScene(sec);curItems=catalog.products.filter(function(p){return sec==='All Merch'||catOf(p)===sec;});
    document.getElementById('gtaSection').textContent=sec.toUpperCase()+(curItems.length?' · '+curItems.length+' items':'');
    gtaList.innerHTML='';detail.hidden=true;gtaMenu.hidden=false;
    curItems.forEach(function(p,i){var b=document.createElement('button');b.className='gta-item';b.setAttribute('role','option');
      var sp=document.createElement('span');sp.textContent='★ '+p.name.trim();
      var pr=document.createElement('b');pr.textContent=p.price;
      b.appendChild(sp);b.appendChild(pr);
      b.addEventListener('mouseenter',function(){preview(i);});
      b.addEventListener('focus',function(){preview(i);});
      b.addEventListener('click',function(){preview(i);openDetail(p);});
      gtaList.appendChild(b);});
    document.getElementById('gtaAdd').disabled=!curItems.length;
    if(curItems.length)preview(0);
    else{hideTryOn();
      /* Jewelry/Accessories: switch to the glass-case scene even while
         the department is still Coming Soon, so the click visibly
         takes you to the case. */
      if(sec==='Jewelry'||sec==='Accessories'||sec==='Keychains & Pins')
        document.getElementById('jewelCase').hidden=false;
      var e=document.createElement('div');e.className='gta-empty';
      e.innerHTML='🚧 <b>Coming soon</b><br>No Untamed '+sec+' in the store yet — check back, new drops land here first! 🦁';
      gtaList.appendChild(e);}
    /* pre-key the rest of the section so switching feels instant */
    curItems.forEach(function(p){keyOut(p.image,p.name);});}
  /* v19 SECTION ZOOM: tap a section (or dept rail) and the camera pushes
     into that part of the store — close-up view, bigger menu, room for way
     more items. Back out to the whole store, then pick another section. */
  var shopWorld=document.getElementById('shopWorld'),
      storeSceneEl=document.getElementById('storeScene'),
      zoomOutBtn=document.getElementById('zoomOutBtn');
  var ZOOM={'Tees':[10,46,2.05],'Hoodies':[34,70,1.9],
    'Beanies & Hats':[66,45,2.2],'Long Sleeve':[60,68,1.9],
    'Jewelry':[75,59,2.0],'__fitting':[86,42,1.8],'Accessories':[75,59,2.0],
    'Bags':[47,49,1.9],'Phone Cases':[47,49,1.9],
    'Drinkware':[47,49,1.9],'Home & Living':[47,49,1.9],
    'Kids':[7,77,1.9],'Pets':[7,77,1.9],'Bottoms':[10,62,1.9],'Shoes':[10,62,1.9],'Jackets & Activewear':[84,79,1.65],'Dresses & Swim':[10,46,1.9],'Socks':[66,45,1.9],'Keychains & Pins':[75,59,2.0],'Stationery':[47,49,1.9],'All Merch':[46,30,1.0]};
  function zoomTo(sec){var z=ZOOM[sec]||[50,50,1.8];
    shopWorld.style.transformOrigin=z[0]+'% '+z[1]+'%';
    shopWorld.style.transform='scale('+z[2]+')';
    storeSceneEl.classList.add('zoomed');zoomOutBtn.hidden=false;}
  function zoomOut(){var ss=document.getElementById('sectionScene');ss.hidden=true;ss.classList.remove('on');
    shopWorld.style.transform='scale(1)';
    storeSceneEl.classList.remove('zoomed','whole-tryon');zoomOutBtn.hidden=true;
    gtaMenu.hidden=true;detail.hidden=true;hideTryOn();}
  zoomOutBtn.addEventListener('click',zoomOut);
  Array.prototype.forEach.call(document.querySelectorAll('.shop-hot,.dept-btn'),function(h){
    h.addEventListener('click',function(){var sec=h.getAttribute('data-section');
      if(sec==='__counter'){document.getElementById('cartBtn').click();return;}
      h.classList.add('picked'); /* highlight the section first */
      setTimeout(function(){h.classList.remove('picked');
        if(sec==='__fitting'){ /* fitting rooms: zoom to the stalls, try-on menu opens */
          zoomTo('__fitting');openSection('All Merch');
          document.getElementById('gtaSection').textContent='🚪 FITTING ROOMS · TRY IT ON';}
        else{zoomTo(sec);openSection(sec);}},240);});});
  document.getElementById('gtaClose').addEventListener('click',zoomOut);
  document.getElementById('detailClose').addEventListener('click',function(){detail.hidden=true;});
  document.getElementById('shopGridBtn').addEventListener('click',showGrid);
  var g2s=document.getElementById('gridToShop');if(g2s)g2s.addEventListener('click',showShop);
  gtaList.addEventListener('scroll',function(){ /* scrolling menu changes preview to top visible item */
    var kids=gtaList.children;for(var i=0;i<kids.length;i++){if(kids[i].offsetTop+kids[i].offsetHeight>gtaList.scrollTop+8){if(i!==curIdx)preview(i);break;}}});
  document.addEventListener('keydown',function(e){if(gtaMenu.hidden)return;
    if(e.key==='ArrowDown'){e.preventDefault();preview(Math.min(curItems.length-1,curIdx+1));gtaList.children[curIdx].scrollIntoView({block:'nearest'});}
    if(e.key==='ArrowUp'){e.preventDefault();preview(Math.max(0,curIdx-1));gtaList.children[curIdx].scrollIntoView({block:'nearest'});}
    if(e.key==='Enter'&&curItems[curIdx])openDetail(curItems[curIdx]);
    if(e.key==='Escape'){zoomOut();}});


  /* ===== v17 CART / COUNTER (no real purchase; pay on Printify) ===== */
  var cart=[];try{cart=JSON.parse(localStorage.getItem('untamedCart')||'[]');}catch(e){cart=[];}
  var customer={};try{customer=JSON.parse(localStorage.getItem('untamedCustomer')||'{}');}catch(e){}
  var pendingProduct=null,pendingQty=1,detailProduct=null;
  function money(n){return '$'+n.toFixed(2);}
  function priceNum(p){return parseFloat(String(p.price).replace(/[^0-9.]/g,''))||0;}
  function cartCount(){return cart.reduce(function(a,i){return a+i.qty;},0);}
  function cartSubtotal(){return cart.reduce(function(a,i){return a+priceNum(i)*i.qty;},0);}
  function saveCart(){try{localStorage.setItem('untamedCart',JSON.stringify(cart));}catch(e){}
    document.getElementById('cartBtn').textContent='🛒 Cart ('+cartCount()+')'+(cart.length?' · '+money(cartSubtotal()):'');}
  function toast(msg){var t=document.getElementById('cartToast');t.textContent=msg;t.hidden=false;
    clearTimeout(t._h);t._h=setTimeout(function(){t.hidden=true;},2600);}
  function openCartForm(prod){if(!prod)return;pendingProduct=prod;pendingQty=1;
    document.getElementById('cfImg').src=prod.image;
    document.getElementById('cfName').textContent=prod.name.trim();
    document.getElementById('cfPrice').textContent=prod.price;
    document.getElementById('cfQty').textContent='1';
    var wear=wearOf(prod),sizes=(wear==='torso'||['Bottoms','Shoes','Socks'].indexOf(catOf(prod))>-1)?['S','M','L','XL','2XL','3XL']:['One size'];
    var sel=document.getElementById('cfSize');sel.innerHTML='';
    sizes.forEach(function(z){var o=document.createElement('option');o.textContent=z;if(z==='L')o.selected=true;sel.appendChild(o);});
    ['CustName','Email','Address','City','State','Zip'].forEach(function(k){
      var el=document.getElementById('cf'+k);if(el&&customer[k])el.value=customer[k];});
    document.getElementById('cartForm').hidden=false;}
  document.getElementById('cfMinus').addEventListener('click',function(){pendingQty=Math.max(1,pendingQty-1);document.getElementById('cfQty').textContent=pendingQty;});
  document.getElementById('cfPlus').addEventListener('click',function(){pendingQty=Math.min(99,pendingQty+1);document.getElementById('cfQty').textContent=pendingQty;});
  document.getElementById('cartFormClose').addEventListener('click',function(){document.getElementById('cartForm').hidden=true;});
  document.getElementById('cfConfirm').addEventListener('click',function(){
    if(!pendingProduct)return;
    var size=document.getElementById('cfSize').value,color=document.getElementById('cfColor').value;
    ['CustName','Email','Address','City','State','Zip'].forEach(function(k){customer[k]=document.getElementById('cf'+k).value.trim();});
    try{localStorage.setItem('untamedCustomer',JSON.stringify(customer));}catch(e){}
    var found=null;cart.forEach(function(i){if(i.url===pendingProduct.url&&i.size===size&&i.color===color)found=i;});
    if(found)found.qty+=pendingQty;
    else cart.push({name:pendingProduct.name.trim(),price:pendingProduct.price,url:pendingProduct.url,image:pendingProduct.image,size:size,color:color,qty:pendingQty});
    saveCart();document.getElementById('cartForm').hidden=true;detail.hidden=true;
    toast('🛒 Added to cart — '+pendingProduct.name.trim()+' ('+size+') × '+pendingQty);});
  function cartLineHTML(i,idx,editable){
    var d=document.createElement('div');d.className='cart-line';
    var img=document.createElement('img');img.src=i.image;img.alt='';
    var mid=document.createElement('div');
    var b=document.createElement('b');b.textContent=i.name;
    var sm=document.createElement('small');sm.textContent='Size '+i.size+' · '+i.color+' · Qty '+i.qty;
    mid.appendChild(b);mid.appendChild(sm);
    var pr=document.createElement('span');pr.className='line-price';pr.textContent=money(priceNum(i)*i.qty);
    d.appendChild(img);d.appendChild(mid);d.appendChild(pr);
    if(editable){
      var minus=document.createElement('button');minus.textContent='−';minus.setAttribute('aria-label','One less');
      minus.addEventListener('click',function(){i.qty--;if(i.qty<1)cart.splice(idx,1);saveCart();renderCart();});
      var plus=document.createElement('button');plus.textContent='+';plus.setAttribute('aria-label','One more');
      plus.addEventListener('click',function(){i.qty=Math.min(99,i.qty+1);saveCart();renderCart();});
      var del=document.createElement('button');del.textContent='✕';del.setAttribute('aria-label','Remove item');
      del.addEventListener('click',function(){cart.splice(idx,1);saveCart();renderCart();});
      d.appendChild(minus);d.appendChild(plus);d.appendChild(del);}
    return d;}
  function renderCart(){
    var box=document.getElementById('cartItems');box.innerHTML='';
    if(!cart.length){var e=document.createElement('p');e.className='cart-empty';
      e.textContent='Your cart is empty — go grab some Untamed gear! 🔥';box.appendChild(e);}
    cart.forEach(function(i,idx){box.appendChild(cartLineHTML(i,idx,true));});
    document.getElementById('cartSubtotal').textContent=money(cartSubtotal());
    document.getElementById('cartTotal').textContent=money(cartSubtotal())+' + shipping';
    document.getElementById('goCounter').disabled=!cart.length;}
  function openCart(){renderCart();document.getElementById('cartDrawer').hidden=false;}
  document.getElementById('cartBtn').addEventListener('click',openCart);
  document.getElementById('cartClose').addEventListener('click',function(){document.getElementById('cartDrawer').hidden=true;});
  document.getElementById('keepShopping').addEventListener('click',function(){document.getElementById('cartDrawer').hidden=true;});
  document.getElementById('gtaAdd').addEventListener('click',function(){openCartForm(curItems[curIdx]);});
  document.getElementById('detailAdd').addEventListener('click',function(){openCartForm(detailProduct||curItems[curIdx]);});
  /* remember which product the detail popup is showing */
  var _openDetail=openDetail;openDetail=function(p){detailProduct=p;_openDetail(p);};

  /* ===== SEQUENTIAL PRINTIFY CHECKOUT =====
     Printify Pop-Up stores expose no public cart/add-to-cart URL
     parameters and no customer cart API, and their pages cannot be
     framed/overlaid cross-origin. Closest seamless flow: walk the
     buyer item-by-item (1 of N), open each product tab in sequence,
     show a big size/color/qty reminder overlay in-app + copy button,
     checklist progress saved on-device until the cart changes. */
  var coKey='untamedCheckout', coState={sig:'',done:[],opened:-1};
  try{coState=JSON.parse(localStorage.getItem(coKey)||'{}');}catch(e){}
  if(!coState||typeof coState!=='object')coState={sig:'',done:[],opened:-1};
  function cartSig(){return cart.map(function(i){return i.url+'|'+i.size+'|'+i.color+'|'+i.qty;}).join(';');}
  function coSave(){try{localStorage.setItem(coKey,JSON.stringify(coState));}catch(e){}}
  function coSync(){var s=cartSig();if(coState.sig!==s){coState={sig:s,done:cart.map(function(){return false;}),opened:-1};coSave();}
    if(!Array.isArray(coState.done)||coState.done.length!==cart.length)coState.done=cart.map(function(_,ix){return !!(coState.done&&coState.done[ix]);});}
  function specsOf(i){return 'Size: '+(i.size||'One size')+'  ·  Color: '+(i.color||'As shown')+'  ·  Qty: '+i.qty;}
  function coOverlay(idx){
    var i=cart[idx];if(!i)return;
    var ov=document.getElementById('coOverlay');
    if(!ov){ov=document.createElement('div');ov.id='coOverlay';document.body.appendChild(ov);}
    ov.innerHTML='';
    var card=document.createElement('div');card.className='co-card';
    var h=document.createElement('h3');h.textContent='🛒 Item '+(idx+1)+' of '+cart.length+' opened on Printify';card.appendChild(h);
    var nm=document.createElement('p');nm.innerHTML='<b></b>';nm.firstChild.textContent=i.name;card.appendChild(nm);
    var big=document.createElement('p');big.className='co-big';big.textContent=specsOf(i);card.appendChild(big);
    var ol=document.createElement('ol');
    ['In the Printify tab, pick that exact size + color and quantity.',
     'Tap ADD TO CART on Printify (don\'t pay yet if more items are left).',
     'Come back to this tab and tap the button below — the next item opens automatically.'].forEach(function(t){
      var li=document.createElement('li');li.textContent=t;ol.appendChild(li);});
    card.appendChild(ol);
    var copy=document.createElement('button');copy.className='big-btn ghost';copy.textContent='📋 Copy size / color / qty';
    copy.addEventListener('click',function(){
      var txt=i.name+' — '+specsOf(i);
      function ok(){copy.textContent='✅ Copied!';}
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok,function(){window.prompt('Copy this:',txt);});
      else window.prompt('Copy this:',txt);});
    card.appendChild(copy);
    var next=document.createElement('button');next.className='big-btn';
    var isLast=idx>=cart.length-1;
    next.textContent=isLast?'✅ Added it — back to counter to finish':'✅ Added it — open Item '+(idx+2)+' of '+cart.length;
    next.addEventListener('click',function(){ov.hidden=true;coMarkDone(idx);});
    card.appendChild(next);
    var later=document.createElement('button');later.className='big-btn ghost';later.textContent='Not yet — keep checklist';
    later.addEventListener('click',function(){ov.hidden=true;renderCounter();});
    card.appendChild(later);
    ov.appendChild(card);ov.hidden=false;
  }
  function coOpen(idx){
    var i=cart[idx];if(!i)return;
    coState.opened=idx;coSave();
    window.open(i.url,'_blank','noopener');
    coOverlay(idx);renderCounter();
  }
  function coMarkDone(idx){
    coState.done[idx]=true;coSave();
    var nxt=-1;for(var k=0;k<cart.length;k++)if(!coState.done[k]){nxt=k;break;}
    if(nxt>=0){coOpen(nxt);}
    else{renderCounter();toast('🎉 All '+cart.length+' item(s) added — tap the cart icon on Printify and pay there!');}
  }
  function renderCheckout(links){
    coSync();
    var doneCount=coState.done.filter(Boolean).length;
    var cur=-1;for(var k=0;k<cart.length;k++)if(!coState.done[k]){cur=k;break;}
    var prog=document.createElement('p');prog.className='co-progress';
    prog.textContent=cart.length?(doneCount>=cart.length?'✅ All '+cart.length+' item(s) added to Printify — pay in their cart!':
      '🧾 Checkout: Item '+(cur+1)+' of '+cart.length+'  ('+doneCount+' done)'):'';links.appendChild(prog);
    var bar=document.createElement('div');bar.className='co-bar';
    var fill=document.createElement('i');fill.style.width=(cart.length?Math.round(doneCount/cart.length*100):0)+'%';bar.appendChild(fill);links.appendChild(bar);
    var list=document.createElement('div');list.className='co-list';
    cart.forEach(function(i,idx){
      var row=document.createElement('div');row.className='co-row'+(coState.done[idx]?' done':idx===cur?' current':'');
      var chk=document.createElement('span');chk.className='co-check';chk.textContent=coState.done[idx]?'✅':(idx===cur?'👉':'⬜');row.appendChild(chk);
      var info=document.createElement('div');info.className='co-info';
      var b=document.createElement('b');b.textContent='Item '+(idx+1)+' of '+cart.length+': '+i.name;info.appendChild(b);
      var sp=document.createElement('span');sp.className='co-specs';sp.textContent=specsOf(i)+'  ·  '+i.price;info.appendChild(sp);
      row.appendChild(info);
      var btn=document.createElement('button');btn.className='co-open';
      btn.textContent=coState.done[idx]?'Reopen ↗':'Open ↗';
      btn.addEventListener('click',function(){coOpen(idx);});
      row.appendChild(btn);
      if(!coState.done[idx]){
        var done=document.createElement('button');done.className='co-open';done.textContent='Added ✓';
        done.addEventListener('click',function(){coMarkDone(idx);});
        row.appendChild(done);}
      list.appendChild(row);});
    links.appendChild(list);
    if(cur>=0){
      var rem=document.createElement('div');rem.className='co-reminder';
      var rb=document.createElement('b');rb.textContent='👀 On Printify pick exactly:';rem.appendChild(rb);
      var big=document.createElement('div');big.className='co-big';big.textContent=cart[cur].name+' — '+specsOf(cart[cur]);rem.appendChild(big);
      var steps=document.createElement('div');
      steps.textContent='Pick size/color/qty → ADD TO CART → come back here → tap “Added ✓” and the next item opens. Pay once at the end in Printify\'s cart.';
      rem.appendChild(steps);links.appendChild(rem);
      var main=document.createElement('button');main.className='big-btn cart-add-btn';
      main.textContent=(doneCount===0&&coState.opened<0?'▶ Start checkout — open Item 1 of '+cart.length+' on Printify ↗':
        '▶ Open Item '+(cur+1)+' of '+cart.length+' on Printify ↗');
      main.addEventListener('click',function(){coOpen(cur);});
      links.appendChild(main);
      if(cart.length>1){
        var all=document.createElement('button');all.className='big-btn ghost';
        all.textContent='🗂️ Open all '+cart.length+' items in tabs at once';
        all.addEventListener('click',function(){
          var opened=0;cart.forEach(function(i){if(window.open(i.url,'_blank','noopener'))opened++;});
          toast(opened>=cart.length?'🗂️ All '+cart.length+' tabs opened — add each with its size/color/qty from the checklist!':
            '⚠️ Browser blocked some tabs ('+opened+'/'+cart.length+' opened) — use the Item 1 of '+cart.length+' sequence instead.');
          if(cur>=0)coOverlay(cur);});
        links.appendChild(all);}
    }else if(cart.length){
      var fin=document.createElement('a');fin.className='big-btn cart-add-btn';
      fin.href=cfg.STORE_URL;fin.target='_blank';fin.rel='noopener';
      fin.textContent='💳 Open Printify — tap their cart icon to pay ↗';links.appendChild(fin);
      var reset=document.createElement('button');reset.className='big-btn ghost';reset.textContent='↺ Restart checklist';
      reset.addEventListener('click',function(){coState={sig:cartSig(),done:cart.map(function(){return false;}),opened:-1};coSave();renderCounter();});
      links.appendChild(reset);
    }
  }

  function renderCounter(){
    var box=document.getElementById('counterItems');box.innerHTML='';
    cart.forEach(function(i,idx){box.appendChild(cartLineHTML(i,idx,false));});
    var cust=[];
    if(customer.CustName)cust.push('👤 '+customer.CustName);
    var addr=[customer.Address,customer.City,customer.State,customer.Zip].filter(Boolean).join(', ');
    if(addr)cust.push('📦 Ship to: '+addr);
    if(customer.Email)cust.push('✉️ '+customer.Email);
    document.getElementById('counterCustomer').textContent=cust.length?cust.join('  ·  '):'';
    document.getElementById('counterSubtotal').textContent=money(cartSubtotal());
    document.getElementById('counterTotal').textContent=money(cartSubtotal())+' + shipping/tax';
    var links=document.getElementById('counterBuyLinks');links.innerHTML='';
    renderCheckout(links);
    var store=document.createElement('a');store.className='big-btn ghost';
    store.href=cfg.STORE_URL;store.target='_blank';store.rel='noopener';
    store.textContent='Untamed Printify ↗';links.appendChild(store);}
  document.getElementById('goCounter').addEventListener('click',function(){
    if(!cart.length)return;
    document.getElementById('cartDrawer').hidden=true;
    renderCounter();document.getElementById('counterPage').hidden=false;});
  document.getElementById('counterBack').addEventListener('click',function(){
    document.getElementById('counterPage').hidden=true;showShop();});
  saveCart();


  /* Seamless in-app checkout (Stripe) — checklist below stays backup. */
  var payBtn=document.getElementById('payInApp');
  if(payBtn)payBtn.addEventListener('click',function(){
    var msg=document.getElementById('payInAppMsg');
    var val=function(id){return document.getElementById(id).value.trim();};
    if(!cart.length){msg.textContent='Your cart is empty.';return;}
    var customer={firstName:val('coFirst'),lastName:val('coLast'),email:val('coEmail'),
      phone:val('coPhone'),address1:val('coAddr'),address2:val('coAddr2'),city:val('coCity'),
      region:val('coRegion'),zip:val('coZip'),country:val('coCountry')||'US'};
    for(var k in customer){if(k!=='phone'&&k!=='address2'&&!customer[k]){
      msg.textContent='Please fill in every field with a * first.';return;}}
    payBtn.disabled=true;msg.textContent='Setting up secure payment…';
    fetch('api/checkout/create',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({items:cart.map(function(i){return{name:i.name,size:i.size,color:i.color,qty:i.qty,price:i.price};}),customer:customer})})
    .then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j};});})
    .then(function(x){payBtn.disabled=false;
      if(x.ok&&x.j.url){location.href=x.j.url;return;}
      if(x.j.error==='stripe_not_configured'||x.j.error==='printify_not_configured')
        msg.textContent="In-app payment isn't switched on yet — use the Printify checklist below. 👇";
      else if(x.j.error==='unresolved_items')
        msg.textContent='These items are not live on Printify yet: '+(x.j.unresolved||[]).join(', ')+'. Remove them or use the checklist below.';
      else msg.textContent=x.j.message||'Payment setup hit a snag — use the Printify checklist below.';})
    .catch(function(){payBtn.disabled=false;
      msg.textContent="In-app payment isn't available on this link — use the Printify checklist below. 👇";});
  });
  (function(){var q=new URLSearchParams(location.search);var st=q.get('checkout');
    if(!st)return;
    var banner=document.createElement('div');banner.id='checkoutBanner';document.body.appendChild(banner);
    if(st==='cancel'){banner.textContent='Payment cancelled — your cart is still saved. 🛒';return;}
    if(st==='success'){banner.textContent='Confirming your payment…';
      fetch('api/checkout/verify?session_id='+encodeURIComponent(q.get('session_id')||''))
      .then(function(r){return r.json();})
      .then(function(j){
        if(j.status==='order_placed'){banner.textContent='🎉 Paid! Your order is placed and being made. Confirmation: '+j.order_ref;cart=[];saveCart();}
        else if(j.status==='paid_test_hold'){banner.textContent='✅ Paid (test mode). Order held for review — ref '+j.order_ref;cart=[];saveCart();}
        else banner.textContent='Payment status: '+(j.status||'unknown')+' — if you were charged, keep this page and contact us.';})
      .catch(function(){banner.textContent='Payment done, but confirmation could not load — keep your Stripe receipt email.';});}
  })();

  /* ===== v22 STORE SECTIONS PICKER (replaces cluttered bottom rail) ===== */
  var SEC_ICONS={'Tees':'👕','Hoodies':'🦁','Long Sleeve':'👔','Bottoms':'🩳','Shoes':'👟','Jackets & Activewear':'🧥','Dresses & Swim':'👗','Socks':'🧦','Beanies & Hats':'🧢','Jewelry':'💎','Accessories':'⌚','Keychains & Pins':'🔑','Bags':'🎒','Phone Cases':'📱','Drinkware':'☕','Home & Living':'🛋️','Stationery':'📓','Kids':'🧒','Pets':'🐾','All Merch':'🦁'};
  function secSceneSrc(sec){var g=SECTION_SCENES[sec];return g?'assets/section-'+g+'-scene.jpg':'assets/store-scene.jpg';}
  function goSection(sec){zoomTo(sec);openSection(sec);}
  (function(){var btn=document.getElementById('sectionsBtn'),pk=document.getElementById('sectionsPicker'),
    list=document.getElementById('sectionsList'),bg=document.getElementById('sectionsBg');
    if(!btn||!pk)return;
    function build(){list.innerHTML='';
      DEPTS.forEach(function(sec){var n=catalog.products.filter(function(p){return sec==='All Merch'||catOf(p)===sec;}).length;
        var b=document.createElement('button');b.className='sec-pick'+(n?'':' empty');
        b.innerHTML='<span>'+(SEC_ICONS[sec]||'🦁')+' '+sec+'</span><small>'+(n?n+' items':'Coming Soon')+'</small>';
        var peek=function(){bg.src=secSceneSrc(sec);
          Array.prototype.forEach.call(list.children,function(el){el.classList.toggle('peek',el===b);});};
        b.addEventListener('mouseenter',peek);b.addEventListener('focus',peek);
        b.addEventListener('touchstart',peek,{passive:true});
        b.addEventListener('click',function(){pk.hidden=true;goSection(sec);});
        list.appendChild(b);});}
    btn.addEventListener('click',function(){build();bg.src='assets/store-scene.jpg';pk.hidden=false;});
    document.getElementById('sectionsClose').addEventListener('click',function(){pk.hidden=true;});
    pk.addEventListener('click',function(e){if(e.target===pk||e.target.className==='sections-shade')pk.hidden=true;});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!pk.hidden)pk.hidden=true;});
  })();
  /* ===== v28 TWO FONT PICKERS: Aa1 title / Aa2 list, independent + remembered ===== */
  (function(){var fonts=[['Anton',"'Anton',Impact,sans-serif"],['Bebas Neue',"'Bebas Neue',Impact,sans-serif"],
    ['Alfa Slab One',"'Alfa Slab One',Georgia,serif"],['Permanent Marker',"'Permanent Marker',cursive"],
    ['Pacifico (neon cursive)',"'Pacifico',cursive"]];
    var listFonts=[['Default',"system-ui,-apple-system,'Segoe UI',Roboto,sans-serif"]].concat(fonts);
    function picker(btnId,varName,key,options,fallbackKey){
      var i=0;try{var raw=localStorage.getItem(key);if(raw===null&&fallbackKey)raw=localStorage.getItem(fallbackKey);i=+raw||0;}catch(e){}
      if(i<0||i>=options.length)i=0;
      function apply(){document.documentElement.style.setProperty(varName,options[i][1]);
        var b=document.getElementById(btnId);
        if(b){b.removeAttribute('title');b.setAttribute('data-tip',(btnId==='fontBtnTitle'?'Title':'List')+' font: '+options[i][0]+' — tap for next');}}
      apply();
      var btn=document.getElementById(btnId);
      if(btn)btn.addEventListener('click',function(){i=(i+1)%options.length;
        try{localStorage.setItem(key,String(i));}catch(e){}apply();});
    }
    picker('fontBtnTitle','--um-font','untamedMenuFontTitle',fonts,'untamedMenuFont');
    picker('fontBtnList','--um-list-font','untamedMenuFontList',listFonts,null);
  })();
  /* ===== v22 ADDRESS AUTOCOMPLETE (free Photon, no key, silent offline) ===== */
  function addrAutocomplete(inputId,fields){
    var input=document.getElementById(inputId);if(!input)return;
    input.setAttribute('autocomplete','off');
    var wrap=document.createElement('span');wrap.className='addr-wrap';
    input.parentNode.insertBefore(wrap,input);wrap.appendChild(input);
    var box=document.createElement('div');box.className='addr-drop';box.hidden=true;wrap.appendChild(box);
    var timer=null,items=[],sel=-1,seq=0;
    function hide(){box.hidden=true;sel=-1;}
    function fill(p){var set=function(id,v){var el=document.getElementById(id);if(el&&v)el.value=v;};
      set(fields.addr,((p.housenumber?p.housenumber+' ':'')+(p.street||p.name||'')).trim());
      set(fields.city,p.city||p.town||p.village||p.county||'');
      set(fields.state,({Texas:'TX',Oklahoma:'OK',Louisiana:'LA',Arkansas:'AR',California:'CA',Florida:'FL',Georgia:'GA',Illinois:'IL',New_York:'NY'})[(p.state||'').replace(/ /g,'_')]||p.state||'');set(fields.zip,p.postcode||'');
      if(fields.country&&p.countrycode)set(fields.country,p.countrycode.toUpperCase());
      hide();}
    function render(){box.innerHTML='';sel=-1;
      items.forEach(function(p,idx){var d=document.createElement('button');d.type='button';d.className='addr-item';
        var line=((p.housenumber?p.housenumber+' ':'')+(p.street||p.name||'')).trim();
        d.textContent='📍 '+(line||p.name||'')+((p.city||p.town)?', '+(p.city||p.town):'')+(p.state?', '+p.state:'')+(p.postcode?' '+p.postcode:'');
        d.addEventListener('mousedown',function(e){e.preventDefault();fill(p);});
        box.appendChild(d);});
      box.hidden=!items.length;}
    input.addEventListener('input',function(){var q=input.value.trim();clearTimeout(timer);
      if(q.length<3){hide();return;}
      timer=setTimeout(function(){var my=++seq;
        fetch('https://photon.komoot.io/api/?q='+encodeURIComponent(q)+'&limit=5&lang=en&lat=32.7555&lon=-97.3308')
        .then(function(r){return r.json();})
        .then(function(d){if(my!==seq)return;
          items=(d.features||[]).map(function(f){return f.properties||{};})
            .filter(function(p){return !p.countrycode||p.countrycode==='US';});
          render();})
        .catch(function(){hide();});
      },300);});
    input.addEventListener('keydown',function(e){if(box.hidden)return;
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();
        sel=e.key==='ArrowDown'?Math.min(items.length-1,sel+1):Math.max(0,sel-1);
        Array.prototype.forEach.call(box.children,function(el,k){el.classList.toggle('sel',k===sel);});}
      else if(e.key==='Enter'&&sel>-1&&items[sel]){e.preventDefault();fill(items[sel]);}
      else if(e.key==='Escape')hide();});
    input.addEventListener('blur',function(){setTimeout(hide,150);});
  }
  addrAutocomplete('coAddr',{addr:'coAddr',city:'coCity',state:'coRegion',zip:'coZip',country:'coCountry'});
  addrAutocomplete('coCity',{addr:'coAddr',city:'coCity',state:'coRegion',zip:'coZip',country:'coCountry'});
  addrAutocomplete('cfAddress',{addr:'cfAddress',city:'cfCity',state:'cfState',zip:'cfZip'});
  addrAutocomplete('cfCity',{addr:'cfAddress',city:'cfCity',state:'cfState',zip:'cfZip'});

  /* Themed tooltips: data-tip replaces native title (plain gray box). */
  (function(){var tip=document.createElement('div');tip.className='app-tip';tip.setAttribute('role','tooltip');
    document.body.appendChild(tip);var cur=null;
    function show(el){var t=el.getAttribute('data-tip');if(!t)return;cur=el;tip.textContent=t;
      tip.classList.add('on');var r=el.getBoundingClientRect();
      tip.style.left=Math.max(6,Math.min(innerWidth-tip.offsetWidth-6,r.left+r.width/2-tip.offsetWidth/2))+'px';
      var y=r.top-tip.offsetHeight-10;if(y<6)y=r.bottom+10;tip.style.top=y+'px';}
    function hide(){cur=null;tip.classList.remove('on');}
    document.addEventListener('mouseover',function(e){var el=e.target.closest&&e.target.closest('[data-tip]');
      if(el&&el!==cur)show(el);else if(!el&&cur)hide();});
    document.addEventListener('focusin',function(e){var el=e.target.closest&&e.target.closest('[data-tip]');
      if(el)show(el);});
    document.addEventListener('focusout',hide);
    document.addEventListener('click',hide,true);
    addEventListener('scroll',hide,true);
  })();

})();

/* ===== v39/v23 shaped highlights + theme switcher ===== */
(function(){
 var shapes={
  'Tees':'3,8 62,2 97,14 94,78 70,97 8,94 2,45',
  'All Merch':'18,4 82,4 98,30 92,92 50,100 8,92 2,30',
  'Hoodies':'8,6 70,2 96,20 90,96 30,100 4,80',
  '__fitting':'14,8 38,2 64,2 88,9 96,42 93,94 64,100 36,100 7,93 4,40',
  'Beanies & Hats':'6,14 50,3 94,14 96,80 60,97 10,92',
  'Long Sleeve':'22,2 78,6 96,40 84,98 18,96 4,42',
  '__counter':'4,28 60,8 97,22 94,88 40,99 6,84',
  'Jewelry':'3,34 40,10 97,18 96,82 55,99 8,90',
  'Home & Living':'4,22 45,6 96,16 93,80 60,98 10,92',
  'Kids':'6,10 60,3 95,26 90,96 25,100 3,70',
  'Home':'4,22 45,6 96,16 93,80 60,98 10,92',
  'Jackets & Activewear':'3,55 30,30 72,22 98,45 95,95 40,100 5,88'
 };
 document.querySelectorAll('.shop-hot').forEach(function(h){
  var pts=shapes[h.dataset.section]||'8,6 92,6 97,60 88,96 12,96 3,55';
  var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('class','shape-outline');svg.setAttribute('viewBox','0 0 100 100');
  svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
  var p=document.createElementNS('http://www.w3.org/2000/svg','polygon');
  p.setAttribute('points',pts);svg.appendChild(p);h.insertBefore(svg,h.firstChild);
 });
 /* Theme switcher: one tap, whole app, persisted */
 var KEY='untamedTheme', TKEY='untamedThemeTint';
 var themes=[['default','🦁 Untamed Green'],['blue','🔵 Blue'],['christmas','🎄 Christmas'],['halloween','🎃 Halloween'],['gold','👑 Gold']];
 function apply(t,tint){
  if(t&&t!=='default')document.documentElement.dataset.theme=t;else delete document.documentElement.dataset.theme;
  document.documentElement.dataset.sceneTint=tint?'on':'off';
  try{localStorage.setItem(KEY,t||'default');localStorage.setItem(TKEY,tint?'on':'off')}catch(e){}
  panel.querySelectorAll('button[data-theme]').forEach(function(b){b.classList.toggle('on',b.dataset.theme===(t||'default'))});
  tintBox.checked=!!tint;
 }
 var btn=document.createElement('button');btn.id='themeBtn';btn.textContent='🎨';
 btn.setAttribute('aria-label','Change app theme colors');btn.setAttribute('data-tip','Theme colors — tap to change the whole app');
 var panel=document.createElement('div');panel.id='themePanel';panel.hidden=true;
 panel.innerHTML='<b>🎨 THEME COLORS</b>'+themes.map(function(t){
  return '<button data-theme="'+t[0]+'">'+t[1]+'</button>'}).join('')+
  '<label><input type="checkbox" id="themeTint"> Tint the store scene too</label>';
 document.body.appendChild(btn);document.body.appendChild(panel);
 var tintBox=panel.querySelector('#themeTint');
 btn.addEventListener('click',function(){panel.hidden=!panel.hidden});
 panel.querySelectorAll('button[data-theme]').forEach(function(b){
  b.addEventListener('click',function(){apply(b.dataset.theme,tintBox.checked)});
 });
 tintBox.addEventListener('change',function(){
  apply(document.documentElement.dataset.theme||'default',tintBox.checked)});
 var saved='default',tint=true;
 try{saved=localStorage.getItem(KEY)||'default';tint=localStorage.getItem(TKEY)!=='off'}catch(e){}
 apply(saved,tint);
})();

/* v23 promotions panel on entrance scene */
(function(){var b=document.getElementById('promoBtn'),p=document.getElementById('promoPanel');
 if(!b||!p)return;b.addEventListener('click',function(){p.hidden=!p.hidden});
 document.getElementById('promoClose').addEventListener('click',function(){p.hidden=true});})();

/* ===== v24 MEMBERSHIP DESK + MUSIC + MANAGER'S OFFICE =====
   MUSIC PLAYLIST — KG/Derrick: drop MP3 files into assets/music/ and
   uncomment / add one line per song below. Strait Up track 1 + Swagged Up track 2 + 4eva Doin' This track 3 + Ain't Done Yet track 4 + Big Bad Actor 2.0 track 5 + Blazed track 6 (v36),
   and missing files are silent (no errors, shopping never breaks).
   Example:
     { title: 'KG Beat 1', src: 'assets/music/kg-beat-1.mp3' },
     { title: 'Untamed Anthem', src: 'assets/music/untamed-anthem.mp3' },
   Ad interlude: drop assets/music/ad-1.mp3 in and it plays after
   every 3 songs. No ad file = silently skipped. See README-MUSIC.md. */
var UNTAMED_PLAYLIST = [
  /* v31: Derrick's Strait Up, balanced -14 LUFS (orig -7.41/+4.63 hot) */
  { title: 'Strait Up (Prod. by Rambo)', src: 'assets/music/strait-up.mp3' },
  /* v32: Swagged Up, balanced -14 LUFS (orig -18.32/-3.68 LOW) */
  { title: 'Swagged Up (Prod. by Rambo)', src: 'assets/music/swagged-up.mp3' },
  /* v33: 4eva Doin' This, balanced -14 LUFS (orig -9.98/+2.07 hot) */
  { title: "4eva Doin' This (Prod. by Rambo)", src: 'assets/music/4eva-doin-this.mp3' },
  /* v34: Ain't Done Yet, balanced -14 LUFS (orig -10.89/+2.33 hot) */
  { title: "Ain't Done Yet (Prod. by Rambo)", src: 'assets/music/aint-done-yet.mp3' },
  /* v35: Big Bad Actor 2.0, balanced -14 LUFS (orig -21.52/-2.95 LOW) */
  { title: 'Big Bad Actor 2.0 (Prod. by Rambo)', src: 'assets/music/big-bad-actor.mp3' },
  /* v36: Blazed, balanced -14 LUFS (orig -13.92/+0.62 clipping) */
  { title: 'Blazed (Prod. by Rambo)', src: 'assets/music/blazed.mp3' },
  // { title: 'Track 2', src: 'assets/music/track-2.mp3' },
  // { title: 'Track 3', src: 'assets/music/track-3.mp3' },
];
var UNTAMED_AD = { title: 'Untamed ad', src: 'assets/music/ad-1.mp3', every: 3 };
(function(){
  function $(id){return document.getElementById(id);}
  function lsGet(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}}
  function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  function lsDel(k){try{localStorage.removeItem(k);}catch(e){}}

  /* ---------- membership ---------- */
  var member=lsGet('untamedMember',null); /* account saved on this device */
  var session=lsGet('untamedSession',!!member); /* logged in right now */
  var guestSeen=lsGet('untamedGuestSeen',false);
  var returnFlow=false,walkTimers=[];
  /* v29 KG OWNER: persistent owner record, seeded once, survives updates */
  var OWNER_EMAIL='untamedfitapp@gmail.com';
  if(!lsGet('untamedOwner',null))lsSet('untamedOwner',{name:'Kevin “KG” Gilliam',email:OWNER_EMAIL,role:'owner',note:'Founder of Untamed Fitness Center — train Untamed. 🦁'});
  function isOwner(){return !!(session&&member&&(member.role==='owner'||member.email===OWNER_EMAIL));}
  function withRole(m){if(m&&m.email===OWNER_EMAIL)m.role='owner';return m;}
  var mode='signup';
  function hashPw(s){var h=5381;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return 'h'+h.toString(36);}
  function chip(){
    var c=$('memberChip');if(!c)return;
    var on=session&&member;
    c.textContent=on?(isOwner()?('👑 '+member.name+' · OWNER'):('🦁 '+member.name)):'👋 Guest';
    c.title=on?('Member: '+member.name+' ('+member.email+')'):'Shopping as guest';
  }
  function enterStoreDirect(){
    $('memberDesk').hidden=true;$('office').hidden=true;
    document.body.classList.remove('door-open','zoom-phone');
    var center=$('center');if(center)center.style.display='none';
    ['fitPage','storeGrid','counterPage','storeGate'].forEach(function(id){var el=$(id);if(el)el.hidden=true;});
    var ss=$('storeScene');if(ss)ss.hidden=false;
    chip();
  }
  function showDesk(m){
    if(m)setMode(m);
    $('cardHandoff').hidden=true;$('walkIn').hidden=true;$('memberPaper').hidden=false;
    $('memberError').hidden=true;
    if(member){$('memberName').value=member.name||'';$('memberEmail').value=member.email||'';}
    $('memberDesk').hidden=false;
    setTimeout(function(){var f=mode==='signup'?$('memberName'):$('memberEmail');if(f)f.focus();},350);
  }
  function setMode(m){
    mode=m;
    $('tabSignup').classList.toggle('on',m==='signup');
    $('tabLogin').classList.toggle('on',m==='login');
    $('tabSignup').setAttribute('aria-selected',m==='signup');
    $('tabLogin').setAttribute('aria-selected',m==='login');
    $('nameRow').style.display=m==='signup'?'':'none';
    $('confirmRow').hidden=m!=='signup';
    $('forgotBtn').hidden=m!=='login';
    $('memberSubmit').textContent=m==='signup'?'✍️ Sign & get my card':'🔑 Log in & get my card';
    $('memberPass').setAttribute('autocomplete',m==='signup'?'new-password':'current-password');
    $('memberError').hidden=true;
  }
  function err(msg){var e=$('memberError');e.textContent=msg;e.hidden=false;}
  function handCard(name,opts){
    opts=opts||{};returnFlow=!!opts.returning;
    walkTimers.forEach(clearTimeout);walkTimers=[];
    $('memberPaper').hidden=true;$('walkIn').hidden=true;
    var h=$('cardHandoff');h.hidden=false;
    /* restart flip/rip animations */
    var wrap=h.querySelector('.card-wrap');var clone=wrap.cloneNode(true);
    wrap.parentNode.replaceChild(clone,wrap);
    $('cardName').textContent=name;$('keyName').textContent=(name||'UNTAMED').toUpperCase();
    var card=h.querySelector('.member-card'),key=h.querySelector('.keychain');
    if(key)key.classList.toggle('off',returnFlow);
    if(card)card.classList.toggle('hand-back',returnFlow);
    h.querySelector('.handoff-say').textContent=returnFlow
      ?'“Welcome back, '+name+'! Here\'s your membership card.” 🦁'
      :'“You\'re in! Here\'s your membership card — rip the keychain off the bottom.” 🦁';
    $('cardEnter').textContent=returnFlow?'🚶 Walk in →':'🛍️ Enter the store →';
    setTimeout(function(){$('cardEnter').focus();},850);
    if(returnFlow)walkTimers.push(setTimeout(startWalkIn,2600)); /* card hand-back, then cut to walk-in */
  }
  function startWalkIn(){
    walkTimers.forEach(clearTimeout);walkTimers=[];
    $('cardHandoff').hidden=true;
    var w=$('walkIn');w.hidden=false;
    var bg=w.querySelector('.walkin-bg');var clone=bg.cloneNode(true);
    bg.parentNode.replaceChild(clone,bg); /* restart slow zoom/pan */
    walkTimers.push(setTimeout(function(){returnFlow=false;enterStoreDirect();},3800));
  }
  $('tabSignup').addEventListener('click',function(){setMode('signup');});
  $('tabLogin').addEventListener('click',function(){setMode('login');});
  $('memberPaper').addEventListener('submit',function(e){
    e.preventDefault();
    var name=$('memberName').value.trim();
    var email=$('memberEmail').value.trim().toLowerCase();
    var pass=$('memberPass').value;
    if(mode==='signup'&&!name)return err('Write your name on the paper first ✍️');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return err('That email looks off — check it and try again.');
    if(pass.length<4)return err('Password needs at least 4 characters.');
    if(mode==='signup'&&pass!==$('memberPass2').value)return err('Passwords don\'t match — type the same one twice.');
    if(mode==='login'){
      if(!member||member.email!==email)return err('No account with that email on this device yet — sign up, or continue as guest.');
      if(member.pwHash&&member.pwHash!==hashPw(pass))return err('Wrong password for this device account — try again, or continue as guest.');
      session=true;withRole(member);lsSet('untamedMember',member);lsSet('untamedSession',true);
      lsSet('untamedGuestSeen',false);guestSeen=false;chip();renderAccount();
      return handCard(member.name,{returning:true});
    }
    member=withRole({name:name,email:email,pwHash:hashPw(pass),since:new Date().toISOString().slice(0,10)});
    session=true;lsSet('untamedMember',member);lsSet('untamedSession',true);
    lsSet('untamedGuestSeen',false);guestSeen=false;
    chip();renderAccount();handCard(name);
  });
  $('guestBtn').addEventListener('click',function(){
    guestSeen=true;session=false;lsSet('untamedGuestSeen',true);lsSet('untamedSession',false);
    chip();renderAccount();enterStoreDirect();
  });
  $('cardEnter').addEventListener('click',function(){
    if(returnFlow)startWalkIn();else enterStoreDirect();
  });
  $('walkIn').addEventListener('click',function(){
    walkTimers.forEach(clearTimeout);walkTimers=[];returnFlow=false;enterStoreDirect();
  });
  /* eye show/hide on every password field */
  document.querySelectorAll('.pw-eye').forEach(function(b){
    b.addEventListener('click',function(){
      var inp=$(b.getAttribute('data-eye'));if(!inp)return;
      var show=inp.type==='password';
      inp.type=show?'text':'password';
      b.textContent=show?'🙈':'👁️';
      b.setAttribute('aria-label',(show?'Hide ':'Show ')+(inp.id==='memberPass2'?'confirm password':'password'));
      inp.focus();
    });
  });
  $('forgotBtn').addEventListener('click',function(){
    var email=$('memberEmail').value.trim().toLowerCase();
    if(member&&email&&member.email===email)
      err('Account found on this device. Email reset isn\'t wired yet — sign up again with the same email to set a new password, or continue as guest.');
    else
      err('Email reset isn\'t wired yet. Type your account email, sign up again to set a new password, or continue as guest — shopping is never locked.');
  });
  /* First merch entry (no member, no guest-yet) stops at the desk.
     Capture phase runs before the entrance handlers; afterwards the
     normal splash entry works untouched. Shopping is never locked:
     guest button / Esc always gets in. */
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('#doorChoice,#fitToStore');
    if(!t)return;
    if((session&&member)||guestSeen)return;
    e.preventDefault();e.stopPropagation();
    document.body.classList.remove('door-open');
    showDesk();
  },true);
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape')return;
    if(!$('office').hidden)$('office').hidden=true;
    else if(!$('memberDesk').hidden&&$('cardHandoff').hidden)$('memberDesk').hidden=true;
  });

  /* ---------- music framework (no tracks shipped) ---------- */
  var music=lsGet('untamedMusic',{on:true,vol:0.25,idx:0});
  if(typeof music.vol!=='number')music.vol=0.25;
  var audio=new Audio();audio.preload='none';audio.volume=music.vol;
  var playing=false,isAd=false,songsSinceAd=0,bad={},started=false;
  function saveMusic(){lsSet('untamedMusic',music);}
  function nowLabel(){
    var el=$('musicNow');if(!el)return;
    if(!UNTAMED_PLAYLIST.length){el.textContent='No tracks yet — drop MP3s in assets/music/';return;}
    var t=UNTAMED_PLAYLIST[music.idx%UNTAMED_PLAYLIST.length];
    el.textContent=(isAd?'📣 Ad interlude':(playing?'🎵 Now playing: ':'⏸ ')+ (t?t.title:''));
  }
  function syncMusicUI(){
    $('soundBtn').textContent=music.on?'🔊':'🔇';
    $('soundBtn').classList.toggle('off',!music.on);
    $('soundBtn').setAttribute('data-tip',UNTAMED_PLAYLIST.length?'Store music on/off':'Store music — no tracks yet (assets/music/)');
    $('musicOn').checked=!!music.on;
    $('musicVol').value=music.vol;
    $('musicPlay').textContent=playing?'⏸':'▶️';
    nowLabel();
  }
  function playCurrent(){
    if(!music.on||!UNTAMED_PLAYLIST.length){syncMusicUI();return;}
    var t=UNTAMED_PLAYLIST[music.idx%UNTAMED_PLAYLIST.length];
    if(!t||bad[t.src]){return advance(1,true);}
    isAd=false;started=true;audio.src=t.src;audio.volume=music.vol;
    var pr=audio.play();if(pr&&pr.catch)pr.catch(function(){playing=false;syncMusicUI();});
  }
  function playAd(){
    isAd=true;audio.src=UNTAMED_AD.src;audio.volume=music.vol;nowLabel();
    var pr=audio.play();if(pr&&pr.catch)pr.catch(function(){isAd=false;advance(1);});
  }
  function advance(step,skipBad){
    if(!UNTAMED_PLAYLIST.length){syncMusicUI();return;}
    var n=UNTAMED_PLAYLIST.length,tries=0;
    do{music.idx=((music.idx+step)%n+n)%n;tries++;}
    while(skipBad&&bad[UNTAMED_PLAYLIST[music.idx].src]&&tries<n);
    saveMusic();
    if(music.on&&(playing||started))playCurrent();else syncMusicUI();
  }
  audio.addEventListener('playing',function(){playing=true;started=true;syncMusicUI();});
  audio.addEventListener('pause',function(){playing=false;syncMusicUI();});
  audio.addEventListener('ended',function(){
    playing=false;
    if(isAd){isAd=false;songsSinceAd=0;advance(1);return;}
    songsSinceAd++;
    if(UNTAMED_AD.src&&UNTAMED_AD.every&&songsSinceAd>=UNTAMED_AD.every&&UNTAMED_PLAYLIST.length)playAd();
    else advance(1);
  });
  audio.addEventListener('error',function(){
    /* missing file = silent skip, never an error for the shopper */
    if(isAd){isAd=false;songsSinceAd=0;advance(1);return;}
    var t=UNTAMED_PLAYLIST[music.idx%Math.max(1,UNTAMED_PLAYLIST.length)];
    if(t)bad[t.src]=true;
    if(Object.keys(bad).length>=UNTAMED_PLAYLIST.length){playing=false;syncMusicUI();return;}
    advance(1,true);
  },true);
  /* autoplay only after the first tap anywhere */
  document.addEventListener('pointerdown',function firstTap(){
    document.removeEventListener('pointerdown',firstTap);
    if(music.on&&UNTAMED_PLAYLIST.length&&!playing)playCurrent();
  });
  function setMusicOn(on){
    music.on=!!on;saveMusic();
    if(!music.on){audio.pause();}
    else if(UNTAMED_PLAYLIST.length){started=true;if(!audio.src)playCurrent();else{var pr=audio.play();if(pr&&pr.catch)pr.catch(function(){});}}
    syncMusicUI();
  }
  $('soundBtn').addEventListener('click',function(){setMusicOn(!music.on);});
  $('musicOn').addEventListener('change',function(){setMusicOn(this.checked);});
  $('musicVol').addEventListener('input',function(){music.vol=parseFloat(this.value);audio.volume=music.vol;saveMusic();});
  $('musicNext').addEventListener('click',function(){songsSinceAd=0;advance(1);});
  $('musicPrev').addEventListener('click',function(){songsSinceAd=0;advance(-1);});
  $('musicPlay').addEventListener('click',function(){
    if(!UNTAMED_PLAYLIST.length){syncMusicUI();return;}
    if(playing){audio.pause();}
    else{setMusicOn(true);if(!audio.src)playCurrent();}
  });

  /* ---------- manager's office ---------- */
  function syncThemeUI(){
    var cur=document.documentElement.dataset.theme||'default';
    document.querySelectorAll('#officeThemes button').forEach(function(b){
      b.classList.toggle('on',b.dataset.theme===cur);});
    var tint=document.getElementById('themeTint');
    if(tint)$('officeTint').checked=tint.checked;
  }
  document.querySelectorAll('#officeThemes button').forEach(function(b){
    b.addEventListener('click',function(){
      var real=document.querySelector('#themePanel button[data-theme="'+b.dataset.theme+'"]');
      if(real)real.click();syncThemeUI();
    });
  });
  $('officeTint').addEventListener('change',function(){
    var tint=document.getElementById('themeTint');
    if(tint&&tint.checked!==this.checked)tint.click();
    syncThemeUI();
  });
  $('officeFont').addEventListener('click',function(){
    var f=$('fontBtnTitle');if(f)f.click();
    this.textContent='Aa — '+(f?f.getAttribute('data-tip').replace('Title font: ','').replace(' — tap for next',''):'menu font')+' (tap for next)';
  });
  function renderAccount(){
    var ow=lsGet('untamedOwner',{})||{};
    if($('ownerNote'))$('ownerNote').textContent=ow.note||'';
    if($('ownerEdit'))$('ownerEdit').hidden=!isOwner();
    if($('ownerWallHint'))$('ownerWallHint').textContent=isOwner()?'👑 You are the owner — this wall is yours to edit.':'🚪 KG holds the door — “Go ahead.” Owner info is read-only.';if(typeof applyOwnerImage==='function')applyOwnerImage();
    var box=$('officeAccount');if(!box)return;
    if(session&&member){
      box.innerHTML='<b>'+(isOwner()?'👑 ':'🦁 ')+member.name+(isOwner()?' · OWNER':'')+'</b><br>'+member.email+
        (member.since?'<br><small>Member since '+member.since+' • saved on this device</small>':'')+
        '<button id="acctCard" type="button">🪪 Show my membership card</button>'+
        '<button id="acctLogout" type="button">Log out</button>';
      $('acctCard').addEventListener('click',function(){$('office').hidden=true;$('memberDesk').hidden=false;handCard(member.name);});
      $('acctLogout').addEventListener('click',function(){
        /* log out keeps the device account so returning login works */
        session=false;guestSeen=false;lsSet('untamedSession',false);lsSet('untamedGuestSeen',false);
        chip();renderAccount();
      });
    }else{
      box.innerHTML=(member?'<b>🦁 Account on this device: '+member.name+'</b>'
        :(guestSeen?'<b>👋 Shopping as guest</b>':'<b>Not signed up yet</b>'))+
        '<br><small>Sign up at the membership desk — or keep shopping as guest, always free.</small>'+
        '<button id="acctSignup" type="button">✍️ Sign up / log in at the desk</button>';
      $('acctSignup').addEventListener('click',function(){$('office').hidden=true;showDesk(member?'login':'signup');});
    }
  }
  var officeCutPlayed=false;
  function openOffice(){
    syncThemeUI();syncMusicUI();renderAccount();
    if(isOwner()&&!officeCutPlayed){
      officeCutPlayed=true;
      var cut=$('officeCut'),say=$('officeCutSay');
      cut.hidden=false;
      var bg=cut.querySelector('.office-cut-bg');var clone=bg.cloneNode(true);bg.parentNode.replaceChild(clone,bg);
      say.textContent='🔑 KG unlocks the office door…';
      var steps=[[1100,'🚪 Owner coming through — door swings open…'],[2200,'🪑 KG takes his seat at the desk. 👑']];
      steps.forEach(function(st){setTimeout(function(){if(!cut.hidden)say.textContent=st[1];},st[0]);});
      var done=function(){cut.hidden=true;$('office').hidden=false;};
      cut.onclick=done;
      setTimeout(function(){if(!cut.hidden)done();},3400);
    }else{$('office').hidden=false;}
  }
  window.__untamedOpenOffice=openOffice;
  $('gearBtn').addEventListener('click',openOffice);

  /* v41 owner image upload (privacy: lion logo default, no face; owner-only, saved on this device) */
  function applyOwnerImage(){
    var img=$('ownerImage'),lbl=$('ownerImageLabel');if(!img)return;
    var saved=null;try{saved=localStorage.getItem('untamedOwnerImage');}catch(e){}
    img.src=saved||'assets/kevin-untamed-logo.png';
    img.alt=saved?'Owner chosen image':'Untamed lion logo';
    if(lbl)lbl.textContent=isOwner()?'🖼️ Click to change image':'🔒 Owner image';
  }
  if($('ownerImageBtn'))$('ownerImageBtn').addEventListener('click',function(){
    if(!isOwner()){if($('ownerWallHint'))$('ownerWallHint').textContent='🔒 Only the owner (logged in) can change this image.';return;}
    $('ownerImageFile').click();
  });
  if($('ownerImageFile'))$('ownerImageFile').addEventListener('change',function(){
    var f=this.files&&this.files[0];this.value='';if(!f||!isOwner())return;
    var rd=new FileReader();
    rd.onload=function(){var im=new Image();im.onload=function(){
      var max=640,sc=Math.min(1,max/Math.max(im.width,im.height));
      var cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(im.width*sc));cv.height=Math.max(1,Math.round(im.height*sc));
      cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
      try{localStorage.setItem('untamedOwnerImage',cv.toDataURL('image/jpeg',0.85));}catch(e){}
      applyOwnerImage();
    };im.src=rd.result;};
    rd.readAsDataURL(f);
  });
  applyOwnerImage();
  if($('ownerNoteSave'))$('ownerNoteSave').addEventListener('click',function(){
    if(!isOwner())return;
    var ow=lsGet('untamedOwner',{})||{};ow.note=$('ownerNoteInput').value.trim()||ow.note;
    lsSet('untamedOwner',ow);renderAccount();
  });
  $('officeClose').addEventListener('click',function(){$('office').hidden=true;});
  $('office').addEventListener('click',function(e){if(e.target===$('office'))$('office').hidden=true;});

  chip();syncMusicUI();renderAccount();syncThemeUI();
  window.__untamedV25={showDesk:showDesk,enterStore:enterStoreDirect,playlist:UNTAMED_PLAYLIST,
    getMember:function(){return session?member:null;}};
})();

/* ===== v26 phone flow (v25 flow, Untamed-branded OS) ===== */
(function(){
 var $=function(id){return document.getElementById(id)};
 var flow=$('phoneFlow'),grab=$('pfGrab'),pov=$('pfPov'),dev=$('pfDevice'),timers=[];
 function later(fn,ms){timers.push(setTimeout(fn,ms))}
 function clearT(){timers.forEach(clearTimeout);timers=[]}
 function showScreen(id){if(id!=='pfFitApp'&&id!=='pfBrowser')dev.classList.remove('landscape');['pfHome','pfFitSplash','pfFitApp','pfCenter','pfMusic','pfBrowser','pfPhotos','pfSettings'].forEach(function(x){$(x).hidden=x!==id})}
 var turning=false;
 function turnCut(toLandscape,mid){
   if(turning)return; turning=true;
   var cut=$('pfTurnCut'); $('pfTurnText').textContent=toLandscape?'↻ Turning phone sideways…':'↺ Turning phone back up…';
   cut.className=toLandscape?'to-side':'to-up'; cut.hidden=false; dev.classList.add('turning-cut');
   later(function(){if(toLandscape)dev.classList.add('landscape');else dev.classList.remove('landscape');if(mid)mid()},390);
   later(function(){cut.hidden=true;dev.classList.remove('turning-cut');turning=false},820);
 }
 function goHome(){
   if(dev.classList.contains('landscape'))turnCut(false,function(){showScreen('pfHome')});
   else showScreen('pfHome');
 }
 function toOS(){clearT();grab.classList.remove('on');pov.classList.add('on','zoom');
   later(function(){dev.hidden=false;showScreen('pfHome');$('pfSkip').hidden=true},650)}
 window.__pfStart=function(){flow.hidden=false;dev.hidden=true;dev.classList.remove('full','landscape');
   $('pfSkip').hidden=false;grab.classList.remove('on');pov.classList.add('on');pov.classList.remove('zoom');
   /* v45: stay in his seat, first-person look-left — no grab/pop-up-by-desk scene */
   later(function(){pov.classList.add('zoom')},250);
   later(toOS,1500)};
 $('pfSkip').addEventListener('click',toOS);
 $('pfClose').addEventListener('click',function(){clearT();turning=false;$('pfTurnCut').hidden=true;dev.classList.remove('landscape','turning-cut');flow.hidden=true;
   document.getElementById('center').style.display=''});
 $('pfExpand').addEventListener('click',function(){dev.classList.toggle('full');
   this.textContent=dev.classList.contains('full')?'🗗':'⛶'});
 Array.prototype.forEach.call(document.querySelectorAll('[data-home]'),function(b){
   b.addEventListener('click',goHome)});
 Array.prototype.forEach.call(document.querySelectorAll('.pf-apps button'),function(b){
   b.addEventListener('click',function(){var a=b.dataset.app;
     if(a==='fit')showScreen('pfFitSplash');
     else if(a==='center'){fillMemberCard();showScreen('pfCenter')}
     else if(a==='music')showScreen('pfMusic');
     else if(a==='browser'){turnCut(true,function(){showScreen('pfBrowser');if(!$('pfWeb').src)$('pfWeb').src=$('pfUrl').value})}
     else if(a==='photos')showScreen('pfPhotos');
     else if(a==='merch'){flow.hidden=true;document.getElementById('doorChoice').click()}
     else if(a==='settings')showScreen('pfSettings')
   })});
 /* v26: wallpaper picker (persisted) + Fitness Center app */
 var WALLS=['assets/wallpaper-lion-green.jpg','assets/wallpaper-text-black.jpg','assets/wallpaper-gym.jpg','assets/wallpaper-flame-lion.jpg'];
 function setWall(src){if(WALLS.indexOf(src)<0)src=WALLS[0];$('pfWall').src=src;
   try{localStorage.setItem('untamedPhoneWallpaper',src)}catch(e){}
   Array.prototype.forEach.call(document.querySelectorAll('#pfWalls button'),function(b){
     b.classList.toggle('on',b.dataset.wall===src)});}
 Array.prototype.forEach.call(document.querySelectorAll('#pfWalls button'),function(b){
   b.addEventListener('click',function(){setWall(b.dataset.wall)})});
 try{setWall(localStorage.getItem('untamedPhoneWallpaper')||WALLS[0])}catch(e){setWall(WALLS[0])}
 function fillMemberCard(){var m=null;try{m=JSON.parse(localStorage.getItem('untamedMember')||'null')}catch(e){}
   $('pfMemberName').textContent=m&&m.name?m.name:'Guest';
   $('pfMemberSince').textContent=m?('Member since '+(m.since||'today')+' • '+(m.email||'')):'Sign up at the desk to get your card';}
 $('pfBook').addEventListener('click',function(){showScreen('pfFitSplash')});
 $('pfCenterMerch').addEventListener('click',function(){flow.hidden=true;document.getElementById('doorChoice').click()});
 $('pfOffice').addEventListener('click',function(){flow.hidden=true;var g=$('gearBtn');if(g)g.click()});
 /* v38: Tap to start -> he turns phone sideways, Fit opens INSIDE phone.
    Real Untamed Fit code = its own React+Express server (port 9688); embedded
    here by iframe so it stays in the room. Override: ?fit=https://... or
    localStorage untamedFitUrl. Default localhost:9688 on this computer. */
 function fitUrl(){try{var q=new URLSearchParams(location.search).get('fit');
   if(q)return q;var saved=localStorage.getItem('untamedFitUrl');if(saved)return saved;}catch(e){}
   return 'http://localhost:9688/';}
 var fitLoaded=false;
 function openFit(){
   if(!dev.classList.contains('landscape')){turnCut(true,function(){openFit()});return}
   showScreen('pfFitApp');dev.classList.remove('turning');void dev.offsetWidth;
   dev.classList.add('turning','landscape');
   var url=fitUrl();$('pfFitUrl').textContent=url;
   $('pfFitStatus').textContent='Connecting to Untamed Fit…';
   $('pfFitFallback').hidden=true;$('pfFitFrame').hidden=false;
   var frame=$('pfFitFrame');
   /* probe first: only load iframe when Fit server answers (no broken page) */
   var ctrl=('AbortController' in window)?new AbortController():null;
   var to=setTimeout(function(){if(ctrl)ctrl.abort();showFitFallback();},3500);
   fetch(url,{mode:'no-cors',signal:ctrl?ctrl.signal:undefined}).then(function(){
     clearTimeout(to);fitLoaded=true;frame.src=url;
     $('pfFitStatus').textContent='Live • Untamed Fit';}).catch(function(){clearTimeout(to);showFitFallback();});
 }
 function showFitFallback(){$('pfFitFrame').hidden=true;$('pfFitFallback').hidden=false;
   $('pfFitStatus').textContent='Fit server not running yet';}
 $('pfFitRetry').addEventListener('click',openFit);
 $('pfTapStart').addEventListener('click',openFit);
 /* music app mirrors store player buttons */
 $('pfPlay').addEventListener('click',function(){$('musicPlay').click()});
 $('pfNext').addEventListener('click',function(){$('musicNext').click()});
 $('pfPrev').addEventListener('click',function(){$('musicPrev').click()});
 $('pfYtGo').addEventListener('click',function(){var q=encodeURIComponent($('pfYtQ').value||'workout music');
   var f=$('pfYt');f.hidden=false;
   f.src='https://www.youtube.com/embed?listType=search&list='+q;
   $('pfYtOpen').href='https://www.youtube.com/results?search_query='+q});
 Array.prototype.forEach.call(document.querySelectorAll('[data-pfurl]'),function(b){
   b.addEventListener('click',function(){$('pfUrl').value=b.dataset.pfurl;$('pfGo').click()})});
 $('pfGo').addEventListener('click',function(){var u=$('pfUrl').value.trim();
   if(!/^https?:\/\//i.test(u))u='https://'+u;$('pfUrl').value=u;
   $('pfWeb').src=u;$('pfOpenFull').href=u});
 setInterval(function(){var d=new Date();$('pfClock').textContent=
   ((d.getHours()+11)%12+1)+':'+String(d.getMinutes()).padStart(2,'0')},1000);
 window.__pf={start:window.__pfStart,toOS:toOS,showScreen:showScreen,goHome:goHome,turnCut:turnCut,openFit:openFit,fitUrl:fitUrl,setWall:setWall,fillMemberCard:fillMemberCard};
})();

/* clear gear tour */
(function(){var steps=[['#phoneChoice','📱 Front Desk Phone','The phone glowing on the counter opens Untamed Fit, music, browser and settings.'],['#doorChoice','🦁 Merch Store','Walk through the merch door to shop Untamed gear.'],['#promoBtn','🔥 Promotions','New drops, deals and KG announcements land here.'],['#sectionsBtn','☰ Store Sections','Inside the store, this picks a department.'],['#cartBtn','🛒 Cart','Your picks wait here. Go to the counter to check out.'],['#gearBtn','⚙️ Settings','This real gear opens the manager\'s office: account, theme colors, music and fonts.'],['#tourBtn','🧭 Tour','Tap Tour any time to see this again. Train Untamed! 🦁']];var i=0,active=[];
 function vis(el){if(!el)return false;var r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&r.bottom>0&&r.top<innerHeight}
 function show(){var st=active[i],el=document.querySelector(st[0]);if(!el)return end();var r=el.getBoundingClientRect(),pad=8,ring=document.getElementById('tourRing');
  ring.style.left=Math.max(4,r.left-pad)+'px';ring.style.top=Math.max(4,r.top-pad)+'px';ring.style.width=(r.width+pad*2)+'px';ring.style.height=(r.height+pad*2)+'px';
  document.getElementById('tourTitle').textContent=st[1];document.getElementById('tourText').textContent=st[2];
  document.getElementById('tourCount').textContent=(i+1)+' / '+active.length;
  document.getElementById('tourBack').disabled=i===0;
  document.getElementById('tourNext').textContent=i===active.length-1?'Finish ✓':'Next →';}
 function start(){var office=document.getElementById('office');if(office)office.hidden=true;
  active=steps.filter(function(st){return vis(document.querySelector(st[0]))});if(!active.length)return;
  i=0;document.getElementById('tourOverlay').hidden=false;show();document.getElementById('tourNext').focus();}
 function end(){document.getElementById('tourOverlay').hidden=true}
 document.getElementById('tourBtn').addEventListener('click',start);
 var ot=document.getElementById('officeTour');if(ot)ot.addEventListener('click',start);
 document.getElementById('tourNext').addEventListener('click',function(){if(i>=active.length-1)end();else{i++;show()}});
 document.getElementById('tourBack').addEventListener('click',function(){if(i>0){i--;show()}});
 document.getElementById('tourEnd').addEventListener('click',end);
 addEventListener('resize',function(){if(!document.getElementById('tourOverlay').hidden)show()});
 addEventListener('keydown',function(e){if(e.key==='Escape')end()});
})();

/* v42: shop entry = phone sign-in; saved member = badge tap scan */
(function(){
 var bypass=false;
 function ls(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
 function badge(name,done){
  var o=document.createElement('div');o.className='badge-scan';o.setAttribute('role','status');
  o.innerHTML='<div class="badge-stage"><div class="badge-card">🦁 UNTAMED<br><small>'+name+'</small></div><div class="badge-reader">📶</div><div class="badge-ok">✅ Beep! Welcome back — walk right in 🚶</div><p>Tap your badge…</p></div>';
  document.body.appendChild(o);var fin=function(){if(o.parentNode)o.remove();done()};setTimeout(fin,2200);o.addEventListener('click',fin);
 }
 document.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('#doorChoice,#fitToStore');if(!t||bypass)return;
  var m=ls('untamedMember'),s=ls('untamedSession');
  if(m&&s){e.preventDefault();e.stopPropagation();badge(m.name||'Member',function(){bypass=true;t.click();bypass=false});}
  else{setTimeout(function(){var d=document.getElementById('memberDesk');if(d){d.classList.add('phone-entry');var say=d.querySelector('.desk-say');if(say)say.textContent='📱 Sign in on the phone to enter Untamed Merch — or continue as guest.';}},50);}
 },true);
})();

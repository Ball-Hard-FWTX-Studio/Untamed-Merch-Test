/* Untamed Merch — Printify API server (zero dependencies, Node 18+).
   Token lives ONLY in local .env (PRINTIFY_API_TOKEN) — never commit .env,
   never put the token in app.js/catalog.js/GitHub. On GitHub Pages there is
   no server, so the app falls back to catalog.js automatically.
   Endpoints: GET /api/health · GET /api/catalog (live shops/products,
   strict auto-categorize) · POST /api/order/calculate (DRAFT shipping/total
   calculation only — never creates or sends a real order). */
const http=require('http'),fs=require('fs'),path=require('path'),os=require('os');
const ROOT=__dirname;
// --- load .env (simple KEY=value, no dependency) ---
const PERSIST_DIR=path.join(os.homedir(),'.untamed-merch');
const PERSIST_ENV=path.join(PERSIST_DIR,'.env');
for(const envFile of [PERSIST_ENV,path.join(ROOT,'.env')]){
try{for(const line of fs.readFileSync(envFile,'utf8').split(/\r?\n/)){
  const m=line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
  if(m&&!(m[1]in process.env))process.env[m[1]]=m[2].replace(/^["']|["']$/g,'');
}}catch(e){/* no .env yet — catalog fallback mode */}}
const PORT=+(process.env.PORT||9689);
let TOKEN=(process.env.PRINTIFY_API_TOKEN||'').trim();
const SHOP_MATCH=(process.env.PRINTIFY_SHOP_MATCH||'untamed').toLowerCase();
const SHOP_ID=(process.env.PRINTIFY_SHOP_ID||'').trim();
const STORE_URL=process.env.STORE_URL||'https://untamed-fitness-training.printify.me';
const MOCK=process.env.PRINTIFY_MOCK==='1';
const API=(process.env.PRINTIFY_API_BASE||'https://api.printify.com/v1').replace(/\/$/,'');
const DEPTS=['Tees','Hoodies','Long Sleeve','Bottoms','Shoes','Jackets & Activewear','Dresses & Swim','Socks','Beanies & Hats','Jewelry','Accessories','Keychains & Pins','Bags','Phone Cases','Drinkware','Home & Living','Stationery','Kids','Pets','All Merch'];
/* Strict department — same rules/order as app.js catOf(). */
function catOf(name){
  const n=' '+String(name||'').toLowerCase()+' ';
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
  return 'Tees';
}
const money=c=>'$'+(c/100).toFixed(2);
async function pf(p,opts={}){
  const r=await fetch(API+p,{...opts,headers:{Authorization:'Bearer '+TOKEN,'Content-Type':'application/json','User-Agent':'Untamed Merch-app',...(opts.headers||{})}});
  const t=await r.text();let j;try{j=JSON.parse(t)}catch(e){j={raw:t}}
  if(!r.ok)throw new Error('Printify '+r.status+': '+JSON.stringify(j).slice(0,300));
  return j;
}
let shopCache=null,shopsCache=null;
async function getShops(){
  if(shopsCache)return shopsCache;
  const shops=await pf('/shops.json');
  shopsCache=Array.isArray(shops)?shops:(shops.data||[]);
  return shopsCache;
}
async function getShop(){
  if(shopCache)return shopCache;
  const list=await getShops();
  const named=list.filter(s=>String(s.title||'').toLowerCase().includes(SHOP_MATCH));
  /* Prefer the Pop-Up store over an Etsy shop with a similar name —
     the Pop-Up store is the one with the full product count. */
  shopCache=list.find(s=>String(s.id)===SHOP_ID)
    ||named.find(s=>!/etsy/i.test(String(s.title||'')+' '+String(s.sales_channel||'')))
    ||named[0]||list[0];
  if(!shopCache)throw new Error('No Printify shop found for this token');
  return shopCache;
}
function mapProduct(p){
  const vars=(p.variants||[]).filter(v=>v.is_enabled!==false);
  const prices=vars.map(v=>v.price).filter(x=>typeof x==='number');
  const img=(p.images||[]).find(i=>i.is_default)||(p.images||[])[0];
  return{id:p.id,name:p.title,dept:catOf(p.title+' '+((p.tags||[]).join(' '))),
    price:prices.length?money(Math.min(...prices)):'',priceCents:prices.length?Math.min(...prices):null,
    url:STORE_URL,image:img?img.src:'',desc:String(p.description||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,300),
    variants:vars.map(v=>({id:v.id,title:v.title,price:money(v.price),priceCents:v.price}))};
}
const MOCK_PRODUCTS=[
 {id:'mock1',name:'Mock Basketball Shorts',dept:catOf('Mock Basketball Shorts'),price:'$39.00',priceCents:3900,url:STORE_URL,image:'',desc:'Mock',variants:[{id:1,title:'M',price:'$39.00',priceCents:3900}]},
 {id:'mock2',name:'Mock Fleece Hoodie',dept:catOf('Mock Fleece Hoodie'),price:'$37.58',priceCents:3758,url:STORE_URL,image:'',desc:'Mock',variants:[{id:2,title:'L',price:'$37.58',priceCents:3758}]},
 {id:'mock3',name:'Mock Heavy Cotton Tee',dept:catOf('Mock Heavy Cotton Tee'),price:'$20.51',priceCents:2051,url:STORE_URL,image:'',desc:'Mock',variants:[{id:3,title:'M',price:'$20.51',priceCents:2051}]}];
function send(res,code,obj){const b=JSON.stringify(obj);res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(b)}
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon','.md':'text/plain'};

/* ===== Seamless in-app checkout: Stripe collects payment in-app,
   Printify fulfills via API behind the scenes. SAFETY GATE:
   ENABLE_LIVE_ORDERS must be exactly "true" AND key sk_live_ before
   any real Printify order is created/sent to production. Test keys
   and gate-off always hold as paid_test_hold. ===== */
const crypto=require('crypto');
let STRIPE_KEY=(process.env.STRIPE_SECRET_KEY||'').trim();
const STRIPE_WEBHOOK_SECRET=(process.env.STRIPE_WEBHOOK_SECRET||'').trim();
let LIVE_ORDERS=String(process.env.ENABLE_LIVE_ORDERS||'').toLowerCase()==='true';
const STRIPE_API=(process.env.STRIPE_API_BASE||'https://api.stripe.com').replace(/\/$/,'');
const ORDERS_FILE=path.join(ROOT,'.orders.json');
function loadOrders(){try{return JSON.parse(fs.readFileSync(ORDERS_FILE,'utf8'))}catch(e){return{}}}
function saveOrders(o){fs.writeFileSync(ORDERS_FILE,JSON.stringify(o,null,1))}
function readRaw(req){return new Promise((res,rej)=>{let b='';req.on('data',c=>b+=c);req.on('end',()=>res(b));req.on('error',rej)})}
function formEncode(obj,prefix,out){out=out||[];for(const k of Object.keys(obj)){const v=obj[k];if(v===undefined||v===null)continue;
  const key=prefix?prefix+'['+k+']':k;
  if(Array.isArray(v))v.forEach((item,i)=>{if(item&&typeof item==='object')formEncode(item,key+'['+i+']',out);else out.push(encodeURIComponent(key+'['+i+']')+'='+encodeURIComponent(item))});
  else if(typeof v==='object')formEncode(v,key,out);
  else out.push(encodeURIComponent(key)+'='+encodeURIComponent(v));}return out.join('&')}
async function stripe(p,opts={}){const r=await fetch(STRIPE_API+p,{method:opts.method||'GET',
  headers:{Authorization:'Bearer '+STRIPE_KEY,'Content-Type':'application/x-www-form-urlencoded'},
  body:opts.data?formEncode(opts.data):undefined});
  const t=await r.text();let j;try{j=JSON.parse(t)}catch(e){j={raw:t}}
  if(!r.ok)throw new Error('Stripe '+r.status+': '+JSON.stringify(j).slice(0,300));return j}
async function fetchAllRawProducts(shop){let products=[],page=1;
  while(page<=20){const d=await pf(`/shops/${shop.id}/products.json?limit=50&page=${page}`);
    const rows=d.data||d;if(!rows.length)break;products.push(...rows);
    if(rows.length<50)break;page++;}return products}
function variantLabel(p,v){const parts=[v.title||''];
  (p.options||[]).forEach(o=>{(o.values||[]).forEach(val=>{if((v.options||[]).includes(val.id))parts.push(val.title)})});
  return parts.join(' / ')}
function resolveItem(products,item){
  const want=String(item.name||'').trim().toLowerCase();
  const p=products.find(x=>String(x.title||'').trim().toLowerCase()===want);
  if(!p)return null;
  const vars=(p.variants||[]).filter(v=>v.is_enabled!==false);
  if(!vars.length)return null;
  const size=String(item.size||'').trim().toLowerCase(),color=String(item.color||'').trim().toLowerCase();
  let v=null;
  if(size||color){v=vars.find(x=>{const l=variantLabel(p,x).toLowerCase();
    const toks=l.split(/[^a-z0-9]+/).filter(Boolean);
    const sizeOk=!size||toks.includes(size)||(size.length>2&&l.includes(size));
    const colorOk=!color||l.includes(color);
    return sizeOk&&colorOk});}
  if(!v&&(size||color))return null; /* never guess a different size/color silently */
  if(!v)v=vars[0];
  return{product_id:p.id,variant_id:v.id,variant_title:variantLabel(p,v),name:p.title,
    qty:Math.max(1,parseInt(item.qty||item.quantity||1,10)||1)}}
function addressTo(c){return{first_name:c.firstName||'',last_name:c.lastName||'',email:c.email||'',
  phone:c.phone||'',country:(c.country||'US').toUpperCase(),region:c.region||'',
  address1:c.address1||'',address2:c.address2||'',city:c.city||'',zip:c.zip||''}}
async function processPaidSession(session){
  const orders=loadOrders();const rec=orders[session.id];
  if(!rec)return{status:'unknown_session'};
  if(rec.status==='order_placed'||rec.status==='paid_test_hold')
    return{status:rec.status,order_ref:rec.order_ref,printify_order_id:rec.printify_order_id||null,idempotent:true};
  const gateOpen=LIVE_ORDERS&&STRIPE_KEY.startsWith('sk_live_');
  if(!gateOpen){rec.status='paid_test_hold';rec.paid_at=new Date().toISOString();saveOrders(orders);
    return{status:'paid_test_hold',order_ref:rec.order_ref,
      note:'Payment received. Test hold: no Printify order sent (ENABLE_LIVE_ORDERS off or test key).'};}
  const shop=await getShop();
  const order=await pf(`/shops/${shop.id}/orders.json`,{method:'POST',body:JSON.stringify({
    external_id:rec.order_ref,label:rec.order_ref,
    line_items:rec.resolved.map(i=>({product_id:i.product_id,variant_id:i.variant_id,quantity:i.qty})),
    shipping_method:1,send_shipping_notification:true,address_to:addressTo(rec.customer)})});
  await pf(`/shops/${shop.id}/orders/${order.id}/send_to_production.json`,{method:'POST',body:'{}'});
  rec.status='order_placed';rec.printify_order_id=order.id;rec.paid_at=new Date().toISOString();saveOrders(orders);
  return{status:'order_placed',order_ref:rec.order_ref,printify_order_id:order.id};
}


/* ===== SETUP PAGE: paste keys in boxes, app writes .env itself =====
   Localhost only. Never shows saved key values. ===== */
function envTemplate(){return '# Keys live ONLY in this file on your PC. Never share, never GitHub.\nPRINTIFY_API_TOKEN=\nSTRIPE_SECRET_KEY=\nSTRIPE_WEBHOOK_SECRET=\nENABLE_LIVE_ORDERS=false\n';}
function ensureEnv(){fs.mkdirSync(PERSIST_DIR,{recursive:true});const f=PERSIST_ENV;if(!fs.existsSync(f))fs.writeFileSync(f,envTemplate(),{mode:0o600});return f;}
function writeEnv(updates){const f=ensureEnv();let lines=fs.readFileSync(f,'utf8').split(/\r?\n/);
  for(const k of Object.keys(updates)){const v=String(updates[k]).trim();if(!v)continue;
    const i=lines.findIndex(l=>new RegExp('^\\s*'+k+'\\s*=').test(l));
    if(i>=0)lines[i]=k+'='+v;else lines.push(k+'='+v);}
  fs.writeFileSync(f,lines.join('\n'));}
function isLocal(req){const a=req.socket.remoteAddress||'';return a==='127.0.0.1'||a==='::1'||a==='::ffff:127.0.0.1';}
function setupPage(){return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Store Setup — paste your keys</title>
<style>body{font-family:system-ui;background:#111;color:#fff;max-width:640px;margin:24px auto;padding:16px}label{display:block;margin:18px 0 6px;font-weight:700}input{width:100%;padding:12px;border-radius:10px;border:1px solid #444;background:#1c1c1c;color:#fff;box-sizing:border-box}button{margin-top:22px;width:100%;padding:16px;font-size:18px;font-weight:800;border:0;border-radius:12px;background:#f97316;color:#fff;cursor:pointer}.ok{color:#4ade80}.no{color:#fbbf24}small{color:#bbb}</style></head><body>
<h1>🔑 Store Setup</h1><p>Paste each key in its box and hit Save. The app writes the file itself — you never edit anything by hand. Keys are saved OUTSIDE the app folder, so every future version finds them automatically. Keys stay on this PC only.</p>
<p>Printify token: <b class="${TOKEN?'ok':'no'}">${TOKEN?'saved ✅':'not saved yet'}</b><br>Stripe key: <b class="${STRIPE_KEY?'ok':'no'}">${STRIPE_KEY?(STRIPE_KEY.startsWith('sk_live_')?'LIVE saved ✅':'TEST saved ✅'):'not saved yet'}</b><br>Live orders: <b>${LIVE_ORDERS?'ON':'OFF (safe)'}</b></p>
<label>Printify API token <small>(printify.com → profile → Connections/API → Generate)</small></label><input id="pf" type="password" placeholder="Paste Printify token here">
<label>Stripe secret key <small>(Stripe → Developers → API keys; test key starts sk_test_)</small></label><input id="st" type="password" placeholder="Paste Stripe key here">
<label><input id="live" type="checkbox" style="width:auto" ${LIVE_ORDERS?'checked':''}> Live orders ON <small>(only with a live Stripe key, when you say go)</small></label>
<button onclick="save()">💾 Save keys</button><p id="msg"></p>
<script>async function save(){const body={PRINTIFY_API_TOKEN:document.getElementById('pf').value,STRIPE_SECRET_KEY:document.getElementById('st').value,ENABLE_LIVE_ORDERS:document.getElementById('live').checked?'true':'false'};
const r=await fetch('/api/setup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json();
document.getElementById('msg').textContent=j.ok?'✅ Saved! Restart the store (Ctrl+C, then node server.js) and you are set.':'❌ '+j.error;}</script></body></html>`;}

const server=http.createServer(async(req,res)=>{
  const u=new URL(req.url,'http://localhost');
  try{
    if(u.pathname==='/api/health')return send(res,200,{ok:true,app:'Untamed Merch',mock:MOCK,tokenConfigured:!!TOKEN,shopMatch:SHOP_MATCH,stripeConfigured:!!STRIPE_KEY,liveOrdersEnabled:LIVE_ORDERS&&STRIPE_KEY.startsWith('sk_live_')});
    if(u.pathname==='/setup'){if(!isLocal(req)){res.writeHead(403);return res.end('Setup is localhost only')}
      res.writeHead(200,{'Content-Type':'text/html'});return res.end(setupPage());}
    if(u.pathname==='/api/setup'&&req.method==='POST'){if(!isLocal(req))return send(res,403,{error:'Setup is localhost only'});
      const body=JSON.parse(await readRaw(req)||'{}');const upd={};
      if(body.PRINTIFY_API_TOKEN)upd.PRINTIFY_API_TOKEN=body.PRINTIFY_API_TOKEN;
      if(body.STRIPE_SECRET_KEY)upd.STRIPE_SECRET_KEY=body.STRIPE_SECRET_KEY;
      upd.ENABLE_LIVE_ORDERS=body.ENABLE_LIVE_ORDERS==='true'?'true':'false';
      writeEnv(upd);
      if(upd.PRINTIFY_API_TOKEN)TOKEN=upd.PRINTIFY_API_TOKEN.trim();
      if(upd.STRIPE_SECRET_KEY)STRIPE_KEY=upd.STRIPE_SECRET_KEY.trim();
      LIVE_ORDERS=upd.ENABLE_LIVE_ORDERS==='true';
      return send(res,200,{ok:true,tokenConfigured:!!TOKEN,stripeConfigured:!!STRIPE_KEY,liveOrders:LIVE_ORDERS});}
    if(u.pathname==='/api/shops'){
      if(!TOKEN)return send(res,503,{error:'PRINTIFY_API_TOKEN not set in .env'});
      const list=await getShops();const picked=await getShop();
      return send(res,200,{picked:{id:picked.id,title:picked.title},
        shops:list.map(s=>({id:s.id,title:s.title,sales_channel:s.sales_channel||null}))});
    }
    if(u.pathname==='/api/catalog'){
      if(MOCK)return send(res,200,{source:'mock',shop:{id:'mock',title:'Mock Shop'},products:MOCK_PRODUCTS});
      if(!TOKEN)return send(res,503,{error:'PRINTIFY_API_TOKEN not set in .env',fallback:'catalog.js'});
      const shop=await getShop();let products=[],page=1;
      while(page<=20){const d=await pf(`/shops/${shop.id}/products.json?limit=50&page=${page}`);
        const rows=d.data||d;if(!rows.length)break;products.push(...rows.map(mapProduct));
        if(rows.length<50)break;page++;}
      const deptCounts={};products.forEach(p=>{deptCounts[p.dept]=(deptCounts[p.dept]||0)+1});
      return send(res,200,{source:'printify-api',shop:{id:shop.id,title:shop.title},count:products.length,deptCounts,products});
    }
    if(u.pathname==='/api/order/calculate'||u.pathname==='/api/order'){
      let body='';for await(const c of req)body+=c;
      const input=JSON.parse(body||'{}');
      const items=input.items||input.line_items||[];
      if(!items.length)return send(res,400,{error:'items[] required: {product_id,variant_id,quantity}'});
      if(MOCK){const sub=items.reduce((s,i)=>s+(i.priceCents||0)*(i.quantity||1),0);
        return send(res,200,{source:'mock',draft:true,subtotalCents:sub,shippingCents:499,totalCents:sub+499,note:'Draft calculation only — no order created.'});}
      if(!TOKEN)return send(res,503,{error:'PRINTIFY_API_TOKEN not set in .env',fallback:'catalog.js'});
      const shop=await getShop();
      const calc=await pf(`/shops/${shop.id}/orders/calculate.json`,{method:'POST',body:JSON.stringify({
        line_items:items.map(i=>({product_id:i.product_id,variant_id:i.variant_id,quantity:i.quantity||1})),
        address_to:input.address_to||{first_name:'Test',last_name:'Buyer',email:'test@example.com',phone:'',country:'US',region:'TX',address1:'123 Main St',city:'Fort Worth',zip:'76101'}})});
      return send(res,200,{source:'printify-api',draft:true,calculation:calc,note:'Draft calculation only — no order created or sent to production.'});
    }

    if(u.pathname==='/api/checkout/create'&&req.method==='POST'){
      if(!STRIPE_KEY)return send(res,503,{error:'stripe_not_configured',
        message:'In-app payment is not switched on yet — use the Printify checklist below.'});
      if(!TOKEN)return send(res,503,{error:'printify_not_configured',
        message:'Printify token not set in .env — use the Printify checklist below.'});
      const input=JSON.parse((await readRaw(req))||'{}');
      const items=input.items||[],c=input.customer||{};
      if(!items.length)return send(res,400,{error:'cart_empty'});
      for(const f of['firstName','lastName','email','address1','city','region','zip'])
        if(!String(c[f]||'').trim())return send(res,400,{error:'missing_field',field:f});
      const shop=await getShop();const products=await fetchAllRawProducts(shop);
      const resolved=[],unresolved=[];
      for(const item of items){const r=resolveItem(products,item);
        if(r)resolved.push({...r,priceCents:Math.round(parseFloat(String(item.price).replace(/[^0-9.]/g,''))*100),
          size:item.size||'',color:item.color||''});
        else unresolved.push(item.name);}
      if(unresolved.length)return send(res,422,{error:'unresolved_items',unresolved,
        message:'These items are not live on Printify yet, so in-app checkout cannot order them: '+unresolved.join(', ')});
      if(resolved.some(i=>!(i.priceCents>0)))return send(res,422,{error:'bad_price'});
      const calc=await pf(`/shops/${shop.id}/orders/calculate.json`,{method:'POST',body:JSON.stringify({
        line_items:resolved.map(i=>({product_id:i.product_id,variant_id:i.variant_id,quantity:i.qty})),
        address_to:addressTo(c)})});
      const shippingCents=calc.total_shipping!=null?calc.total_shipping:(calc.shipping!=null?calc.shipping:0);
      const order_ref='BH-'+Date.now().toString(36).toUpperCase()+'-'+crypto.randomBytes(3).toString('hex').toUpperCase();
      const origin=req.headers.origin||('http://localhost:'+PORT);
      const line_items=resolved.map(i=>({quantity:i.qty,price_data:{currency:'usd',unit_amount:i.priceCents,
        product_data:{name:i.name+(i.variant_title?' ('+i.variant_title+')':'')}}}));
      if(shippingCents>0)line_items.push({quantity:1,price_data:{currency:'usd',unit_amount:shippingCents,
        product_data:{name:'Shipping'}}});
      const session=await stripe('/v1/checkout/sessions',{method:'POST',data:{mode:'payment',
        customer_email:c.email,success_url:origin+'/?checkout=success&session_id={CHECKOUT_SESSION_ID}',
        cancel_url:origin+'/?checkout=cancel',line_items,metadata:{order_ref}}});
      const orders=loadOrders();
      orders[session.id]={order_ref,status:'pending_payment',resolved,customer:c,shippingCents,
        totalCents:resolved.reduce((s,i)=>s+i.priceCents*i.qty,0)+shippingCents,
        created_at:new Date().toISOString()};
      saveOrders(orders);
      return send(res,200,{url:session.url,order_ref,shippingCents,
        resolution:resolved.map(i=>({name:i.name,variant:i.variant_title}))});
    }
    if(u.pathname==='/api/checkout/verify'){
      if(!STRIPE_KEY)return send(res,503,{error:'stripe_not_configured'});
      const sid=u.searchParams.get('session_id')||'';
      const session=await stripe('/v1/checkout/sessions/'+encodeURIComponent(sid));
      if(session.payment_status!=='paid')return send(res,200,{status:'unpaid',payment_status:session.payment_status});
      return send(res,200,await processPaidSession(session));
    }
    if(u.pathname==='/api/checkout/webhook'&&req.method==='POST'){
      const raw=await readRaw(req);
      if(STRIPE_WEBHOOK_SECRET){
        const sig=String(req.headers['stripe-signature']||'');
        const parts={};sig.split(',').forEach(kv=>{const i=kv.indexOf('=');parts[kv.slice(0,i)]=kv.slice(i+1)});
        const expected=crypto.createHmac('sha256',STRIPE_WEBHOOK_SECRET)
          .update((parts.t||'')+'.'+raw).digest('hex');
        const a=Buffer.from(expected),b=Buffer.from(parts.v1||'');
        if(a.length!==b.length||!crypto.timingSafeEqual(a,b))
          return send(res,400,{error:'bad_signature'});
      }
      const event=JSON.parse(raw||'{}');
      if(event.type==='checkout.session.completed'&&event.data&&event.data.object)
        await processPaidSession(event.data.object);
      return send(res,200,{received:true});
    }
    if(u.pathname.startsWith('/api/'))return send(res,404,{error:'unknown endpoint'});
    // static app files (never serve .env)
    let f=u.pathname==='/'?'/index.html':u.pathname;
    if(f.includes('.env')||f.includes('.orders.json')){res.writeHead(403);return res.end('Forbidden')}
    const fp=path.normalize(path.join(ROOT,f));
    if(!fp.startsWith(ROOT)){res.writeHead(403);return res.end('Forbidden')}
    fs.readFile(fp,(e,data)=>{if(e){res.writeHead(404);return res.end('Not found')}
      res.writeHead(200,{'Content-Type':MIME[path.extname(fp)]||'application/octet-stream'});res.end(data)});
  }catch(e){send(res,502,{error:String(e.message||e),fallback:'catalog.js'})}
});
ensureEnv();
if(require.main===module)server.listen(PORT,()=>{
  console.log('\n==============================================');
  console.log(' 🦁  Untamed Merch  🦁');
  console.log(' ▶ STARTED — open:  http://localhost:'+PORT);
  console.log('    (Ctrl+click the link above)');
  console.log(' Printify API: '+(MOCK?'MOCK mode':TOKEN?'token found in .env ✅':'NO token yet — app uses catalog.js fallback'));
  console.log(' Stripe: '+(STRIPE_KEY?(STRIPE_KEY.startsWith('sk_live_')?'LIVE key':'TEST key'):'not set yet — in-app pay off, checklist works')+' · Live orders: '+(LIVE_ORDERS?'ON':'OFF (safe hold)'));
  console.log(' 🔑 SETUP (paste keys, no file editing): http://localhost:'+PORT+'/setup');
  console.log(' ⏹ STOP: press Ctrl+C');
  console.log('==============================================\n');
});
module.exports={catOf,mapProduct,server};

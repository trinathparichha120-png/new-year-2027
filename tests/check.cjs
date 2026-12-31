const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const dir=path.resolve(__dirname,'..');
const src=file=>fs.readFileSync(path.join(dir,file),'utf8');
global.window=global;
global.location=new URL('https://example.github.io/happy-new-year/?name=secret#old');
require(path.join(dir,'wishes.js'));
require(path.join(dir,'card.js'));
let n=0;
const all=[];
for(const [lang,groups] of Object.entries(WISHES)) {
  assert.equal(Object.keys(groups).length,6);
  for(const [recipient,options] of Object.entries(groups)) {
    for (const message of options) {
      assert(message.length<=240);
      const card={lang,from:'Riya ✨',to:'ଦାସ ସାର୍',message};
      const url=new URL(WishCard.link(card));
      assert(url.href.startsWith("https://example.github.io/happy-new-year/#w="));
      assert(url.href.length<140);
      assert.deepEqual(WishCard.read(url.hash),card);
      if(["teacher","elder"].includes(recipient) && lang!=="en") {
        const formal={...card,formal:true};
        const recovered=WishCard.read(new URL(WishCard.link(formal)).hash);
        assert.deepEqual(recovered,formal);
        assert(WishCard.labels(recovered).to.startsWith(lang==="or"?"ଆଦରଣୀୟ ":"आदरणीय "));
      }
      const raw=new URL("https://wa.me/?text="+encodeURIComponent("Happy New Year!\n"+url.href));
      const opened=new URL(raw.searchParams.get('text').split('\n')[1]);
      assert.deepEqual(WishCard.read(opened.hash),card);
      const old=Buffer.from(JSON.stringify([1,lang,card.from,card.to,message])).toString("base64url");
      assert.deepEqual(WishCard.read('#w='+old),card);
      all.push(url.href);
      n++;
    }
  }
}
assert.equal(new Set(all).size,n);
console.log('Preset, WhatsApp and legacy URL cases passed for',n,'distinct wishes');
for(const message of ["Hello # and & ? = % <3\nHappy 2027!", "नया साल मुबारक हो 🎉", "ହସଖୁସିରେ ଦିନ କଟୁ।", "🧡".repeat(120),"ଳ".repeat(240),"'".repeat(239)+"!"]) {
  const card={from:"ଅ".repeat(36),to:"ର".repeat(36),lang:'or',message};
  const url=new URL(WishCard.link(card));
  assert(url.href.length<1600);
  assert.deepEqual(WishCard.read(url.hash),card);
}
for (const invalid of ["#w=!!!","#w=","#w=abcd","#w="+"A".repeat(2000),...[[],[1,"xx","a","b","test"],[1,"en",{},3,null],[2,"hi","a","b",42],[1,"hi","a","b","t".repeat(241)]].map(x=>"#w="+Buffer.from(JSON.stringify(x)).toString("base64url"))])assert.throws(()=>WishCard.read(invalid));
assert.equal(WishCard.read(''),null);
assert.equal(WishCard.link({lang:"en",to:"",from:"R",message:"hi"},"file:///test"),"");
console.log('Unicode, long text, malformed URL and local file checks passed');
function tracker({id='G-ABCDE12345',decision,blocked=false}={}) {
  const stub={}, loads=[];
  const get=id=>stub[id]??={hidden:true,showModal(){},close(){}};
  const loc=new URL("https://example.github.io/greeting/?utm_source=whatsapp&name=secret#w=personal");
  const ctx={URL,URLSearchParams,location:loc,navigator:{globalPrivacyControl:blocked},document:{getElementById:get,referrer:"https://external.com/secret?id=private",head:{append:s=>loads.push(s)},createElement:()=>({})},localStorage:{getItem:()=>decision,setItem:(k,v)=>decision=v},WISHLOOP:{measurementId:id}};
  ctx.window=ctx;
  vm.runInNewContext(src('analytics.js'),ctx);
  ctx.WishStats.start(true);
  return {stub,ctx,loads};
}
assert.equal(tracker({id:''}).loads.length,0);
assert.equal(tracker({blocked:true,decision:"allow"}).loads.length,0);
assert.equal(tracker({decision:"allow"}).loads.length,1);
assert.equal(tracker({decision:"deny"}).loads.length,0);
const {stub,ctx,loads}=tracker();
assert.equal(loads.length,0);
ctx.WishStats.event("copy_link");
assert.equal(ctx.dataLayer,undefined);
stub.accept.onclick();
ctx.WishStats.event("copy_link");
ctx.WishStats.event("secret");
assert.equal(loads.length,1);
const batch=JSON.stringify(ctx.dataLayer);
assert(!/private|secret|personal"|#w=/.test(batch));
assert(batch.includes('utm_source=whatsapp') && batch.includes('copy_link') && batch.includes('wish_open'));
assert.equal(ctx.dataLayer.filter(a=>a[1]==='page_view').length,1);
stub.deny.onclick();
assert.equal(ctx["ga-disable-G-ABCDE12345"],true);
const oldSize=ctx.dataLayer.length;
ctx.WishStats.event("save_image");assert.equal(ctx.dataLayer.length,oldSize);
console.log('GA4 stub checks passed for opt-in, opt-out, disabled state, URL and event filtering');
const ids=Array.from(src('index.html').matchAll(/\bid="([^"]+)"/g),m=>m[1]);
assert(new Set(ids).size===ids.length);
for(const m of src("app.js").matchAll(/\$\("([^"]+)"\)/g))assert(ids.includes(m[1]),m[1]);
for (const m of src('index.html').matchAll(/(?:href|src|srcset|content)="([^"]+\.(?:webp|jpg|css|js|svg|mp3))"/g)) {
  assert(fs.existsSync(path.join(dir,m[1])),m[1]);
}
assert(!src('index.html').includes("Test phone widths"));
for(const m of src("style.css").matchAll(/url\("(assets\/fonts\/[^"]+)"\)/g))assert(fs.existsSync(path.join(dir,m[1])),m[1]);
console.log("HTML IDs and asset references passed");

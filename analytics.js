// Optional GA4. No cookies or tag requests before opt-in. Keep Enhanced
// Measurement OFF in Google Analytics for this site. See README.md.
window.WishStats = (() => {
  const id=String(window.WISHLOOP?.measurementId||"").trim();
  const noop=()=>{};
  if(!/^G-[A-Z\d]{5,20}$/.test(id) || location.protocol!=="https:" ||
      navigator.globalPrivacyControl || navigator.doNotTrack==="1") return {start:noop,event:noop};
  const key="wishloop:analytics:"+location.pathname;
  const byId=id=>document.getElementById(id);
  // Share buttons use only fixed campaign values. Never forward arbitrary query data.
  const campaign="utm_source=whatsapp&utm_medium=social&utm_campaign=new_year_2027";
  const viaWhatsApp=new URLSearchParams(location.search).get("utm_source")==="whatsapp";
  const safeLocation=location.origin+location.pathname+(viaWhatsApp?"?"+campaign:"");
  const safeReferrer=(()=>{try{return new URL(document.referrer).origin+"/"}catch{return ""}})();
  let active=false, shared=false;
  const options={page_location:safeLocation,page_title:"Happy New Year 2027",page_referrer:safeReferrer};
  function tag(){window.dataLayer.push(arguments)}
  function event(name) {
    if(active && ["wish_open","wish_created","copy_link","whatsapp_click","share_sheet","save_image","sound_on"].includes(name))
      tag("event",name,{...options});
  }
  function enable() {
    if(active) return;
    active=true;
    window["ga-disable-"+id]=false;
    window.dataLayer=window.dataLayer||[];
    tag("consent","default",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
    tag("js",new Date());
    tag("config",id,{...options,send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});
    tag("event","page_view",{...options});
    if(shared) event("wish_open");
    const script=document.createElement("script");
    script.async=true;
    script.referrerPolicy="no-referrer";
    script.src="https://www.googletagmanager.com/gtag/js?id="+id;
    document.head.append(script);
  }
  function choose(allowed) {
    byId("consent").hidden=true;
    byId("privacyModal").close();
    try { localStorage.setItem(key,allowed?"allow":"deny") } catch {}
    if(allowed) enable();
    else if(active) {
      window["ga-disable-"+id]=true;
      active=false;
      tag("consent","update",{analytics_storage:"denied"});
    }
  }
  function start(received) {
    shared=received;
    byId("privacy").hidden=false;
    byId("privacy").onclick=byId("details").onclick=()=>byId("privacyModal").showModal();
    byId("skip").onclick=byId("deny").onclick=()=>choose(false);
    byId("accept").onclick=byId("allow").onclick=()=>choose(true);
    let decision;
    try { decision=localStorage.getItem(key) } catch {}
    if(decision==="allow") enable();
    else if(decision!=="deny") byId("consent").hidden=false;
  }
  return {start,event,campaign};
})();

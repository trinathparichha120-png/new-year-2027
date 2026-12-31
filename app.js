(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const sky=createSky($("sky"));
  const editor=$("maker"), sharing=$("share");
  const music=$("music"), boom=$("boom");
  let incoming=null, draft=null, sharingUrl="", toastTimer;
  let sound=false, lastPop=-2000;
  let suggestion=0, suggestedText="", customText="", freshDraft=true;
  const notify=text=>{
    $("notice").textContent=text;
    $("notice").hidden=false;
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>$("notice").hidden=true,3700);
  };
  const refocus=id=>$(id).focus({preventScroll:true});
  function overlay() { sky.rest(!!document.querySelector("dialog[open]")) }
  for(const dialog of document.querySelectorAll("dialog")) {
    dialog.addEventListener("close",overlay);
    dialog.querySelector("[data-close]").onclick=()=>dialog.close();
    dialog.addEventListener("click",e=>{
      if(e.target!==dialog) return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close();
    });
  }
  function show(dialog) { dialog.showModal(); dialog.scrollTop=0; overlay() }
  function motion(paused) {
    sky.pause(paused);
    document.body.classList.toggle("still",paused);
    const name=paused?"Play animation":"Pause animation";
    $("motion").setAttribute("aria-label",name);
    $("motion").title=name;
    $("motion").querySelector("use").setAttribute("href",paused?"#play":"#pause");
    $("launch").querySelector("span").textContent=paused?"Play fireworks":"Tap anywhere for fireworks";
  }
  motion(sky.paused);
  $("motion").onclick=()=>motion(!sky.paused);
  const preference=matchMedia("(prefers-reduced-motion: reduce)");
  preference.addEventListener?.("change",e=>motion(e.matches));
  function soundToggle(on) {
    sound=on;
    $("sound").setAttribute("aria-pressed",String(on));
    $("soundLabel").textContent=on?"Sound on":"Sound off";
    if(on) {
      music.volume=.66;
      music.play().then(()=>WishStats.event("sound_on")).catch(()=>{
        if(sound&&!document.hidden) {
          soundToggle(false);
          notify("Couldn’t play audio. Check your connection and try again.");
        }
      });
    } else { music.pause(); boom.pause() }
  }
  $("sound").onclick=()=>soundToggle(!sound);
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden) { music.pause();boom.pause() }
    else if(sound) music.play().catch(()=>soundToggle(false));
  });
  function celebrate(x,y) {
    if(sky.paused) return;
    sky.fire(x,y,true);
    if(sound && performance.now()-lastPop>920) {
      lastPop=performance.now();
      boom.volume=.63;
      boom.currentTime=0;
      boom.play().catch(()=>{});
    }
  }
  $("launch").onclick=()=>{
    if(sky.paused) motion(false);
    celebrate(innerWidth*.23,innerHeight*.22);
    sky.fire(innerWidth*.8,innerHeight*.24,true);
  };
  document.addEventListener("click",e=>{
    if(e.target.closest("button,a,dialog,aside,input,textarea,select,label") || window.getSelection()?.toString()) return;
    celebrate(e.clientX,e.clientY);
  });

  const original=$("message").cloneNode(true);
  function render(card, preview=false) {
    const root=document.body;
    root.classList.toggle("personal",!!card);
    root.classList.toggle("long",!!card && (card.message.length>142 || card.message.includes("\n") || (card.from.length+card.to.length)>40));
    root.classList.toggle("fresh",!!card);
    if(card) {
      const name=WishCard.labels(card);
      $("dedication").textContent=name.to;
      $("signature").textContent=name.from;
      $("message").textContent=card.message;
      $("textBlock").lang=card.lang;
    } else {
      $("message").replaceWith(original.cloneNode(true));
      $("textBlock").lang="en";
    }
    $("dedication").hidden=!card?.to;
    $("signature").hidden=!card;
    $("create").querySelector("span").textContent=card?"Create your own wish":"Create a wish";
    $("create").hidden=preview;
    $("previewActions").hidden=$("exitPreview").hidden=!preview;
    requestAnimationFrame(fit);
    window.scrollTo(0,0);
  }
  function fit() {
    const block=$("textBlock").getBoundingClientRect();
    document.body.classList.toggle("tall",block.bottom+scrollY>innerHeight*.715);
  }
  addEventListener("resize",fit);
  document.fonts?.ready.then(fit);
  function openLink() {
    editor.close();sharing.close();
    draft=incoming=null;
    try { incoming=WishCard.read(location.hash) }
    catch { notify("This wish link looks incomplete. Ask the sender for the full link.") }
    render(incoming);
    if(incoming && !sky.paused) {
      sky.fire(innerWidth*.18,innerHeight*.22);
      sky.fire(innerWidth*.84,innerHeight*.27);
    }
  }
  openLink();
  WishStats.start(!!incoming);
  addEventListener("hashchange",()=>{
    openLink();
    freshDraft=true;
    if(incoming) WishStats.event("wish_open");
  });

  function count() {
    $("count").textContent=$("wish").value.length+" / 240";
    $("wish").setCustomValidity("");
  }
  function suggest(step=0,keep=false) {
    const lang=$("language").value;
    const list=WISHES[lang][$("relation").value];
    const edited=$("wish").value!==suggestedText && $("wish").value.trim();
    $("wish").lang=lang;
    if(keep && edited) {
      $("suggestHint").textContent="Your edit is kept. Tap Another wish to replace it.";
      return;
    }
    if(edited) customText=$("wish").value;
    suggestion=(step?suggestion+step:0)%list.length;
    suggestedText=list[suggestion];
    $("wish").value=suggestedText;
    $("suggestHint").replaceChildren();
    if(customText) {
      const restore=document.createElement("button");
      restore.type="button";restore.textContent="Restore my message";restore.style.color="var(--gold)";
      restore.onclick=()=>{
        $("wish").value=customText;customText="";
        $("suggestHint").replaceChildren();
        count();
      };
      $("suggestHint").append(restore);
    }
    count();
  }
  $("wish").oninput=count;
  $("from").oninput=()=>$("from").setCustomValidity("");
  $("language").onchange=$("relation").onchange=()=>suggest(0,true);
  $("suggest").onclick=()=>suggest(1);
  function openEditor(reset=false) {
    if(freshDraft || reset) {
      const sender=reset?$("from").value:"";
      const lang=reset?$("language").value:incoming?.lang||"en";
      $("compose").reset();
      $("from").value=sender;
      $("language").value=lang;
      $("from").setCustomValidity("");
      customText=suggestedText="";
      suggest();
      freshDraft=false;
    }
    show(editor);
    if(matchMedia("(pointer: coarse)").matches) { editor.querySelector(".close").focus({preventScroll:true}) }
    else refocus(reset?"to":"from");
  }
  $("create").onclick=()=>openEditor();
  $("edit").onclick=()=>openEditor();
  $("compose").onsubmit=e=>{
    e.preventDefault();
    const from=WishCard.clean($("from").value,true);
    const to=WishCard.clean($("to").value,true);
    const message=WishCard.clean($("wish").value);
    if(!from || !message) {
      const invalid=!from?$("from"):$("wish");
      invalid.setCustomValidity(!from?"Please enter your name.":"Please write a message.");
      invalid.reportValidity();
      return;
    }
    const updated={lang:$("language").value,from,to,message};
    if(to && updated.lang!=="en" && ["teacher","elder"].includes($("relation").value)) updated.formal=true;
    if(JSON.stringify(updated)!==JSON.stringify(draft)) WishStats.event("wish_created");
    draft=updated;
    editor.close();
    render(draft,true);
    refocus("shareWish");
    if(!sky.paused) sky.fire(innerWidth*.82,innerHeight*.22);
  };
  $("exitPreview").onclick=()=>{
    render(incoming);
    refocus("create");
  };
  function shareStatus(text) {
    $("shareStatus").textContent=text;
    $("shareStatus").hidden=!text;
  }
  $("shareWish").onclick=()=>{
    sharingUrl=WishCard.link(draft,window.WISHLOOP?.publicUrl);
    $("localNotice").hidden=!!sharingUrl;
    $("shareButtons").hidden=!sharingUrl;
    $("more").hidden=typeof navigator.share!=="function";
    $("manualCopy").hidden=true;
    $("copy").querySelector("span").textContent="Copy link";
    shareStatus("");
    show(sharing);
  };
  const introductions={en:"A New Year wish for you ✨",or:"ଆପଣଙ୍କ ପାଇଁ ନୂଆ ବର୍ଷର ଶୁଭେଚ୍ଛା ✨",hi:"आपके लिए नए साल की शुभकामनाएँ ✨"};
  $("wa").onclick=()=>{
    WishStats.event("whatsapp_click");
    const target=new URL(sharingUrl);
    if(WishStats.campaign) target.search=WishStats.campaign;
    const message=introductions[draft.lang]+"\n"+target.href;
    window.open("https://wa.me/?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");
    shareStatus("If WhatsApp didn’t open, copy the link instead.");
  };
  $("more").onclick=async()=>{
    try {
      await navigator.share({title:"Happy New Year 2027",text:introductions[draft.lang],url:sharingUrl});
      WishStats.event("share_sheet");
    } catch(e) {if(e.name!=="AbortError") shareStatus("Sharing is unavailable here. Copy the link instead.")}
  };
  $("copy").onclick=async()=>{
    try {
      await navigator.clipboard.writeText(sharingUrl);
      $("copy").querySelector("span").textContent="Link copied!";
      shareStatus("Paste the link into any chat.");
      WishStats.event("copy_link");
    } catch {
      $("manualCopy").hidden=false;
      $("linkField").value=sharingUrl;
      $("linkField").select();
      shareStatus("Select and copy the full link above.");
    }
  };
  $("linkField").onclick=()=>$("linkField").select();
  $("download").onclick=async()=>{
    $("download").disabled=true;
    $("download").querySelector("span").textContent="Preparing image…";
    try {
      await WishCard.save(draft);
      WishStats.event("save_image");
      shareStatus("Your portrait card is ready. Check your downloads.");
    } catch {
      shareStatus(location.protocol==="file:"?"To save an image, open the site from GitHub Pages or a local server.":"Couldn’t save this image. Try opening the page in your browser.");
    } finally {
      $("download").disabled=false;
      $("download").querySelector("span").textContent="Save image";
    }
  };
  $("again").onclick=()=>{
    sharing.close();draft=null;render(incoming);
    openEditor(true);
  };
})();

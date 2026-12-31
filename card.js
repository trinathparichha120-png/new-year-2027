// Small, versioned URL fragment. UTF-8 survives copying across languages.
// This encoding is for transport only. Anyone with the link can decode it.
window.WishCard = (() => {
  const tag = "#w=";
  // Preserve these IDs and the order of existing presets for links already sent.
  const groups=["friend","teacher","elder","family","partner","general"];
  const words = {
    en: { to: "For ", from: "From " },
    or: { to: "ପ୍ରିୟ ", from: "ଶୁଭେଚ୍ଛା ସହ " },
    hi: { to: "प्रिय ", from: "शुभकामनाओं सहित, " }
  };
  function clean(value, name=false) {
    let s = value.replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,"").trim();
    return name ? s.replace(/\s+/g," ") : s.replace(/[ \u00a0]+/g," ").replace(/\n{2,}/g,"\n").split(/\n/).map((line,i)=>(i>3?" ":i?"\n":"")+line.trim()).join("");
  }
  function read(hash) {
    if(!hash.startsWith(tag)) return null;
    const token=hash.slice(tag.length);
    if(!/^[a-zA-Z0-9_-]{1,1800}$/.test(token)) throw Error("Invalid link");
    const raw = atob(token.replace(/-/g,"+").replace(/_/g,"/"));
    const data=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(Uint8Array.from(raw,s=>s.charCodeAt(0))));
    if(!Array.isArray(data)||(data.length!==5 && !(data.length===6 && data[5]===true))) throw Error("Invalid wish");
    const [version,lang,from,to,body,formal]=data;
    if(!["en","or","hi"].includes(lang)) throw Error("Invalid language");
    let message=body;
    if(version===2 && Number.isInteger(body) && body>=0 && body<groups.length*10) {
      message=window.WISHES[lang][groups[Math.floor(body/10)]][body%10];
    } else if(version!==1) throw Error("Invalid version");
    if(
       ![from,to,message].every(s=>typeof s==="string") ||
       from.length>36 || to.length>36 || message.length>240 || !clean(from,true) || !clean(message)) throw Error("Invalid fields");
    return {lang,from:clean(from,true),to:clean(to,true),message:clean(message),...(formal?{formal:true}:{})};
  }
  function link({lang,from,to,message,formal},override) {
    let url;
    try { url = new URL(override || location.href) } catch { return "" }
    if(!["https:","http:"].includes(url.protocol) || url.username || url.password) return "";
    url.search = "";
    let fields=[1,lang,from,to,message];
    for(const [i,group] of groups.entries()) {
      const index=window.WISHES[lang][group].indexOf(message);
      if(index>=0 && index<10) { fields=[2,lang,from,to,i*10+index]; break }
    }
    if(formal) fields.push(true);
    const bytes = new TextEncoder().encode(JSON.stringify(fields));
    url.hash = tag + btoa(String.fromCharCode(...bytes)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
    return url.href;
  }
  function labels(card) {
    const respectful={en:"For ",or:"ଆଦରଣୀୟ ",hi:"आदरणीय "};
    const salutation=card.formal ? respectful[card.lang] : words[card.lang].to;
    return {
      to:card.to ? salutation+card.to : "",
      from:words[card.lang].from+card.from
    };
  }
  function wrap(ctx, text, width, lang) {
    const lines=[];
    const segmenter=window.Intl && Intl.Segmenter ? new Intl.Segmenter(lang,{granularity:"grapheme"}) : null;
    for (const paragraph of text.split("\n")) {
      let line="";
      for (const word of paragraph.split(/\s+/)) {
        const next=line ? line+" "+word : word;
        if (ctx.measureText(next).width<=width) { line=next; continue }
        if(line) lines.push(line);
        line=word;
        if(ctx.measureText(line).width>width) {
          line="";
          const pieces=segmenter?Array.from(segmenter.segment(word), p=>p.segment):Array.from(word);
          for(const part of pieces) {
            if(line && ctx.measureText(line+part).width>width) {lines.push(line);line=""}
            line+=part;
          }
        }
      }
      if(line) lines.push(line);
    }
    return lines;
  }
  async function save(card) {
    const background=new Image();
    background.src="assets/art/mobile.webp";
    const title=document.getElementById("titleArt");
    const stack='Lora, Odia, Hindi, Georgia, serif';
    const names=labels(card);
    if(document.fonts) await Promise.allSettled([
      document.fonts.load("bold 50px "+stack,names.to+names.from),
      document.fonts.load("52px "+stack,card.message)
    ]);
    await Promise.all([background.decode(),title.decode()]);
    const canvas=document.createElement("canvas");
    canvas.width=1080;canvas.height=1920;
    const ctx=canvas.getContext("2d");
    ctx.drawImage(background,0,0,1080,1920);
    ctx.globalCompositeOperation="screen";
    ctx.drawImage(title,45,377,990,495);
    ctx.globalCompositeOperation="source-over";
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    let parts,total=0;
    for(let size=54;size>=22;size-=2) {
      total=0;
      parts=[names.to,card.message,names.from].filter(Boolean).map((text,i,all)=>{
        const accent=i===all.length-1 || (i===0 && names.to);
        const font=(accent?"bold ":"")+size+"px "+stack;
        ctx.font=font;
        const lines=wrap(ctx,text,906,card.lang);
        const leading=Math.ceil(size*1.43);
        total+=lines.length*leading+25;
        return {lines,leading,font,accent};
      });
      if(total<=650) break;
    }
    let y=1190-total/2;
    for (const part of parts) {
      ctx.font=part.font;
      ctx.fillStyle=part.accent?"#ffda87":"#fff9ee";
      for(const line of part.lines) {
        ctx.fillText(line,540,y+part.leading/2,926);
        y+=part.leading;
      }
      y+=25;
    }
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.95));
    if(!blob) throw Error("Image export failed");
    const a=document.createElement("a");
    a.download="Wishloop-2027.jpg";
    a.href=URL.createObjectURL(blob);
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  }
  return {clean,read,link,labels,save};
})();

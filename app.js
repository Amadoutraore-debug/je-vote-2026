// Je vote 2026 — logique du site (votes partagés via Firebase Firestore)
{
const R={abj:"District Autonome d'Abidjan",yak:"District Autonome de Yamoussoukro",gbk:"Gbêkê",poro:"Poro",ag:"Agnéby-Tiassa",ind:"Indénié-Djuablin",gon:"Gontougo",loh:"Lôh-Djiboua",goh:"Gôh",hs:"Haut-Sassandra",sp:"San-Pédro",ton:"Tonkpi",bag:"Bagoué",gue:"Guémon",kab:"Kabadougou",ham:"Hambol",mor:"Moronou",sud:"Sud-Comoé"};
// Candidats (exemples) : [identifiant, nom affiché, code région]. L'identifiant : lettres minuscules et chiffres uniquement.
const COMMUNES=[["abobo","Commune d'Abobo","abj"],["adjame","Commune d'Adjamé","abj"],["cocody","Commune de Cocody","abj"],["yopougon","Commune de Yopougon","abj"],["marcory","Commune de Marcory","abj"],["portbouet","Commune de Port-Bouët","abj"],["treichville","Commune de Treichville","abj"],["bingerville","Commune de Bingerville","abj"],["yamoussoukro","Commune de Yamoussoukro","yak"],["bouake","Commune de Bouaké","gbk"],["korhogo","Commune de Korhogo","poro"],["agboville","Commune d'Agboville","ag"],["tiassale","Commune de Tiassalé","ag"],["abengourou","Commune d'Abengourou","ind"],["bondoukou","Commune de Bondoukou","gon"],["divo","Commune de Divo","loh"],["gagnoa","Commune de Gagnoa","goh"],["daloa","Commune de Daloa","hs"],["sanpedro","Commune de San-Pédro","sp"],["man","Commune de Man","ton"],["boundiali","Commune de Boundiali","bag"],["duekoue","Commune de Duékoué","gue"],["odienne","Commune d'Odienné","kab"],["katiola","Commune de Katiola","ham"],["bongouanou","Commune de Bongouanou","mor"],["grandbassam","Commune de Grand-Bassam","sud"]].map(([id,name,r])=>({id,name,group:R[r]}));
const REGIONS=[["agneby","Agnéby-Tiassa","Lagunes"],["bagoue","Bagoué","Savanes"],["gbeke","Gbêkê","Vallée du Bandama"],["gontougo","Gontougo","Zanzan"],["goh","Gôh","Gôh-Djiboua"],["hsassandra","Haut-Sassandra","Sassandra-Marahoué"],["indenie","Indénié-Djuablin","Comoé"],["kabadougou","Kabadougou","Denguélé"],["lohdjiboua","Lôh-Djiboua","Gôh-Djiboua"],["poro","Poro","Savanes"],["sanpedro","San-Pédro","Bas-Sassandra"],["sudcomoe","Sud-Comoé","Comoé"],["tonkpi","Tonkpi","Montagnes"],["guemon","Guémon","Montagnes"],["hambol","Hambol","Vallée du Bandama"],["moronou","Moronou","Lacs"]].map(([id,name,d])=>({id,name,group:"District : "+d}));
const CONTESTS=[
 {id:"communes",key:"commune",tab:"Ma commune préférée",title:"Grand prix de ma commune préférée",what:"communes",items:COMMUNES,filter:"Toutes les régions"},
 {id:"regions",key:"region",tab:"Ma région préférée",title:"Grand prix de ma région préférée",what:"régions",items:REGIONS,filter:"Tous les districts"}
];
const CLOSE=new Date(Date.UTC(2026,11,31,23,59,0)); // 31/12/2026 23 h 59, heure d'Abidjan (GMT)
const COLORS=["#f77f00","#009e60","#d96b00","#0b7a4b","#c0392b","#1f6fb2"];
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const fmt=n=>n.toLocaleString("fr-FR");
const pct=(v,t)=>{if(!t)return"0 %";const p=v/t*100;return(p>=10?Math.round(p):p.toFixed(1)).toString().replace(".",",")+" %"};
const dayNum=()=>Math.floor(Date.now()/864e5); // jour GMT, identique au calcul des règles Firestore
const closed=()=>Date.now()>=CLOSE;

let counts={communes:{},regions:{}},mine={},mode="wait",busy=false,view="communes",showAll=false,flt="",q="",fs=null,uid=null;

function crest(name,i){const c=COLORS[i%COLORS.length],l=(name.replace(/^(Commune|District) (de |d')/,"")[0]||"?").toUpperCase();return`<svg class="crest" viewBox="0 0 52 52" aria-hidden="true"><path d="M26 3l20 7v15c0 12-8 20-20 24C14 45 6 37 6 25V10z" fill="${c}"/><path d="M26 3l20 7v15c0 12-8 20-20 24z" fill="#000" opacity=".12"/><path d="M6 18h40" stroke="#fff" stroke-width="2" opacity=".5"/><text x="26" y="36" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="800" font-size="18" fill="#fff">${esc(l)}</text></svg>`}
function tally(C){const raw=counts[C.id]||{},t={};let total=0;for(const x of C.items){const v=Number(raw[x.id])||0;if(v>0){t[x.id]=v;total+=v}}return{t,total}}
function stats(){let votes=0;for(const C of CONTESTS)votes+=tally(C).total;$("mVotes").textContent=fmt(votes);$("mCands").textContent=fmt(CONTESTS.reduce((a,C)=>a+C.items.length,0))}

function render(){
 $("tabs").innerHTML=CONTESTS.map(c=>`<a href="#${c.id}"${view===c.id?' aria-current="page"':""}>${esc(c.tab)}</a>`).join("")+`<a href="#reglement"${view==="reglement"?' aria-current="page"':""}>Règlement du jeu</a>`;
 stats();
 if(view==="reglement"){$("view").innerHTML=$("rulesTpl").innerHTML;return}
 const C=CONTESTS.find(c=>c.id===view),{t,total}=tally(C),my=mine[C.id];
 const ranked=[...C.items].sort((a,b)=>(t[b.id]||0)-(t[a.id]||0)||a.name.localeCompare(b.name,"fr"));
 const top=ranked.filter(x=>t[x.id]).slice(0,showAll?20:5);
 const groups=[...new Set(C.items.map(x=>x.group))].sort((a,b)=>a.localeCompare(b,"fr"));
 const list=[...C.items].sort((a,b)=>a.name.localeCompare(b.name,"fr")).filter(x=>(!flt||x.group===flt)&&(!q||x.name.toLowerCase().includes(q.toLowerCase())));
 const live=mode==="live";
 $("view").innerHTML=`<h2 class="title">${esc(C.title)}</h2><p class="lede">Choisissez une des ${C.items.length} ${C.what} candidates. Vous pouvez voter une fois par jour dans ce concours.</p>
 ${closed()?'<div class="closed">Les votes sont clos. Merci à tous les participants !</div>':my?`<div class="closed">Merci ! Vous avez voté aujourd'hui pour ${esc(C.items.find(x=>x.id===my)?.name||"")}. Revenez demain pour voter à nouveau.</div>`:""}
 ${mode==="local"?'<div class="closed" style="background:var(--soft);color:var(--ord)">Mode aperçu : Firebase n\'est pas encore configuré, les votes restent sur cet appareil.</div>':""}
 <div class="board"><h3><span>Classement en direct · Top ${showAll?20:5} des ${esc(C.what)}</span><span class="live${live?"":" off"}"><i></i>${live?"En direct":"Aperçu"}</span></h3>
 ${top.length?top.map((x,i)=>{const v=t[x.id]||0;return`<div class="rk"><span class="num">${i+1}</span><div><strong>${esc(x.name)}</strong><div class="bar"><div style="width:${v/(t[top[0].id]||1)*100}%"></div></div></div><div class="v"><b>${pct(v,total)}</b><span>${fmt(v)} vote${v>1?"s":""}</span></div></div>`}).join(""):'<p style="margin:0;color:var(--mute)">Aucun vote pour l\'instant. Le classement s\'affichera dès le premier vote.</p>'}
 ${ranked.filter(x=>t[x.id]).length>5?`<button class="more" id="more">${showAll?"Voir le top 5":"Voir le top 20"}</button>`:""}</div>
 <div class="tools"><h2>Les ${esc(C.what)} candidates</h2><div class="filters"><select id="flt" aria-label="Filtrer"><option value="">${esc(C.filter)}</option>${groups.map(g=>`<option${g===flt?" selected":""}>${esc(g)}</option>`).join("")}</select><input type="search" id="q" placeholder="Rechercher…" value="${esc(q)}" aria-label="Rechercher"></div></div>
 <div class="grid">${list.length?list.map(x=>{const v=t[x.id]||0,i=C.items.indexOf(x);return`<article class="card${my===x.id?" mine":""}"><div class="ch">${crest(x.name,i)}<div><h3>${esc(x.name)}</h3><div class="rg">${C.key==="commune"?"Région : ":""}${esc(x.group)}</div></div></div><div class="stat"><div><b>${pct(v,total)}</b><span>des votants</span></div><span>${fmt(v)} vote${v>1?"s":""}</span></div>${my===x.id?'<div class="badge">✓ Votre vote du jour</div>':""}<div class="acts"><button class="btn" data-see="${x.id}">Découvrir</button><button class="btn vote" data-vote="${x.id}"${closed()||my||mode==="wait"?" disabled":""}>Voter</button></div></article>`}).join(""):'<div class="none">Aucun résultat pour cette recherche.</div>'}</div>
 <p class="rule">1 vote par personne et par jour, dans chaque concours. <a href="#reglement">Consulter le règlement du jeu</a></p>`;
 $("q").oninput=e=>{q=e.target.value;const p=e.target.selectionStart;render();const n=$("q");n.focus();n.setSelectionRange(p,p)};
 $("flt").onchange=e=>{flt=e.target.value;render()};
 if($("more"))$("more").onclick=()=>{showAll=!showAll;render()};
}

function detail(id,ask){
 const C=CONTESTS.find(c=>c.id===view),x=C.items.find(i=>i.id===id);if(!x)return;
 const{t,total}=tally(C),v=t[id]||0,rank=[...C.items].sort((a,b)=>(t[b.id]||0)-(t[a.id]||0)).findIndex(i=>i.id===id)+1,my=mine[C.id];
 const can=!closed()&&!my&&mode!=="wait";
 $("dlBody").innerHTML=`${crest(x.name,C.items.indexOf(x))}<h3>${esc(x.name)}</h3><p>${C.key==="commune"?"Région : ":""}${esc(x.group)}</p><p>${v?`${rank}<sup>e</sup> du classement · ${pct(v,total)} des votants · ${fmt(v)} vote${v>1?"s":""}`:"Pas encore de vote."}</p>${ask&&can?`<p style="color:var(--ink);margin-top:12px">Confirmez-vous votre vote du jour pour <b>${esc(x.name)}</b> ? Vous ne pourrez plus le changer avant demain.</p>`:""}${my?"<p>Vous avez déjà voté aujourd'hui dans ce concours.</p>":""}<div class="acts"><button class="btn" id="dlClose">Fermer</button><button class="btn vote" id="dlVote"${can?"":" disabled"}>${ask?"Confirmer mon vote":"Voter"}</button></div>`;
 $("dlClose").onclick=()=>$("dlg").close();
 $("dlVote").onclick=()=>ask?cast(C,id):detail(id,true);
 if(!$("dlg").open)$("dlg").showModal();
}

async function cast(C,id){
 if(busy||closed()||mine[C.id])return;busy=true;$("dlVote").disabled=true;$("dlVote").textContent="Envoi…";
 try{
  if(mode==="live"){
   const d=dayNum(),b=fs.batch(),inc=firebase.firestore.FieldValue.increment(1);
   b.set(fs.doc(`ballots/${uid}_${d}_${C.id}`),{uid,day:d,contest:C.id,choice:id,at:firebase.firestore.FieldValue.serverTimestamp()});
   b.set(fs.doc(`counts/${C.id}`),{[id]:inc,_total:inc},{merge:true});
   await b.commit();
  }else{
   const L=loadLocal();L.days[dayNum()]={...(L.days[dayNum()]||{}),[C.id]:id};try{localStorage.setItem("jevote-local",JSON.stringify(L))}catch(e){}applyLocal();
  }
  mine[C.id]=id;$("dlg").close();toast(mode==="live"?"Merci ! Votre vote est enregistré.":"Vote enregistré sur cet appareil (mode aperçu).");
 }catch(e){console.error(e);toast(/permission/i.test(e&&e.code||"")?"Vote refusé : vous avez peut-être déjà voté aujourd'hui.":"L'envoi a échoué. Vérifiez votre connexion et réessayez.")}
 busy=false;render();
}

let tt;function toast(m){const e=$("toast");e.textContent=m;e.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>e.classList.remove("on"),3400)}
function tick(){const ms=CLOSE-Date.now();if(ms<=0){$("mLeft").textContent="Clos";return}const d=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24,m=Math.floor(ms/6e4)%60;$("mLeft").textContent=d?`${d} j ${h} h`:`${h} h ${m} min`}
function route(){const h=location.hash.slice(1);if((h==="reglement"||CONTESTS.some(c=>c.id===h))&&h!==view){view=h;flt="";q="";showAll=false}render()}
function loadLocal(){try{const v=JSON.parse(localStorage.getItem("jevote-local")||"null");if(v&&v.days)return v}catch(e){}return{days:{}}}
function applyLocal(){const L=loadLocal();counts={communes:{},regions:{}};for(const d in L.days)for(const c in L.days[d]){counts[c]=counts[c]||{};counts[c][L.days[d][c]]=(counts[c][L.days[d][c]]||0)+1}mine={...(L.days[dayNum()]||{})}}
function local(){mode="local";applyLocal();render()}

$("view").addEventListener("click",e=>{const s=e.target.closest("[data-see]"),v=e.target.closest("[data-vote]");if(s)detail(s.dataset.see,false);if(v&&!v.disabled)detail(v.dataset.vote,true)});
window.addEventListener("hashchange",route);
{let s=7;const r=()=>(s=s*16807%2147483647)/2147483647,cols=["#f77f00","#009e60","#ffcf4a","#ffffff"];let g="";for(let i=0;i<34;i++){const x=r()*400,y=r()*230,w=5+r()*7,a=r()*180;g+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${(w*.45).toFixed(1)}" rx="1" fill="${cols[i%4]}" stroke="${i%4===3?"#e2d6c4":"none"}" transform="rotate(${a.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`}$("conf").innerHTML=g}
tick();setInterval(tick,30000);
{const h=location.hash.slice(1);if(h==="reglement"||CONTESTS.some(c=>c.id===h))view=h}
render();

(async()=>{
 const cfg=window.FIREBASE_CONFIG;
 if(!window.firebase||!cfg||!cfg.apiKey||/REMPLACER/.test(cfg.apiKey)){local();return}
 try{
  firebase.initializeApp(cfg);fs=firebase.firestore();
  const cred=await firebase.auth().signInAnonymously();uid=cred.user.uid;
  const d=dayNum();
  await Promise.all(CONTESTS.map(async C=>{try{const s=await fs.doc(`ballots/${uid}_${d}_${C.id}`).get();if(s.exists)mine[C.id]=s.data().choice}catch(e){}}));
  for(const C of CONTESTS)fs.doc(`counts/${C.id}`).onSnapshot(s=>{counts[C.id]=s.exists?s.data():{};mode="live";render()},e=>{console.error(e);if(mode!=="live")local()});
  mode="live";render();
 }catch(e){console.error(e);local()}
})();
}

const API = "https://dragonball-api.com/api/characters";
const container = document.getElementById("characters");
const summary = document.getElementById("summary");
const searchInput = document.getElementById("search");

async function fetchCharacters() {
  try {
    let res = await fetch(`${API}?limit=200`);
    let json = await res.json();
    if (Array.isArray(json)) return json;
    if (json && Array.isArray(json.items)) return json.items;
    if (json && Array.isArray(json.data)) return json.data;
    if (json && Array.isArray(json.characters)) return json.characters;
    res = await fetch(API);
    json = await res.json();
    if (Array.isArray(json)) return json;
    if (json && Array.isArray(json.items)) return json.items;
    return [];
  } catch (err) {
    console.error("Ошибка загрузки:", err);
    return [];
  }
}

function getField(obj, names, fallback="—"){
  for(const n of names){ if(obj[n]!==undefined && obj[n]!==null && obj[n]!=="") return obj[n]; }
  return fallback;
}

function formatNumber(v){
  if(v===null||v===undefined||v==="—") return "—";
  if(typeof v==="string"&&/[a-zA-Z]/.test(v)) return v;
  let num = Number(String(v).replace(/[^0-9.-]/g,""));
  if(isNaN(num)) return v;
  return num.toLocaleString();
}

function createCard(ch){
  const name = getField(ch, ["name","fullName","full_name","title"], "Unknown");
  const race = getField(ch, ["race","species","speciesName"], "");
  const gender = getField(ch, ["gender","sex"], "");
  const baseKi = getField(ch, ["ki","baseKi","baseKI","base_ki","base_power"], "—");
  const totalKi = getField(ch, ["totalKi","totalKI","total_ki","power","total_power","maxKi"], "—");
  const aff = getField(ch, ["affiliation","affiliations","affiliationName"], "—");
  const image = getField(ch, ["image","imageUrl","image_url","avatar","photo"], "");

  const card = document.createElement("article");
  card.className = "card";
  card.innerHTML=`
    <div class="card-top">
      <img class="animated" src="${image || 'https://via.placeholder.com/320x420?text=No+Image'}" alt="${name}" loading="lazy">
    </div>
    <div class="card-body">
      <div class="name">${name}</div>
      <div class="meta">${race}${(race&&gender)? " - "+gender:(gender?"":"")}</div>
      <div class="stat">Base KI: <strong>${formatNumber(baseKi)}</strong></div>
      <div class="stat">Total KI: <strong>${formatNumber(totalKi)}</strong></div>
      <div class="stat">Affiliation: <strong>${aff}</strong></div>
    </div>
  `;

  const img = card.querySelector("img");

  img.addEventListener("mouseenter", ()=>{ img.style.transform='scale(1.2) translateY(-6px)'; });
  img.addEventListener("mouseleave", ()=>{ img.style.transform=''; });

  img.addEventListener("touchstart", ()=>{
    img.classList.add("active");
    setTimeout(()=> img.classList.remove("active"), 300);
  });

  img.addEventListener("click", ()=>{ if(image) window.open(image,"_blank"); });

  return card;
}

let allChars = [];

async function init(){
  summary.textContent="Загрузка персонажей...";
  const chars = await fetchCharacters();
  allChars = chars || [];
  if(!allChars.length){ summary.textContent="Персонажей не найдено. Попробуй обновить."; return; }
  summary.textContent=`CHARACTERS: ${allChars.length}`;
  allChars.sort((a,b)=>{
    const A = (getField(a,["name","fullName"])+ "").toLowerCase();
    const B = (getField(b,["name","fullName"])+ "").toLowerCase();
    return A<B?-1:A>B?1:0;
  });
  render(allChars);
}

function render(list){
  container.innerHTML="";
  list.forEach(ch=>container.appendChild(createCard(ch)));
}

searchInput.addEventListener("input",(e)=>{
  const q=e.target.value.trim().toLowerCase();
  if(!q) return render(allChars);
  const filtered=allChars.filter(ch=>{
    const name=(getField(ch,["name","fullName","title"])+ "").toLowerCase();
    return name.includes(q);
  });
  render(filtered);
});

const burger = document.querySelector('.burger');
const nav = document.querySelector('.nav');
burger.addEventListener('click', ()=>{
  burger.classList.toggle('active');
  nav.classList.toggle('active');
});

init();

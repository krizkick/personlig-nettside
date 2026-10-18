(function(){
var sections = document.querySelectorAll('.page');
var navLinks = document.querySelectorAll('.nav-link');

function setActiveLink(name){
  navLinks.forEach(function(l){
    var isActive = l.getAttribute('data-page') === name;
    l.classList.toggle('active', isActive);
    if(isActive){ l.setAttribute('aria-current','page'); } else { l.removeAttribute('aria-current'); }
  });
}

var sectionObserver = new IntersectionObserver(function(entries){
  entries.forEach(function(entry){
    if(entry.isIntersecting){
      setActiveLink(entry.target.getAttribute('data-page'));
    }
  });
}, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });

sections.forEach(function(s){ sectionObserver.observe(s); });
setActiveLink('hjem');

var themeToggle = document.getElementById('themeToggle');
var themeIcon = document.getElementById('themeIcon');

function currentTheme(){
  var stored = null;
  try { stored = localStorage.getItem('kh-theme'); } catch(e){}
  if(stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(t){
  document.documentElement.setAttribute('data-theme', t);
  themeIcon.textContent = t === 'dark' ? '☀️' : '🌙';
}

applyTheme(currentTheme());

themeToggle.addEventListener('click', function(){
  var next = currentTheme() === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('kh-theme', next); } catch(e){}
  applyTheme(next);
});


var printBtn = document.getElementById('printBtn');
if(printBtn){
  printBtn.addEventListener('click', function(){
    location.hash = 'cv';
    setTimeout(function(){ window.print(); }, 60);
  });
}

var phrases = [
  "Fra sensor til server.",
  "Fra nettverkskabel til nettverksarkitektur.",
  "Fra sikringskapet til skyen.",
  "Fra fysisk til applikasjon.",
  "Fra stikkontakt til nettverkskontakt."
];

var typewriterEl = document.getElementById('typewriter');
var phraseIndex = 0;
var charIndex = 0;
var deleting = false;

function typeLoop(){
  var current = phrases[phraseIndex];

  if(!deleting){
    typewriterEl.textContent = current.slice(0, charIndex + 1);
    charIndex++;
    if(charIndex === current.length){
      deleting = true;
      setTimeout(typeLoop, 1500);
      return;
    }
  } else {
    typewriterEl.textContent = current.slice(0, charIndex - 1);
    charIndex--;
    if(charIndex === 0){
      deleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
    }
  }

  setTimeout(typeLoop, deleting ? 40 : 40);
}

const mal = document.getElementById("mal");
const liste = document.getElementById("liste");

function les(tekst) {
  const data = {};
  const resten = [];
  let iToppen = false;
  let sisteNavn = null;

  for (const linje of tekst.split("\n")) {
    const linjeTrim = linje.trim();

    if (linjeTrim === "---") {
      iToppen = !iToppen;
    } else if (!iToppen) {
      resten.push(linje);
    } else if (linjeTrim === "") {
      // hopper over tomme linjer
    } else if (linjeTrim.startsWith("-")) {
      if (!Array.isArray(data[sisteNavn])) data[sisteNavn] = [];
      data[sisteNavn].push(linjeTrim.slice(1).trim());
    } else {
      const deler = linjeTrim.split(":");
      sisteNavn = deler[0].trim().toLowerCase();
      data[sisteNavn] = deler.slice(1).join(":").trim();
    }
  }

  data.tekst = resten.join("\n").trim();
  return data;
}


function lagKort(d) {
  const kort = mal.content.cloneNode(true);

  kort.querySelectorAll("[data-felt]").forEach(el => {
    const felt = el.dataset.felt;
    const verdi = d[felt] ?? "";

    if (felt === "bilde") {
      if (verdi !== "") {              // tomt bilde: plassen beholdes
        const img = document.createElement("img");
        img.src = verdi;
        img.alt = d.tittel ?? "";
        el.appendChild(img);
      }
    } else if (verdi === "") {
      el.remove();
    } else if (felt === "link" || felt === "github") {
      const a = document.createElement("a");
      a.href = verdi;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = felt === "link" ? "Åpne" : "GitHub";
      el.appendChild(a);
    } else {
      el.textContent = verdi;
    }
  });

  kort.querySelectorAll("[data-liste]").forEach(boks => {
    (d[boks.dataset.liste] ?? []).forEach(verdi => {
      const navn = verdi.toLowerCase().replace(/\s+/g, "-");

      const el = document.createElement("span");
      el.className = "tag-" + navn;

      const ikon = document.createElement("img");
      ikon.className = "ikon";
      ikon.alt = "";
      ikon.src = "logo/" + navn + ".svg";
      ikon.onerror = () => ikon.remove();


      el.append(ikon, verdi);
      boks.appendChild(el);
    });
  });

  return kort;
}

// Hent liste, hent filene, bygg siden
(async () => {
  const filer = await (await fetch("files/liste.json")).json();
  const tekster = await Promise.all(
    filer.map(f => fetch("files/prosjekter/" + f).then(r => r.text()))
  );
  tekster.map(les).forEach(d => liste.appendChild(lagKort(d)));
})();

typeLoop();
})();
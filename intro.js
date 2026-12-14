const intro = document.getElementById("intro");
const figur = document.getElementById("figur");
const skjul = document.querySelectorAll("#side, .topnav");

// innstillinger

const fil = "files/animasjon/piskel_elektriker.png";
const bilder = 6;
const kolonner = 2;
const rute = 256;
const tempo = 500;
const pause = 1200;

skjul.forEach(el => el.setAttribute("inert", ""));
document.body.style.overflow = "hidden";

function visBilde(i) {
    const x = (i % kolonner) * rute;
    const y = Math.floor(i / kolonner) * rute;
    figur.style.backgroundPosition = `-${x}px -${y}px`;
}

function avslutt() {
    document.body.classList.add("ferdig");
    skjul.forEach(el => el.removeAttribute("inert"));
    document.body.style.overflow = "";
}


const img = new Image();
img.onload = () => {
    let i = 0;
    visBilde(i);
    const timer = setInterval(() => {
        i++;
        if (i >= bilder) {
            clearInterval(timer);
            setTimeout(avslutt, pause);
            return;
        }
        visBilde(i);
    }, tempo);
};
img.onerror = avslutt;
img.src = fil;

intro.addEventListener("transitionend", e => {
    if (e.propertyName === "opacity") intro.style.display = "none";
});
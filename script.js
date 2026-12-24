// 1. SHOW ONE PAGE AT A TIME
// The part after # in the address (like #about) says which page to show.
function showPage() {
  let id = location.hash.slice(1) || "home";
  if (!document.querySelector(".page#" + CSS.escape(id))) id = "home";

  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle("show", page.id === id);
  });
  document.querySelectorAll("nav a").forEach(link => {
    const isCurrent = link.getAttribute("href") === "#" + id;
    link.classList.toggle("active", isCurrent);
    if (isCurrent) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  // Put the ball and the keeper back
  ball.style.transform = "";
  keeper.style.transform = "";
  window.scrollTo(0, 0);
}

// 2. SHOOT THE BALL
// Work out how far the target is from the ball, move the ball there, then open the page.
const ball = document.getElementById("ball");
const keeper = document.getElementById("keeper");

document.querySelectorAll(".shot").forEach(target => {
  target.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return; // let new tabs work
    event.preventDefault();
    const from = ball.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const x = to.left + to.width / 2 - (from.left + from.width / 2);
    const y = to.top + to.height / 2 - (from.top + from.height / 2);

    ball.style.transform = `translate(${x}px, ${y}px) rotate(540deg) scale(0.7)`;
    // The keeper always dives the wrong way
    keeper.style.transform = x < 0 ? "translateX(50%) rotate(35deg)" : "translateX(-50%) rotate(-35deg)";
    setTimeout(() => { location.hash = target.getAttribute("href"); }, 600);
  });
});

window.addEventListener("hashchange", showPage);
showPage();

// 3. DRUMS
// Each drum is a short sound that starts at one pitch and drops quickly.
let audio;
function hit(pitch) {
  audio = audio || new AudioContext();
  const sound = audio.createOscillator();
  const volume = audio.createGain();
  const now = audio.currentTime;
  sound.frequency.setValueAtTime(pitch, now);
  sound.frequency.exponentialRampToValueAtTime(pitch / 2, now + 0.25);
  volume.gain.setValueAtTime(0.6, now);
  volume.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
  sound.connect(volume);
  volume.connect(audio.destination);
  sound.start();
  sound.stop(now + 0.3);
}
const drums = document.querySelectorAll(".drums button");
drums.forEach(drum => drum.addEventListener("click", () => hit(drum.dataset.pitch)));
document.addEventListener("keydown", event => {
  const drum = drums[event.key - 1];
  if (drum && location.hash === "#interests") drum.click();
});

// 4. CONTACT FORM
// Check both boxes, then make a WhatsApp link with the message inside.
document.getElementById("form").addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("name");
  const message = document.getElementById("message");
  const reply = document.getElementById("reply");

  if (!name.value.trim()) { reply.textContent = "Please enter your name."; name.focus(); return; }
  if (!message.value.trim()) { reply.textContent = "Please write a message."; message.focus(); return; }

  const link = document.createElement("a");
  link.href = "https://wa.me/601135430048?text=" + encodeURIComponent(`Hi Mark, I'm ${name.value}. ${message.value}`);
  link.textContent = "Open WhatsApp to send it";
  reply.textContent = "Your message is ready. ";
  reply.append(link);
});

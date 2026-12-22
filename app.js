// Sample data (fictional). Replace with your real events.
const events = [
  { id: 1, title: "Teluk Cempedak beach clean-up", org: "Coast Care Club", cause: "Environment", area: "Teluk Cempedak", date: "2027-01-09", hours: 3, info: "Collect and sort litter. Bring a hat and water." },
  { id: 2, title: "Weekend food bank packing", org: "Community Pantry", cause: "Food aid", area: "Kuantan city", date: "2027-01-16", hours: 4, info: "Pack groceries for local families." },
  { id: 3, title: "Primary school maths tutoring", org: "Study Buddies", cause: "Education", area: "Indera Mahkota", date: "2027-01-23", hours: 2, info: "Help pupils with homework in small groups." },
  { id: 4, title: "Animal shelter care day", org: "Paws Home", cause: "Animals", area: "Gambang", date: "2027-02-06", hours: 5, info: "Clean enclosures and walk dogs." },
  { id: 5, title: "Riverside tree planting", org: "Green Pahang Volunteers", cause: "Environment", area: "Kuantan city", date: "2027-02-20", hours: 4, info: "Plant saplings. Wear covered shoes." },
  { id: 6, title: "Kechara Soup Kitchen", type: "NGO", cause: "Food aid", area: "Klang Valley", place: "Kechara Soup Kitchen Kuala Lumpur", info: "Distributes food to homeless and low-income communities." },
  { id: 7, title: "Food Aid Foundation", type: "Food bank", cause: "Food aid", area: "Klang Valley", place: "Food Aid Foundation Malaysia", info: "Collects, packs and distributes surplus food." },
  { id: 8, title: "Free Tree Society", type: "NGO", cause: "Environment", area: "Klang Valley", place: "Free Tree Society Kuala Lumpur", info: "Plant nursery and tree-planting work." },
  { id: 9, title: "Global Environment Centre", type: "NGO", cause: "Environment", area: "Klang Valley", place: "Global Environment Centre Petaling Jaya", info: "River and peat forest conservation." },
  { id: 10, title: "Kloth Cares", type: "Donation drop-off", cause: "Donations", area: "Klang Valley", place: "Kloth Cares bin Selangor", info: "Collection bins for used clothes and fabric." }
];

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const niceDate = (d) => new Date(d + "T00:00").toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" });
const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };

const card = (e) => `<article class="card">
  <h3><a href="#event-${e.id}">${e.title}</a></h3>
  <p>${niceDate(e.date)}, ${e.hours} hours<br>${e.org}, ${e.area}<br>${e.cause}</p>
</article>`;

// Homepage
const today = new Date().toLocaleDateString("en-CA");
$("#upcoming").innerHTML = events.filter((e) => e.date >= today).slice(0, 3).map(card).join("") || "<p>No upcoming events yet.</p>";
$("#quick").onsubmit = (ev) => {
  ev.preventDefault();
  $("#q").value = ev.target.q.value;
  $("#cause").value = $("#area").value = $("#from").value = "";
  location.hash = "directory";
  search();
};

// Directory and filters
for (const key of ["cause", "area"])
  [...new Set(events.map((e) => e[key]))].sort().forEach((v) => $("#" + key).add(new Option(v)));

function search() {
  const q = $("#q").value.trim().toLowerCase();
  const cause = $("#cause").value, area = $("#area").value, from = $("#from").value;
  const found = events.filter((e) =>
    `${e.title} ${e.org} ${e.area} ${e.cause} ${e.info}`.toLowerCase().includes(q) &&
    (!cause || e.cause === cause) && (!area || e.area === area) && (!from || e.date >= from));
  $("#count").textContent = found.length === 1 ? "1 event found" : `${found.length} events found`;
  $("#results").innerHTML = found.map(card).join("") || "<p>No matches. Try a shorter word or clear a filter.</p>";
}
["q", "cause", "area", "from"].forEach((id) => $("#" + id).addEventListener("input", search));

// Event details
function showEvent(id) {
  const e = events.find((x) => x.id === id);
  if (!e) { $("#detail").innerHTML = '<p>Event not found. <a href="#directory">Browse all events</a>.</p>'; return; }
  $("#detail").innerHTML = `<p><a href="#directory">Back to directory</a></p>
    <h2>${e.title}</h2><p>${e.info}</p>
    <p><b>Organiser:</b> ${e.org}<br><b>Date:</b> ${niceDate(e.date)}<br><b>Length:</b> ${e.hours} hours<br><b>Area:</b> ${e.area}<br><b>Cause:</b> ${e.cause}</p>
    <button class="button" id="add">Log these hours</button>`;
  $("#add").onclick = () => {
    const f = $("#log");
    f.activity.value = e.title; f.date.value = e.date; f.hours.value = e.hours;
    location.hash = "tracker";
  };
}

// Volunteer hour tracker
let logs = load("logs", []);
$("#goal").value = load("goal", 40);
function drawTracker() {
  const total = logs.reduce((sum, l) => sum + l.hours, 0);
  const goal = Number($("#goal").value) || 1;
  $("#total").textContent = `${total} of ${goal} hours`;
  $("#progress").max = goal;
  $("#progress").value = total;
  $("#rows").innerHTML = logs.map((l, i) => `<tr><td>${niceDate(l.date)}</td><td>${esc(l.activity)}</td><td>${l.hours}</td><td><button data-i="${i}">Remove</button></td></tr>`).join("") || '<tr><td colspan="4">No hours yet. Save your first activity above.</td></tr>';
}
$("#log").onsubmit = (ev) => {
  ev.preventDefault();
  const f = ev.target;
  logs.push({ activity: f.activity.value.trim(), date: f.date.value, hours: Number(f.hours.value) });
  save("logs", logs); f.reset(); drawTracker();
};
$("#rows").onclick = (ev) => {
  const i = ev.target.dataset.i;
  if (i === undefined) return;
  logs.splice(Number(i), 1); save("logs", logs); drawTracker();
};
$("#goal").oninput = () => { save("goal", Number($("#goal").value)); drawTracker(); };

// Page switching
function route() {
  const hash = location.hash.slice(1) || "home";
  const view = hash.startsWith("event-") ? "event" : ["directory", "tracker"].includes(hash) ? hash : "home";
  document.querySelectorAll("[data-view]").forEach((el) => (el.hidden = el.dataset.view !== view));
  document.querySelectorAll("nav a").forEach((a) => a.toggleAttribute("aria-current", false));
  $(`nav a[href="#${view}"]`)?.setAttribute("aria-current", "page");
  if (view === "event") showEvent(Number(hash.slice(6)));
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
drawTracker();
search();
route();

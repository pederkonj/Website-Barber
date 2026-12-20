"use strict";

const find = (selector) => document.querySelector(selector);
const fullName = [shop.name, shop.suffix].filter(Boolean).join(" ");
document.title = fullName + " · Appointment prototype";
find("[data-name]").textContent = shop.name;
find("[data-suffix]").textContent = shop.suffix;
find("#shop-name").textContent = fullName;
find("#intro").textContent = shop.intro;
find("#about").textContent = shop.about;
find("address").textContent = shop.address.join("\n");
for (const line of shop.tagline) {
  const span = document.createElement("span");
  span.textContent = line;
  find("h1").append(span, " ");
}

// Mobile navigation
const navigation = find("nav");
const menu = find("#menu");
function toggleMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  navigation.classList.toggle("open", open);
  if (open) navigation.querySelector("a").focus();
}
menu.addEventListener("click", () => toggleMenu(!navigation.classList.contains("open")));
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener("focusin", (event) => {
  if (!navigation.contains(event.target) && !menu.contains(event.target)) toggleMenu(false);
});
function highlightSection() {
  for (const link of navigation.querySelectorAll("a")) {
    if (link.hash === (location.hash || "#home")) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("hashchange", highlightSection);
highlightSection();

// Manual photo carousel
const photos = [...document.querySelectorAll("#photos img")];
let current = 0;
function showPhoto(index) {
  current = (index + photos.length) % photos.length;
  photos.forEach((photo, i) => { photo.hidden = i !== current; });
  find(".gallery").dataset.slide = current;
  find("#current").textContent = String(current + 1).padStart(2, "0");
  find("#photo-description").textContent =
    `Photo ${current + 1} of ${photos.length}. ${photos[current].alt}`;
}
find("#total").textContent = String(photos.length).padStart(2, "0");
find("#previous").addEventListener("click", () => showPhoto(current - 1));
find("#next").addEventListener("click", () => showPhoto(current + 1));
showPhoto(0);

// Shared service and opening hours display
const service = find("#service");
const cards = find("#cards");
const expand = find("#expand");
const featuredCount = 4;
if (!Number.isInteger(shop.intervalMinutes) || shop.intervalMinutes < 1) {
  throw new Error("Set intervalMinutes to a positive whole number in config.js.");
}
if (!shop.services.length || shop.services.some(item => !Number.isInteger(item.minutes) || item.minutes < 1)) {
  throw new Error("Provide at least one service and use positive whole minutes in config.js.");
}
const money = new Intl.NumberFormat(shop.locale, {
  style: "currency", currency: shop.currency, trailingZeroDisplay: "stripIfInteger",
});

shop.services.forEach((item, index) => {
  const price = money.format(item.price);
  const duration = item.minutes + " min";
  service.add(new Option(`${item.name} · ${price} · ${duration}`, index));
  const card = find("#card").content.firstElementChild.cloneNode(true);
  card.querySelector("img").src = "assets/" + (item.icon || "scissors") + ".jpg";
  card.querySelector(".price").textContent = price;
  card.querySelector(".service-name").textContent = item.name;
  card.querySelector(".duration span").textContent = duration;
  card.hidden = index >= featuredCount;
  card.addEventListener("click", () => openBooking(index));
  cards.append(card);
});
expand.hidden = cards.children.length <= featuredCount;
expand.addEventListener("click", () => {
  const expanded = expand.getAttribute("aria-expanded") === "true";
  expand.setAttribute("aria-expanded", String(!expanded));
  expand.querySelector("span").textContent = expanded ? "View all services" : "Show fewer services";
  [...cards.children].slice(featuredCount).forEach((card) => { card.hidden = expanded; });
});

function detail(list, label, value) {
  const row = document.createElement("div");
  const term = document.createElement("dt");
  const description = document.createElement("dd");
  term.textContent = label;
  description.textContent = value;
  row.append(term, description);
  list.append(row);
}

function minutes(clock) {
  const [hour, minute] = clock.split(":").map(Number);
  return hour * 60 + minute;
}
const clockFormat = new Intl.DateTimeFormat(shop.locale, {
  hour: "numeric", minute: "2-digit", timeZone: "UTC",
});
function clockLabel(value) {
  return clockFormat.format(new Date(value * 60_000));
}
for (const [day, range] of Object.entries(shop.hours)) {
  const label = range ? range.map(time => clockLabel(minutes(time))).join(" – ") : "Closed";
  detail(find("#hours"), day, label);
}

// Calculate in shop-local calendar dates and minutes, independent of the visitor's zone.
const shopClock = new Intl.DateTimeFormat("en-US", {
  timeZone: shop.timeZone, hourCycle: "h23", year: "numeric", month: "2-digit",
  day: "2-digit", hour: "2-digit", minute: "2-digit",
});
function shopNow() {
  const parts = Object.fromEntries(shopClock.formatToParts(new Date()).map(p => [p.type, p.value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, minute: minutes(parts.hour + ":" + parts.minute) };
}
const weekday = new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "UTC" });
const dateFormat = new Intl.DateTimeFormat(shop.locale, { dateStyle: "long", timeZone: "UTC" });
const date = find("#date");
const time = find("#time");
const hint = find("#schedule-hint");

function refreshTimes() {
  const now = shopNow();
  date.min = now.date;
  const selected = time.value;
  const duration = shop.services[service.selectedIndex].minutes;
  time.replaceChildren(new Option("Select time", ""));
  let error = "";
  if (date.value) {
    const day = weekday.format(date.valueAsDate);
    const hours = shop.hours[day];
    if (date.valueAsDate < new Date(now.date)) {
      error = "Please choose today or a future date.";
    } else if (!hours) {
      error = `We’re closed on ${day}. Choose another date.`;
    } else {
      const [open, close] = hours.map(minutes);
      for (let start = open; start + duration <= close; start += shop.intervalMinutes) {
        if (date.value === now.date && start <= now.minute) continue;
        time.add(new Option(clockLabel(start), String(start)));
      }
      if (time.options.length === 1) error = "No times fit this service. Choose another date or service.";
    }
  }
  time.disabled = time.options.length === 1;
  if (selected && [...time.options].some(option => option.value === selected)) time.value = selected;
  date.setCustomValidity(error);
  hint.classList.toggle("error", !!error);
  hint.textContent = error || `Times shown in ${shop.timeZoneLabel} time. Hours only, no live availability.`;
}

// Prototype only. No network calls or persistent state. The preview lives in the open dialog.
const booking = find("#booking");
const title = find("#dialog-title");
const form = find("form");
const preview = find("#preview");
const summary = preview.querySelector("dl");
function showForm() {
  title.textContent = "Request an appointment";
  summary.replaceChildren();
  preview.hidden = true;
  form.hidden = false;
  refreshTimes();
}
function openBooking(index) {
  service.selectedIndex = index;
  showForm();
  booking.showModal();
  booking.scrollTop = 0;
}
document.querySelectorAll(".book").forEach(button => {
  button.addEventListener("click", () => openBooking(0));
});
date.addEventListener("input", refreshTimes);
service.addEventListener("change", refreshTimes);
form.addEventListener("submit", event => {
  event.preventDefault();
  refreshTimes(); // A time may have passed while the dialog was open.
  if (!form.reportValidity()) return;
  detail(summary, "Service", service.selectedOptions[0].text);
  detail(summary, "Date", dateFormat.format(date.valueAsDate));
  detail(summary, "Time", time.selectedOptions[0].text + " (" + shop.timeZoneLabel + ")");
  detail(summary, "Name", find("#customer").value.trim());
  detail(summary, "Email", find("#email").value.trim());
  form.hidden = true;
  preview.hidden = false;
  title.textContent = "Request preview";
  title.focus();
  booking.scrollTop = 0;
});
find("#edit").addEventListener("click", () => {
  showForm();
  service.focus();
});
for (const id of ["#close", "#done"]) {
  find(id).addEventListener("click", () => booking.close());
}
booking.addEventListener("close", () => {
  form.reset();
  summary.replaceChildren();
});

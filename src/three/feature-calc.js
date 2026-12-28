import { APPLIANCES, DEFAULT_PRICE } from "../data/appliances.js";
import { setElectricityNeed } from "./feature-solar.js";
import { createRoomScene } from "./scene-room.js";
import { mountWhenNear } from "./three-utils.js";
import { animateNumber, clamp, formatNumber, formatRupiah, showToast } from "./ui.js";

const DAYS = 30;
const MAX_WATT = 5000;
const find = (selector) => document.querySelector(selector);
const devices = APPLIANCES.map((item) => ({ ...item }));
let monthly = 0;
let initialized = false;
let lampManualOverride = false;
let scheduledNight = null;

const energyPerDay = ({ watt, jam, aktif }) => (aktif ? (watt * jam) / 1000 : 0);

function updateTotals() {
  const daily = devices.reduce((sum, device) => sum + energyPerDay(device), 0);
  const typed = Number(find("#solar-price").value);
  const price = typed > 0 ? typed : DEFAULT_PRICE;
  monthly = daily * DAYS;

  devices.forEach((device) => {
    const row = find(`#calc-rows [data-id="${device.id}"]`);
    row.classList.toggle("is-off", !device.aktif);
    row.querySelector(".switch").setAttribute("aria-checked", String(device.aktif));
    row.querySelector(".calc-use").textContent = `${formatNumber(energyPerDay(device), 2)} kWh`;
  });

  animateNumber(find("#calc-day"), daily, (value) => `${formatNumber(value, 2)} kWh`);
  animateNumber(find("#calc-month"), monthly, (value) => `${formatNumber(value, 1)} kWh`);
  animateNumber(find("#calc-cost"), monthly * price, formatRupiah);
  find("#calc-send").disabled = monthly === 0;
}

function isNightInWib() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(new Date())
  const hour = Number(parts.find((part) => part.type === 'hour').value)
  const minute = Number(parts.find((part) => part.type === 'minute').value)
  const time = hour + minute / 60
  return time >= 17 || time < 5.5
}

function syncLampSchedule() {
  const night = isNightInWib()
  if (night === scheduledNight) return
  scheduledNight = night
  if (lampManualOverride) return
  const lamp = devices.find((item) => item.id === 'lampu')
  lamp.aktif = night
  updateTotals()
}

function toggleDevice(id) {
  const device = devices.find((item) => item.id === id);
  if (id === 'lampu') lampManualOverride = true;
  device.aktif = !device.aktif;
  updateTotals();
}

function changeValue(input) {
  const device = devices.find((item) => item.id === input.closest("[data-id]").dataset.id);
  const field = input.dataset.field;
  device[field] = clamp(Number(input.value) || 0, 0, field === "jam" ? 24 : MAX_WATT);
  updateTotals();
}

function sendToSolar() {
  const need = Math.max(Math.round(monthly), 10);
  setElectricityNeed(need);
  find("#simulator").scrollIntoView();
  showToast(`Kebutuhan ${formatNumber(need)} kWh per bulan sudah diisi di simulator`);
}

function renderRows() {
  find("#calc-rows").innerHTML = devices.map(({ id, nama, watt, jam }) => `
    <div class="calc-row" data-id="${id}">
      <button class="switch" type="button" role="switch"><span class="switch-track" aria-hidden="true"></span>${nama}</button>
      <label><span>Watt</span><input class="input" data-field="watt" type="number" inputmode="decimal" min="0" max="${MAX_WATT}" value="${watt}" aria-label="Watt ${nama}"></label>
      <label><span>Jam/hari</span><input class="input" data-field="jam" type="number" inputmode="decimal" min="0" max="24" step="0.5" value="${jam}" aria-label="Jam per hari ${nama}"></label>
      <span class="calc-use"></span>
    </div>
  `).join("");
}

export function initCalculator() {
  if (initialized || !find("#calc-rows") || !find("#room-stage")) return;
  initialized = true;
  scheduledNight = isNightInWib();
  devices.find((item) => item.id === 'lampu').aktif = scheduledNight;
  renderRows();
  const rows = find("#calc-rows");
  rows.addEventListener("click", (event) => {
    const button = event.target.closest(".switch");
    if (button) toggleDevice(button.closest("[data-id]").dataset.id);
  });
  rows.addEventListener("input", (event) => changeValue(event.target));
  rows.addEventListener("change", (event) => {
    const device = devices.find((item) => item.id === event.target.closest("[data-id]").dataset.id);
    event.target.value = device[event.target.dataset.field];
  });
  find("#solar-price").addEventListener("input", updateTotals);
  find("#calc-send").addEventListener("click", sendToSolar);
  updateTotals();
  window.setInterval(syncLampSchedule, 30000);

  mountWhenNear(find("#room-stage"), (container) => createRoomScene(container, (id) => devices.find((item) => item.id === id).aktif, toggleDevice));
}

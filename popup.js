// === CONFIG ===
const DEFAULT_COUNTRIES = [
  { id: "IN", name: "India", tz: "Asia/Kolkata", flag: "🇮🇳" },
  { id: "US", name: "USA (New York)", tz: "America/New_York", flag: "🇺🇸" },
  { id: "FR", name: "France (Paris)", tz: "Europe/Paris", flag: "🇫🇷" },
  { id: "CA", name: "Canada (Toronto)", tz: "America/Toronto", flag: "🇨🇦" },
  { id: "DE", name: "Germany (Berlin)", tz: "Europe/Berlin", flag: "🇩🇪" },
  { id: "AE", name: "UAE (Dubai)", tz: "Asia/Dubai", flag: "🇦🇪" }
];


const EXTRA_COUNTRIES = [
  { id: "JP", name: "Japan (Tokyo)", tz: "Asia/Tokyo", flag: "🇯🇵" },
  { id: "SG", name: "Singapore", tz: "Asia/Singapore", flag: "🇸🇬" },
  { id: "CN", name: "China (Shanghai)", tz: "Asia/Shanghai", flag: "🇨🇳" },
  { id: "BR", name: "Brazil (Sao Paulo)", tz: "America/Sao_Paulo", flag: "🇧🇷" },
  { id: "ZA", name: "South Africa", tz: "Africa/Johannesburg", flag: "🇿🇦" },
  { id: "GB", name: "UK (London)", tz: "Europe/London", flag: "🇬🇧" },
  { id: "IT", name: "Italy (Rome)", tz: "Europe/Rome", flag: "🇮🇹" },
  { id: "AU", name: "Australia (Sydney)", tz: "Australia/Sydney", flag: "🇦🇺" },
  { id: "MX", name: "Mexico (Mexico City)", tz: "America/Mexico_City", flag: "🇲🇽" },
  { id: "KR", name: "South Korea (Seoul)", tz: "Asia/Seoul", flag: "🇰🇷" },
  { id: "ES", name: "Spain (Madrid)", tz: "Europe/Madrid", flag: "🇪🇸" },
  { id: "NL", name: "Netherlands (Amsterdam)", tz: "Europe/Amsterdam", flag: "🇳🇱" },
  { id: "CH", name: "Switzerland (Zurich)", tz: "Europe/Zurich", flag: "🇨🇭" },
  { id: "SE", name: "Sweden (Stockholm)", tz: "Europe/Stockholm", flag: "🇸🇪" },
  { id: "NO", name: "Norway (Oslo)", tz: "Europe/Oslo", flag: "🇳🇴" },
  { id: "NZ", name: "New Zealand (Auckland)", tz: "Pacific/Auckland", flag: "🇳🇿" },
  { id: "RU", name: "Russia (Moscow)", tz: "Europe/Moscow", flag: "🇷🇺" },
  { id: "INR", name: "India (Other city)", tz: "Asia/Kolkata", flag: "🇮🇳" },
  { id: "AR", name: "Argentina (Buenos Aires)", tz: "America/Argentina/Buenos_Aires", flag: "🇦🇷" },
  { id: "BE", name: "Belgium (Brussels)", tz: "Europe/Brussels", flag: "🇧🇪" },
  { id: "DK", name: "Denmark (Copenhagen)", tz: "Europe/Copenhagen", flag: "🇩🇰" },
  { id: "FI", name: "Finland (Helsinki)", tz: "Europe/Helsinki", flag: "🇫🇮" },
  { id: "IE", name: "Ireland (Dublin)", tz: "Europe/Dublin", flag: "🇮🇪" },
  { id: "PL", name: "Poland (Warsaw)", tz: "Europe/Warsaw", flag: "🇵🇱" },
  { id: "PT", name: "Portugal (Lisbon)", tz: "Europe/Lisbon", flag: "🇵🇹" }
];


const timeList = document.getElementById("timeList");
const countrySelect = document.getElementById("countrySelect");
const addBtn = document.getElementById("addBtn");
const saveBtn = document.getElementById("saveBtn");
const saveMsg = document.getElementById("saveMsg");

let selectedCountries = [...DEFAULT_COUNTRIES]; // always starts with India + default 5

// Populate dropdown
function populateSelect() {
  countrySelect.innerHTML = "";
  EXTRA_COUNTRIES.forEach(c => {
    if (!selectedCountries.find(sc => sc.id === c.id)) {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = `${c.flag} ${c.name}`;
      countrySelect.appendChild(opt);
    }
  });
}

// Render country cards
function renderCountries() {
  timeList.innerHTML = "";
  selectedCountries.forEach(c => {
    const { timeStr, gmt } = getTimeForZone(c.tz);
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="country">
        <div class="flag">${c.flag}</div>
        <div class="meta">
          <div class="name">${c.name}</div>
          <div class="gmt">${gmt}</div>
        </div>
      </div>
      <div class="time">${timeStr}</div>
      ${c.id !== "IN" ? `<button class="remove" data-id="${c.id}">×</button>` : ""}
    `;
    timeList.appendChild(card);
  });
  attachRemoveEvents();
}

// Calculate time & GMT offset
function getTimeForZone(tz) {
  const now = new Date();
  const timeStr = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: tz
  }).format(now);

  const local = new Date(now.toLocaleString("en-US", { timeZone: tz }));
  const offsetMinutes = -local.getTimezoneOffset();
  const hours = Math.floor(Math.abs(offsetMinutes) / 60);
  const mins = Math.abs(offsetMinutes) % 60;
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const gmt = `GMT${sign}${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;

  return { timeStr, gmt };
}

// Add new country
addBtn.addEventListener("click", () => {
  const id = countrySelect.value;
  const toAdd = EXTRA_COUNTRIES.find(c => c.id === id);
  if (toAdd) {
    selectedCountries.push(toAdd);
    populateSelect();
    renderCountries();
  }
});

// Remove country
function attachRemoveEvents() {
  document.querySelectorAll(".remove").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = e.target.dataset.id;
      selectedCountries = selectedCountries.filter(c => c.id !== id);
      populateSelect();
      renderCountries();
    });
  });
}

// Save list to chrome.storage
saveBtn.addEventListener("click", () => {
  const ids = selectedCountries.map(c => c.id);
  chrome.storage.local.set({ savedIds: ids }, () => {
    saveMsg.style.display = "block";
    setTimeout(() => (saveMsg.style.display = "none"), 2000);
  });
});

// Load from storage
function loadSaved() {
  chrome.storage.local.get("savedIds", result => {
    if (result.savedIds) {
      selectedCountries = result.savedIds
        .map(id => [...DEFAULT_COUNTRIES, ...EXTRA_COUNTRIES].find(c => c.id === id))
        .filter(Boolean);
    }
    // Ensure India always first
    const india = DEFAULT_COUNTRIES.find(c => c.id === "IN");
    selectedCountries = [india, ...selectedCountries.filter(c => c.id !== "IN")];
    populateSelect();
    renderCountries();
  });
}

// Auto update every second
setInterval(() => renderCountries(), 1000);

// Initialize
document.addEventListener("DOMContentLoaded", loadSaved);

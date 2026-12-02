
const championshipDrivers = [
  "Alex",
  "BlindArchitect",
  "Bolt",
  "Chancho",
  "Django",
  "jaymazin",
  "Kermit",
  "Maian",
  "Socks",
  "Spicoli"
];

function displayDriverRoster() {
  const roster = document.getElementById("driver-roster");

  if (!roster) return;

  roster.innerHTML = championshipDrivers.map((driver, index) => `
    <div class="roster-driver">
      <span class="roster-number">${String(index + 1).padStart(2, "0")}</span>
      <span class="roster-name">${driver}</span>
      <span class="roster-status">ACTIVE</span>
    </div>
  `).join("");
}

document.addEventListener("DOMContentLoaded", displayDriverRoster);

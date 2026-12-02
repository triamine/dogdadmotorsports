
const RACE_DRIVERS = [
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

function startRaceResults() {
  const app = document.getElementById("race-results-app");
  if (!app) return;

  const championship = document.body.dataset.championship;

  if (!["mx5", "f4", "ministock"].includes(championship)) {
    app.textContent = "Championship not configured.";
    return;
  }

  const storageKey = `leagueHQ_results_${championship}`;
  const pointsKey = "leagueHQ_custom_points";

  function getResults() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  function getPoints() {
    try {
      const saved = JSON.parse(localStorage.getItem(pointsKey));

      if (
        Array.isArray(saved) &&
        saved.length === 10 &&
        saved.every(value =>
          Number.isInteger(value) && value >= 0 && value <= 1000
        )
      ) {
        return saved;
      }
    } catch (error) {
      console.error("Could not read scoring settings:", error);
    }

    return [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[character]);
  }

  function render() {
    const results = getResults();

    app.innerHTML = `
      <section class="rr-section">
        <h2>Enter Race Results</h2>
        <p class="rr-description">
          Select the finishing order for this championship.
          Points will be calculated automatically.
        </p>

        <form id="race-entry-form">
          <label class="rr-label" for="race-name">Race name</label>
          <input
            id="race-name"
            class="rr-input"
            type="text"
            placeholder="Example: Round 1 - Daytona"
            required
          >

          <label class="rr-label" for="race-date">Race date</label>
          <input
            id="race-date"
            class="rr-input"
            type="date"
            required
          >

          <h3>Finishing Order</h3>
          

<div id="race-finishing-order">
  ${RACE_DRIVERS.map((driver, index) => `
    <div class="rr-driver-entry">
      <div class="rr-position">
        <span class="rr-place">${index + 1}</span>
        <select
          class="rr-select"
          data-position="${index}"
          required
          aria-label="Position ${index + 1}"
        >
          <option value="">Select driver</option>
          ${RACE_DRIVERS.map(name => `
            <option value="${escapeHTML(name)}">
              ${escapeHTML(name)}
            </option>
          `).join("")}
        </select>
      </div>

      <div class="rr-extra-fields">
        <select
          class="rr-select-status"
          data-status="${escapeHTML(driver)}"
          aria-label="${escapeHTML(driver)} status"
        >
          <option value="Finished">Finished</option>
          <option value="DNF">DNF</option>
          <option value="DNS">DNS</option>
          <option value="DSQ">DSQ</option>
        </select>

        <input
          class="rr-penalty"
          type="number"
          min="0"
          max="3600"
          step="1"
          value="0"
          data-penalty="${escapeHTML(driver)}"
          aria-label="${escapeHTML(driver)} penalty in seconds"
          title="Penalty in seconds"
        >
        <span>sec penalty</span>
      </div>
    </div>
  `).join("")}
</div>

  ${RACE_DRIVERS.map((driver, index) => `
    <div class="rr-driver-entry">
      <div class="rr-position">
        <span class="rr-place">${index + 1}</span>
        <select
          class="rr-select"
          data-position="${index}"
          required
          aria-label="Position ${index + 1}"
        >
          <option value="">Select driver</option>
          ${RACE_DRIVERS.map(name => `
            <option value="${escapeHTML(name)}">
              ${escapeHTML(name)}
            </option>
          `).join("")}
        </select>
      </div>

      <div class="rr-extra-fields">
        <select
          class="rr-select-status"
          data-status="${escapeHTML(driver)}"
          aria-label="${escapeHTML(driver)} status"
        >
          <option value="Finished">Finished</option>
          <option value="DNF">DNF</option>
          <option value="DNS">DNS</option>
          <option value="DSQ">DSQ</option>
        </select>

        <input
          class="rr-penalty"
          type="number"
          min="0"
          max="3600"
          step="1"
          value="0"
          data-penalty="${escapeHTML(driver)}"
          aria-label="${escapeHTML(driver)} penalty in seconds"
          title="Penalty in seconds"
        >
        <span>sec penalty</span>
      </div>
    </div>
  `).join("")}
</div>

            ${RACE_DRIVERS.map((driver, index) => `
              <div class="rr-position">
                <span class="rr-place">${index + 1}</span>
                <select
                  class="rr-select"
                  data-position="${index}"
                  required
                  aria-label="Position ${index + 1}"
                >
                  <option value="">Select driver</option>
                  ${RACE_DRIVERS.map(name => `
                    <option value="${escapeHTML(name)}">
                      ${escapeHTML(name)}
                    </option>
                  `).join("")}
                </select>
              </div>
            `).join("")}
          </div>

          <button class="rr-button" type="submit">
            SAVE RACE RESULTS
          </button>

          <p id="rr-message" class="rr-message" role="status"></p>
        </form>
      </section>

      <section class="rr-section">
        <h2>Championship Standings</h2>
        <div id="rr-standings"></div>
      </section>

      <section class="rr-section">
        <h2>Saved Race Results</h2>
        <div id="rr-history"></div>
      </section>
    `;

    // Prevent the same driver from being selected twice.
    const selects = [...app.querySelectorAll(".rr-select")];

    function updateDriverOptions() {
      const selected = selects.map(select => select.value);

      selects.forEach((select, index) => {
        [...select.options].forEach(option => {
          if (!option.value) return;

          const usedElsewhere = selected.some(
            (name, otherIndex) =>
              name === option.value && otherIndex !== index
          );

          option.disabled = usedElsewhere;
        });
      });
    }

    selects.forEach(select => {
      select.addEventListener("change", updateDriverOptions);
    });

    app.querySelector("#race-entry-form")
      .addEventListener("submit", saveRace);

    renderStandings();
    renderHistory();
  }


function saveRace(event) {
  event.preventDefault();

  const name = app.querySelector("#race-name").value.trim();
  const date = app.querySelector("#race-date").value;
  const message = app.querySelector("#rr-message");

  const selects = [...app.querySelectorAll(".rr-select")];

  const finishingOrder = selects.map(select => select.value);

  if (!name || !date) {
    message.textContent = "Enter a race name and date.";
    return;
  }

  if (finishingOrder.some(driver => !driver)) {
    message.textContent = "Select all 10 drivers.";
    return;
  }

  if (new Set(finishingOrder).size !== RACE_DRIVERS.length) {
    message.textContent = "Each driver can only appear once.";
    return;
  }

  const statuses = {};
  const penalties = {};

  for (const driver of finishingOrder) {
    const status = app.querySelector(
      `[data-status="${driver}"]`
    )?.value || "Finished";

    const penalty = Number(
      app.querySelector(`[data-penalty="${driver}"]`)?.value || 0
    );

    if (!["Finished", "DNF", "DNS", "DSQ"].includes(status)) {
      message.textContent = "Invalid driver status.";
      return;
    }

    if (!Number.isFinite(penalty) || penalty < 0 || penalty > 3600) {
      message.textContent = "Penalties must be between 0 and 3600 seconds.";
      return;
    }

    statuses[driver] = status;
    penalties[driver] = penalty;
  }

  const results = getResults();

  results.push({
    id: Date.now().toString(),
    name,
    date,
    finishingOrder,
    statuses,
    penalties
  });

  try {
    localStorage.setItem(storageKey, JSON.stringify(results));
  } catch (error) {
    message.textContent = "Could not save race results.";
    console.error(error);
    return;
  }

  render();
  app.querySelector("#rr-message").textContent =
    "Race results saved successfully!";
}


    const name = app.querySelector("#race-name").value.trim();
    const date = app.querySelector("#race-date").value;

    const finishingOrder = [
      ...app.querySelectorAll(".rr-select")
    ].map(select => select.value);

    const message = app.querySelector("#rr-message");

    if (!name || !date) {
      message.textContent = "Enter a race name and date.";
      return;
    }

    if (finishingOrder.some(driver => !driver)) {
      message.textContent = "Select all 10 finishing positions.";
      return;
    }

    if (new Set(finishingOrder).size !== RACE_DRIVERS.length) {
      message.textContent = "Each driver can only appear once.";
      return;
    }

    const results = getResults();

    const race = {
      id: Date.now().toString(),
      name,
      date,
      finishingOrder
    };

    results.push(race);

    try {
      localStorage.setItem(storageKey, JSON.stringify(results));
    } catch (error) {
      message.textContent = "Could not save race results.";
      console.error(error);
      return;
    }

    render();
    app.querySelector("#rr-message").textContent =
      "Race results saved successfully!";
  }

  function calculateStandings() {
    const results = getResults();
    const points = getPoints();

    const standings = RACE_DRIVERS.map(driver => ({
      driver,
      points: 0,
      wins: 0,
      podiums: 0,
      races: 0
    }));

    results.forEach(race => {
      race.finishingOrder.forEach((driver, index) => {
        const entry = standings.find(item => item.driver === driver);
        if (!entry) return;

        entry.points += points[index] || 0;
        entry.races += 1;

        if (index === 0) entry.wins += 1;
        if (index < 3) entry.podiums += 1;
      });
    });

    return standings.sort((a, b) =>
      b.points - a.points ||
      b.wins - a.wins ||
      b.podiums - a.podiums ||
      a.driver.localeCompare(b.driver)
    );
  }

  function renderStandings() {
    const container = app.querySelector("#rr-standings");
    const standings = calculateStandings();
    const results = getResults();
    const titles = {
      mx5: "MX-5 Drivers’ Championship",
      f4: "DDM Formula 4 Drivers’ Championship",
      ministock: "Mini Stock Drivers’ Championship"
    };
    const title = titles[championship] || "Drivers’ Championship";
    const palette = ["#f58220", "#0784c5", "#e91e63", "#ef476f", "#667487", "#0b8dbb", "#7c3aed", "#d97706", "#0891b2", "#be123c"];
    const colorFor = driver => palette[Math.max(0, RACE_DRIVERS.indexOf(driver)) % palette.length];
    const maxPoints = Math.max(1, ...standings.map(entry => entry.points));

    // Build cumulative points after each saved round, in the order races were entered.
    const cumulative = RACE_DRIVERS.map(driver => ({ driver, values: [0], total: 0 }));
    results.forEach(race => {
      (race.finishingOrder || []).forEach((driver, index) => {
        const entry = cumulative.find(item => item.driver === driver);
        if (entry) entry.total += getPoints()[index] || 0;
      });
      cumulative.forEach(entry => entry.values.push(entry.total));
    });

    const width = 920, height = 360, left = 54, right = 150, top = 22, bottom = 54;
    const plotW = width - left - right, plotH = height - top - bottom;
    const chartMax = Math.max(25, Math.ceil(maxPoints / 25) * 25);
    const x = i => left + (results.length ? (i / results.length) * plotW : 0);
    const y = value => top + plotH - (value / chartMax) * plotH;
    const ticks = 5;
    const grid = Array.from({length:ticks+1},(_,i)=>{
      const value=Math.round(chartMax*i/ticks);
      return `<line class="stand-gridline" x1="${left}" y1="${y(value)}" x2="${left+plotW}" y2="${y(value)}"/><text class="stand-axis-label" x="${left-10}" y="${y(value)+4}" text-anchor="end">${value}</text>`;
    }).join("");
    const xLabels = [`<text class="stand-axis-label" x="${x(0)}" y="${height-20}" text-anchor="middle">Start</text>`, ...results.map((race,i)=>`<text class="stand-axis-label" x="${x(i+1)}" y="${height-20}" text-anchor="middle">${escapeHTML((race.name || `R${i+1}`).replace(/^.*?(?:round|gp)\s*\d*\s*[-:·]?\s*/i,'').slice(0,12) || `R${i+1}`)}</text>`)].join("");
    const lines = cumulative.filter(entry => entry.total > 0).map(entry => {
      const color = colorFor(entry.driver);
      const points = entry.values.map((value,i)=>`${x(i)},${y(value)}`).join(" ");
      const finalY=y(entry.total);
      return `<g class="stand-line" style="--driver-color:${color}"><polyline points="${points}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${entry.values.map((value,i)=>`<circle cx="${x(i)}" cy="${y(value)}" r="4" fill="white" stroke="${color}" stroke-width="2"/>`).join("")}<text class="stand-end-label" x="${left+plotW+12}" y="${finalY+4}" fill="${color}">${escapeHTML(entry.driver)} · ${entry.total}</text></g>`;
    }).join("");
    const legend = standings.map(entry=>`<span class="stand-legend-item"><i style="background:${colorFor(entry.driver)}"></i>${escapeHTML(entry.driver)}</span>`).join("");

    container.innerHTML = `
      <section class="standings-summary">
        <h2 class="standings-title">${title}</h2>
        ${results.length ? `
          <div class="standings-chart-wrap"><div class="standings-chart-scroll">
            <svg class="standings-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Cumulative drivers championship points chart">
              ${grid}${xLabels}${lines || ''}
            </svg>
          </div><div class="standings-legend">${legend}</div></div>
        ` : '<p class="rr-empty">The points chart will appear once race results have been saved.</p>'}
        <h3 class="standings-table-title">${title}</h3>
        <div class="rr-table-wrap standings-table-wrap">
          <table class="rr-table standings-table">
            <thead><tr><th>Pos</th><th>Driver</th><th>Status</th><th>Points</th></tr></thead>
            <tbody>${standings.map((entry,index)=>`
              <tr>
                <td class="stand-pos">${index+1}</td>
                <td><span class="stand-driver"><i style="background:${colorFor(entry.driver)}"></i><strong>${escapeHTML(entry.driver)}</strong></span></td>
                <td class="stand-status">${index===0 && entry.points>0?'Leader':'—'}</td>
                <td class="stand-points"><strong>${entry.points}</strong><span class="stand-points-bar"><i style="width:${(entry.points/maxPoints)*100}%;background:${colorFor(entry.driver)}"></i></span></td>
              </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function renderHistory() {
    const container = app.querySelector("#rr-history");
    const results = getResults();

    if (!results.length) {
      container.innerHTML =
        '<p class="rr-empty">No race results have been entered yet.</p>';
      return;
    }

    container.innerHTML = [...results].reverse().map(race => `
      <article class="rr-race-card">
        <h3>${escapeHTML(race.name)}</h3>
        <p>${escapeHTML(race.date)}</p>
        <ol>
          ${race.finishingOrder.map(driver => `
            <li>${escapeHTML(driver)}</li>
          `).join("")}
        </ol>
        <button
          class="rr-delete"
          data-delete="${escapeHTML(race.id)}"
          type="button"
        >
          DELETE RESULT
        </button>
      </article>
    `).join("");

    container.querySelectorAll("[data-delete]").forEach(button => {
      button.addEventListener("click", () => {
        if (!confirm("Delete this race result?")) return;

        const updated = getResults().filter(
          race => race.id !== button.dataset.delete
        );

        localStorage.setItem(storageKey, JSON.stringify(updated));
        render();
      });
    });

  render();
}

document.addEventListener("DOMContentLoaded", startRaceResults);

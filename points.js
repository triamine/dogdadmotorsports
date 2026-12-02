
const POINTS_STORAGE_KEY = "leagueHQ_custom_points";

// All positions start at zero until you choose your scoring system.
const DEFAULT_POINTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];

function loadPoints() {
  try {
    const saved = JSON.parse(localStorage.getItem(POINTS_STORAGE_KEY));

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
    console.error("Could not load points settings:", error);
  }

  return [...DEFAULT_POINTS];
}

function createPointsEditor() {
  const style = document.createElement("style");

  style.textContent = `
    .points-editor {
      margin: 35px 0;
      padding: 24px;
      background: white;
      border-left: 5px solid #d71920;
      box-shadow: 0 5px 20px #0000000b;
    }

    .points-editor h2 {
      font-family: 'Barlow Condensed', sans-serif;
      font-size: 30px;
      text-transform: uppercase;
      margin-bottom: 6px;
    }

    .points-description {
      color: #666;
      margin-bottom: 20px;
      line-height: 1.5;
    }

    .points-table {
      width: 100%;
      border-collapse: collapse;
    }

    .points-table th,
    .points-table td {
      padding: 10px;
      border-bottom: 1px solid #e5e5e5;
      text-align: left;
    }

    .points-table th {
      font-size: 13px;
      text-transform: uppercase;
      color: #777;
    }

    .points-table input {
      width: 90px;
      padding: 9px;
      border: 1px solid #ccc;
      border-radius: 3px;
      font: inherit;
    }

    .points-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 20px;
    }

    .points-actions button {
      padding: 11px 18px;
      border: 0;
      background: #171717;
      color: white;
      font-weight: 700;
      cursor: pointer;
    }

    .points-actions button.save {
      background: #d71920;
    }

    .points-actions button:hover {
      opacity: .85;
    }

    .points-message {
      margin-top: 14px;
      font-size: 14px;
      color: #555;
    }

    @media (max-width: 500px) {
      .points-editor {
        padding: 16px;
      }

      .points-table input {
        width: 70px;
      }
    }
  `;

  document.head.appendChild(style);

  const editor = document.createElement("section");
  editor.className = "points-editor";

  editor.innerHTML = `
    <h2>Championship Points System</h2>

    <p class="points-description">
      Set the points awarded for each finishing position.
      These settings are shared by MX-5, F4, and Mini Stock.
      Use zero for positions that do not receive points.
    </p>

    <table class="points-table">
      <thead>
        <tr>
          <th>Position</th>
          <th>Points awarded</th>
        </tr>
      </thead>
      <tbody>
        ${DEFAULT_POINTS.map((points, index) => `
          <tr>
            <td>${index + 1}${["st", "nd", "rd"][index] || "th"} place</td>
            <td>
              <input
                type="number"
                min="0"
                max="1000"
                step="1"
                value="${points}"
                data-position="${index}"
                aria-label="Points for position ${index + 1}"
              >
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>

    <div class="points-actions">
      <button class="save" id="save-points">SAVE POINTS</button>
      <button id="reset-points">RESET TO ZERO</button>
    </div>

    <p class="points-message" id="points-message">
      No custom points have been saved yet.
    </p>
  `;

  const main = document.querySelector("main");

  if (!main) {
    console.error("Could not find the main page element.");
    return;
  }

  main.appendChild(editor);

  const inputs = editor.querySelectorAll("input");
  const message = editor.querySelector("#points-message");

  function displayPoints(points) {
    inputs.forEach((input, index) => {
      input.value = points[index];
    });
  }

  displayPoints(loadPoints());

  if (localStorage.getItem(POINTS_STORAGE_KEY)) {
    message.textContent = "Saved scoring system loaded.";
  }

  editor.querySelector("#save-points").addEventListener("click", () => {
    const points = [];

    for (const input of inputs) {
      const value = Number(input.value);

      if (
        input.value.trim() === "" ||
        !Number.isInteger(value) ||
        value < 0 ||
        value > 1000
      ) {
        message.textContent =
          "Please enter whole numbers between 0 and 1000.";
        return;
      }

      points.push(value);
    }

    try {
      localStorage.setItem(POINTS_STORAGE_KEY, JSON.stringify(points));
      message.textContent =
        "Scoring system saved! It is shared across all three championships.";
    } catch (error) {
      message.textContent =
        "Could not save settings in this browser.";
      console.error(error);
    }
  });

  editor.querySelector("#reset-points").addEventListener("click", () => {
    displayPoints(DEFAULT_POINTS);
    localStorage.removeItem(POINTS_STORAGE_KEY);
    message.textContent = "Scoring system reset to zero.";
  });
}

document.addEventListener("DOMContentLoaded", createPointsEditor);

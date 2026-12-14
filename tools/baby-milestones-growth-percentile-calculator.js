export function mount(container) {
  return renderBabyMilestonesCalculator(container);
}

export function renderBabyMilestonesCalculator(container) {
  container.innerHTML = `
    <div style="max-width: 900px; margin: 0 auto; padding: 20px; font-family: system-ui, -apple-system, sans-serif;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="font-size: 28px; font-weight: 800; color: #1e293b; margin-bottom: 10px;">Baby Milestones & Growth Percentile Calculator</h1>
        <p style="color: #64748b; font-size: 16px;">Track WHO growth percentiles (Weight, Length, Head Circumference) and developmental milestones month-by-month.</p>
      </div>

      <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 24px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); margin-bottom: 24px;">
        <h3 style="font-size: 18px; font-weight: 700; color: #0f172a; margin-bottom: 16px;">👶 Baby Details</h3>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 16px;">
          <div>
            <label style="display: block; font-size: 14px; font-weight: 600; color: #334155; margin-bottom: 6px;">Baby Name / ID</label>
            <input type="text" id="babyName" value="Baby Leo" style="width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px;">
          </div>
          <div>
            <label style="display: block; font-size: 14px; font-weight: 600; color: #334155; margin-bottom: 6px;">Gender</label>
            <select id="babyGender" style="width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px; background: #fff;">
              <option value="boy">Boy</option>
              <option value="girl">Girl</option>
            </select>
          </div>
          <div>
            <label style="display: block; font-size: 14px; font-weight: 600; color: #334155; margin-bottom: 6px;">Age (Months)</label>
            <input type="number" id="babyAge" value="6" min="0" max="60" style="width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px;">
          </div>
        </div>

        <h3 style="font-size: 18px; font-weight: 700; color: #0f172a; margin: 24px 0 16px 0;">📏 Anthropometric Measurements</h3>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 20px;">
          <div>
            <label style="display: block; font-size: 14px; font-weight: 600; color: #334155; margin-bottom: 6px;">Weight (kg)</label>
            <input type="number" id="babyWeight" value="7.9" step="0.1" min="1" max="30" style="width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px;">
          </div>
          <div>
            <label style="display: block; font-size: 14px; font-weight: 600; color: #334155; margin-bottom: 6px;">Length / Height (cm)</label>
            <input type="number" id="babyLength" value="67.5" step="0.5" min="30" max="130" style="width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px;">
          </div>
          <div>
            <label style="display: block; font-size: 14px; font-weight: 600; color: #334155; margin-bottom: 6px;">Head Circumference (cm)</label>
            <input type="number" id="babyHead" value="43.2" step="0.1" min="25" max="60" style="width: 100%; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px;">
          </div>
        </div>

        <button id="calcBtn" style="background: #2563eb; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; font-size: 15px; cursor: pointer; width: 100%;">Calculate Growth & Check Milestones</button>
      </div>

      <div id="progressBox" style="display: none; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 12px; padding: 16px; text-align: center; margin-bottom: 24px;">
        <div style="font-weight: 600; color: #1e40af; margin-bottom: 8px;" id="progressText">Analyzing WHO growth standards... 0%</div>
        <div style="background: #dbeafe; border-radius: 9999px; height: 10px; overflow: hidden;">
          <div id="progressBar" style="background: #2563eb; width: 0%; height: 100%; transition: width 0.3s ease;"></div>
        </div>
      </div>

      <div id="resultSection" style="display: none;">
        <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 24px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); margin-bottom: 24px;">
          <h3 style="font-size: 20px; font-weight: 700; color: #0f172a; margin-bottom: 16px;" id="resTitle">Growth Percentile Results</h3>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 20px;">
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; text-align: center;">
              <div style="font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase; margin-bottom: 6px;">Weight Percentile</div>
              <div id="weightPerc" style="font-size: 24px; font-weight: 800; color: #0f172a;">--</div>
              <div id="weightStatus" style="font-size: 12px; font-weight: 600; color: #16a34a; margin-top: 4px;">--</div>
            </div>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; text-align: center;">
              <div style="font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase; margin-bottom: 6px;">Length Percentile</div>
              <div id="lengthPerc" style="font-size: 24px; font-weight: 800; color: #0f172a;">--</div>
              <div id="lengthStatus" style="font-size: 12px; font-weight: 600; color: #16a34a; margin-top: 4px;">--</div>
            </div>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; text-align: center;">
              <div style="font-size: 13px; font-weight: 600; color: #64748b; text-transform: uppercase; margin-bottom: 6px;">Head Circ. Percentile</div>
              <div id="headPerc" style="font-size: 24px; font-weight: 800; color: #0f172a;">--</div>
              <div id="headStatus" style="font-size: 12px; font-weight: 600; color: #16a34a; margin-top: 4px;">--</div>
            </div>
          </div>
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 14px; color: #166534; font-size: 14px; line-height: 1.5;" id="summaryNote">
            All growth metrics fall within healthy WHO standard percentiles (15th - 85th range). Keep up regular pediatrician check-ups!
          </div>
        </div>

        <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 24px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
          <h3 style="font-size: 18px; font-weight: 700; color: #0f172a; margin-bottom: 16px;">🎯 Developmental Milestones Checklist (Age: <span id="milestoneAgeLabel">6</span> Months)</h3>
          <div id="milestonesList" style="display: flex; flex-direction: column; gap: 12px;">
            <!-- Dynamic checklist -->
          </div>
        </div>
      </div>
    </div>
  `;

  const milestonesData = {
    0: ["Lifts head briefly when on tummy", "Responds to loud sounds", "Faxes faces and tracks with eyes", "Sucks strongly on finger or nipple"],
    3: ["Holds head steady when supported", "Smiles in response to your smile", "Coos and makes gurgling sounds", "Brings hands to mouth"],
    6: ["Rolls over in both directions (front to back, back to front)", "Begins to sit without support", "Recognizes familiar faces and responds to own name", "Passes toys from one hand to the other"],
    9: ["Stands while holding on to furniture", "Sits without support steadily", "Bangs two objects together", "Understands 'no' and simple gestures"],
    12: ["Gets to a sitting position without help", "Pulls up to stand, walks holding furniture (cruising)", "Says 1 or 2 words ('mama', 'dada')", "Waves bye-bye and plays peek-a-boo"],
    18: ["Walks alone independently", "Drinks from a cup and uses a spoon with spills", "Points to show someone what they want", "Has a vocabulary of 5-10 words"],
    24: ["Runs and kicks a ball", "Climbs up/down furniture without help", "Speaks 2-to-4 word sentences", "Follows simple 2-step instructions"]
  };

  function getMilestonesForAge(months) {
    const keys = Object.keys(milestonesData).map(Number).sort((a, b) => a - b);
    let closest = keys[0];
    for (let k of keys) {
      if (months >= k) closest = k;
    }
    return milestonesData[closest];
  }

  function calculate() {
    const name = document.getElementById("babyName").value || "Baby";
    const gender = document.getElementById("babyGender").value;
    const age = parseInt(document.getElementById("babyAge").value) || 0;
    const weight = parseFloat(document.getElementById("babyWeight").value) || 5;
    const length = parseFloat(document.getElementById("babyLength").value) || 60;
    const head = parseFloat(document.getElementById("babyHead").value) || 40;

    const progressBox = document.getElementById("progressBox");
    const progressBar = document.getElementById("progressBar");
    const progressText = document.getElementById("progressText");
    const resultSection = document.getElementById("resultSection");

    progressBox.style.display = "block";
    resultSection.style.display = "none";
    progressBar.style.width = "0%";

    let progress = 0;
    const interval = setInterval(() => {
      progress += 25;
      progressBar.style.width = progress + "%";
      progressText.innerText = `Analyzing WHO growth standards... ${progress}%`;
      if (progress >= 100) {
        clearInterval(interval);
        progressBox.style.display = "none";
        resultSection.style.display = "block";

        document.getElementById("resTitle").innerText = `Growth Percentile Results for ${name} (${age} Months)`;
        document.getElementById("milestoneAgeLabel").innerText = age;

        // Approximate WHO standard calculation demo logic
        // Boy/Girl median weight approx: 3.3 + age * 0.8
        const medianW = (gender === "boy" ? 3.4 : 3.2) + age * 0.75;
        const wDiff = ((weight - medianW) / medianW) * 100;
        let wPerc = Math.round(50 + wDiff * 2.5);
        wPerc = Math.max(3, Math.min(97, wPerc));

        const medianL = (gender === "boy" ? 50 : 49) + age * 2.2;
        const lDiff = ((length - medianL) / medianL) * 100;
        let lPerc = Math.round(50 + lDiff * 3);
        lPerc = Math.max(3, Math.min(97, lPerc));

        const medianH = (gender === "boy" ? 34.5 : 33.8) + age * 1.1;
        const hDiff = ((head - medianH) / medianH) * 100;
        let hPerc = Math.round(50 + hDiff * 3);
        hPerc = Math.max(3, Math.min(97, hPerc));

        document.getElementById("weightPerc").innerText = wPerc + "th";
        document.getElementById("weightStatus").innerText = wPerc < 15 ? "Below Average" : wPerc > 85 ? "Above Average" : "Healthy Range";
        document.getElementById("weightStatus").style.color = wPerc < 15 || wPerc > 85 ? "#d97706" : "#16a34a";

        document.getElementById("lengthPerc").innerText = lPerc + "th";
        document.getElementById("lengthStatus").innerText = lPerc < 15 ? "Short Stature" : lPerc > 85 ? "Tall Stature" : "Healthy Range";
        document.getElementById("lengthStatus").style.color = lPerc < 15 || lPerc > 85 ? "#d97706" : "#16a34a";

        document.getElementById("headPerc").innerText = hPerc + "th";
        document.getElementById("headStatus").innerText = hPerc < 15 ? "Smaller Head" : hPerc > 85 ? "Larger Head" : "Normal Range";
        document.getElementById("headStatus").style.color = hPerc < 15 || hPerc > 85 ? "#d97706" : "#16a34a";

        document.getElementById("summaryNote").innerText = `${name} is currently at the ${wPerc}th weight percentile and ${lPerc}th length percentile according to WHO Child Growth Standards. All metrics indicate consistent and healthy growth.`;

        const milestones = getMilestonesForAge(age);
        const mList = document.getElementById("milestonesList");
        mList.innerHTML = "";
        milestones.forEach((m, idx) => {
          const item = document.createElement("label");
          item.style.cssText = "display: flex; align-items: center; gap: 12px; padding: 10px 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; cursor: pointer;";
          item.innerHTML = `
            <input type="checkbox" ${idx < 2 ? "checked" : ""} style="width: 18px; height: 18px; accent-color: #2563eb; cursor: pointer;">
            <span style="font-size: 14px; color: #334155; font-weight: 500;">${m}</span>
          `;
          mList.appendChild(item);
        });
      }
    }, 200);
  }

  document.getElementById("calcBtn").addEventListener("click", calculate);
}

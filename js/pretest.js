/* ==========================================================================
   pretest.js
   10 Multiple Choice Questions for Pre-Experiment Assessment + Reusable Quiz UI
   ========================================================================== */

(function () {
  "use strict";

  const pretestQuestions = [
    {
      q: "1. What are the two primary functions of mineral insulating oil inside a power transformer?",
      options: [
        "Electrical insulation and thermal cooling",
        "Mechanical lubrication and voltage step-up",
        "Harmonic filtering and power factor correction",
        "Magnetic flux generation and core grounding"
      ],
      answer: 0,
      explanation: "Transformer oil provides high dielectric insulation between live windings and the grounded tank while dissipating core and copper heat via convection."
    },
    {
      q: "2. According to IEC 60156 and IS 6792 standards, what is the standard electrode gap spacing used for routine breakdown voltage (BDV) testing of transformer oil?",
      options: [
        "1.0 mm",
        "2.5 mm",
        "5.0 mm",
        "10.0 mm"
      ],
      answer: 1,
      explanation: "IEC 60156 and IS 6792 specify a standard electrode gap spacing of 2.5 mm ± 0.05 mm inside the oil test cell."
    },
    {
      q: "3. Which factor causes the most severe reduction in the dielectric breakdown voltage of mineral transformer oil?",
      options: [
        "A slight ambient drop from 25°C to 22°C",
        "Dissolved/emulsified moisture combined with suspended fibrous impurities",
        "Using brass electrodes instead of stainless steel electrodes",
        "Operating at 50 Hz instead of 60 Hz"
      ],
      answer: 1,
      explanation: "Moisture and suspended cellulose/carbon particles align along electric field lines to form conductive bridges and vapor cavities, drastically lowering BDV."
    },
    {
      q: "4. In high-voltage laboratory testing, what is the primary purpose of a standard air sphere-gap assembly (IEC 60052)?",
      options: [
        "To measure active power in kilowatts",
        "To measure and calibrate the peak value of high AC, DC, or impulse voltages",
        "To filter dissolved gases out of transformer oil",
        "To step down 11 kV to 230 V"
      ],
      answer: 1,
      explanation: "A standard air sphere gap exhibits a predictable breakdown voltage for a given sphere diameter, gap spacing, and air density, making it a fundamental peak-voltage measuring device."
    },
    {
      q: "5. If a digital AC voltmeter reads 40.0 kV RMS at breakdown, what is the corresponding peak breakdown voltage (assuming a sinusoidal 50 Hz waveform)?",
      options: [
        "28.28 kV",
        "40.00 kV",
        "56.57 kV",
        "80.00 kV"
      ],
      answer: 2,
      explanation: "For a sinusoidal waveform, V_peak = √2 × V_rms = 1.4142 × 40.0 kV ≈ 56.57 kV."
    },
    {
      q: "6. Why is a high-voltage current-limiting resistor connected in series between the HV testing transformer and the oil test cell?",
      options: [
        "To increase the applied test voltage",
        "To limit short-circuit arc current at breakdown and prevent excessive oil carbonization",
        "To convert AC voltage into DC voltage",
        "To warm up the oil sample before testing"
      ],
      answer: 1,
      explanation: "The series current-limiting resistor protects the HV transformer secondary winding and limits arc energy so the oil sample is not overly degraded by carbon soot during flashover."
    },
    {
      q: "7. How is the average dielectric strength (E_bd) of an oil sample calculated from the breakdown voltage (V_bd) and gap spacing (d)?",
      options: [
        "E_bd = V_bd × d",
        "E_bd = d / V_bd",
        "E_bd = V_bd / d",
        "E_bd = V_bd² / d"
      ],
      answer: 2,
      explanation: "Average electric field intensity (dielectric strength) across a uniform/quasi-uniform gap is E_bd = V_bd / d (expressed in kV/mm or kV/cm)."
    },
    {
      q: "8. What is the standard rate of voltage rise specified by IEC 60156 during a transformer oil BDV test?",
      options: [
        "0.1 kV/s",
        "2.0 kV/s",
        "10.0 kV/s",
        "25.0 kV/s"
      ],
      answer: 1,
      explanation: "IEC 60156 mandates a uniform rate of voltage rise of 2.0 kV/s ± 0.2 kV/s from zero until breakdown occurs."
    },
    {
      q: "9. Why does suspended solid matter with higher permittivity (ε_r ≈ 5) than transformer oil (ε_r ≈ 2.2) move into the inter-electrode gap?",
      options: [
        "Due to gravitational settling alone",
        "Due to dielectrophoretic forces pulling higher-permittivity particles toward regions of maximum electric field stress",
        "Due to magnetic induction from the transformer core",
        "Due to ultrasonic vibration of the glass cell"
      ],
      answer: 1,
      explanation: "Particles with ε_particle > ε_oil experience a net dielectrophoretic force directed toward the strongest electric field gradient between the spheres."
    },
    {
      q: "10. At Normal Temperature and Pressure (20°C, 760 mmHg), how does the dielectric strength of clean transformer oil compare to atmospheric air?",
      options: [
        "Clean oil has roughly 8 to 10 times higher dielectric strength than air",
        "Air has higher dielectric strength than clean transformer oil",
        "Both air and clean oil break down at exactly 3 kV/mm",
        "Clean oil cannot break down under AC voltage"
      ],
      answer: 0,
      explanation: "Atmospheric air breaks down at ~3 kV_peak/mm (~2.12 kV_rms/mm), whereas clean transformer oil withstands ~20–28 kV_rms/mm."
    }
  ];

  // Reusable Quiz Controller for both Pretest and Posttest
  function createQuizController(containerId, questions, quizTitle) {
    const state = {
      currentIdx: 0,
      userAnswers: new Array(questions.length).fill(null),
      submitted: false
    };

    function render() {
      const container = document.getElementById(containerId);
      if (!container) return;

      const qObj = questions[state.currentIdx];
      const total = questions.length;
      const answeredCount = state.userAnswers.filter(a => a !== null).length;

      let scoreHtml = "";
      if (state.submitted) {
        const score = questions.reduce((acc, q, idx) => acc + (state.userAnswers[idx] === q.answer ? 1 : 0), 0);
        const pct = Math.round((score / total) * 100);
        scoreHtml = `
          <div class="quiz-score-banner">
            <strong>${quizTitle} Completed!</strong> You scored <strong>${score} out of ${total} (${pct}%)</strong>.
            Use the question numbers or Previous/Next buttons below to review explanations for every question.
          </div>
        `;
      }

      const pillsHtml = questions.map((_, idx) => {
        let cls = "q-pill";
        if (idx === state.currentIdx) cls += " current";
        else if (state.userAnswers[idx] !== null) cls += " answered";
        return `<button class="${cls}" data-qidx="${idx}">${idx + 1}</button>`;
      }).join("");

      const optionsHtml = qObj.options.map((optText, optIdx) => {
        const isSelected = state.userAnswers[state.currentIdx] === optIdx;
        let labelCls = "quiz-option-label";
        if (state.submitted) {
          if (optIdx === qObj.answer) labelCls += " correct-ans";
          else if (isSelected && optIdx !== qObj.answer) labelCls += " wrong-ans";
        } else if (isSelected) {
          labelCls += " selected";
        }

        return `
          <label class="${labelCls}">
            <input type="radio" name="${containerId}_q" value="${optIdx}" ${isSelected ? "checked" : ""} ${state.submitted ? "disabled" : ""} />
            <span>${optText}</span>
          </label>
        `;
      }).join("");

      const explanationHtml = state.submitted
        ? `<div class="quiz-explanation"><strong>Explanation:</strong> ${qObj.explanation}</div>`
        : "";

      container.innerHTML = `
        ${scoreHtml}
        <div class="quiz-top-bar">
          <span class="quiz-progress-text">Question ${state.currentIdx + 1} of ${total} (Answered: ${answeredCount}/${total})</span>
          <div class="quiz-q-pills">${pillsHtml}</div>
        </div>
        <div class="quiz-question-text">${qObj.q}</div>
        <div class="quiz-options-list">${optionsHtml}</div>
        ${explanationHtml}
        <div class="quiz-nav-footer">
          <div>
            <button class="vl-btn vl-btn-outline" id="${containerId}_prev" ${state.currentIdx === 0 ? "disabled" : ""}>&larr; Previous</button>
            <button class="vl-btn vl-btn-outline" id="${containerId}_next" ${state.currentIdx === total - 1 ? "disabled" : ""}>Next &rarr;</button>
          </div>
          <div>
            ${!state.submitted
              ? `<button class="vl-btn vl-btn-accent" id="${containerId}_submit">Submit ${quizTitle}</button>`
              : `<button class="vl-btn vl-btn-primary" id="${containerId}_retake">Retake ${quizTitle}</button>`
            }
          </div>
        </div>
      `;

      // Bind option selection
      container.querySelectorAll(`input[name="${containerId}_q"]`).forEach(radio => {
        radio.addEventListener("change", (e) => {
          state.userAnswers[state.currentIdx] = parseInt(e.target.value, 10);
          render();
        });
      });

      // Bind pill jumps
      container.querySelectorAll(".q-pill").forEach(btn => {
        btn.addEventListener("click", (e) => {
          state.currentIdx = parseInt(e.target.getAttribute("data-qidx"), 10);
          render();
        });
      });

      // Prev / Next
      const prevBtn = document.getElementById(`${containerId}_prev`);
      const nextBtn = document.getElementById(`${containerId}_next`);
      if (prevBtn) prevBtn.addEventListener("click", () => { if (state.currentIdx > 0) { state.currentIdx--; render(); } });
      if (nextBtn) nextBtn.addEventListener("click", () => { if (state.currentIdx < total - 1) { state.currentIdx++; render(); } });

      // Submit / Retake
      const submitBtn = document.getElementById(`${containerId}_submit`);
      if (submitBtn) {
        submitBtn.addEventListener("click", () => {
          state.submitted = true;
          render();
        });
      }
      const retakeBtn = document.getElementById(`${containerId}_retake`);
      if (retakeBtn) {
        retakeBtn.addEventListener("click", () => {
          state.currentIdx = 0;
          state.userAnswers = new Array(questions.length).fill(null);
          state.submitted = false;
          render();
        });
      }
    }

    return { render };
  }

  window.createQuizController = createQuizController;
  window.PretestModule = {
    init: function () {
      const ctrl = createQuizController("pretestContainer", pretestQuestions, "Pretest");
      ctrl.render();
    }
  };
})();

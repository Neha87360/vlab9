/* ==========================================================================
   simulation.js
   Interactive High-Voltage Transformer Oil & Air Sphere-Gap Simulation Engine.
   Renders AC Supply, Variac, HV Transformer, Test Cell / Sphere Electrodes,
   Contaminant Particles, Animated Electric Field Lines, and Breakdown Arc.
   ========================================================================== */

(function () {
  "use strict";

  const SimulationEngine = {
    canvas: null,
    ctx: null,
    animId: null,
    phase: 0,

    // Electrical & Physical State
    hvOn: false,
    tripped: false,
    autoRamping: false,
    lastRampTime: 0,

    testModel: "oil",          // "oil" or "air"
    oilCondition: "fresh",     // "fresh", "moisture", "impurity"
    sphereDia: 50,             // 25, 50, 100 mm (for air sphere gap)
    gapMm: 2.5,                // 1.0 to 5.0 mm

    appliedRmsKv: 0.0,         // 0 to 100 kV
    maxKv: 100.0,
    targetBreakdownKv: 63.5,
    lastBreakdownKv: null,
    sparkTimer: 0,

    // Visual Particles inside Oil Test Cell
    particles: [],

    // Educational Physical Models (kV RMS per mm)
    oilModels: {
      fresh: {
        label: "Fresh Transformer Oil",
        nominalKvPerMm: 25.4,
        scatter: 0.035,
        fluidColor: "rgba(253, 246, 178, 0.55)",
        specNote: "Nominal Dielectric Strength: ~25.4 kV/mm (IEC 60156 Pass: >50 kV @ 2.5 mm)"
      },
      moisture: {
        label: "Moisture-Contaminated Oil",
        nominalKvPerMm: 11.8,
        scatter: 0.05,
        fluidColor: "rgba(234, 218, 145, 0.72)",
        specNote: "Nominal Dielectric Strength: ~11.8 kV/mm (~45 ppm water — Cavitation bubble breakdown)"
      },
      impurity: {
        label: "Impurity-Contaminated Oil",
        nominalKvPerMm: 7.5,
        scatter: 0.06,
        fluidColor: "rgba(180, 155, 105, 0.80)",
        specNote: "Nominal Dielectric Strength: ~7.5 kV/mm (Suspended carbon/cellulose bridge formation)"
      }
    },

    init: function () {
      this.canvas = document.getElementById("hvLabCanvas");
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext("2d");

      this.initParticles();
      this.computeNextBreakdownTarget();
      this.bindControls();
      this.updateControlStates();
      this.updateDigitalMeters();
      this.startRenderLoop();
    },

    initParticles: function () {
      this.particles = [];
      for (let i = 0; i < 45; i++) {
        this.particles.push({
          x: 420 + Math.random() * 240,
          y: 125 + Math.random() * 195,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          size: 1.8 + Math.random() * 2.4
        });
      }
    },

    computeNextBreakdownTarget: function () {
      if (this.testModel === "oil") {
        const model = this.oilModels[this.oilCondition];
        // Slight non-linear volume effect + realistic trial-to-trial scatter
        const nonlinearFactor = 1 - 0.018 * (this.gapMm - 2.5);
        const randomFactor = 1 + (Math.random() * 2 - 1) * model.scatter;
        this.targetBreakdownKv = +(model.nominalKvPerMm * this.gapMm * nonlinearFactor * randomFactor).toFixed(2);
      } else {
        // Air Sphere-Gap Model (IEC 60052 empirical formula approximation for peak kV -> RMS kV)
        // Peak air breakdown ~ 3.0 * d + 1.35 * sqrt(d) (kV_peak), converted to RMS (/ 1.414)
        const diaFactor = this.sphereDia === 25 ? 0.97 : (this.sphereDia === 100 ? 1.03 : 1.0);
        const vPeakAir = (2.85 * this.gapMm + 1.15 * Math.sqrt(this.gapMm)) * diaFactor;
        const randomFactor = 1 + (Math.random() * 2 - 1) * 0.02;
        this.targetBreakdownKv = +((vPeakAir / Math.SQRT2) * randomFactor).toFixed(2);
      }

      const hintEl = document.getElementById("simPhysicsHint");
      if (hintEl) {
        const lowEst = (this.targetBreakdownKv * 0.96).toFixed(1);
        const highEst = (this.targetBreakdownKv * 1.04).toFixed(1);
        hintEl.textContent = `Expected Breakdown Window: ~${lowEst} – ${highEst} kV RMS @ ${this.gapMm.toFixed(1)} mm`;
      }
    },

    bindControls: function () {
      const testModelSelect = document.getElementById("testModelSelect");
      const oilConditionSelect = document.getElementById("oilConditionSelect");
      const sphereDiaSelect = document.getElementById("sphereDiaSelect");
      const gapSlider = document.getElementById("gapSlider");
      const voltageSlider = document.getElementById("voltageSlider");

      const btnStart = document.getElementById("btnStartHv");
      const btnStop = document.getElementById("btnStopHv");
      const btnReset = document.getElementById("btnResetHv");

      const btnDown2 = document.getElementById("btnVoltDown2");
      const btnDown05 = document.getElementById("btnVoltDown05");
      const btnUp05 = document.getElementById("btnVoltUp05");
      const btnUp2 = document.getElementById("btnVoltUp2");
      const btnAutoRamp = document.getElementById("btnAutoRamp");
      const btnRecord = document.getElementById("btnRecordTrial");

      testModelSelect.addEventListener("change", (e) => {
        this.testModel = e.target.value;
        const oilGroup = document.getElementById("oilConditionGroup");
        const airGroup = document.getElementById("airSphereGroup");
        const banner = document.getElementById("simModeBanner");

        if (this.testModel === "oil") {
          oilGroup.classList.remove("hidden");
          airGroup.classList.add("hidden");
          banner.innerHTML = "<strong>Active Mode:</strong> Transformer Oil BDV Test Cell (IEC 60156) — Observe how oil purity and gap spacing govern liquid dielectric breakdown.";
        } else {
          oilGroup.classList.add("hidden");
          airGroup.classList.remove("hidden");
          banner.innerHTML = "<strong>Active Mode:</strong> Standard Air Sphere-Gap Voltmeter (IEC 60052) — Measures peak AC breakdown voltage in atmospheric air (~3.0 kV<sub>peak</sub>/mm).";
        }
        this.resetSimulation();
      });

      oilConditionSelect.addEventListener("change", (e) => {
        this.oilCondition = e.target.value;
        const noteEl = document.getElementById("oilSpecNote");
        if (noteEl) noteEl.textContent = this.oilModels[this.oilCondition].specNote;
        this.resetSimulation();
      });

      sphereDiaSelect.addEventListener("change", (e) => {
        this.sphereDia = parseInt(e.target.value, 10);
        this.resetSimulation();
      });

      gapSlider.addEventListener("input", (e) => {
        this.gapMm = parseFloat(e.target.value);
        document.getElementById("gapDisplay").textContent = this.gapMm.toFixed(1) + " mm";
        this.computeNextBreakdownTarget();
        this.updateDigitalMeters();
        this.checkBreakdownCondition();
      });

      btnStart.addEventListener("click", () => {
        if (this.tripped) {
          this.resetSimulation();
        }
        this.hvOn = true;
        this.tripped = false;
        this.updateControlStates();
        this.updateDigitalMeters();
      });

      btnStop.addEventListener("click", () => {
        this.hvOn = false;
        this.autoRamping = false;
        this.updateControlStates();
      });

      btnReset.addEventListener("click", () => {
        this.resetSimulation();
      });

      voltageSlider.addEventListener("input", (e) => {
        if (!this.hvOn || this.tripped) return;
        this.autoRamping = false;
        this.setVoltage(parseFloat(e.target.value));
      });

      btnDown2.addEventListener("click", () => this.adjustVoltage(-2.0));
      btnDown05.addEventListener("click", () => this.adjustVoltage(-0.5));
      btnUp05.addEventListener("click", () => this.adjustVoltage(0.5));
      btnUp2.addEventListener("click", () => this.adjustVoltage(2.0));

      btnAutoRamp.addEventListener("click", () => {
        if (!this.hvOn || this.tripped) return;
        this.autoRamping = !this.autoRamping;
        this.lastRampTime = performance.now();
        this.updateControlStates();
      });

      btnRecord.addEventListener("click", () => {
        if (this.lastBreakdownKv !== null) {
          this.logCurrentBreakdown();
          btnRecord.disabled = true;
        }
      });
    },

    resetSimulation: function () {
      this.hvOn = false;
      this.tripped = false;
      this.autoRamping = false;
      this.appliedRmsKv = 0.0;
      this.sparkTimer = 0;

      const vSlider = document.getElementById("voltageSlider");
      if (vSlider) vSlider.value = "0";

      this.computeNextBreakdownTarget();
      this.updateControlStates();
      this.updateDigitalMeters();
    },

    adjustVoltage: function (delta) {
      if (!this.hvOn || this.tripped) return;
      this.autoRamping = false;
      this.setVoltage(this.appliedRmsKv + delta);
    },

    setVoltage: function (newKv) {
      const clamped = Math.max(0, Math.min(this.maxKv, newKv));
      this.appliedRmsKv = +clamped.toFixed(2);
      const vSlider = document.getElementById("voltageSlider");
      if (vSlider) vSlider.value = String(this.appliedRmsKv);

      this.updateDigitalMeters();
      this.checkBreakdownCondition();
    },

    checkBreakdownCondition: function () {
      if (!this.hvOn || this.tripped) return;

      if (this.appliedRmsKv >= this.targetBreakdownKv) {
        // Trigger Dielectric Breakdown Event!
        this.appliedRmsKv = this.targetBreakdownKv;
        this.lastBreakdownKv = this.targetBreakdownKv;
        this.tripped = true;
        this.hvOn = false;
        this.autoRamping = false;
        this.sparkTimer = 75; // Frames of visible arc flash

        const vSlider = document.getElementById("voltageSlider");
        if (vSlider) vSlider.value = String(this.appliedRmsKv);

        this.updateControlStates();
        this.updateDigitalMeters();

        const autoRec = document.getElementById("chkAutoRecord");
        if (autoRec && autoRec.checked) {
          this.logCurrentBreakdown();
        } else {
          const btnRecord = document.getElementById("btnRecordTrial");
          if (btnRecord) btnRecord.disabled = false;
        }
      }
    },

    logCurrentBreakdown: function () {
      if (this.lastBreakdownKv === null || !window.ObservationManager) return;
      const condKey = this.testModel === "oil" ? this.oilCondition : "air";
      const condLabel = this.testModel === "oil"
        ? this.oilModels[this.oilCondition].label
        : `Air Sphere Gap (${this.sphereDia}mm)`;

      window.ObservationManager.addRecord({
        conditionKey: condKey,
        conditionLabel: condLabel,
        gapMm: this.gapMm,
        bdvRms: this.lastBreakdownKv
      });
    },

    updateControlStates: function () {
      const badge = document.getElementById("hvStatusBadge");
      const btnStart = document.getElementById("btnStartHv");
      const btnStop = document.getElementById("btnStopHv");
      const voltageSlider = document.getElementById("voltageSlider");
      const btnDown2 = document.getElementById("btnVoltDown2");
      const btnDown05 = document.getElementById("btnVoltDown05");
      const btnUp05 = document.getElementById("btnVoltUp05");
      const btnUp2 = document.getElementById("btnVoltUp2");
      const btnAutoRamp = document.getElementById("btnAutoRamp");

      if (this.tripped) {
        badge.textContent = "BREAKDOWN TRIPPED!";
        badge.className = "hv-badge hv-trip";
      } else if (this.hvOn) {
        badge.textContent = "HV SUPPLY: ENERGIZED";
        badge.className = "hv-badge hv-on";
      } else {
        badge.textContent = "HV SUPPLY: OFF (SAFE)";
        badge.className = "hv-badge hv-off";
      }

      btnStart.disabled = this.hvOn;
      btnStop.disabled = !this.hvOn;

      const allowAdjust = this.hvOn && !this.tripped;
      voltageSlider.disabled = !allowAdjust;
      btnDown2.disabled = !allowAdjust;
      btnDown05.disabled = !allowAdjust;
      btnUp05.disabled = !allowAdjust;
      btnUp2.disabled = !allowAdjust;
      btnAutoRamp.disabled = !allowAdjust;

      btnAutoRamp.textContent = this.autoRamping
        ? "Pause Auto-Ramp..."
        : "Auto-Ramp Voltage (2.0 kV/s)";
    },

    updateDigitalMeters: function () {
      const elRms = document.getElementById("meterRms");
      const elPeak = document.getElementById("meterPeak");
      const elField = document.getElementById("meterField");
      const elBdv = document.getElementById("meterBdv");
      const pctBadge = document.getElementById("voltagePctDisplay");

      const displayKv = this.hvOn ? this.appliedRmsKv : 0.0;
      const peakKv = displayKv * Math.SQRT2;
      const fieldStress = displayKv / this.gapMm;

      if (elRms) elRms.innerHTML = `${displayKv.toFixed(2)} <small>kV</small>`;
      if (elPeak) elPeak.innerHTML = `${peakKv.toFixed(2)} <small>kV</small>`;
      if (elField) elField.innerHTML = `${fieldStress.toFixed(2)} <small>kV/mm</small>`;
      if (elBdv) {
        elBdv.innerHTML = this.lastBreakdownKv !== null
          ? `${this.lastBreakdownKv.toFixed(2)} <small>kV</small>`
          : `--.-- <small>kV</small>`;
      }
      if (pctBadge) {
        pctBadge.textContent = `${Math.round((this.appliedRmsKv / this.maxKv) * 100)}%`;
      }
    },

    startRenderLoop: function () {
      const step = (now) => {
        if (this.autoRamping && this.hvOn && !this.tripped) {
          const dt = (now - this.lastRampTime) / 1000;
          this.lastRampTime = now;
          // IEC 60156 standard voltage rise rate: 2.0 kV/s
          this.setVoltage(this.appliedRmsKv + 2.0 * dt);
        }

        this.phase += 0.08;
        if (this.sparkTimer > 0) {
          this.sparkTimer--;
        }

        this.renderScene();
        this.animId = requestAnimationFrame(step);
      };
      this.animId = requestAnimationFrame(step);
    },

    renderScene: function () {
      const ctx = this.ctx;
      const W = this.canvas.width;
      const H = this.canvas.height;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, W, H);

      // Draw Apparatus Connections & Sub-units
      this.drawAcSupplyAndVariac(ctx);
      this.drawHvTransformer(ctx);
      this.drawTestCellOrSphereGap(ctx);
    },

    drawAcSupplyAndVariac: function (ctx) {
      // 230V AC Supply Box
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#1b75bc";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(18, 60, 115, 110, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#1b75bc";
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("230V, 50Hz AC", 75, 80);

      // Sine wave symbol
      ctx.strokeStyle = this.hvOn ? "#16a34a" : "#64748b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 42; x <= 108; x += 2) {
        const y = 115 + Math.sin((x - 42) * 0.14 + (this.hvOn ? this.phase : 0)) * 12;
        if (x === 42) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Breaker status indicator
      ctx.fillStyle = this.hvOn ? "#16a34a" : (this.tripped ? "#dc2626" : "#64748b");
      ctx.font = "bold 11px Segoe UI, sans-serif";
      ctx.fillText(this.hvOn ? "BREAKER: CLOSED" : (this.tripped ? "TRIPPED" : "BREAKER: OPEN"), 75, 154);

      // Variac Regulator Box
      ctx.fillStyle = "#fff8f1";
      ctx.strokeStyle = "#f36f21";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(18, 210, 115, 130, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#d95b12";
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.fillText("Variac Regulator", 75, 230);

      // Rotary Dial Graphic
      const cx = 75, cy = 282, r = 30;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.stroke();

      const angle = -Math.PI * 0.75 + (this.appliedRmsKv / this.maxKv) * Math.PI * 1.5;
      ctx.strokeStyle = "#f36f21";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * (r - 5), cy + Math.sin(angle) * (r - 5));
      ctx.stroke();

      ctx.fillStyle = "#334155";
      ctx.font = "11px Segoe UI, sans-serif";
      ctx.fillText(`Tap: ${Math.round(this.appliedRmsKv)}%`, 75, 329);

      // Connecting Wires
      ctx.strokeStyle = this.hvOn ? "#16a34a" : "#64748b";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(75, 170);
      ctx.lineTo(75, 210);
      ctx.moveTo(133, 275);
      ctx.lineTo(175, 275);
      ctx.stroke();
    },

    drawHvTransformer: function (ctx) {
      // HV Step-Up Transformer Tank
      ctx.fillStyle = "#eef6fc";
      ctx.strokeStyle = "#1b75bc";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(175, 145, 145, 195, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#12568c";
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("HV Testing", 247, 168);
      ctx.fillText("Transformer", 247, 183);
      ctx.font = "11px Segoe UI, sans-serif";
      ctx.fillStyle = "#475569";
      ctx.fillText("(0 - 100 kV AC)", 247, 199);

      // Transformer Winding Graphic
      ctx.strokeStyle = "#1b75bc";
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(222, 225 + i * 16, 8, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#475569";
      ctx.fillRect(243, 215, 3, 72);
      ctx.fillRect(249, 215, 3, 72);

      ctx.strokeStyle = "#dc2626";
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(272, 220 + i * 14, 7, Math.PI / 2, -Math.PI / 2);
        ctx.stroke();
      }

      // HV Bushing on top
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(237, 108, 20, 37);
      ctx.strokeStyle = "#475569";
      ctx.strokeRect(237, 108, 20, 37);

      // HV Feed Line to Test Cell + Current Limiting Resistor
      const liveColor = this.hvOn ? "#dc2626" : "#64748b";
      ctx.strokeStyle = liveColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(247, 108);
      ctx.lineTo(247, 72);
      ctx.lineTo(335, 72);
      // Resistor zig-zag
      ctx.lineTo(341, 64);
      ctx.lineTo(351, 80);
      ctx.lineTo(361, 64);
      ctx.lineTo(371, 80);
      ctx.lineTo(378, 72);
      ctx.lineTo(465, 72);
      ctx.lineTo(465, 225);
      ctx.stroke();

      ctx.fillStyle = "#475569";
      ctx.font = "10px Segoe UI, sans-serif";
      ctx.fillText("R_limit", 356, 56);
    },

    drawTestCellOrSphereGap: function (ctx) {
      const cellX = 395;
      const cellY = 105;
      const cellW = 290;
      const cellH = 235;

      if (this.testModel === "oil") {
        // Glass Oil Test Vessel
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(cellX, cellY, cellW, cellH, 10);
        ctx.fill();
        ctx.stroke();

        // Transformer Oil Fill
        const oilCfg = this.oilModels[this.oilCondition];
        ctx.fillStyle = oilCfg.fluidColor;
        ctx.fillRect(cellX + 3, cellY + 28, cellW - 6, cellH - 31);

        // Oil Meniscus Line
        ctx.strokeStyle = "#d97706";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cellX + 3, cellY + 28);
        ctx.lineTo(cellX + cellW - 3, cellY + 28);
        ctx.stroke();

        ctx.fillStyle = "#78350f";
        ctx.font = "bold 12px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`IEC 60156 Oil Test Cell — ${oilCfg.label}`, cellX + cellW / 2, cellY + 19);

        // Render Suspended Contaminants / Moisture Droplets
        this.drawOilParticles(ctx, cellX, cellY, cellW, cellH);
      } else {
        // Open Air Sphere-Gap Stand
        ctx.fillStyle = "#f1f5f9";
        ctx.strokeStyle = "#94a3b8";
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(cellX, cellY, cellW, cellH, 10);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "#12568c";
        ctx.font = "bold 12px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`Standard Air Sphere Gap (D = ${this.sphereDia} mm, NTP)`, cellX + cellW / 2, cellY + 20);
      }

      // Electrode Geometry Calculation
      const centerX = cellX + cellW / 2;
      const centerY = cellY + 120;
      // Visual pixel separation mapped from gapMm (1.0mm -> 16px, 5.0mm -> 76px)
      const visualGapPx = 12 + (this.gapMm - 1.0) * 16;
      const sphereRadius = this.testModel === "oil"
        ? 22
        : (this.sphereDia === 25 ? 20 : (this.sphereDia === 100 ? 32 : 26));

      const leftSphereX = centerX - visualGapPx / 2 - sphereRadius;
      const rightSphereX = centerX + visualGapPx / 2 + sphereRadius;

      // Left HV Shaft & Sphere
      ctx.strokeStyle = this.hvOn ? "#dc2626" : "#475569";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cellX - 18, centerY);
      ctx.lineTo(leftSphereX - sphereRadius + 2, centerY);
      ctx.stroke();

      // Connect HV vertical drop to left shaft
      ctx.strokeStyle = this.hvOn ? "#dc2626" : "#64748b";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(465, 72);
      ctx.lineTo(377, 72);
      ctx.lineTo(377, centerY);
      ctx.stroke();

      // Right Grounded Shaft & Sphere
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(rightSphereX + sphereRadius - 2, centerY);
      ctx.lineTo(cellX + cellW + 25, centerY);
      ctx.stroke();

      // Earth Ground Symbol on Right
      const gndX = cellX + cellW + 25;
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(gndX, centerY);
      ctx.lineTo(gndX, centerY + 65);
      ctx.moveTo(gndX - 14, centerY + 65);
      ctx.lineTo(gndX + 14, centerY + 65);
      ctx.moveTo(gndX - 9, centerY + 71);
      ctx.lineTo(gndX + 9, centerY + 71);
      ctx.moveTo(gndX - 4, centerY + 77);
      ctx.lineTo(gndX + 4, centerY + 77);
      ctx.stroke();

      // Animated Electric Field Lines between Spheres when HV is ON
      if (this.hvOn && this.appliedRmsKv > 0.2) {
        this.drawElectricFieldLines(ctx, leftSphereX + sphereRadius, rightSphereX - sphereRadius, centerY, sphereRadius);
      }

      // Draw Metallic Spheres with 3D Shading
      this.drawMetallicSphere(ctx, leftSphereX, centerY, sphereRadius, this.hvOn);
      this.drawMetallicSphere(ctx, rightSphereX, centerY, sphereRadius, false);

      // Conceptual Breakdown Spark Animation
      if (this.sparkTimer > 0) {
        this.drawBreakdownSpark(ctx, leftSphereX + sphereRadius, rightSphereX - sphereRadius, centerY);
      }

      // Gap Dimension Callout
      const gapLeft = leftSphereX + sphereRadius;
      const gapRight = rightSphereX - sphereRadius;
      const dimY = centerY + sphereRadius + 24;

      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(gapLeft, centerY + 6);
      ctx.lineTo(gapLeft, dimY + 4);
      ctx.moveTo(gapRight, centerY + 6);
      ctx.lineTo(gapRight, dimY + 4);
      ctx.moveTo(gapLeft, dimY);
      ctx.lineTo(gapRight, dimY);
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`d = ${this.gapMm.toFixed(1)} mm`, centerX, dimY + 16);
    },

    drawMetallicSphere: function (ctx, x, y, r, isEnergized) {
      const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
      if (isEnergized) {
        grad.addColorStop(0, "#fecaca");
        grad.addColorStop(0.5, "#94a3b8");
        grad.addColorStop(1, "#334155");
      } else {
        grad.addColorStop(0, "#f1f5f9");
        grad.addColorStop(0.5, "#94a3b8");
        grad.addColorStop(1, "#1e293b");
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isEnergized ? "#dc2626" : "#1e293b";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    },

    drawElectricFieldLines: function (ctx, x1, x2, cy, r) {
      const stressRatio = Math.min(1, this.appliedRmsKv / Math.max(5, this.targetBreakdownKv));
      const lineCount = 5;
      ctx.save();
      ctx.strokeStyle = `rgba(37, 99, 235, ${0.25 + stressRatio * 0.65})`;
      ctx.lineWidth = 1.2 + stressRatio * 1.4;
      ctx.setLineDash([4, 4]);
      ctx.lineDashOffset = -this.phase * 3;

      for (let i = -2; i <= 2; i++) {
        const spread = i * (r * 0.34);
        ctx.beginPath();
        ctx.moveTo(x1, cy + spread * 0.65);
        ctx.quadraticCurveTo((x1 + x2) / 2, cy + spread * 1.25, x2, cy + spread * 0.65);
        ctx.stroke();
      }
      ctx.restore();
    },

    drawOilParticles: function (ctx, cellX, cellY, cellW, cellH) {
      if (this.oilCondition === "fresh") return;

      const centerX = cellX + cellW / 2;
      const centerY = cellY + 120;
      const alignPull = this.hvOn ? Math.min(1, this.appliedRmsKv / Math.max(5, this.targetBreakdownKv)) : 0;

      this.particles.forEach((p, idx) => {
        if (this.oilCondition === "moisture" && idx > 24) return;

        // When HV is energized, particles drift toward the high-field inter-electrode bridge
        if (alignPull > 0.1) {
          p.x += (centerX + (Math.random() - 0.5) * 34 - p.x) * 0.02 * alignPull;
          p.y += (centerY + (Math.random() - 0.5) * 18 - p.y) * 0.02 * alignPull;
        } else {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < cellX + 15 || p.x > cellX + cellW - 15) p.vx *= -1;
          if (p.y < cellY + 38 || p.y > cellY + cellH - 15) p.vy *= -1;
        }

        ctx.fillStyle = this.oilCondition === "moisture"
          ? "rgba(56, 189, 248, 0.85)"
          : "rgba(30, 41, 59, 0.85)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
    },

    drawBreakdownSpark: function (ctx, x1, x2, cy) {
      ctx.save();
      // Outer Glow
      ctx.strokeStyle = "rgba(245, 158, 11, 0.85)";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(x1, cy);
      const segments = 7;
      for (let i = 1; i < segments; i++) {
        const px = x1 + ((x2 - x1) * i) / segments;
        const py = cy + (Math.random() - 0.5) * 22;
        ctx.lineTo(px, py);
      }
      ctx.lineTo(x2, cy);
      ctx.stroke();

      // Core White-Blue Plasma Channel
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Flash Label
      ctx.fillStyle = "#dc2626";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`SPARKOVER! V_bd = ${this.lastBreakdownKv.toFixed(2)} kV`, (x1 + x2) / 2, cy - 38);
      ctx.restore();
    }
  };

  window.SimulationEngine = SimulationEngine;
})();

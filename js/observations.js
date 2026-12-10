/* ==========================================================================
   observations.js
   Manages the Observation Table, Statistical Calculations (Mean BDV, Dielectric
   Strength), CSV Export, and Dynamic HTML5 Canvas Graphs.
   ========================================================================== */

(function () {
  "use strict";

  const ObservationManager = {
    records: [],

    init: function () {
      this.bindEvents();
      this.render();
    },

    bindEvents: function () {
      const btnSample = document.getElementById("btnLoadSampleData");
      const btnExport = document.getElementById("btnExportCsv");
      const btnClear = document.getElementById("btnClearObs");

      if (btnSample) {
        btnSample.addEventListener("click", () => this.loadSampleDataset());
      }
      if (btnExport) {
        btnExport.addEventListener("click", () => this.exportCsv());
      }
      if (btnClear) {
        btnClear.addEventListener("click", () => this.clearAll());
      }
    },

    addRecord: function (entry) {
      const vRms = Number(entry.bdvRms);
      const gap = Number(entry.gapMm);
      const vPeak = +(vRms * Math.SQRT2).toFixed(2);
      const strength = +(vRms / gap).toFixed(2);

      this.records.push({
        id: Date.now() + Math.random(),
        conditionKey: entry.conditionKey,
        conditionLabel: entry.conditionLabel,
        gapMm: gap,
        bdvRms: +vRms.toFixed(2),
        bdvPeak: vPeak,
        strength: strength
      });

      this.render();
    },

    removeRecord: function (index) {
      this.records.splice(index, 1);
      this.render();
    },

    clearAll: function () {
      this.records = [];
      this.render();
    },

    loadSampleDataset: function () {
      this.records = [
        { id: 1, conditionKey: "fresh", conditionLabel: "Fresh Transformer Oil", gapMm: 1.5, bdvRms: 39.20, bdvPeak: 55.44, strength: 26.13 },
        { id: 2, conditionKey: "fresh", conditionLabel: "Fresh Transformer Oil", gapMm: 2.5, bdvRms: 63.50, bdvPeak: 89.80, strength: 25.40 },
        { id: 3, conditionKey: "fresh", conditionLabel: "Fresh Transformer Oil", gapMm: 3.5, bdvRms: 86.80, bdvPeak: 122.75, strength: 24.80 },
        { id: 4, conditionKey: "moisture", conditionLabel: "Moisture-Contaminated Oil", gapMm: 1.5, bdvRms: 18.30, bdvPeak: 25.88, strength: 12.20 },
        { id: 5, conditionKey: "moisture", conditionLabel: "Moisture-Contaminated Oil", gapMm: 2.5, bdvRms: 29.50, bdvPeak: 41.72, strength: 11.80 },
        { id: 6, conditionKey: "moisture", conditionLabel: "Moisture-Contaminated Oil", gapMm: 3.5, bdvRms: 40.25, bdvPeak: 56.92, strength: 11.50 },
        { id: 7, conditionKey: "impurity", conditionLabel: "Impurity-Contaminated Oil", gapMm: 1.5, bdvRms: 11.70, bdvPeak: 16.55, strength: 7.80 },
        { id: 8, conditionKey: "impurity", conditionLabel: "Impurity-Contaminated Oil", gapMm: 2.5, bdvRms: 18.75, bdvPeak: 26.52, strength: 7.50 },
        { id: 9, conditionKey: "impurity", conditionLabel: "Impurity-Contaminated Oil", gapMm: 3.5, bdvRms: 25.20, bdvPeak: 35.64, strength: 7.20 },
        { id: 10, conditionKey: "air", conditionLabel: "Air Sphere Gap (50mm)", gapMm: 2.5, bdvRms: 5.55, bdvPeak: 7.85, strength: 2.22 },
        { id: 11, conditionKey: "air", conditionLabel: "Air Sphere Gap (50mm)", gapMm: 4.0, bdvRms: 8.65, bdvPeak: 12.23, strength: 2.16 }
      ];
      this.render();
    },

    getConditionAverage: function (conditionKey) {
      const subset = this.records.filter(r => r.conditionKey === conditionKey);
      if (!subset.length) return 0;
      const sum = subset.reduce((acc, r) => acc + r.bdvRms, 0);
      return sum / subset.length;
    },

    render: function () {
      this.renderTable();
      this.renderSummaryStats();
      this.drawLineChart();
      this.drawBarChart();
    },

    renderTable: function () {
      const tbody = document.getElementById("observationTbody");
      if (!tbody) return;

      if (this.records.length === 0) {
        tbody.innerHTML = `
          <tr class="empty-row">
            <td colspan="8">No breakdown trials recorded yet. Run the simulation above or click <strong>Load Sample Dataset</strong> to populate observations.</td>
          </tr>
        `;
        return;
      }

      tbody.innerHTML = this.records.map((rec, idx) => {
        const condAvg = this.getConditionAverage(rec.conditionKey).toFixed(2);
        return `
          <tr>
            <td><strong>${idx + 1}</strong></td>
            <td>${rec.conditionLabel}</td>
            <td>${rec.gapMm.toFixed(1)}</td>
            <td><strong>${rec.bdvRms.toFixed(2)}</strong></td>
            <td>${rec.bdvPeak.toFixed(2)}</td>
            <td><strong>${rec.strength.toFixed(2)}</strong></td>
            <td>${condAvg} kV</td>
            <td><button class="btn-del-row" data-del-idx="${idx}">Delete</button></td>
          </tr>
        `;
      }).join("");

      tbody.querySelectorAll(".btn-del-row").forEach(btn => {
        btn.addEventListener("click", (e) => {
          const idx = parseInt(e.target.getAttribute("data-del-idx"), 10);
          this.removeRecord(idx);
        });
      });
    },

    renderSummaryStats: function () {
      const elTotal = document.getElementById("statTotalTrials");
      const elMeanBdv = document.getElementById("statMeanBdv");
      const elMeanStr = document.getElementById("statMeanStrength");
      const elIec = document.getElementById("statIecStatus");

      if (!elTotal) return;

      const count = this.records.length;
      elTotal.textContent = String(count);

      if (count === 0) {
        elMeanBdv.textContent = "0.00 kV";
        elMeanStr.textContent = "0.00 kV/mm";
        elIec.textContent = "Awaiting Data";
        elIec.style.color = "#12568c";
        return;
      }

      const avgBdv = this.records.reduce((s, r) => s + r.bdvRms, 0) / count;
      const avgStr = this.records.reduce((s, r) => s + r.strength, 0) / count;

      elMeanBdv.textContent = avgBdv.toFixed(2) + " kV";
      elMeanStr.textContent = avgStr.toFixed(2) + " kV/mm";

      // Check latest oil trial against IEC 60156 (>= 30 kV for service oil, >= 50 kV for new oil @ 2.5mm)
      const oilTrials = this.records.filter(r => r.conditionKey !== "air");
      if (oilTrials.length === 0) {
        elIec.textContent = "Air Calibration Only";
        elIec.style.color = "#1b75bc";
      } else {
        const latestOil = oilTrials[oilTrials.length - 1];
        if (latestOil.strength >= 20.0) {
          elIec.textContent = "PASS (Healthy Oil)";
          elIec.style.color = "#15803d";
        } else if (latestOil.strength >= 12.0) {
          elIec.textContent = "MARGINAL (Filter Oil)";
          elIec.style.color = "#d97706";
        } else {
          elIec.textContent = "FAIL (Contaminated)";
          elIec.style.color = "#dc2626";
        }
      }
    },

    drawLineChart: function () {
      const canvas = document.getElementById("chartBdvVsGap");
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const W = canvas.width;
      const H = canvas.height;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, H);

      const pad = { top: 28, right: 24, bottom: 48, left: 56 };
      const plotW = W - pad.left - pad.right;
      const plotH = H - pad.top - pad.bottom;

      // Grid & Axes
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 5; i++) {
        const y = pad.top + (plotH * i) / 5;
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(W - pad.right, y);
        ctx.stroke();

        const val = (100 - i * 20).toFixed(0);
        ctx.fillStyle = "#64748b";
        ctx.font = "11px Segoe UI, sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(val, pad.left - 8, y + 4);
      }

      for (let g = 1; g <= 5; g++) {
        const x = pad.left + ((g - 1) / 4) * plotW;
        ctx.beginPath();
        ctx.moveTo(x, pad.top);
        ctx.lineTo(x, pad.top + plotH);
        ctx.stroke();

        ctx.fillStyle = "#64748b";
        ctx.textAlign = "center";
        ctx.fillText(g.toFixed(1), x, pad.top + plotH + 18);
      }

      // Axis Border
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pad.left, pad.top);
      ctx.lineTo(pad.left, pad.top + plotH);
      ctx.lineTo(W - pad.right, pad.top + plotH);
      ctx.stroke();

      // Axis Titles
      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Electrode Gap Spacing d (mm)", pad.left + plotW / 2, H - 10);

      ctx.save();
      ctx.translate(16, pad.top + plotH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText("Breakdown Voltage V_bd (kV)", 0, 0);
      ctx.restore();

      if (this.records.length === 0) {
        ctx.fillStyle = "#94a3b8";
        ctx.font = "13px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Record trials to plot Breakdown Voltage vs. Gap Curve", pad.left + plotW / 2, pad.top + plotH / 2);
        return;
      }

      const seriesConfig = {
        fresh: { color: "#1b75bc", label: "Fresh Oil" },
        moisture: { color: "#f36f21", label: "Moisture Oil" },
        impurity: { color: "#dc2626", label: "Impurity Oil" },
        air: { color: "#16a34a", label: "Air Gap" }
      };

      let legendX = pad.left + 8;
      Object.keys(seriesConfig).forEach(key => {
        const pts = this.records
          .filter(r => r.conditionKey === key)
          .sort((a, b) => a.gapMm - b.gapMm);

        if (pts.length > 0) {
          const cfg = seriesConfig[key];
          ctx.strokeStyle = cfg.color;
          ctx.fillStyle = cfg.color;
          ctx.lineWidth = 2.2;

          ctx.beginPath();
          pts.forEach((pt, idx) => {
            const x = pad.left + ((pt.gapMm - 1.0) / 4.0) * plotW;
            const y = pad.top + plotH - (Math.min(pt.bdvRms, 100) / 100) * plotH;
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();

          pts.forEach(pt => {
            const x = pad.left + ((pt.gapMm - 1.0) / 4.0) * plotW;
            const y = pad.top + plotH - (Math.min(pt.bdvRms, 100) / 100) * plotH;
            ctx.beginPath();
            ctx.arc(x, y, 4.5, 0, Math.PI * 2);
            ctx.fill();
          });

          // Legend item
          ctx.fillRect(legendX, 8, 10, 10);
          ctx.fillStyle = "#334155";
          ctx.font = "11px Segoe UI, sans-serif";
          ctx.textAlign = "left";
          ctx.fillText(cfg.label, legendX + 14, 17);
          legendX += 92;
        }
      });
    },

    drawBarChart: function () {
      const canvas = document.getElementById("chartConditionBar");
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const W = canvas.width;
      const H = canvas.height;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, W, H);

      const pad = { top: 28, right: 24, bottom: 52, left: 56 };
      const plotW = W - pad.left - pad.right;
      const plotH = H - pad.top - pad.bottom;

      // Grid lines (0 to 30 kV/mm)
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      for (let i = 0; i <= 6; i++) {
        const y = pad.top + (plotH * i) / 6;
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(W - pad.right, y);
        ctx.stroke();

        const val = (30 - i * 5).toFixed(0);
        ctx.fillStyle = "#64748b";
        ctx.font = "11px Segoe UI, sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(val, pad.left - 8, y + 4);
      }

      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pad.left, pad.top);
      ctx.lineTo(pad.left, pad.top + plotH);
      ctx.lineTo(W - pad.right, pad.top + plotH);
      ctx.stroke();

      ctx.save();
      ctx.translate(16, pad.top + plotH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = "#1e293b";
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Mean Dielectric Strength (kV/mm)", 0, 0);
      ctx.restore();

      const categories = [
        { key: "fresh", label: "Fresh Oil", color: "#1b75bc" },
        { key: "moisture", label: "Moisture Oil", color: "#f36f21" },
        { key: "impurity", label: "Impurity Oil", color: "#dc2626" },
        { key: "air", label: "Air Sphere Gap", color: "#16a34a" }
      ];

      if (this.records.length === 0) {
        ctx.fillStyle = "#94a3b8";
        ctx.font = "13px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Record trials to compare Mean Dielectric Strength", pad.left + plotW / 2, pad.top + plotH / 2);
        return;
      }

      const slotW = plotW / categories.length;
      const barW = Math.min(54, slotW * 0.55);

      categories.forEach((cat, idx) => {
        const subset = this.records.filter(r => r.conditionKey === cat.key);
        const meanStr = subset.length
          ? subset.reduce((s, r) => s + r.strength, 0) / subset.length
          : 0;

        const cx = pad.left + slotW * idx + slotW / 2;
        const barH = (Math.min(meanStr, 30) / 30) * plotH;
        const yTop = pad.top + plotH - barH;

        ctx.fillStyle = cat.color;
        ctx.fillRect(cx - barW / 2, yTop, barW, barH);

        ctx.fillStyle = "#1e293b";
        ctx.font = "bold 11px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(subset.length ? meanStr.toFixed(1) : "0.0", cx, yTop - 6);

        ctx.fillStyle = "#334155";
        ctx.font = "11px Segoe UI, sans-serif";
        ctx.fillText(cat.label, cx, pad.top + plotH + 18);
      });
    },

    exportCsv: function () {
      if (this.records.length === 0) {
        alert("No observations available to export. Record at least one trial first.");
        return;
      }
      const headers = ["Trial", "Condition", "Gap_mm", "BDV_RMS_kV", "BDV_Peak_kV", "Dielectric_Strength_kV_per_mm"];
      const rows = this.records.map((r, i) => [
        i + 1,
        `"${r.conditionLabel}"`,
        r.gapMm.toFixed(1),
        r.bdvRms.toFixed(2),
        r.bdvPeak.toFixed(2),
        r.strength.toFixed(2)
      ]);
      const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("
");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "transformer_oil_bdv_observations.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  window.ObservationManager = ObservationManager;
})();

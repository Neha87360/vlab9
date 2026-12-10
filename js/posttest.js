/* ==========================================================================
   posttest.js
   10 Analytical Multiple Choice Questions for Post-Experiment Evaluation
   ========================================================================== */

(function () {
  "use strict";

  const posttestQuestions = [
    {
      q: "1. In your simulation runs at a fixed 2.5 mm gap, why did the breakdown voltage of moisture-contaminated oil (~29.5 kV) drop by more than 50% compared to fresh transformer oil (~63.5 kV)?",
      options: [
        "Moisture increases the magnetic permeability of the oil",
        "Water droplets elongate in the electric field and vaporize into gas cavities that ionize at low stress",
        "Moisture increases the gap spacing between the electrodes",
        "Water converts the AC supply into a high-frequency impulse"
      ],
      answer: 1,
      explanation: "Under AC electric stress, water droplets elongate and heat locally into micro-bubbles. Gas inside the bubble breaks down at much lower voltage than liquid oil, triggering full gap sparkover."
    },
    {
      q: "2. Six consecutive breakdown voltage readings for a transformer oil sample at 2.5 mm gap are: 58.0, 60.5, 62.0, 59.5, 61.0, and 62.0 kV. What is the mean breakdown voltage and average dielectric strength?",
      options: [
        "60.50 kV and 24.20 kV/mm",
        "60.50 kV and 151.25 kV/mm",
        "61.00 kV and 24.40 kV/mm",
        "59.50 kV and 23.80 kV/mm"
      ],
      answer: 0,
      explanation: "Mean BDV = (58.0 + 60.5 + 62.0 + 59.5 + 61.0 + 62.0) / 6 = 363.0 / 6 = 60.50 kV. Dielectric Strength = 60.50 kV / 2.5 mm = 24.20 kV/mm."
    },
    {
      q: "3. When switching the simulator from 'Transformer Oil Test Cell' to 'Air Sphere-Gap Assembly' at 2.5 mm spacing, why does breakdown occur around ~5.5 kV RMS (~7.8 kV peak) instead of ~63 kV?",
      options: [
        "Because the voltmeter switches to millivolts",
        "Because atmospheric air has a much lower dielectric strength (~3.0 kV_peak/mm) than liquid mineral oil (~25 kV_rms/mm)",
        "Because the current-limiting resistor is bypassed in air mode",
        "Because the spheres touch each other in air mode"
      ],
      answer: 1,
      explanation: "Air at NTP breaks down via Townsend/streamer ionization at roughly 3 kV_peak/mm (~2.12 kV_rms/mm), whereas clean transformer oil has roughly ten times higher dielectric strength."
    },
    {
      q: "4. As the sphere gap spacing (d) is increased from 1.5 mm to 4.5 mm in the simulation, how does the Breakdown Voltage (V_bd) vs. Gap Spacing graph behave?",
      options: [
        "V_bd increases nearly linearly with gap distance, with a slight downward curvature at larger gaps due to field non-uniformity",
        "V_bd remains constant regardless of gap distance",
        "V_bd decreases inversely with gap distance (1/d)",
        "V_bd drops to zero above 3.0 mm"
      ],
      answer: 0,
      explanation: "Breakdown voltage rises almost linearly with gap distance (V_bd ≈ E_bd × d), exhibiting slight saturation at larger gaps as field uniformity decreases and stressed oil volume increases."
    },
    {
      q: "5. According to IEC 60156, why is a waiting (stand-down) time of at least 2 minutes required between consecutive breakdown tests on the same oil sample?",
      options: [
        "To let the Variac motor cool down",
        "To allow gas bubbles and ionized decomposition byproducts to dissipate from the inter-electrode gap",
        "To allow the brass spheres to expand thermally",
        "To recalibrate the mains frequency"
      ],
      answer: 1,
      explanation: "Each sparkover creates gas bubbles and carbon particles; a 2-minute pause (with gentle stirring) lets bubbles rise out so subsequent readings are not artificially depressed."
    },
    {
      q: "6. In an air sphere-gap setup (IEC 60052), what happens to the breakdown voltage if the ambient air pressure decreases (e.g., at a high-altitude laboratory) while temperature stays constant?",
      options: [
        "The breakdown voltage increases proportionally",
        "The breakdown voltage decreases because lower air density (δ) increases the electron mean free path",
        "Air pressure has zero effect on air sphere gaps",
        "The sphere gap behaves like vacuum insulation"
      ],
      answer: 1,
      explanation: "Per Paschen's law and the air density correction factor δ = 0.386P/(273+T), lower pressure reduces δ, increasing electron mean free path and lowering breakdown voltage."
    },
    {
      q: "7. Which impurity condition produces the lowest breakdown voltage and widest statistical scatter in the oil test cell?",
      options: [
        "Fresh degassed mineral oil",
        "Oil contaminated with conductive carbon soot and wet cellulose fibers",
        "Silicone-filtered new transformer oil",
        "Dry nitrogen-blanketed oil"
      ],
      answer: 1,
      explanation: "Conductive carbon particles and wet fibers rapidly align into low-resistance filaments across the spheres, causing premature breakdown at very low voltages."
    },
    {
      q: "8. Why must the sphere gap spacing (d) in a standard air sphere-gap voltmeter not exceed 0.5 times the sphere diameter (D)?",
      options: [
        "To prevent the spheres from hitting the glass wall",
        "To maintain a quasi-uniform electric field so breakdown occurs cleanly without prior corona discharge",
        "Because the Variac cannot exceed 10 kV",
        "To ensure DC breakdown equals AC RMS breakdown"
      ],
      answer: 1,
      explanation: "When d ≤ 0.5D, the electric field between the spheres remains sufficiently uniform that sparkover happens directly without distorted corona space-charge effects."
    },
    {
      q: "9. If a transformer oil sample tested at a 2.5 mm gap yields an average BDV of 22.0 kV RMS, what engineering action is recommended for an in-service power transformer?",
      options: [
        "The oil is in pristine condition and needs no attention",
        "The oil fails minimum dielectric criteria (< 30 kV) and requires vacuum dehydration and filtration",
        "Increase the transformer tap changer to maximum voltage",
        "Add distilled water to stabilize the oil viscosity"
      ],
      answer: 1,
      explanation: "In-service transformer oil with BDV below 30 kV (at 2.5 mm gap) indicates excessive moisture/particulates and requires centrifugal filtration and vacuum degassing/dehydration."
    },
    {
      q: "10. What happens immediately in the virtual test circuit at the exact instant dielectric breakdown occurs across the electrodes?",
      options: [
        "The applied voltage doubles automatically",
        "A conductive plasma arc bridges the gap, current surges through R_limit, and the HV breaker trips to safe state",
        "The oil freezes solid",
        "The frequency drops from 50 Hz to 0 Hz permanently"
      ],
      answer: 1,
      explanation: "At breakdown, the dielectric transitions from an insulator to a conductive arc channel, causing the protective circuit breaker to trip and record V_bd."
    }
  ];

  window.PosttestModule = {
    init: function () {
      if (typeof window.createQuizController === "function") {
        const ctrl = window.createQuizController("posttestContainer", posttestQuestions, "Posttest");
        ctrl.render();
      }
    }
  };
})();

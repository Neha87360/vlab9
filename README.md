# Breakdown Testing of Transformer Oil Using a Virtual Sphere Gap

An interactive **IIT Virtual Labs–style** High-Voltage Engineering experiment built exclusively with **HTML5, CSS3, and Vanilla JavaScript (ES6)**. No frameworks, build tools, Node.js, or backend servers are required—open `index.html` directly in any modern web browser.

---

## Project Folder Structure

```text
Transformer_Oil_Breakdown_Virtual_Lab/
├── index.html                  # Main single-page Virtual Lab interface
├── README.md                   # Documentation and usage instructions
├── css/
│   └── style.css               # Responsive IIT Virtual Labs theme & simulator styles
├── js/
│   ├── main.js                 # SPA navigation router, breadcrumb & sidebar controls
│   ├── simulation.js           # Interactive HV apparatus, field lines, spark & breakdown models
│   ├── observations.js         # Observation table, statistical math, CSV export & Canvas graphs
│   ├── pretest.js              # 10-question Pretest with auto-scoring & explanations
│   ├── posttest.js             # 10-question Posttest with auto-scoring & explanations
│   └── feedback.js             # Student/Faculty feedback form with validation
└── assets/
    ├── images/
    │   └── vlabs-logo.svg      # Custom Virtual Labs vector emblem
    ├── diagrams/
    │   └── hv-test-circuit.svg # IEC 60156 / IS 6792 HV test setup schematic
    └── icons/
        └── hv-warning.svg      # High-voltage safety icon
```

---

## Key Features

1. **Authentic Virtual Labs Interface**: White workspace, `#1b75bc` blue headings, `#f36f21` orange active sidebar indicator, dynamic breadcrumbs, and responsive mobile/desktop layout.
2. **8 Complete Sections (Zero Page Reloads)**:
   - **Aim**: Objectives and scope per IEC 60156, IS 6792, and IEC 60052.
   - **Theory**: Physics of liquid dielectric breakdown, circuit schematic, equations, and comparison between air sphere-gap calibration and transformer oil BDV testing.
   - **Pretest**: 10 conceptual MCQs with Previous/Next navigation, question jump pills, automatic grading, and explanations.
   - **Procedure**: Step-by-step operating instructions and high-voltage safety guidelines.
   - **Simulation**:
     - Interactive HTML5 Canvas apparatus (230 V AC source, Variac regulator, 0–100 kV step-up transformer, current-limiting resistor, test cell, and metallic spherical electrodes).
     - Adjustable sphere gap spacing (`1.0 mm` to `5.0 mm`, default `2.5 mm`).
     - Manual voltage slider, step buttons (`-2 kV`, `-0.5 kV`, `+0.5 kV`, `+2 kV`), and `2.0 kV/s` IEC Auto-Ramp.
     - Distinct breakdown models for **Fresh Oil**, **Moisture-Contaminated Oil**, **Impurity-Contaminated Oil**, and **Standard Air Sphere Gap** (`25 mm`, `50 mm`, `100 mm`).
     - Automated **Observation Table**, mean BDV calculation, dielectric strength ($E = V_{bd}/d$), CSV export, and two live **HTML5 Canvas Graphs**.
   - **Posttest**: 10 analytical MCQs evaluating experimental interpretation.
   - **References**: IEC, IS, ASTM standards and standard High-Voltage Engineering textbooks.
   - **Feedback**: Interactive evaluation form.

---

## How to Run

1. Extract `Transformer_Oil_Breakdown_Virtual_Lab.zip`.
2. Open the `Transformer_Oil_Breakdown_Virtual_Lab` folder.
3. Double-click `index.html` to launch it directly in Chrome, Edge, Firefox, or Safari.

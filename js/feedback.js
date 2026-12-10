/* ==========================================================================
   feedback.js
   Interactive Student/Faculty Feedback Form with Client-Side Validation & Summary
   ========================================================================== */

(function () {
  "use strict";

  const FeedbackModule = {
    rating: 5,

    init: function () {
      this.renderForm();
    },

    renderForm: function () {
      const container = document.getElementById("feedbackContainer");
      if (!container) return;

      container.innerHTML = `
        <form id="vlFeedbackForm" class="fb-form-grid" novalidate>
          <div class="fb-field">
            <label for="fbName">Full Name *</label>
            <input type="text" id="fbName" class="fb-input" placeholder="e.g., Aarav Sharma" required />
          </div>
          <div class="fb-field">
            <label for="fbEmail">Institute Email *</label>
            <input type="email" id="fbEmail" class="fb-input" placeholder="e.g., aarav.ee@iitk.ac.in" required />
          </div>
          <div class="fb-field">
            <label for="fbInstitute">College / University Name *</label>
            <input type="text" id="fbInstitute" class="fb-input" placeholder="e.g., Department of Electrical Engineering" required />
          </div>
          <div class="fb-field">
            <label for="fbRole">User Role</label>
            <select id="fbRole" class="vl-select">
              <option value="Undergraduate Student">Undergraduate Student (B.Tech / B.E.)</option>
              <option value="Postgraduate Student">Postgraduate Student (M.Tech / Ph.D.)</option>
              <option value="Faculty / Lab Instructor">Faculty / Lab Instructor</option>
            </select>
          </div>
          <div class="fb-field full-span">
            <label>Overall Experiment &amp; Simulation Rating</label>
            <div class="star-rating-row" id="fbStarRow">
              <button type="button" class="star-btn" data-rate="1">1 ★</button>
              <button type="button" class="star-btn" data-rate="2">2 ★★</button>
              <button type="button" class="star-btn" data-rate="3">3 ★★★</button>
              <button type="button" class="star-btn" data-rate="4">4 ★★★★</button>
              <button type="button" class="star-btn active" data-rate="5">5 ★★★★★</button>
            </div>
          </div>
          <div class="fb-field full-span">
            <label for="fbComments">Observations, Suggestions &amp; Comments *</label>
            <textarea id="fbComments" rows="4" class="fb-textarea" placeholder="Share how the simulation helped you understand transformer oil breakdown and air sphere-gap testing..." required></textarea>
          </div>
          <div class="fb-field full-span">
            <button type="submit" class="vl-btn vl-btn-primary">Submit Feedback</button>
          </div>
        </form>
        <div id="fbResponseArea"></div>
      `;

      // Star rating buttons
      container.querySelectorAll(".star-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
          this.rating = parseInt(e.target.getAttribute("data-rate"), 10);
          container.querySelectorAll(".star-btn").forEach(b => b.classList.remove("active"));
          e.target.classList.add("active");
        });
      });

      // Form Submission
      const form = document.getElementById("vlFeedbackForm");
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("fbName").value.trim();
        const email = document.getElementById("fbEmail").value.trim();
        const institute = document.getElementById("fbInstitute").value.trim();
        const role = document.getElementById("fbRole").value;
        const comments = document.getElementById("fbComments").value.trim();
        const respArea = document.getElementById("fbResponseArea");

        if (!name || !email || !institute || !comments) {
          respArea.innerHTML = `<div class="vl-warning-box">Please complete all required fields (*) before submitting your feedback.</div>`;
          return;
        }

        const timestamp = new Date().toLocaleString();
        respArea.innerHTML = `
          <div class="fb-success-card">
            <strong>Thank you, ${name}!</strong> Your feedback has been recorded locally for this Virtual Lab session.<br />
            <small><strong>Role:</strong> ${role} | <strong>Institute:</strong> ${institute} | <strong>Rating:</strong> ${this.rating}/5 | <strong>Submitted:</strong> ${timestamp}</small>
            <p class="mt-6"><em>"${comments}"</em></p>
          </div>
        `;
        form.reset();
      });
    }
  };

  window.FeedbackModule = FeedbackModule;
})();

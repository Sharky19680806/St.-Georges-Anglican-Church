/* Gabbi's Meats — front-end form handling.
   IMPORTANT: nothing here sends data anywhere. Each form is intercepted and
   swapped for an inline confirmation so the flow can be demoed and designed.
   Wiring this to a real endpoint is a deployment task — see README.md. */
(function () {
  "use strict";

  /* Replace a form with its success panel and move focus there, so keyboard
     and screen-reader users are told the submission landed. */
  function showSuccess(form) {
    var panel = document.getElementById(form.dataset.success);
    if (!panel) return;
    form.hidden = true;
    panel.hidden = false;
    panel.setAttribute("tabindex", "-1");
    panel.focus({ preventScroll: true });
    panel.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  document.querySelectorAll("form[data-success]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      showSuccess(form);
    });
  });

  /* Trade enquiry: show the volume field only once a business type is picked,
     and tailor the label — a restaurant and a retailer describe volume very
     differently, and asking for it upfront depresses completion. */
  var tradeType = document.getElementById("trade-type");
  var volumeWrap = document.getElementById("trade-volume-wrap");
  var volumeLabel = document.getElementById("trade-volume-label");

  if (tradeType && volumeWrap && volumeLabel) {
    var LABELS = {
      restaurant: "Roughly how many covers do you serve per week?",
      hotel: "Roughly how many covers do you serve per week?",
      caterer: "What size events do you typically cater?",
      retailer: "Roughly what weekly volume do you move?",
      other: "Roughly what volume do you need, and how often?"
    };

    var syncVolume = function () {
      var value = tradeType.value;
      if (!value) {
        volumeWrap.hidden = true;
        return;
      }
      volumeWrap.hidden = false;
      volumeLabel.textContent = LABELS[value] || LABELS.other;
    };

    tradeType.addEventListener("change", syncVolume);
    syncVolume();
  }
})();

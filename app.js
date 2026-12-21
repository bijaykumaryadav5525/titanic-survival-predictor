"use strict";

const MODEL = Object.freeze({
  features: ["pclass", "sex", "age", "sibsp", "parch", "fare", "embark_town", "alone"],
  coefficients: [-1.0575851223557058, -2.5837440599219796, -0.04312194154419927,
    -0.6031861375362978, -0.2270482238344594, 0.0010778327654417808,
    -0.23704615245911523, -0.795064077222707],
  intercept: 6.002925096374037,
  accuracy: 0.8033707865168539,
  sexEncoding: Object.freeze({ female: 0, male: 1 }),
  portEncoding: Object.freeze({ Cherbourg: 0, Queenstown: 1, Southampton: 2 }),
});

function predictSurvivalProbability(passenger) {
  const alone = passenger.sibsp === 0 && passenger.parch === 0 ? 1 : 0;
  const values = [
    passenger.pclass,
    MODEL.sexEncoding[passenger.sex],
    passenger.age,
    passenger.sibsp,
    passenger.parch,
    passenger.fare,
    MODEL.portEncoding[passenger.embark_town],
    alone,
  ];

  if (values.some((value) => !Number.isFinite(value))) {
    throw new TypeError("Passenger details must contain valid model inputs.");
  }

  const logit = MODEL.intercept + MODEL.coefficients.reduce(
    (sum, coefficient, index) => sum + coefficient * values[index],
    0,
  );
  return 1 / (1 + Math.exp(-logit));
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { MODEL, predictSurvivalProbability };
}

if (typeof document !== "undefined") {
  const form = document.querySelector("#passenger-form");
  const resultCard = document.querySelector("#result-card");
  const resultContent = document.querySelector("#result-content");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const passenger = {
      pclass: Number(formData.get("pclass")),
      sex: formData.get("sex"),
      age: Number(formData.get("age")),
      sibsp: Number(formData.get("sibsp")),
      parch: Number(formData.get("parch")),
      fare: Number(formData.get("fare")),
      embark_town: formData.get("embark_town"),
    };

    try {
      const probability = predictSurvivalProbability(passenger);
      const survived = probability >= 0.5;
      const percentage = Math.round(probability * 100);
      resultCard.classList.remove("is-survived", "is-not-survived", "has-error");
      resultCard.classList.add(survived ? "is-survived" : "is-not-survived");
      resultContent.innerHTML = `
        <div class="result-watermark" aria-hidden="true">${survived ? "✓" : "—"}</div>
        <p class="result-kicker">The model predicts</p>
        <h2>${survived ? "Survived." : "Did not survive."}</h2>
        <p class="result-description">Based on the passenger details and the trained Logistic Regression model.</p>
        <p class="probability">${percentage}% <small>model score</small></p>
      `;
    } catch (error) {
      resultCard.classList.remove("is-survived", "is-not-survived");
      resultCard.classList.add("has-error");
      resultContent.textContent = `Prediction unavailable: ${error.message}`;
    }
  });
}

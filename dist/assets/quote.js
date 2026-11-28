const ratePerAcre = 15;
const flatTravelFee = 300;
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const acreInput = document.querySelector("#estimate-acres");
const sprayCostText = document.querySelector("#spray-cost");
const totalText = document.querySelector("#estimate-total");
const estimateGuidance = document.querySelector("#estimate-guidance");
const quoteEstimate = document.querySelector("#quote-estimate");
const quoteForm = document.querySelector("#quote-form");
const quoteResult = document.querySelector("#quote-result");

function currentEstimate() {
  const acres = acreInput.valueAsNumber;
  if (!acreInput.validity.valid || !Number.isFinite(acres)) return null;

  const sprayCost = acres * ratePerAcre;
  const total = sprayCost + flatTravelFee;
  if (!Number.isFinite(total)) return null;

  return { acres, sprayCost, total };
}

function renderEstimate() {
  const estimate = currentEstimate();
  const invalid = !estimate && (acreInput.value !== "" || acreInput.validity.badInput);
  acreInput.setAttribute("aria-invalid", String(invalid));
  estimateGuidance.textContent = invalid
    ? "Enter a positive acreage with up to two decimal places."
    : "Use a positive acreage with up to two decimal places.";
  sprayCostText.textContent = estimate ? currency.format(estimate.sprayCost) : "—";
  totalText.textContent = estimate ? currency.format(estimate.total) : "—";
  quoteEstimate.hidden = !estimate;
  quoteEstimate.textContent = estimate
    ? `Your estimate for ${estimate.acres.toLocaleString("en-US")} acres is ${currency.format(estimate.total)}, including travel.`
    : "";
}

acreInput.addEventListener("input", renderEstimate);
window.addEventListener("pageshow", renderEstimate);
renderEstimate();

quoteForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = new FormData(quoteForm);
  const estimate = currentEstimate();
  const pricing = estimate ? [
    `Acres to spray: ${estimate.acres}`,
    `Estimated spraying: ${currency.format(estimate.sprayCost)}`,
    `Flat travel fee: ${currency.format(flatTravelFee)}`,
    `Estimated total: ${currency.format(estimate.total)}`
  ] : [];
  const draft = [
    "Precision Drone Ag quote request",
    "",
    `Name: ${fields.get("name").trim()}`,
    `Email: ${fields.get("email").trim()}`,
    `Farm county or ZIP code: ${fields.get("location").trim()}`,
    ...pricing,
    `Interested in a free water-only demo: ${fields.has("demo") ? "Yes" : "No"}`,
    "",
    `Project details: ${fields.get("details").trim() || "None provided"}`
  ].join("\n");

  const url = URL.createObjectURL(new Blob([draft], { type: "text/plain;charset=utf-8" }));
  const download = document.createElement("a");
  download.href = url;
  download.download = "precision-drone-ag-quote-draft.txt";
  document.body.append(download);
  download.click();
  download.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  quoteResult.textContent = "Your quote draft is ready in your downloads. This preview does not send requests.";
});

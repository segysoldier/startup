const catalogue = {
  chair: { price: 4500, area: "Dining room", size: "460 × 520 × 850 mm", material: "Oak, clear matte", top: "Solid oak seat", base: "Four solid oak legs" },
  table: { price: 8200, area: "Living room", size: "900 × 500 × 420 mm", material: "Ash, natural satin", top: "Ash veneer over plywood", base: "Solid ash frame" },
  bench: { price: 6400, area: "Entryway", size: "1,200 × 360 × 450 mm", material: "Rubberwood, clear matte", top: "Solid rubberwood seat", base: "Two timber supports" },
};
const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const product = document.querySelector("#product");
const quantity = document.querySelector("#quantity");
const lineItem = document.querySelector("#line-item");
const unitPrice = document.querySelector("#unit-price");
const subtotal = document.querySelector("#subtotal");
const specifications = Object.fromEntries(
  ["area", "size", "material", "top", "base"].map((field) => [field, document.querySelector(`#spec-${field}`)]),
);

function updateQuote() {
  const name = product.selectedOptions[0].textContent;
  const item = catalogue[product.value];
  const count = quantity.valueAsNumber;
  document.querySelector("#save-quote").disabled = !quantity.validity.valid;

  for (const [field, output] of Object.entries(specifications)) {
    output.textContent = item[field];
  }
  unitPrice.textContent = `${rupees.format(item.price)} each`;
  if (!quantity.validity.valid) {
    lineItem.textContent = "Enter a whole quantity from 1 to 100.";
    subtotal.textContent = "—";
    return;
  }

  lineItem.textContent = `${count} × ${name}`;
  subtotal.textContent = rupees.format(item.price * count);
}

product.addEventListener("change", updateQuote);
quantity.addEventListener("input", updateQuote);
updateQuote();

const orderStatus = document.querySelector("#order-status");
const advanceOrder = document.querySelector("#advance-order");
advanceOrder.addEventListener("click", () => {
  if (orderStatus.textContent === "Preparing") {
    orderStatus.textContent = "Out for delivery";
    advanceOrder.textContent = "Mark chowmein delivered";
    return;
  }

  orderStatus.textContent = "Delivered";
  advanceOrder.textContent = "Chowmein delivered";
  advanceOrder.disabled = true;
});

const briefForm = document.querySelector("#brief-form");
briefForm.querySelector('button[type="submit"]').disabled = false;
briefForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(briefForm);
  const brief = [
    "Workflow automation brief",
    "",
    `Business type: ${data.get("business").trim()}`,
    "",
    data.get("problem").trim(),
  ].join("\n");
  downloadText("workflow-brief.txt", brief);
});

function downloadText(name, text) {
  const file = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

document.querySelector("#save-quote").addEventListener("click", () => {
  const item = catalogue[product.value];
  const lines = [
    "Sample furniture quotation · Workflow Automation Studio",
    lineItem.textContent, unitPrice.textContent, "Subtotal: " + subtotal.textContent,
    "Area: " + item.area, "Dimensions: " + item.size, "Material and finish: " + item.material,
    "Top / seat: " + item.top, "Bottom / base: " + item.base,
    "Illustrative prices in INR. Taxes and delivery excluded.",
  ];
  downloadText("sample-furniture-quote.txt", lines.join("\n"));
});

const drawings = document.querySelector("#drawings");
const hourCost = document.querySelector("#hour-cost");
const estimateResult = document.querySelector("#estimate-result");
const saveEstimate = document.querySelector("#save-estimate");
const hours = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

function updateEstimate() {
  saveEstimate.disabled = !drawings.validity.valid || !hourCost.validity.valid;
  if (saveEstimate.disabled) {
    estimateResult.textContent = "Enter a whole drawing count from 0 to 100,000 and an hourly cost from ₹0 to ₹10,00,000, with up to two decimal places.";
    return;
  }
  const manual = drawings.valueAsNumber * 3;
  const assisted = drawings.valueAsNumber / 6;
  const saved = manual - assisted;
  estimateResult.textContent = `Monthly drafting: ~${hours.format(manual)} hours manually and ~${hours.format(assisted)} hours assisted. That frees ~${hours.format(saved)} hours, worth about ${rupees.format(saved * hourCost.valueAsNumber)} at your labour rate.`;
}
drawings.addEventListener("input", updateEstimate);
hourCost.addEventListener("input", updateEstimate);
saveEstimate.addEventListener("click", () => {
  downloadText("drafting-time-estimate.txt", [
    "Monthly drafting estimate · Workflow Automation Studio",
    `Inputs: ${drawings.value} drawings per month at INR ${hourCost.value} per hour.`,
    "Based on founder-reported times of about 180 minutes manually and 10 minutes assisted per comparable drawing.",
    estimateResult.textContent,
    "Excludes setup, review and revisions. Labour value represents available capacity. Actual cash savings and additional sales depend on how the time is used.",
  ].join("\n\n"));
});
updateEstimate();

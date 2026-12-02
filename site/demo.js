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
  const file = new Blob([brief], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "workflow-brief.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

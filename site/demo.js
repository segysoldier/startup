const prices = { chair: 4500, table: 8200, bench: 6400 };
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

function updateQuote() {
  const name = product.selectedOptions[0].textContent;
  const price = prices[product.value];
  const count = quantity.valueAsNumber;

  unitPrice.textContent = `${rupees.format(price)} each`;
  if (!quantity.validity.valid) {
    lineItem.textContent = "Enter a whole quantity from 1 to 100.";
    subtotal.textContent = "—";
    return;
  }

  lineItem.textContent = `${count} × ${name}`;
  subtotal.textContent = rupees.format(price * count);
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

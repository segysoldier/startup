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

const API = {
  users: "http://localhost:3001/users",
  products: "http://localhost:3002/products",
  orders: "http://localhost:3003/orders",
  userHealth: "http://localhost:3001/health",
  productHealth: "http://localhost:3002/health",
  orderHealth: "http://localhost:3003/health",
};

const userSelect = document.getElementById("userId");
const productSelect = document.getElementById("productId");
const ordersTableBody = document.getElementById("ordersTableBody");
const orderForm = document.getElementById("orderForm");
const message = document.getElementById("message");
const refreshOrdersButton = document.getElementById("refreshOrders");
const userForm = document.getElementById("userForm");
const productForm = document.getElementById("productForm");
const userName = document.getElementById("userName");
const productName = document.getElementById("productName");
const productPrice = document.getElementById("productPrice");
const statusUser = document.getElementById("statusUser");
const statusProduct = document.getElementById("statusProduct");
const statusOrder = document.getElementById("statusOrder");

const showMessage = (text, type = "success") => {
  message.innerHTML = `<div class="alert alert-${type} mb-0">${text}</div>`;
};

const populateSelect = (selectElement, items, labelFn) => {
  selectElement.innerHTML = items
    .map((item) => `<option value="${item.id}">${labelFn(item)}</option>`)
    .join("");
};

const setServiceStatus = (element, label, ok) => {
  element.className = `badge ${ok ? "text-bg-success" : "text-bg-danger"}`;
  element.textContent = `${label}: ${ok ? "online" : "offline"}`;
};

const checkServiceHealth = async (url, element, label) => {
  try {
    const response = await fetch(url);
    setServiceStatus(element, label, response.ok);
  } catch (error) {
    setServiceStatus(element, label, false);
  }
};

const refreshServiceHealth = async () => {
  await Promise.all([
    checkServiceHealth(API.userHealth, statusUser, "User Service"),
    checkServiceHealth(API.productHealth, statusProduct, "Product Service"),
    checkServiceHealth(API.orderHealth, statusOrder, "Order Service"),
  ]);
};

const loadInitialData = async () => {
  try {
    const [usersResponse, productsResponse] = await Promise.all([
      fetch(API.users),
      fetch(API.products),
    ]);

    const users = await usersResponse.json();
    const products = await productsResponse.json();

    populateSelect(userSelect, users, (u) => `${u.id} - ${u.name}`);
    populateSelect(productSelect, products, (p) => `${p.id} - ${p.name} ($${p.price})`);
  } catch (error) {
    showMessage("Failed to load users/products. Make sure all services are running.", "danger");
  }
};

const loadOrders = async () => {
  try {
    const response = await fetch(API.orders);
    const orders = await response.json();

    ordersTableBody.innerHTML = orders
      .map(
        (order) => `
          <tr>
            <td>${order.id}</td>
            <td>${order.user?.name || "-"}</td>
            <td>${order.product?.name || "-"}</td>
            <td>$${order.product?.price ?? "-"}</td>
            <td>
              <button class="btn btn-sm btn-outline-danger" onclick="deleteOrder(${order.id})">
                Delete
              </button>
            </td>
          </tr>
        `
      )
      .join("");
  } catch (error) {
    showMessage("Failed to load orders.", "danger");
  }
};

orderForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.innerHTML = "";

  const payload = {
    userId: Number(userSelect.value),
    productId: Number(productSelect.value),
  };

  try {
    const response = await fetch(API.orders, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      showMessage(data.message || "Failed to create order.", "danger");
      return;
    }

    showMessage(`Order #${data.order.id} created successfully.`);
    await loadOrders();
  } catch (error) {
    showMessage("Service unavailable.", "danger");
  }
});

refreshOrdersButton.addEventListener("click", loadOrders);

userForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = { name: userName.value.trim() };

  if (!payload.name) {
    showMessage("User name is required.", "danger");
    return;
  }

  try {
    const response = await fetch(API.users, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage(data.message || "Failed to add user.", "danger");
      return;
    }

    userForm.reset();
    showMessage(`User "${data.name}" added.`);
    await loadInitialData();
  } catch (error) {
    showMessage("Failed to add user.", "danger");
  }
});

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = {
    name: productName.value.trim(),
    price: Number(productPrice.value),
  };

  if (!payload.name || payload.price <= 0) {
    showMessage("Valid product name and price are required.", "danger");
    return;
  }

  try {
    const response = await fetch(API.products, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage(data.message || "Failed to add product.", "danger");
      return;
    }

    productForm.reset();
    showMessage(`Product "${data.name}" added.`);
    await loadInitialData();
  } catch (error) {
    showMessage("Failed to add product.", "danger");
  }
});

const deleteOrder = async (id) => {
  try {
    const response = await fetch(`${API.orders}/${id}`, { method: "DELETE" });
    const data = await response.json();

    if (!response.ok) {
      showMessage(data.message || "Failed to delete order.", "danger");
      return;
    }

    showMessage(`Order #${id} deleted.`);
    await loadOrders();
  } catch (error) {
    showMessage("Failed to delete order.", "danger");
  }
};

window.deleteOrder = deleteOrder;

const init = async () => {
  await refreshServiceHealth();
  await loadInitialData();
  await loadOrders();
};

init();

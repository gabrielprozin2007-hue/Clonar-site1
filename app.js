const products = [
  {
    id: "fone-pulse",
    name: "Fone Pulse sem fio",
    category: "Tecnologia",
    price: 189.9,
    oldPrice: 249.9,
    rating: "4,9",
    reviews: 128,
    badge: "MAIS AMADO",
    art: "🎧",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: "tenis-urbano",
    name: "Tênis urbano movimento",
    category: "Moda",
    price: 229.9,
    oldPrice: null,
    rating: "4,8",
    reviews: 86,
    badge: "NOVO",
    art: "👟",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: "relogio-tempo",
    name: "Relógio tempo leve",
    category: "Tecnologia",
    price: 319.9,
    oldPrice: 389.9,
    rating: "4,9",
    reviews: 204,
    badge: "OFERTA",
    art: "⌚",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: "camera-instantanea",
    name: "Câmera instantânea retrô",
    category: "Tecnologia",
    price: 459.9,
    oldPrice: null,
    rating: "4,7",
    reviews: 53,
    badge: "PRA CRIAR",
    art: "📷",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: "perfume-jardim",
    name: "Perfume Jardim Solar",
    category: "Beleza",
    price: 149.9,
    oldPrice: 179.9,
    rating: "4,8",
    reviews: 92,
    badge: "OFERTA",
    art: "🌸",
    image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: "mochila-caminhos",
    name: "Mochila para novos caminhos",
    category: "Moda",
    price: 199.9,
    oldPrice: null,
    rating: "4,9",
    reviews: 117,
    badge: "ESCOLHA VITRINA",
    art: "🎒",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: "lampada-acolhe",
    name: "Luminária aconchego",
    category: "Casa",
    price: 119.9,
    oldPrice: null,
    rating: "4,7",
    reviews: 64,
    badge: "CASA & AFETO",
    art: "💡",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=85",
  },
  {
    id: "garrafa-movimento",
    name: "Garrafa movimento 700 ml",
    category: "Esportes",
    price: 79.9,
    oldPrice: 99.9,
    rating: "4,8",
    reviews: 143,
    badge: "OFERTA",
    art: "💧",
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=700&q=85",
  },
];

const money = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
const grid = document.querySelector("#product-grid");
const searchInput = document.querySelector("#search-input");
const sortSelect = document.querySelector("#sort-select");
const emptyState = document.querySelector("#empty-state");
const cartDrawer = document.querySelector("#cart-drawer");
const backdrop = document.querySelector("#drawer-backdrop");
const toast = document.querySelector("#toast");

let activeCategory = "Todos";
let searchTerm = "";
let toastTimeout;
let cart = loadCart();

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("vitrina-cart") || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter(
      (item) =>
        item &&
        products.some((product) => product.id === item.id) &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem("vitrina-cart", JSON.stringify(cart));
}

function renderProducts() {
  const query = searchTerm.trim().toLocaleLowerCase("pt-BR");
  let visibleProducts = products.filter((product) => {
    const matchesCategory =
      activeCategory === "Todos" || product.category === activeCategory;
    const matchesQuery =
      !query ||
      `${product.name} ${product.category}`.toLocaleLowerCase("pt-BR").includes(query);
    return matchesCategory && matchesQuery;
  });

  if (sortSelect.value === "price-low") {
    visibleProducts = [...visibleProducts].sort((a, b) => a.price - b.price);
  } else if (sortSelect.value === "price-high") {
    visibleProducts = [...visibleProducts].sort((a, b) => b.price - a.price);
  }

  grid.innerHTML = visibleProducts
    .map(
      (product) => `
        <article class="product-card">
          <div class="product-image">
            <img src="${product.image}" data-art="${product.art}" alt="${product.name}" loading="lazy" />
            <span class="product-badge ${product.oldPrice ? "sale" : ""}">${product.badge}</span>
          </div>
          <p class="product-category">${product.category}</p>
          <h3 class="product-title">${product.name}</h3>
          <div class="product-rating"><span aria-label="5 estrelas">★★★★★</span> ${product.rating} · ${product.reviews} avaliações</div>
          <div class="product-price-row">
            <div class="product-price">
              <strong>${money.format(product.price)}</strong>
              <small>${product.oldPrice ? `<s>${money.format(product.oldPrice)}</s> · ` : ""}ou 3x sem juros</small>
            </div>
            <button class="add-cart" type="button" data-add="${product.id}" aria-label="Adicionar ${product.name} ao carrinho">+</button>
          </div>
        </article>`,
    )
    .join("");

  emptyState.hidden = visibleProducts.length > 0;
  grid.hidden = visibleProducts.length === 0;
  const heading = document.querySelector("#products-heading");
  const resultsLabel = document.querySelector("#results-label");
  heading.innerHTML =
    activeCategory === "Todos"
      ? 'Achados para chamar de seus <span>✦</span>'
      : `${activeCategory} para descobrir <span>✦</span>`;
  resultsLabel.textContent = searchTerm
    ? `${visibleProducts.length} ${visibleProducts.length === 1 ? "resultado encontrado" : "resultados encontrados"} para “${searchTerm.trim()}”.`
    : "Produtos escolhidos para deixar seu dia mais especial.";
}

function renderCart() {
  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return total + product.price * item.quantity;
  }, 0);

  document.querySelector("#cart-count").textContent = itemCount;
  document.querySelector("#drawer-count").textContent = `(${itemCount})`;
  document.querySelector("#cart-subtotal").textContent = money.format(subtotal);
  document.querySelector("#cart-items").innerHTML = cart
    .map((item) => {
      const product = products.find((entry) => entry.id === item.id);
      return `
        <article class="cart-line">
          <img src="${product.image}" data-art="${product.art}" alt="" />
          <div class="cart-line-info">
            <strong>${product.name}</strong>
            <span>${money.format(product.price)}</span>
            <div class="quantity-control" aria-label="Quantidade">
              <button type="button" data-quantity="${product.id}" data-change="-1" aria-label="Diminuir quantidade">−</button>
              <span>${item.quantity}</span>
              <button type="button" data-quantity="${product.id}" data-change="1" aria-label="Aumentar quantidade">+</button>
            </div>
          </div>
          <div class="cart-line-end">
            <strong>${money.format(product.price * item.quantity)}</strong>
            <button class="remove-item" type="button" data-remove="${product.id}">Remover</button>
          </div>
        </article>`;
    })
    .join("");
  document.querySelector("#cart-empty").classList.toggle("visible", itemCount === 0);
  document.querySelector("#drawer-footer").hidden = itemCount === 0;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("show"), 2600);
}

function openCart() {
  backdrop.hidden = false;
  requestAnimationFrame(() => cartDrawer.classList.add("open"));
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  document.querySelector("#cart-close").focus();
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  setTimeout(() => {
    if (!cartDrawer.classList.contains("open")) backdrop.hidden = true;
  }, 280);
  document.querySelector("#cart-open").focus();
}

document.querySelector("#search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  searchTerm = searchInput.value;
  renderProducts();
  document.querySelector("#produtos").scrollIntoView({ behavior: "smooth" });
});

searchInput.addEventListener("input", () => {
  searchTerm = searchInput.value;
  renderProducts();
});

document.querySelectorAll(".nav-category").forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    document
      .querySelectorAll(".nav-category")
      .forEach((categoryButton) =>
        categoryButton.classList.toggle("active", categoryButton === button),
      );
    renderProducts();
  });
});

sortSelect.addEventListener("change", renderProducts);

grid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const product = products.find((item) => item.id === button.dataset.add);
  const existing = cart.find((item) => item.id === product.id);
  if (existing) existing.quantity += 1;
  else cart.push({ id: product.id, quantity: 1 });
  saveCart();
  renderCart();
  showToast(`${product.name} foi adicionado ao carrinho.`);
});

document.querySelector("#cart-items").addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) {
    cart = cart.filter((item) => item.id !== removeButton.dataset.remove);
  } else {
    const quantityButton = event.target.closest("[data-quantity]");
    if (!quantityButton) return;
    const item = cart.find((entry) => entry.id === quantityButton.dataset.quantity);
    item.quantity += Number(quantityButton.dataset.change);
    if (item.quantity <= 0) cart = cart.filter((entry) => entry !== item);
  }
  saveCart();
  renderCart();
});

document.querySelector("#cart-open").addEventListener("click", openCart);
document.querySelector("#cart-close").addEventListener("click", closeCart);
backdrop.addEventListener("click", closeCart);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.getAttribute("aria-hidden") === "false") {
    closeCart();
  }
});

document.querySelector("#continue-shopping").addEventListener("click", closeCart);
document.querySelector("#clear-search").addEventListener("click", () => {
  searchInput.value = "";
  searchTerm = "";
  activeCategory = "Todos";
  document
    .querySelectorAll(".nav-category")
    .forEach((button) =>
      button.classList.toggle("active", button.dataset.category === "Todos"),
    );
  renderProducts();
});

document.querySelector("#checkout-button").addEventListener("click", () => {
  showToast("Este é um checkout demonstrativo; nenhuma compra será realizada.");
});

document.addEventListener(
  "error",
  (event) => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement) || image.dataset.fallbackApplied) return;
    image.dataset.fallbackApplied = "true";
    const artwork = image.dataset.art || "✦";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 500"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f0edff"/><stop offset="1" stop-color="#e4f4ec"/></linearGradient></defs><rect width="600" height="500" fill="url(#bg)"/><circle cx="300" cy="250" r="115" fill="#fff" fill-opacity=".72"/><text x="300" y="278" text-anchor="middle" font-size="118">${artwork}</text></svg>`;
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  },
  true,
);

renderProducts();
renderCart();

// Format angka jadi rupiah, contoh: 35000 -> "Rp 35.000"
function formatRupiah(angka) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(angka);
}

const SIZES = {
  regular: {
    label: "Regular",
    extra: 0,
  },
  large: {
    label: "Large",
    extra: 5000,
  },
};

// Harga satu produk untuk ukuran tertentu.
function getPrice(product, size) {
  return product.price + SIZES[size].extra;
}

const products = [
  {
    id: 1,
    name: "Coffee Latte",
    desc: "A smooth blend of espresso and steamed milk.",
    price: 35000,
    image: "kopi1.jpg",
    category: "hot",
  },
  {
    id: 2,
    name: "Cappuccino",
    desc: "A rich and creamy coffee topped with frothy milk.",
    price: 37500,
    image: "kopi2.jpg",
    category: "hot",
  },
  {
    id: 3,
    name: "Coffee Mocha",
    desc: "A delightful mix of chocolate and coffee flavors.",
    price: 40000,
    image: "kopi3.jpg",
    category: "cold",
  },
  {
    id: 4,
    name: "Americano",
    desc: "A classic coffee made with espresso and hot water.",
    price: 25000,
    image: "kopi4.jpg",
    category: "hot", // sebelumnya "cold", padahal deskripsinya pakai hot water
  },
  {
    id: 5,
    name: "Iced Coffee Milk",
    desc: "A refreshing cold coffee served over ice.",
    price: 30000,
    image: "kopi5.jpg",
    category: "cold",
  },
  {
    id: 6,
    name: "Cold Brew Coffee",
    desc: "Coffee steeped in cold water for 12 hours, smooth and low in acidity.",
    price: 35000,
    image: "kopi6.jpg",
    category: "cold",
  },
  {
    id: 7,
    name: "Croissant",
    desc: "A buttery, flaky pastry perfect for breakfast or a snack.",
    price: 20000,
    image: "snack1.jpg",
    category: "snack",
  },
  {
    id: 8,
    name: "Breakfast Toast",
    desc: "A delicious toast topped with fresh ingredients for a hearty breakfast.",
    price: 25000,
    image: "snack2.jpg",
    category: "snack",
  },
];

let activeCategory = "all"; // default category
let order = []; // array untuk menyimpan item yang ditambahkan ke keranjang
function renderProducts() {
  const grid = document.getElementById("productGrid");
  grid.innerHTML = ""; // Clear existing products

  // 1. saring products sesuai kategori aktif
  const list = products.filter(
    (product) =>
      activeCategory === "all" || product.category === activeCategory,
  );

  list.forEach((product) => {
    // 2. minuman (hot/cold) punya tombol regular + large, snack hanya satu tombol
    let buttons = "";
    if (product.category !== "snack") {
      buttons = `
      <button onclick="addItem(${product.id}, 'regular')">Regular ${formatRupiah(getPrice(product, "regular"))}</button>
      <button onclick="addItem(${product.id}, 'large')">Large ${formatRupiah(getPrice(product, "large"))}</button>
      `;
    } else {
      buttons = `<button onclick="addItem(${product.id}, 'regular')">${formatRupiah(product.price)}</button>`;
    }

    // 3. tambahkan kartu ke grid, isi: nama + buttons
    grid.innerHTML += `
      <div class="product-card">
        <h3>${product.name}</h3>
        ${buttons}
      </div>
    `;
  });
}

function filterProducts(category, btn) {
  // simpan kategori ke activeCategory
  activeCategory = category;
  // hapus class active dari semua tombol
  document.querySelectorAll(".filter-btn").forEach((button) => {
    button.classList.remove("active");
  });
  // tambahkan class active ke tombol yang diklik
  btn.classList.add("active");
  // render ulang produk sesuai kategori aktif
  renderProducts();
}

renderProducts(); // initial render
renderOrder(); // initial render order

function getTotal() {
  return order.reduce((sum, item) => {
    const product = products.find((p) => p.id === item.id);
    return sum + getPrice(product, item.size) * item.qty;
  }, 0);
}

function addItem(id, size) {
  const existingItem = order.find(
    (item) => item.id === id && item.size === size,
  );
  if (existingItem) {
    existingItem.qty += 1;
  } else {
    order.push({ id, size, qty: 1 });
  }
  renderOrder();
}

function renderOrder() {
  const box = document.getElementById("orderItems");
  box.innerHTML = "";

  if (order.length === 0) {
    box.innerHTML = "<p>Your cart is empty.</p>";
  }

  order.forEach((item, index) => {
    const product = products.find((p) => p.id === item.id);
    const price = getPrice(product, item.size);
    box.innerHTML += `
      <div class="order-item">
        <span>${product.name} (${SIZES[item.size].label}) x ${item.qty}</span>
        <span>${formatRupiah(price * item.qty)}</span>
        <button onclick="changeQty(${index}, 1)">+</button>
        <button onclick="changeQty(${index}, -1)">-</button>
        <button onclick="removeItem(${index})">Remove</button>
      </div>
    `;
  });

  document.getElementById("orderTotal").innerText = formatRupiah(getTotal());
  updateChange();
}

function changeQty(index, delta) {
  order[index].qty += delta;
  if (order[index].qty <= 0) {
    order.splice(index, 1);
  }
  renderOrder();
}

function removeItem(index) {
  order.splice(index, 1);
  renderOrder();
}

// Ambil angka uang diterima dari input (kosong= 0)
const STORAGE_KEY = "pos_transactions";

function loadTransactions() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

function saveTransaction(tx) {
  const list = loadTransactions();
  list.push(tx);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}
function getPaid() {
  const raw = document.getElementById("paidInput").value;
  return Number(raw.replace(/\D/g, "")) || 0;
}

function updateChange() {
  const change = getPaid() - getTotal();
  const el = document.getElementById("changeAmount");
  if (change < 0) {
    el.innerText = `Kurang ${formatRupiah(-change)}`;
    el.style.color = "red";
  } else {
    el.innerText = `${formatRupiah(change)}`;
    el.style.color = "green";
  }
}

function finishOrder() {
  const error = document.getElementById("posError");
  error.textContent = "";
  if (order.length === 0) {
    error.textContent = "Keranjang kosong!";
    return;
  }
  const paid = getPaid();
  const total = getTotal();
  if (paid < total) {
    error.textContent = "Uang diterima kurang!";
    return;
  }

  const tx = {
    id: Date.now(),
    time: new Date().toISOString(),
    items: order.map((item) => {
      const product = products.find((p) => p.id === item.id);
      return {
        name: product.name,
        size: item.size,
        qty: item.qty,
        price: getPrice(product, item.size),
      };
    }),
    total,
    paid,
    change: paid - total,
  };

  saveTransaction(tx);
  renderHistory();

  renderSummary();
  // Reset order dan input
  order = [];
  document.getElementById("paidInput").value = "";
  renderOrder();
  updateChange();
  alert(`Transaksi berhasil! Kembalian ${formatRupiah(tx.change)}`);
}

document.getElementById("paidInput").addEventListener("input", (e) => {
  const digits = e.target.value.replace(/\D/g, "").slice(0, 9);
  e.target.value = digits ? Number(digits).toLocaleString("id-ID") : "";
  updateChange();
});

document.getElementById("finishBtn").addEventListener("click", finishOrder);

function renderHistory() {
  const box = document.getElementById("historyList");
  const list = loadTransactions();

  if (list.length === 0) {
    box.innerHTML = "<p>Belum ada transaksi.</p>";
    return;
  }

  box.innerHTML = "";
  [...list].reverse().forEach((tx) => {
    const itemsHtml = tx.items
      .map(
        (item) =>
          `<li>${item.name} (${SIZES[item.size].label}) x ${item.qty} = ${formatRupiah(
            item.price * item.qty,
          )}</li>`,
      )
      .join("");
    box.innerHTML += `
      <div class="transaction">
        <h3>Transaksi ID: ${tx.id}</h3>
        <p>Waktu: ${new Date(tx.time).toLocaleString()}</p>
        <ul>${itemsHtml}</ul>
        <p>Total: ${formatRupiah(tx.total)}</p>
        <p>Diterima: ${formatRupiah(tx.paid)}</p>
        <p>Kembalian: ${formatRupiah(tx.change)}</p>
        <button onclick="printReceipt(${tx.id})">Cetak Struk</button>
      </div>
    `;
  });
}

renderHistory();

function getTodaySummary() {
  const today = new Date().toDateString();

  // Filter transactions that happened today
  const transactions = loadTransactions().filter((tx) => {
    const txDate = new Date(tx.time).toDateString();
    return txDate === today;
  });

  const totalSales = transactions.reduce((sum, tx) => sum + tx.total, 0);
  const totalTransactions = transactions.length;

  const totalItems = transactions.reduce((sum, tx) => {
    return sum + tx.items.reduce((itemSum, item) => itemSum + item.qty, 0);
  }, 0);

  return { totalSales, totalTransactions, totalItems };
}

function renderSummary() {
  const summary = getTodaySummary();
  document.getElementById("sumRevenue").innerText = formatRupiah(
    summary.totalSales,
  );
  document.getElementById("sumCount").innerText = summary.totalTransactions;
  document.getElementById("sumItems").innerText = summary.totalItems;
}

renderSummary();

function clearHistory() {
  if (loadTransactions().length === 0) return;
  if (!confirm("Hapus Semua Riwayat Transaksi?")) return;
  localStorage.removeItem(STORAGE_KEY);
  renderHistory();
  renderSummary();
}

document
  .getElementById("clearHistoryBtn")
  .addEventListener("click", clearHistory);

function printReceipt(id) {
  const tx = loadTransactions().find((t) => t.id === id);
  if (!tx) return;

  const lines = tx.items
    .map(
      (item) => `
<div class="r-row">
<span>${item.name} (${SIZES[item.size].label}) x ${item.qty}</span>
<span>${formatRupiah(item.price * item.qty)}</span>
</div>`,
    )
    .join("");

  document.getElementById("receipt").innerHTML = `
    <h2>Kopi Senja</h2>
    <p>${new Date(tx.time).toLocaleString("id-ID")}</p>
    <hr />
    ${lines}
    <hr />
    <div class="r-row"><span>Total</span><span>${formatRupiah(tx.total)}</span></div>
    <div class="r-row"><span>Diterima</span><span>${formatRupiah(tx.paid)}</span></div>
    <div class="r-row"><span>Kembalian</span><span>${formatRupiah(tx.change)}</span></div>
    
    <p>Terima Kasih!</p>
    `;

  window.print();
}

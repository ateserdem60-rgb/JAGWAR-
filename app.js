const SUPABASE_URL = "";
const SUPABASE_ANON_KEY = "";

const demoProducts = [
  {
    id: "demo-1",
    name: "Premium Siyah Logo T-Shirt",
    category: "T-Shirt",
    price: "2.900 TL",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85",
    description: "Dünya markaları seçkisinden, tok kumaşlı ve net kalıplı premium t-shirt.",
  },
  {
    id: "demo-2",
    name: "Luxury Sneaker Koleksiyonu",
    category: "Ayakkabı",
    price: "6.500 TL",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
    description: "Günlük premium stil için seçilmiş, dikkat çeken sneaker modelleri.",
  },
  {
    id: "demo-3",
    name: "Beyaz Oxford Gömlek",
    category: "Gömlek",
    price: "3.200 TL",
    image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=85",
    description: "Smart casual kombinler için temiz çizgili, premium dokulu erkek gömleği.",
  },
  {
    id: "demo-4",
    name: "Siyah Deri Kemer",
    category: "Aksesuar",
    price: "1.450 TL",
    image: "https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=900&q=85",
    description: "Gold detaylı toka ve siyah deriyle premium kombin tamamlayıcısı.",
  },
  {
    id: "demo-5",
    name: "Gold Detaylı Oversize T-Shirt",
    category: "T-Shirt",
    price: "2.600 TL",
    image: "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=900&q=85",
    description: "Siyah-beyaz kombinlerde güçlü duran, modern oversize kesim.",
  },
  {
    id: "demo-6",
    name: "Siyah Premium Loafer",
    category: "Ayakkabı",
    price: "5.900 TL",
    image: "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=900&q=85",
    description: "Gömlek ve kumaş pantolon kombinleri için rafine deri ayakkabı.",
  },
];

const productGrid = document.querySelector("#productGrid");
const adminProductRows = document.querySelector("#adminProductRows");
const productForm = document.querySelector("#productForm");
const resetFormButton = document.querySelector("#resetForm");
const connectionStatus = document.querySelector("#connectionStatus");

const fields = {
  id: document.querySelector("#productId"),
  name: document.querySelector("#productName"),
  category: document.querySelector("#productCategory"),
  price: document.querySelector("#productPrice"),
  image: document.querySelector("#productImage"),
  description: document.querySelector("#productDescription"),
};

const hasSupabaseConfig = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
const supabaseClient =
  hasSupabaseConfig && window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

let products = loadLocalProducts();

function loadLocalProducts() {
  const stored = window.localStorage.getItem("jagwari-men-products");
  if (!stored) return demoProducts;

  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) && parsed.length ? parsed : demoProducts;
  } catch {
    return demoProducts;
  }
}

function persistLocalProducts() {
  window.localStorage.setItem("jagwari-men-products", JSON.stringify(products));
}

function renderProducts() {
  productGrid.innerHTML = products
    .map(
      (product) => `
        <article class="product-card">
          <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy" />
          <div class="product-body">
            <div class="product-meta">
              <span>${escapeHtml(product.category)}</span>
              <strong>${escapeHtml(product.price)}</strong>
            </div>
            <h3>${escapeHtml(product.name)}</h3>
            <p>${escapeHtml(product.description || "")}</p>
          </div>
        </article>
      `,
    )
    .join("");

  adminProductRows.innerHTML = products
    .map(
      (product) => `
        <tr>
          <td>${escapeHtml(product.name)}</td>
          <td>${escapeHtml(product.category)}</td>
          <td>${escapeHtml(product.price)}</td>
          <td>
            <div class="table-actions">
              <button class="mini-button" type="button" data-action="edit" data-id="${product.id}">Düzenle</button>
              <button class="mini-button" type="button" data-action="delete" data-id="${product.id}">Sil</button>
            </div>
          </td>
        </tr>
      `,
    )
    .join("");
}

async function fetchProducts() {
  if (!supabaseClient) {
    connectionStatus.textContent = "Demo mod";
    renderProducts();
    return;
  }

  connectionStatus.textContent = "Supabase bağlı";
  const { data, error } = await supabaseClient.from("products").select("*").order("created_at", {
    ascending: false,
  });

  if (error) {
    connectionStatus.textContent = "Supabase tablo hatası";
    renderProducts();
    return;
  }

  products = data.length ? data : demoProducts;
  renderProducts();
}

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const payload = {
    id: fields.id.value || crypto.randomUUID(),
    name: fields.name.value.trim(),
    category: fields.category.value,
    price: fields.price.value.trim(),
    image: fields.image.value.trim(),
    description: fields.description.value.trim(),
  };

  if (supabaseClient) {
    const { error } = await supabaseClient.from("products").upsert(payload);
    if (error) {
      connectionStatus.textContent = "Kayıt hatası";
      return;
    }
    await fetchProducts();
  } else {
    products = products.some((product) => product.id === payload.id)
      ? products.map((product) => (product.id === payload.id ? payload : product))
      : [payload, ...products];
    persistLocalProducts();
    renderProducts();
  }

  productForm.reset();
  fields.id.value = "";
});

adminProductRows.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const product = products.find((item) => String(item.id) === button.dataset.id);
  if (!product) return;

  if (button.dataset.action === "edit") {
    fields.id.value = product.id;
    fields.name.value = product.name;
    fields.category.value = product.category;
    fields.price.value = product.price;
    fields.image.value = product.image;
    fields.description.value = product.description || "";
    fields.name.focus();
    return;
  }

  if (supabaseClient) {
    const { error } = await supabaseClient.from("products").delete().eq("id", product.id);
    if (error) {
      connectionStatus.textContent = "Silme hatası";
      return;
    }
    await fetchProducts();
  } else {
    products = products.filter((item) => item.id !== product.id);
    persistLocalProducts();
    renderProducts();
  }
});

resetFormButton.addEventListener("click", () => {
  productForm.reset();
  fields.id.value = "";
});

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

fetchProducts();

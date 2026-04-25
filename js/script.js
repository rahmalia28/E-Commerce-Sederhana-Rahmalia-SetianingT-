const products = [
    { id: 1, name: "Gentle Facial Cleanser", price: 85000, cat: "Cleanser", img: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400" },
    { id: 2, name: "Hyaluronic Acid Serum", price: 125000, cat: "Serum", img: "https://images.unsplash.com/photo-1612817288484-6f916006741a?w=400" },
    { id: 3, name: "Daily Sunscreen SPF 50", price: 95000, cat: "Protection", img: "https://images.unsplash.com/photo-1617897903246-719242758050?w=400" },
    { id: 4, name: "Moisturizing Night Cream", price: 110000, cat: "Moisturizer", img: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400" },
    { id: 5, name: "Vitamin C Brightening", price: 140000, cat: "Serum", img: "https://images.unsplash.com/photo-1626784215021-2e39ccf971cd?w=400" },
    { id: 6, name: "Rose Water Toner", price: 65000, cat: "Toner", img: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=400" },
    { id: 7, name: "Deep Pore Clay Mask", price: 55000, cat: "Mask", img: "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=400" },
    { id: 8, name: "Organic Face Oil", price: 180000, cat: "Oil", img: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=400" }
];

let cart = JSON.parse(localStorage.getItem('neoCart')) || [];

// FUNGSI RENDER PRODUK
function renderProducts(data, targetId) {
    const target = document.getElementById(targetId);
    if (!target) return;
    
    if (data.length === 0) {
        target.innerHTML = `<p style="grid-column: 1/-1; text-align: center; padding: 50px; color: #888;">Produk tidak ditemukan.</p>`;
        return;
    }

    target.innerHTML = data.map(p => `
        <div class="card">
            <a href="detail.html?id=${p.id}" class="card-link">
                <img src="${p.img}" alt="${p.name}">
                <div class="card-content">
                    <small>${p.cat}</small>
                    <h3>${p.name}</h3>
                    <p class="price">Rp ${p.price.toLocaleString('id-ID')}</p>
                </div>
            </a>
            <div style="padding: 0 20px 20px;">
                <button class="btn-add" onclick="addToCart(${p.id})">Tambah ke Keranjang</button>
            </div>
        </div>
    `).join('');
}

// FUNGSI KERANJANG
function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existing = cart.find(item => item.id === id);
    if (existing) { existing.qty++; } else { cart.push({ ...product, qty: 1 }); }
    localStorage.setItem('neoCart', JSON.stringify(cart));
    updateCartUI();
    showToast();
}

function updateCartUI() {
    const badge = document.getElementById('cartBadge');
    if(badge) badge.innerText = cart.reduce((sum, item) => sum + item.qty, 0);

    const cartList = document.getElementById('cartItems');
    if(!cartList) return;

    let totalHarga = 0;
    cartList.innerHTML = cart.map(item => {
        totalHarga += item.price * item.qty;
        return `
            <div class="cart-item">
                <div>
                    <strong>${item.name}</strong><br>
                    <small>Rp ${item.price.toLocaleString()} x ${item.qty}</small>
                </div>
                <div>
                    <button onclick="updateQty(${item.id}, 1)">+</button>
                    <button onclick="updateQty(${item.id}, -1)">-</button>
                </div>
            </div>
        `;
    }).join('');
    document.getElementById('cartTotal').innerText = `Rp ${totalHarga.toLocaleString('id-ID')}`;
}

function updateQty(id, delta) {
    const item = cart.find(i => i.id === id);
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
    localStorage.setItem('neoCart', JSON.stringify(cart));
    updateCartUI();
}

// FUNGSI LOAD DETAIL (Halaman detail.html)
function loadDetail() {
    const detailContainer = document.getElementById('productDetail');
    if (!detailContainer) return;

    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get('id'));
    const p = products.find(item => item.id === id);

    if (p) {
        detailContainer.innerHTML = `
            <div class="detail-grid">
                <div class="detail-image"><img src="${p.img}"></div>
                <div class="detail-content">
                    <span class="badge-cat">${p.cat}</span>
                    <h1>${p.name}</h1>
                    <p class="detail-price">Rp ${p.price.toLocaleString()}</p>
                    <p>Deskripsi: Produk skincare premium berkualitas tinggi untuk kesehatan kulit Anda.</p>
                    <button class="btn-orange-large" onclick="addToCart(${p.id})">Tambah ke Keranjang</button>
                </div>
            </div>
        `;
    }
}

// LOGIKA UTAMA (SAAT HALAMAN DI-LOAD)
document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const catFilter = params.get('cat');

    // 1. Jika di Halaman Products.html
    if (document.getElementById('allProducts')) {
        if (catFilter) {
            // Filter berdasarkan kategori di URL
            const filtered = products.filter(p => p.cat.toLowerCase() === catFilter.toLowerCase());
            renderProducts(filtered, 'allProducts');
            document.querySelector('.section-title').innerText = "Kategori: " + catFilter;
        } else {
            // Tampilkan semua jika tidak ada filter
            renderProducts(products, 'allProducts');
        }
    }

    // 2. Jika di Halaman Index.html (Homepage)
    if (document.getElementById('featuredProducts')) {
        renderProducts(products.slice(0, 4), 'featuredProducts');
    }

    // 3. Load Detail & UI lainnya
    loadDetail();
    updateCartUI();
});

// Fitur Search Real-time
const searchInput = document.getElementById('searchInput');
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const keyword = e.target.value.toLowerCase();
        const filtered = products.filter(p => p.name.toLowerCase().includes(keyword));
        
        if(document.getElementById('allProducts')) {
            renderProducts(filtered, 'allProducts');
        }
    });
}

// Modal & Toast UI Logic
const cartBtn = document.getElementById('cartBtn');
const cartModal = document.getElementById('cartModal');
const closeModal = document.querySelector('.close-modal');

if(cartBtn) cartBtn.onclick = () => cartModal.style.display = 'block';
if(closeModal) closeModal.onclick = () => cartModal.style.display = 'none';
window.onclick = (e) => { if(e.target == cartModal) cartModal.style.display = 'none'; }

function showToast() {
    const toast = document.getElementById('toast');
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
}

function checkout() {
    alert("Checkout Berhasil!");
    cart = [];
    localStorage.removeItem('neoCart');
    updateCartUI();
    cartModal.style.display = 'none';
}
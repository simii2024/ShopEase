import { products } from './products.js';

// --- State Management ---
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
let isLoggedIn = sessionStorage.getItem('isLoggedIn') === 'true';

let users = JSON.parse(localStorage.getItem('users')) || [];
if (!users.find(u => u.email === 'student@example.com')) {
    users.push({ email: 'student@example.com', password: 'Student123', name: 'Demo Student' });
    localStorage.setItem('users', JSON.stringify(users));
}

// --- Global Functions ---
function formatPrice(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

function updateCartCount() {
    const countEl = document.getElementById('cart-count');
    if (countEl) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        countEl.textContent = totalItems;
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}

function saveWishlist() {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
}

function showToast(message) {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('data-testid', 'toast');
    toast.textContent = message;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function addToCart(productId, quantity = 1) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({ ...product, quantity });
    }
    saveCart();
    showToast(product.name + ' added to cart!');
}

function toggleWishlist(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const index = wishlist.findIndex(id => id === productId);
    if (index !== -1) {
        wishlist.splice(index, 1);
        showToast(product.name + ' removed from wishlist!');
    } else {
        wishlist.push(productId);
        showToast(product.name + ' added to wishlist!');
    }
    saveWishlist();
    
    // Update button states on the page
    document.querySelectorAll(`.wishlist-btn[data-id="${productId}"]`).forEach(btn => {
        btn.classList.toggle('active');
        btn.setAttribute('aria-label', index !== -1 ? 'Add to wishlist' : 'Remove from wishlist');
    });
}

function updateNav() {
    const loginLink = document.getElementById('nav-login');
    const logoutLink = document.getElementById('nav-logout');
    if (isLoggedIn) {
        if (loginLink) loginLink.style.display = 'none';
        if (logoutLink) logoutLink.style.display = 'inline-block';
    } else {
        if (loginLink) loginLink.style.display = 'inline-block';
        if (logoutLink) logoutLink.style.display = 'none';
    }
}

// --- Page Specific Logic ---
document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;
    if (!isLoggedIn && !path.includes('login.html') && path !== '/login.html' && !path.includes('register.html') && path !== '/register.html') {
        window.location.href = '/login.html';
        return;
    }

    updateCartCount();
    updateNav();

    // Check for pending toasts
    const pendingToast = sessionStorage.getItem('pendingToast');
    if (pendingToast) {
        showToast(pendingToast);
        sessionStorage.removeItem('pendingToast');
    }

    // Global event listener for wishlist buttons
    document.addEventListener('click', (e) => {
        if (e.target.matches('.wishlist-btn') || e.target.closest('.wishlist-btn')) {
            const btn = e.target.matches('.wishlist-btn') ? e.target : e.target.closest('.wishlist-btn');
            const id = parseInt(btn.getAttribute('data-id'));
            toggleWishlist(id);
        }
    });

    // Logout handling
    const logoutBtn = document.getElementById('nav-logout');
    if (logoutBtn) {
        logoutBtn.setAttribute('data-testid', 'logout-button');
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            sessionStorage.setItem('isLoggedIn', 'false');
            isLoggedIn = false;
            updateNav();
            window.location.href = '/login.html';
        });
    }

    // --- Home Page ---
    if (path === '/' || path.includes('index.html')) {
        const featuredContainer = document.getElementById('featured-products-container');
        if (featuredContainer) {
            const featured = products.slice(0, 4); // Show first 4 products
            featuredContainer.innerHTML = featured.map(p => `
                <div class="product-card" data-testid="product-card-${p.id}">
                    <button class="wishlist-btn ${wishlist.includes(p.id) ? 'active' : ''}" data-id="${p.id}" data-testid="wishlist-btn-${p.id}" aria-label="${wishlist.includes(p.id) ? 'Remove from wishlist' : 'Add to wishlist'}">
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" style="width:20px;height:20px; pointer-events: none;"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" /></svg>
</button>
                    <div class="product-img-wrapper"><img src="${p.image}" alt="${p.name}" onerror="this.onerror=null;this.src='/images/placeholder.svg';"></div>
                    <div class="product-info">
                        <div class="product-name">${p.name}</div>
                        <div class="product-price">${formatPrice(p.price)}</div>
                        <button class="btn add-to-cart-btn" data-id="${p.id}" data-testid="add-to-cart-${p.id}">Add to Cart</button>
                        <a href="/product.html?id=${p.id}" class="view-details">View Details</a>
                    </div>
                </div>
            `).join('');

            document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = parseInt(e.target.getAttribute('data-id'));
                    addToCart(id);
                });
            });
        }
    }

    // --- Products Page ---
    if (path.includes('products.html')) {
        const productsContainer = document.getElementById('products-container');
        const searchInput = document.getElementById('search-input');
        const categoryFilter = document.getElementById('category-filter');
        const sortFilter = document.getElementById('sort-filter');
        const noResults = document.getElementById('no-results');

        function renderProducts(productsToRender) {
            if (productsToRender.length === 0) {
                productsContainer.innerHTML = '';
                noResults.style.display = 'block';
                return;
            }
            noResults.style.display = 'none';
            productsContainer.innerHTML = productsToRender.map(p => `
                <div class="product-card" data-testid="product-card-${p.id}">
                    <button class="wishlist-btn ${wishlist.includes(p.id) ? 'active' : ''}" data-id="${p.id}" data-testid="wishlist-btn-${p.id}" aria-label="${wishlist.includes(p.id) ? 'Remove from wishlist' : 'Add to wishlist'}">
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" style="width:20px;height:20px; pointer-events: none;"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" /></svg>
</button>
                    <div class="product-img-wrapper"><img src="${p.image}" alt="${p.name}" onerror="this.onerror=null;this.src='/images/placeholder.svg';"></div>
                    <div class="product-info">
                        <div class="product-name">${p.name}</div>
                        <div class="product-price">${formatPrice(p.price)}</div>
                        <button class="btn add-to-cart-btn" data-id="${p.id}" data-testid="add-to-cart-${p.id}">Add to Cart</button>
                        <a href="/product.html?id=${p.id}" class="view-details">View Details</a>
                    </div>
                </div>
            `).join('');

            document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = parseInt(e.target.getAttribute('data-id'));
                    addToCart(id);
                });
            });
        }

        function filterProducts() {
            const searchTerm = searchInput.value.toLowerCase();
            const category = categoryFilter.value;
            const sortVal = sortFilter ? sortFilter.value : 'default';
            
            let filtered = products.filter(p => {
                const matchesSearch = p.name.toLowerCase().includes(searchTerm);
                const matchesCategory = category === 'all' || p.category === category;
                return matchesSearch && matchesCategory;
            });
            
            if (sortVal === 'price-low') {
                filtered.sort((a, b) => a.price - b.price);
            } else if (sortVal === 'price-high') {
                filtered.sort((a, b) => b.price - a.price);
            } else if (sortVal === 'name-asc') {
                filtered.sort((a, b) => a.name.localeCompare(b.name));
            }
            // default relies on original array order which filter preserves somewhat, but products array is already in default order
            
            renderProducts(filtered);
        }

        if (searchInput && categoryFilter) {
            searchInput.addEventListener('input', filterProducts);
            categoryFilter.addEventListener('change', filterProducts);
            if (sortFilter) sortFilter.addEventListener('change', filterProducts);
            filterProducts();
        }
    }
    
    // --- Wishlist Page ---
    if (path.includes('wishlist.html')) {
        const wishlistContainer = document.getElementById('wishlist-items');
        const emptyMsg = document.getElementById('empty-wishlist-msg');
        
        function renderWishlist() {
            if (wishlist.length === 0) {
                wishlistContainer.innerHTML = '';
                emptyMsg.style.display = 'block';
                return;
            }
            emptyMsg.style.display = 'none';
            
            const wishlistProducts = wishlist.map(id => products.find(p => p.id === id)).filter(p => p);
            
            wishlistContainer.innerHTML = wishlistProducts.map(p => `
                <div class="product-card" data-testid="wishlist-item-${p.id}">
                    <div class="product-img-wrapper"><img src="${p.image}" alt="${p.name}" onerror="this.onerror=null;this.src='/images/placeholder.svg';"></div>
                    <div class="product-info">
                        <div class="product-name">${p.name}</div>
                        <div class="product-price">${formatPrice(p.price)}</div>
                        <button class="btn wishlist-add-cart-btn" data-id="${p.id}" data-testid="add-to-cart-${p.id}" style="margin-bottom: 0.5rem;">Add to Cart</button>
                        <button class="btn remove-btn wishlist-remove-btn" data-id="${p.id}" data-testid="remove-wishlist-${p.id}">Remove</button>
                    </div>
                </div>
            `).join('');
            
            document.querySelectorAll('.wishlist-add-cart-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = parseInt(e.target.getAttribute('data-id'));
                    addToCart(id);
                });
            });
            
            document.querySelectorAll('.wishlist-remove-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = parseInt(e.target.getAttribute('data-id'));
                    toggleWishlist(id);
                    renderWishlist();
                });
            });
        }
        
        if (wishlistContainer) {
            renderWishlist();
        }
    }

    // --- Product Details Page ---
    if (path.includes('product.html')) {
        const params = new URLSearchParams(window.location.search);
        const id = parseInt(params.get('id'));
        const product = products.find(p => p.id === id);
        const container = document.getElementById('product-details');

        if (product && container) {
            container.innerHTML = `
                <div class="product-details-img">
                    <button class="wishlist-btn ${wishlist.includes(product.id) ? 'active' : ''}" data-id="${product.id}" data-testid="wishlist-btn-${product.id}" aria-label="${wishlist.includes(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}">
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" style="width:20px;height:20px; pointer-events: none;"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" /></svg>
</button>
                    <img src="${product.image}" alt="${product.name}" onerror="this.onerror=null;this.src='/images/placeholder.svg';">
                </div>
                <div class="product-details-info">
                    <h1>${product.name}</h1>
                    <p class="price">${formatPrice(product.price)}</p>
                    <p>${product.description}</p>
                    <div class="quantity-control">
                        <button id="decrease-qty">-</button>
                        <input type="number" id="qty-input" value="1" min="1" data-testid="qty-input">
                        <button id="increase-qty">+</button>
                    </div>
                    <button id="add-to-cart-detail" class="btn" data-testid="add-to-cart-detail">Add to Cart</button>
                </div>
            `;

            const qtyInput = document.getElementById('qty-input');
            document.getElementById('increase-qty').addEventListener('click', () => {
                qtyInput.value = parseInt(qtyInput.value) + 1;
            });
            document.getElementById('decrease-qty').addEventListener('click', () => {
                if (parseInt(qtyInput.value) > 1) {
                    qtyInput.value = parseInt(qtyInput.value) - 1;
                }
            });
            document.getElementById('add-to-cart-detail').addEventListener('click', () => {
                addToCart(product.id, parseInt(qtyInput.value));
            });
        } else if (container) {
            container.innerHTML = '<p>Product not found.</p>';
        }
    }

    // --- Cart Page ---
    if (path.includes('cart.html')) {
        const cartItemsContainer = document.getElementById('cart-items');
        const cartTotal = document.getElementById('cart-total');
        const emptyMsg = document.getElementById('empty-cart-msg');
        const checkoutBtn = document.getElementById('checkout-btn');
        const cartSummary = document.getElementById('cart-summary');

        function renderCart() {
            if (cart.length === 0) {
                cartItemsContainer.innerHTML = '';
                emptyMsg.style.display = 'block';
                cartSummary.style.display = 'none';
                return;
            }
            emptyMsg.style.display = 'none';
            cartSummary.style.display = 'block';
            
            cartItemsContainer.innerHTML = cart.map((item, index) => `
                <div class="cart-item" data-testid="cart-item-${item.id}">
                    <img src="${item.image}" alt="${item.name}" onerror="this.onerror=null;this.src='/images/placeholder.svg';">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p>${formatPrice(item.price)}</p>
                    </div>
                    <div class="quantity-control">
                        <button class="cart-decrease" data-index="${index}" data-testid="decrease-${item.id}">-</button>
                        <span>${item.quantity}</span>
                        <button class="cart-increase" data-index="${index}" data-testid="increase-${item.id}">+</button>
                    </div>
                    <p>${formatPrice(item.price * item.quantity)}</p>
                    <button class="btn remove-btn" data-index="${index}" data-testid="remove-${item.id}">Remove</button>
                </div>
            `).join('');

            let total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            cartTotal.textContent = formatPrice(total);
            const cartSubtotal = document.getElementById('cart-subtotal');
            if(cartSubtotal) cartSubtotal.textContent = formatPrice(total);

            // Add event listeners for cart buttons
            document.querySelectorAll('.cart-increase').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const idx = parseInt(e.target.getAttribute('data-index'));
                    cart[idx].quantity += 1;
                    saveCart();
                    renderCart();
                });
            });
            document.querySelectorAll('.cart-decrease').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const idx = parseInt(e.target.getAttribute('data-index'));
                    if (cart[idx].quantity > 1) {
                        cart[idx].quantity -= 1;
                    } else {
                        const name = cart[idx].name;
                        cart.splice(idx, 1);
                        showToast(name + ' removed from cart!');
                    }
                    saveCart();
                    renderCart();
                });
            });
            document.querySelectorAll('.remove-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const idx = parseInt(e.target.getAttribute('data-index'));
                    const name = cart[idx].name;
                    cart.splice(idx, 1);
                    showToast(name + ' removed from cart!');
                    saveCart();
                    renderCart();
                });
            });
        }
        
        renderCart();

        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                if (cart.length > 0) {
                    window.location.href = '/checkout.html';
                }
            });
        }
    }

    // --- Checkout Page ---
    if (path.includes('checkout.html')) {
        if (cart.length === 0) {
            alert('Your cart is empty! Redirecting to products.');
            window.location.href = '/products.html';
            return;
        }

        const form = document.getElementById('checkout-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                
                // Very basic validation is handled by HTML5 attributes.
                // Clear cart and redirect
                cart = [];
                saveCart();
                const orderNum = Math.floor(Math.random() * 1000000);
                localStorage.setItem('lastOrder', orderNum);
                window.location.href = '/confirmation.html';
            });
        }
    }

    // --- Confirmation Page ---
    if (path.includes('confirmation.html')) {
        const orderNumberEl = document.getElementById('order-number');
        if (orderNumberEl) {
            const orderNum = localStorage.getItem('lastOrder') || '000000';
            orderNumberEl.textContent = orderNum;
        }
    }

    // --- Login Page ---
    if (path.includes('login.html')) {
        const form = document.getElementById('login-form');
        const errorMsg = document.getElementById('login-error');
        const togglePassword = document.getElementById('toggle-password');
        const passwordInput = document.getElementById('login-password');
        const loginBtn = document.getElementById('login-btn-submit');
        
        if (togglePassword && passwordInput) {
            togglePassword.addEventListener('click', () => {
                if (passwordInput.type === 'password') {
                    passwordInput.type = 'text';
                    togglePassword.textContent = 'Hide';
                } else {
                    passwordInput.type = 'password';
                    togglePassword.textContent = 'Show';
                }
            });
        }
        
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                errorMsg.style.display = 'none';
                
                const email = document.getElementById('login-email').value.trim();
                const password = passwordInput.value;
                
                if (!email || !password) {
                    errorMsg.textContent = 'Please fill in all fields.';
                    errorMsg.style.display = 'flex';
                    return;
                }
                
                // Simulate loading state
                const originalText = loginBtn.textContent;
                loginBtn.textContent = 'Logging in...';
                loginBtn.disabled = true;
                loginBtn.style.opacity = '0.7';
                loginBtn.style.cursor = 'wait';
                
                setTimeout(() => {
                    loginBtn.textContent = originalText;
                    loginBtn.disabled = false;
                    loginBtn.style.opacity = '1';
                    loginBtn.style.cursor = 'pointer';
                    
                    const user = users.find(u => u.email === email && u.password === password);
                    
                    if (user) {
                        sessionStorage.setItem('isLoggedIn', 'true');
                        isLoggedIn = true;
                        updateNav();
                        sessionStorage.setItem('pendingToast', 'Welcome back to ShopEase!');
                        window.location.href = '/index.html';
                    } else {
                        errorMsg.textContent = 'Invalid email or password.';
                        errorMsg.style.display = 'flex';
                    }
                }, 800);
            });
        }
    }

    // --- Register Page ---
    if (path.includes('register.html')) {
        const form = document.getElementById('register-form');
        const errorMsg = document.getElementById('register-error');
        const successMsg = document.getElementById('register-success');
        
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                errorMsg.style.display = 'none';
                successMsg.style.display = 'none';
                
                const name = document.getElementById('register-name').value;
                const email = document.getElementById('register-email').value;
                const password = document.getElementById('register-password').value;
                const confirmPassword = document.getElementById('register-confirm-password').value;
                
                if (password.length < 8) {
                    errorMsg.textContent = 'Password must be at least 8 characters long.';
                    errorMsg.style.display = 'block';
                    return;
                }
                
                if (password !== confirmPassword) {
                    errorMsg.textContent = 'Passwords do not match.';
                    errorMsg.style.display = 'block';
                    return;
                }
                
                if (users.find(u => u.email === email)) {
                    errorMsg.textContent = 'Email is already registered.';
                    errorMsg.style.display = 'block';
                    return;
                }
                
                users.push({ name, email, password });
                localStorage.setItem('users', JSON.stringify(users));
                
                successMsg.style.display = 'block';
                sessionStorage.setItem('pendingToast', 'Registration successful! Please login.');
                setTimeout(() => {
                    window.location.href = '/login.html';
                }, 1500);
            });
        }
    }
});

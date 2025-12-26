document.addEventListener("DOMContentLoaded", function() {
    const menuIcon = document.getElementById('menu-icon');
    const navLinks = document.getElementById('nav-links');
    const reveals = document.querySelectorAll(".reveal");
    const nav = document.getElementById('navbar');
    const cartIcon = document.getElementById('cart-icon');
    const cartSidebar = document.getElementById('cart-sidebar');
    const closeCartBtn = document.getElementById('close-cart-btn');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCounter = document.getElementById('cart-counter');
    const cartTotalPriceEl = document.getElementById('cart-total-price');
    const checkoutBtn = document.getElementById('whatsapp-checkout-btn');
    const productsGrid = document.getElementById('products-grid-container');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const productDetailContainer = document.getElementById('product-detail-container');
    let allProducts = [];
    let cart = JSON.parse(localStorage.getItem('lawrence_cart')) || [];

    function openCart() {
        if (cartSidebar) cartSidebar.classList.add('open');
        if (cartOverlay) cartOverlay.classList.add('open');
    }
    function closeCart() {
        if (cartSidebar) cartSidebar.classList.remove('open');
        if (cartOverlay) cartOverlay.classList.remove('open');
    }
    function saveCart() {
        localStorage.setItem('lawrence_cart', JSON.stringify(cart));
    }
    function updateCartUI() {
        if (!cartItemsContainer || !cartCounter || !cartTotalPriceEl || !checkoutBtn) return;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="cart-empty-msg">سلتك فارغة حاليًا.</p>';
        } else {
            cartItemsContainer.innerHTML = cart.map(item => `
                <div class="cart-item" data-id="${item.id}">
                    <img src="${item.images[0]}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p class="price">${item.price} ₪</p>
                        <div class="cart-item-actions">
                            <button class="quantity-btn decrease-qty">-</button>
                            <span>${item.quantity}</span>
                            <button class="quantity-btn increase-qty">+</button>
                        </div>
                    </div>
                    <button class="remove-item-btn"><i class="fas fa-trash-alt"></i></button>
                </div>
            `).join('');
        }

        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCounter.textContent = totalItems;

        const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotalPriceEl.textContent = `${totalPrice} ₪`;

        checkoutBtn.classList.toggle('disabled', cart.length === 0);
        saveCart();
    }
    
    function addToCart(productId) {
        const productToAdd = allProducts.find(p => p.id == productId);
        if (!productToAdd) return;

        const existingItem = cart.find(item => item.id == productId);
        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({ ...productToAdd, quantity: 1 });
        }
        updateCartUI();
        openCart();
    }

    function changeQuantity(productId, change) {
        const item = cart.find(item => item.id == productId);
        if (!item) return;

        item.quantity += change;
        if (item.quantity <= 0) {
            cart = cart.filter(cartItem => cartItem.id != productId);
        }
        updateCartUI();
    }
    if (cartIcon) cartIcon.addEventListener('click', openCart);
    if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

    document.body.addEventListener('click', e => {
        const addToCartButton = e.target.closest('.add-to-cart-btn');
        if (addToCartButton) {
            const productId = addToCartButton.dataset.id;
            addToCart(productId);
        }
    });

    if (cartItemsContainer) {
        cartItemsContainer.addEventListener('click', e => {
            const cartItem = e.target.closest('.cart-item');
            if (!cartItem) return;
            const productId = cartItem.dataset.id;

            if (e.target.matches('.increase-qty')) changeQuantity(productId, 1);
            if (e.target.matches('.decrease-qty')) changeQuantity(productId, -1);
            if (e.target.closest('.remove-item-btn')) {
                cart = cart.filter(item => item.id != productId);
                updateCartUI();
            }
        });
    }

    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) return;
            let message = "مرحبًا لورنس، أرغب في طلب المنتجات التالية:\n\n";
            let totalPrice = 0;
            cart.forEach(item => {
                const itemTotal = item.price * item.quantity;
                message += `- ${item.name} (الكمية: ${item.quantity}) - ${itemTotal} ₪\n`;
                totalPrice += itemTotal;
            });
            message += `\n*الإجمالي: ${totalPrice} ₪*`;
            const whatsappUrl = `https://wa.me/972568205670?text=${encodeURIComponent(message)}`;
            window.open(whatsappUrl, '_blank');
        });
    }
    async function fetchAndProcessProducts() {
        if (allProducts.length > 0) return; 
        
        try {
            const response = await fetch('products.json');
            if (!response.ok) throw new Error('Network response was not ok.');
            const productsData = await response.json();
            
            allProducts = productsData.map(product => ({
                ...product,
                images: Array.isArray(product.images) ? product.images : [product.image]
            }));
        } catch (error) {
            console.error('Failed to fetch and process products:', error);
            allProducts = []; 
        }
    }
    function displayProducts(products) {
        if (!productsGrid) return;
        productsGrid.innerHTML = products.map(product => `
            <div class="product-card">
                <a href="product-detail.html?id=${product.id}" class="product-link-wrapper">
                    <div class="product-image">
                        <img src="${product.images[0]}" alt="${product.name}">
                        <div class="overlay-actions">
                            <span class="btn whatsapp-btn"><i class="fas fa-eye"></i> عرض التفاصيل</span>
                        </div>
                    </div>
                </a>
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <p class="price">${product.price} ₪</p>
                    <button class="btn add-to-cart-btn" data-id="${product.id}"><i class="fas fa-cart-plus"></i> أضف للسلة</button>
                </div>
            </div>
        `).join('');
    }
        async function initProductsPage() {
        await fetchAndProcessProducts();
        displayProducts(allProducts);
        
        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                const category = button.dataset.category;
                const filteredProducts = category === 'all' 
                    ? allProducts 
                    : allProducts.filter(p => p.category === category);
                displayProducts(filteredProducts);
            });
        });
    }
    async function initProductDetailPage() {
        await fetchAndProcessProducts();
        
        const urlParams = new URLSearchParams(window.location.search);
        const productId = urlParams.get('id');
        if (!productId) {
            productDetailContainer.innerHTML = '<p>المنتج غير موجود.</p>';
            return;
        }

        const product = allProducts.find(p => p.id == productId);

        if (product) {
            document.title = `${product.name} - معرض لورنس للهدايا`;
            
            productDetailContainer.innerHTML = `
                <div class="product-gallery">
                    <div class="main-image-container">
                        <img src="${product.images[0]}" alt="${product.name}" id="main-product-image">
                    </div>
                    <div class="thumbnail-container">
                        ${product.images.map((img, index) => `
                            <img src="${img}" alt="Thumbnail ${index + 1}" class="thumbnail-item ${index === 0 ? 'active' : ''}">
                        `).join('')}
                    </div>
                </div>
                <div class="product-info-details">
                    <h1>${product.name}</h1>
                    <p class="price">${product.price} ₪</p>
                    <p class="description">${product.description}</p>
                    <button class="btn add-to-cart-btn" data-id="${product.id}">
                        <i class="fas fa-cart-plus"></i> أضف إلى السلة
                    </button>
                </div>
            `;

            const mainImage = document.getElementById('main-product-image');
            const thumbnails = document.querySelectorAll('.thumbnail-item');
            thumbnails.forEach(thumb => {
                thumb.addEventListener('click', () => {
                    document.querySelector('.thumbnail-item.active')?.classList.remove('active');
                    thumb.classList.add('active');
                    mainImage.src = thumb.src;
                });
            });
        } else {
            productDetailContainer.innerHTML = '<p>لم يتم العثور على المنتج.</p>';
        }
    }

    if (productsGrid) {
        initProductsPage();
    } else if (productDetailContainer) {
        initProductDetailPage();
    }
        updateCartUI();
    
    if (menuIcon) {
        menuIcon.addEventListener('click', () => {
            navLinks.classList.toggle('show');
        });
    }
    if (nav) {
        window.onscroll = function () {
            if (document.body.scrollTop >= 50 || document.documentElement.scrollTop >= 50) {
                nav.classList.add("scrolled");
            } else {
                nav.classList.remove("scrolled");
            }
        };
    }
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("active");
            }
        });
    }, { threshold: 0.1 });
    
    reveals.forEach(reveal => {
        revealObserver.observe(reveal);
    });
});
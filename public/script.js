// Global variables
let products = [];
let cart = [];
let currentCategory = 'all';

// DOM elements
const productsGrid = document.getElementById('productsGrid');
const loading = document.getElementById('loading');
const cartSidebar = document.getElementById('cartSidebar');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const categorySelect = document.getElementById('categorySelect');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
    loadCategories();
    loadCart();
    updateCartDisplay();
});

// Load products from the server
async function loadProducts() {
    try {
        loading.style.display = 'block';
        productsGrid.innerHTML = '';
        
        const response = await fetch('/api/products');
        products = await response.json();
        
        displayProducts(products);
    } catch (error) {
        console.error('Error loading products:', error);
        productsGrid.innerHTML = '<p style="color: white; text-align: center; grid-column: 1 / -1;">Error loading products. Please try again.</p>';
    } finally {
        loading.style.display = 'none';
    }
}

// Load categories from the server
async function loadCategories() {
    try {
        const response = await fetch('/api/categories');
        const categories = await response.json();
        
        // Update the category dropdown
        const categorySelect = document.getElementById('categorySelect');
        categorySelect.innerHTML = '<option value="all">All Items</option>';
        
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.name;
            option.textContent = category.name.charAt(0).toUpperCase() + category.name.slice(1);
            categorySelect.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

// Display products in the grid
function displayProducts(productsToShow) {
    productsGrid.innerHTML = '';
    
    if (productsToShow.length === 0) {
        productsGrid.innerHTML = '<p style="color: white; text-align: center; grid-column: 1 / -1;">No products found in this category.</p>';
        return;
    }
    
    productsToShow.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

// Create a product card element
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    const cartItem = cart.find(item => item.id === product._id);
    const quantity = cartItem ? cartItem.quantity : 0;

    card.innerHTML = `
        <div class="product-image-container">
            <img src="${product.image || '/placeholder/300/200/No+Image'}" alt="${product.name}" class="product-image">
            <div class="product-category-badge">${product.category}</div>
        </div>
        <div class="product-info">
            <h3 class="product-name">${product.name}</h3>
            <p class="product-description">${product.description}</p>
            <div class="product-price">₹${product.price.toFixed(2)} / ${product.unit}</div>
            <div class="product-actions">
                <div class="quantity-controls" data-product-id="${product._id}" style="display: ${quantity > 0 ? 'flex' : 'none'};">
                    <button class="quantity-btn decrease-btn" onclick="decreaseQuantity('${product._id}')" ${quantity === 0 ? 'disabled' : ''}>-</button>
                    <span class="quantity-display">${quantity}</span>
                    <button class="quantity-btn increase-btn" onclick="increaseQuantity('${product._id}')">+</button>
                </div>
                <button class="add-to-cart" onclick="addToCart('${product._id}')" style="display: ${quantity === 0 ? 'block' : 'none'};">
                    Add to Cart
                </button>
            </div>
        </div>
    `;
    
    return card;
}

// Filter products by category
function filterByCategory(category) {
    currentCategory = category;
    
    if (category === 'all') {
        displayProducts(products);
    } else {
        const filteredProducts = products.filter(product => product.category === category);
        displayProducts(filteredProducts);
    }
}

// Cart functions
function addToCart(productId) {
    const product = products.find(p => p._id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: productId,
            name: product.name,
            price: product.price,
            unit: product.unit,
            image: product.image,
            quantity: 1
        });
    }
    
    saveCart();
    updateCartDisplay();
    updateProductDisplay(productId);
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartDisplay();
    updateProductDisplay(productId);
}

function updateQuantity(productId, newQuantity) {
    if (newQuantity <= 0) {
        removeFromCart(productId);
        return;
    }
    
    const cartItem = cart.find(item => item.id === productId);
    if (cartItem) {
        cartItem.quantity = newQuantity;
        saveCart();
        updateCartDisplay();
        updateProductDisplay(productId);
    }
}

function increaseQuantity(productId) {
    const cartItem = cart.find(item => item.id === productId);
    if (cartItem) {
        updateQuantity(productId, cartItem.quantity + 1);
    } else {
        addToCart(productId);
    }
}

function decreaseQuantity(productId) {
    const cartItem = cart.find(item => item.id === productId);
    if (cartItem) {
        updateQuantity(productId, cartItem.quantity - 1);
    }
}

function updateProductDisplay(productId) {
    const productCard = productsGrid.querySelector(`[data-product-id="${productId}"]`).closest('.product-card');
    const product = products.find(p => p._id === productId);
    const cartItem = cart.find(item => item.id === productId);
    const quantity = cartItem ? cartItem.quantity : 0;
    
    const quantityControls = productCard.querySelector('.quantity-controls');
    const quantityDisplay = productCard.querySelector('.quantity-display');
    const decreaseBtn = productCard.querySelector('.decrease-btn');
    const addToCartBtn = productCard.querySelector('.add-to-cart');
    
    quantityDisplay.textContent = quantity;
    decreaseBtn.disabled = quantity === 0;
    
    // Show/hide quantity controls and add to cart button
    if (quantity > 0) {
        quantityControls.style.display = 'flex';
        addToCartBtn.style.display = 'none';
    } else {
        quantityControls.style.display = 'none';
        addToCartBtn.style.display = 'block';
    }
}

function updateCartDisplay() {
    cartCount.textContent = cart.reduce((total, item) => total + item.quantity, 0);
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">Your cart is empty</p>';
        cartTotal.textContent = '₹0.00';
        return;
    }
    
    cartItems.innerHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItemElement = document.createElement('div');
        cartItemElement.className = 'cart-item';
        cartItemElement.innerHTML = `
            <img src="${item.image || '/placeholder/60/60/No+Image'}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₹${item.price.toFixed(2)} / ${item.unit}</div>
                <div class="cart-item-quantity">
                    <button onclick="updateQuantity('${item.id}', ${item.quantity - 1})">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateQuantity('${item.id}', ${item.quantity + 1})">+</button>
                </div>
            </div>
        `;
        cartItems.appendChild(cartItemElement);
    });
    
    cartTotal.textContent = `₹${total.toFixed(2)}`;
}

function toggleCart() {
    cartSidebar.classList.toggle('open');
}

// Local storage functions
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function loadCart() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

// Checkout functions
function showCheckoutModal() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    const modal = document.getElementById('checkoutModal');
    const orderItems = document.getElementById('orderItems');
    const orderTotal = document.getElementById('orderTotal');
    
    // Display order items
    orderItems.innerHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const orderItem = document.createElement('div');
        orderItem.className = 'order-item';
        orderItem.innerHTML = `
            <span>${item.name} x${item.quantity}</span>
            <span>₹${itemTotal.toFixed(2)}</span>
        `;
        orderItems.appendChild(orderItem);
    });
    
    orderTotal.textContent = `₹${total.toFixed(2)}`;
    modal.classList.add('show');
}

function closeCheckoutModal() {
    const modal = document.getElementById('checkoutModal');
    modal.classList.remove('show');
    document.getElementById('checkoutForm').reset();
}

// Handle checkout form submission
document.getElementById('checkoutForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = {
        customerName: document.getElementById('customerName').value,
        customerPhone: document.getElementById('customerPhone').value,
        customerAddress: document.getElementById('customerAddress').value,
        items: cart,
        total: cart.reduce((total, item) => total + (item.price * item.quantity), 0)
    };
    
    try {
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            alert(`Order placed successfully! Order ID: ${result.orderId}`);
            cart = [];
            saveCart();
            updateCartDisplay();
            closeCheckoutModal();
            
            // Reset all product displays
            products.forEach(product => {
                updateProductDisplay(product._id);
            });
        } else {
            alert(result.error || 'Failed to place order');
        }
    } catch (error) {
        console.error('Error placing order:', error);
        alert('Error placing order. Please try again.');
    }
});

// Close modal when clicking outside
window.addEventListener('click', function(e) {
    const modal = document.getElementById('checkoutModal');
    if (e.target === modal) {
        closeCheckoutModal();
    }
});

// Close cart when clicking outside
window.addEventListener('click', function(e) {
    // Don't close cart if clicking inside cart sidebar or on cart icon
    if (!cartSidebar.contains(e.target) && !e.target.closest('.cart-icon')) {
        cartSidebar.classList.remove('open');
    }
});

// Prevent cart from closing when clicking on cart items
cartSidebar.addEventListener('click', function(e) {
    e.stopPropagation();
});

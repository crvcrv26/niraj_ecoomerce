// Global variables
let orders = [];
let products = [];
let currentSection = 'orders';

// DOM elements
const loginSection = document.getElementById('loginSection');
const dashboardSection = document.getElementById('dashboardSection');
const ordersContainer = document.getElementById('ordersContainer');
const productsContainer = document.getElementById('productsContainer');
const loading = document.getElementById('loading');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
});

// Load categories for dropdowns
async function loadCategoriesForDropdowns() {
    try {
        const response = await fetch('/api/admin/categories');
        const categories = await response.json();
        
        // Update product category filter dropdown
        const productCategoryFilter = document.getElementById('productCategoryFilter');
        if (productCategoryFilter) {
            productCategoryFilter.innerHTML = '<option value="all">All Categories</option>';
            categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category.name;
                option.textContent = category.name.charAt(0).toUpperCase() + category.name.slice(1);
                productCategoryFilter.appendChild(option);
            });
        }
        
        // Update add product category dropdown
        const productCategory = document.getElementById('productCategory');
        if (productCategory) {
            productCategory.innerHTML = '<option value="">Select Category</option>';
            categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category.name;
                option.textContent = category.name.charAt(0).toUpperCase() + category.name.slice(1);
                productCategory.appendChild(option);
            });
        }
        
        // Update edit product category dropdown
        const editProductCategory = document.getElementById('editProductCategory');
        if (editProductCategory) {
            editProductCategory.innerHTML = '<option value="">Select Category</option>';
            categories.forEach(category => {
                const option = document.createElement('option');
                option.value = category.name;
                option.textContent = category.name.charAt(0).toUpperCase() + category.name.slice(1);
                editProductCategory.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading categories for dropdowns:', error);
    }
}

// Authentication functions
async function checkAuthStatus() {
    try {
        const response = await fetch('/api/admin/auth-status');
        const data = await response.json();
        
        if (data.isAuthenticated) {
            showDashboard();
        } else {
            showLogin();
        }
    } catch (error) {
        console.error('Error checking auth status:', error);
        showLogin();
    }
}

function showLogin() {
    loginSection.style.display = 'flex';
    dashboardSection.style.display = 'none';
}

function showDashboard() {
    loginSection.style.display = 'none';
    dashboardSection.style.display = 'flex';
    loadOrders();
    loadProducts();
    loadCategoriesForDropdowns();
}

// Login form handler
document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    try {
        showLoading(true);
        const response = await fetch('/api/admin/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showDashboard();
        } else {
            alert('Login failed: ' + data.error);
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('Login failed. Please try again.');
    } finally {
        showLoading(false);
    }
});

// Logout function
async function logout() {
    try {
        await fetch('/api/admin/logout', { method: 'POST' });
        showLogin();
    } catch (error) {
        console.error('Logout error:', error);
        showLogin();
    }
}

// Navigation functions
function showSection(section) {
    currentSection = section;
    
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(s => s.style.display = 'none');
    
    // Show selected section
    document.getElementById(section + 'Section').style.display = 'block';
    
    // Update navigation buttons
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Load data for the section
    if (section === 'orders') {
        loadOrders();
    } else if (section === 'products') {
        loadProducts();
    } else if (section === 'categories') {
        loadCategories();
    } else if (section === 'addProduct') {
        loadCategoriesForDropdowns();
    }
}

// Load orders
async function loadOrders() {
    try {
        showLoading(true);
        const response = await fetch('/api/admin/orders');
        orders = await response.json();
        displayOrders(orders);
    } catch (error) {
        console.error('Error loading orders:', error);
        alert('Failed to load orders.');
    } finally {
        showLoading(false);
    }
}

// Display orders
function displayOrders(ordersToShow) {
    ordersContainer.innerHTML = '';
    
    if (ordersToShow.length === 0) {
        ordersContainer.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">No orders found</p>';
        return;
    }
    
    ordersToShow.forEach(order => {
        const orderCard = createOrderCard(order);
        ordersContainer.appendChild(orderCard);
    });
}

// Create order card
function createOrderCard(order) {
    const card = document.createElement('div');
    card.className = 'order-card';
    
    const orderDate = new Date(order.orderDate).toLocaleDateString('en-IN');
    const orderTime = new Date(order.orderDate).toLocaleTimeString('en-IN');
    
    let itemsHTML = '';
    order.items.forEach(item => {
        itemsHTML += `
            <div class="order-item">
                <span>${item.name} (${item.quantity} ${item.unit})</span>
                <span>₹${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `;
    });
    
    card.innerHTML = `
        <div class="order-header">
            <h3>Order #${order._id.slice(-6)}</h3>
            <span class="status-badge status-${order.status}">${order.status}</span>
        </div>
        <div class="order-info">
            <div class="order-info-item">
                <span class="order-info-label">Customer Name</span>
                <span class="order-info-value">${order.customerName}</span>
            </div>
            <div class="order-info-item">
                <span class="order-info-label">Phone Number</span>
                <span class="order-info-value">${order.customerPhone}</span>
            </div>
            <div class="order-info-item">
                <span class="order-info-label">Delivery Address</span>
                <span class="order-info-value">${order.customerAddress}</span>
            </div>
            <div class="order-info-item">
                <span class="order-info-label">Order Date</span>
                <span class="order-info-value">${orderDate} at ${orderTime}</span>
            </div>
            <div class="order-info-item">
                <span class="order-info-label">Total Amount</span>
                <span class="order-info-value">₹${order.totalAmount.toFixed(2)}</span>
            </div>
        </div>
        <div class="order-items">
            <h4>Order Items:</h4>
            ${itemsHTML}
        </div>
        <div class="order-actions">
            <select onchange="updateOrderStatus('${order._id}', this.value)" ${order.status === 'delivered' || order.status === 'cancelled' ? 'disabled' : ''}>
                <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Pending</option>
                <option value="confirmed" ${order.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
                <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
                <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
            </select>
        </div>
    `;
    
    return card;
}

// Update order status
async function updateOrderStatus(orderId, status) {
    try {
        const response = await fetch(`/api/admin/orders/${orderId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status })
        });
        
        if (response.ok) {
            loadOrders(); // Reload orders to show updated status
        } else {
            alert('Failed to update order status.');
        }
    } catch (error) {
        console.error('Error updating order status:', error);
        alert('Failed to update order status.');
    }
}

// Filter orders
function filterOrders() {
    const statusFilter = document.getElementById('orderStatusFilter').value;
    
    if (statusFilter === 'all') {
        displayOrders(orders);
    } else {
        const filteredOrders = orders.filter(order => order.status === statusFilter);
        displayOrders(filteredOrders);
    }
}

// Load products
async function loadProducts() {
    try {
        showLoading(true);
        const response = await fetch('/api/admin/products');
        products = await response.json();
        displayProducts(products);
    } catch (error) {
        console.error('Error loading products:', error);
        alert('Failed to load products.');
    } finally {
        showLoading(false);
    }
}

// Display products
function displayProducts(productsToShow) {
    productsContainer.innerHTML = '';
    
    if (productsToShow.length === 0) {
        productsContainer.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">No products found</p>';
        return;
    }
    
    productsToShow.forEach(product => {
        const productCard = createProductCard(product);
        productsContainer.appendChild(productCard);
    });
}

// Create product card
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    
            card.innerHTML = `
            <img src="${product.image || '/placeholder/300/200/No+Image'}" alt="${product.name}" class="product-image">
        <div class="product-details">
            <h3 class="product-name">${product.name}</h3>
            <div class="product-info">
                <span><strong>Price:</strong> ₹${product.price.toFixed(2)}</span>
                <span><strong>Unit:</strong> ${product.unit}</span>
                <span><strong>Category:</strong> ${product.category}</span>
                <span><strong>Status:</strong> ${product.inStock ? 'In Stock' : 'Out of Stock'}</span>
            </div>
            <p class="product-description">${product.description}</p>
            <div class="product-actions">
                <button class="btn-edit" onclick="editProduct('${product._id}')">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-delete" onclick="deleteProduct('${product._id}')">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        </div>
    `;
    
    return card;
}

// Filter products
function filterProducts() {
    const categoryFilter = document.getElementById('productCategoryFilter').value;
    
    if (categoryFilter === 'all') {
        displayProducts(products);
    } else {
        const filteredProducts = products.filter(product => product.category === categoryFilter);
        displayProducts(filteredProducts);
    }
}

// Add product form handler
document.getElementById('addProductForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const productData = {
        name: document.getElementById('productName').value,
        description: document.getElementById('productDescription').value,
        price: document.getElementById('productPrice').value,
        unit: document.getElementById('productUnit').value,
        category: document.getElementById('productCategory').value,
        inStock: document.getElementById('productInStock').checked
    };
    
    const imageFile = document.getElementById('productImage').files[0];
    if (imageFile) {
        // Convert image to base64
        const reader = new FileReader();
        reader.onload = async function(e) {
            productData.image = e.target.result;
            await submitProduct(productData);
        };
        reader.readAsDataURL(imageFile);
    } else {
        await submitProduct(productData);
    }
});

async function submitProduct(productData) {
    try {
        showLoading(true);
        const response = await fetch('/api/admin/products', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(productData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            let message = 'Product added successfully!';
            if (data.warning) {
                message += '\n\nWarning: ' + data.warning;
            }
            alert(message);
            document.getElementById('addProductForm').reset();
            document.getElementById('imagePreview').innerHTML = '';
            loadProducts();
        } else {
            alert('Failed to add product: ' + data.error);
        }
    } catch (error) {
        console.error('Error adding product:', error);
        alert('Failed to add product.');
    } finally {
        showLoading(false);
    }
}

// Image preview for add product
document.getElementById('productImage').addEventListener('change', function(e) {
    const file = e.target.files[0];
    const preview = document.getElementById('imagePreview');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
        };
        reader.readAsDataURL(file);
    } else {
        preview.innerHTML = '';
    }
});

// Edit product
async function editProduct(productId) {
    const product = products.find(p => p._id === productId);
    if (!product) return;
    
    // Populate edit form
    document.getElementById('editProductId').value = product._id;
    document.getElementById('editProductName').value = product.name;
    document.getElementById('editProductDescription').value = product.description;
    document.getElementById('editProductPrice').value = product.price;
    document.getElementById('editProductUnit').value = product.unit;
    document.getElementById('editProductCategory').value = product.category;
    document.getElementById('editProductInStock').checked = product.inStock;
    
    // Show current image
    const editImagePreview = document.getElementById('editImagePreview');
            editImagePreview.innerHTML = `<img src="${product.image || '/placeholder/200/150/No+Image'}" alt="Current Image">`;
    
    // Show modal
    document.getElementById('editProductModal').classList.add('show');
}

// Edit product form handler
document.getElementById('editProductForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const productId = document.getElementById('editProductId').value;
    const productData = {
        name: document.getElementById('editProductName').value,
        description: document.getElementById('editProductDescription').value,
        price: document.getElementById('editProductPrice').value,
        unit: document.getElementById('editProductUnit').value,
        category: document.getElementById('editProductCategory').value,
        inStock: document.getElementById('editProductInStock').checked
    };
    
    const imageFile = document.getElementById('editProductImage').files[0];
    if (imageFile) {
        // Convert image to base64
        const reader = new FileReader();
        reader.onload = async function(e) {
            productData.image = e.target.result;
            await updateProduct(productId, productData);
        };
        reader.readAsDataURL(imageFile);
    } else {
        await updateProduct(productId, productData);
    }
});

async function updateProduct(productId, productData) {
    try {
        showLoading(true);
        const response = await fetch(`/api/admin/products/${productId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(productData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            let message = 'Product updated successfully!';
            if (data.warning) {
                message += '\n\nWarning: ' + data.warning;
            }
            alert(message);
            closeEditProductModal();
            loadProducts();
        } else {
            alert('Failed to update product: ' + data.error);
        }
    } catch (error) {
        console.error('Error updating product:', error);
        alert('Failed to update product.');
    } finally {
        showLoading(false);
    }
}

// Delete product
async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to delete this product?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/admin/products/${productId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            alert('Product deleted successfully!');
            loadProducts();
        } else {
            alert('Failed to delete product.');
        }
    } catch (error) {
        console.error('Error deleting product:', error);
        alert('Failed to delete product.');
    }
}

// Image preview for edit product
document.getElementById('editProductImage').addEventListener('change', function(e) {
    const file = e.target.files[0];
    const preview = document.getElementById('editImagePreview');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
        };
        reader.readAsDataURL(file);
    }
});

// Change password functions
function showChangePasswordModal() {
    document.getElementById('changePasswordModal').classList.add('show');
}

function closeChangePasswordModal() {
    document.getElementById('changePasswordModal').classList.remove('show');
    document.getElementById('changePasswordForm').reset();
}

function closeEditProductModal() {
    document.getElementById('editProductModal').classList.remove('show');
    document.getElementById('editProductForm').reset();
    document.getElementById('editImagePreview').innerHTML = '';
}

// Change password form handler
document.getElementById('changePasswordForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (newPassword !== confirmPassword) {
        alert('New passwords do not match!');
        return;
    }
    
    try {
        showLoading(true);
        const response = await fetch('/api/admin/change-password', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ currentPassword, newPassword })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Password changed successfully!');
            closeChangePasswordModal();
        } else {
            alert('Failed to change password: ' + data.error);
        }
    } catch (error) {
        console.error('Error changing password:', error);
        alert('Failed to change password.');
    } finally {
        showLoading(false);
    }
});

// Utility functions
function showLoading(show) {
    loading.style.display = show ? 'flex' : 'none';
}

// Close modals when clicking outside
window.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('show');
    }
});

// Category management functions
async function loadCategories() {
    try {
        const response = await fetch('/api/admin/categories');
        const categories = await response.json();
        
        const container = document.getElementById('categoriesContainer');
        container.innerHTML = '';
        
        if (categories.length === 0) {
            container.innerHTML = '<p class="no-data">No categories found. Add your first category!</p>';
            return;
        }
        
        categories.forEach(category => {
            const categoryCard = document.createElement('div');
            categoryCard.className = 'category-card';
            categoryCard.innerHTML = `
                <div class="category-info">
                    <i class="${category.icon}" style="color: ${category.color}"></i>
                    <h3>${category.name}</h3>
                </div>
                <div class="category-actions">
                    <button class="btn-edit" onclick="editCategory('${category._id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-delete" onclick="deleteCategory('${category._id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            container.appendChild(categoryCard);
        });
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

function showAddCategoryModal() {
    document.getElementById('addCategoryModal').classList.add('show');
}

function closeAddCategoryModal() {
    document.getElementById('addCategoryModal').classList.remove('show');
    document.getElementById('addCategoryForm').reset();
}

// Edit category functions
async function editCategory(categoryId) {
    try {
        const response = await fetch('/api/admin/categories');
        const categories = await response.json();
        const category = categories.find(cat => cat._id === categoryId);
        
        if (!category) {
            alert('Category not found');
            return;
        }
        
        // Populate edit form
        document.getElementById('editCategoryId').value = category._id;
        document.getElementById('editCategoryName').value = category.name;
        document.getElementById('editCategoryIcon').value = category.icon;
        document.getElementById('editCategoryColor').value = category.color;
        
        // Show edit modal
        document.getElementById('editCategoryModal').classList.add('show');
    } catch (error) {
        console.error('Error loading category for edit:', error);
        alert('Error loading category details');
    }
}

function closeEditCategoryModal() {
    document.getElementById('editCategoryModal').classList.remove('show');
    document.getElementById('editCategoryForm').reset();
}

async function deleteCategory(categoryId) {
    if (!confirm('Are you sure you want to delete this category?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/admin/categories/${categoryId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Category deleted successfully!');
            loadCategories();
            loadCategoriesForDropdowns(); // Update dropdowns
        } else {
            alert(data.error || 'Error deleting category');
        }
    } catch (error) {
        alert('Error deleting category');
    }
}

// Add category form handler
document.getElementById('addCategoryForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const name = document.getElementById('categoryName').value;
    const icon = document.getElementById('categoryIcon').value;
    const color = document.getElementById('categoryColor').value;
    
    try {
        const response = await fetch('/api/admin/categories', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, icon, color })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Category added successfully!');
            closeAddCategoryModal();
            loadCategories();
            loadCategoriesForDropdowns(); // Update dropdowns
        } else {
            alert(data.error || 'Error adding category');
        }
    } catch (error) {
        alert('Error adding category');
    }
});

// Edit category form handler
document.getElementById('editCategoryForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const categoryId = document.getElementById('editCategoryId').value;
    const name = document.getElementById('editCategoryName').value;
    const icon = document.getElementById('editCategoryIcon').value;
    const color = document.getElementById('editCategoryColor').value;
    
    try {
        const response = await fetch(`/api/admin/categories/${categoryId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, icon, color })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Category updated successfully!');
            closeEditCategoryModal();
            loadCategories();
            loadCategoriesForDropdowns(); // Update dropdowns
        } else {
            alert(data.error || 'Error updating category');
        }
    } catch (error) {
        alert('Error updating category');
    }
});

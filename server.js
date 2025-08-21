const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Increased limit for base64 images
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static('public'));

// Session configuration
app.use(session({
    secret: 'vedika-secret-key-2024',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://aadouble96:lj78E7U6z9t2gIxl@niraj.enzjbyz.mongodb.net/';
mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', () => {
    console.log('Connected to MongoDB - Vedika Mini Mart');
});

// MongoDB Schemas
const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    unit: { type: String, required: true, enum: ['kg', 'gram', 'piece', 'pack'] },
    image: { type: String }, // Base64 image data (optional)
    category: { type: String, required: true },
    inStock: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
});

const categorySchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    icon: { type: String, default: 'fas fa-tag' },
    color: { type: String, default: '#667eea' },
    createdAt: { type: Date, default: Date.now }
});

const orderSchema = new mongoose.Schema({
    customerPhone: { type: String, required: true },
    customerName: { type: String, required: true },
    customerAddress: { type: String, required: true },
    items: [{
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        name: String,
        quantity: Number,
        price: Number,
        unit: String
    }],
    totalAmount: { type: Number, required: true },
    status: { type: String, default: 'pending', enum: ['pending', 'confirmed', 'delivered', 'cancelled'] },
    orderDate: { type: Date, default: Date.now }
});

const adminSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    email: { type: String, required: true }
});

const Product = mongoose.model('Product', productSchema);
const Category = mongoose.model('Category', categorySchema);
const Order = mongoose.model('Order', orderSchema);
const Admin = mongoose.model('Admin', adminSchema);

// Initialize admin account if not exists
async function initializeAdmin() {
    try {
        const adminExists = await Admin.findOne({ username: 'admin' });
        if (!adminExists) {
            const hashedPassword = await bcrypt.hash('admin123', 10);
            await Admin.create({
                username: 'admin',
                password: hashedPassword,
                email: 'admin@vedikamart.com'
            });
            console.log('Admin account created: username: admin, password: admin123');
        }
    } catch (error) {
        console.error('Error initializing admin:', error);
    }
}

initializeAdmin();

// Authentication middleware
const requireAuth = (req, res, next) => {
    if (req.session.isAuthenticated) {
        next();
    } else {
        res.status(401).json({ error: 'Authentication required' });
    }
};

// Image validation function
function validateImage(base64Data) {
    if (!base64Data) return { valid: true, message: 'No image provided' };
    
    // Check if it's a valid base64 image
    if (!base64Data.startsWith('data:image/')) {
        return { valid: false, message: 'Invalid image format. Please upload a valid image file.' };
    }
    
    // Calculate size in bytes (base64 is ~33% larger than binary)
    const base64Length = base64Data.length;
    const sizeInBytes = Math.ceil((base64Length * 3) / 4);
    const sizeInMB = sizeInBytes / (1024 * 1024);
    
    if (sizeInMB > 1) {
        return { valid: false, message: 'Image size must be less than 1MB. Current size: ' + sizeInMB.toFixed(2) + 'MB' };
    }
    
    return { valid: true, message: 'Image is valid' };
}

// Routes

// Serve main pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// API Routes

// Get all products (public)
app.get('/api/products', async (req, res) => {
    try {
        const products = await Product.find({ inStock: true }).sort({ createdAt: -1 });
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching products' });
    }
});

// Get all categories (public)
app.get('/api/categories', async (req, res) => {
    try {
        const categories = await Category.find().sort({ createdAt: -1 });
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching categories' });
    }
});

// Get all products (admin)
app.get('/api/admin/products', requireAuth, async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching products' });
    }
});

// Get all categories (admin)
app.get('/api/admin/categories', requireAuth, async (req, res) => {
    try {
        const categories = await Category.find().sort({ createdAt: -1 });
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching categories' });
    }
});

// Add new category (admin)
app.post('/api/admin/categories', requireAuth, async (req, res) => {
    try {
        const { name, icon, color } = req.body;
        
        const category = new Category({
            name,
            icon: icon || 'fas fa-tag',
            color: color || '#667eea'
        });

        await category.save();
        res.json({ message: 'Category added successfully', category });
    } catch (error) {
        if (error.code === 11000) {
            res.status(400).json({ error: 'Category already exists' });
        } else {
            res.status(500).json({ error: 'Error adding category' });
        }
    }
});

// Update category (admin)
app.put('/api/admin/categories/:id', requireAuth, async (req, res) => {
    try {
        const { name, icon, color } = req.body;
        const category = await Category.findById(req.params.id);
        
        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }
        
        // Check if new name conflicts with existing category (excluding current category)
        const existingCategory = await Category.findOne({ 
            name: name, 
            _id: { $ne: req.params.id } 
        });
        
        if (existingCategory) {
            return res.status(400).json({ error: 'Category name already exists' });
        }
        
        // Update category
        category.name = name;
        category.icon = icon || 'fas fa-tag';
        category.color = color || '#667eea';
        
        await category.save();
        res.json({ message: 'Category updated successfully', category });
    } catch (error) {
        res.status(500).json({ error: 'Error updating category' });
    }
});

// Delete category (admin)
app.delete('/api/admin/categories/:id', requireAuth, async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }
        
        // Check if any products use this category
        const productsWithCategory = await Product.findOne({ category: category.name });
        if (productsWithCategory) {
            return res.status(400).json({ error: 'Cannot delete category that has products' });
        }
        
        await Category.findByIdAndDelete(req.params.id);
        res.json({ message: 'Category deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Error deleting category' });
    }
});

// Add new product (admin)
app.post('/api/admin/products', requireAuth, async (req, res) => {
    try {
        const { name, description, price, unit, category, image } = req.body;
        
        // Validate image if provided
        if (image) {
            const imageValidation = validateImage(image);
            if (!imageValidation.valid) {
                return res.status(400).json({ error: imageValidation.message });
            }
        }

        const product = new Product({
            name,
            description,
            price: parseFloat(price),
            unit,
            category,
            image: image || null
        });

        await product.save();
        res.json({ 
            message: 'Product added successfully', 
            product,
            warning: !image ? 'Product added without image. Consider adding an image for better presentation.' : null
        });
    } catch (error) {
        res.status(500).json({ error: 'Error adding product' });
    }
});

// Update product (admin)
app.put('/api/admin/products/:id', requireAuth, async (req, res) => {
    try {
        const { name, description, price, unit, category, inStock, image } = req.body;
        const updateData = {
            name,
            description,
            price: parseFloat(price),
            unit,
            category,
            inStock: inStock === 'true'
        };

        // Validate image if provided
        if (image) {
            const imageValidation = validateImage(image);
            if (!imageValidation.valid) {
                return res.status(400).json({ error: imageValidation.message });
            }
            updateData.image = image;
        }

        const product = await Product.findByIdAndUpdate(req.params.id, updateData, { new: true });
        res.json({ 
            message: 'Product updated successfully', 
            product,
            warning: !image ? 'Product updated without image. Consider adding an image for better presentation.' : null
        });
    } catch (error) {
        res.status(500).json({ error: 'Error updating product' });
    }
});

// Delete product (admin)
app.delete('/api/admin/products/:id', requireAuth, async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Error deleting product' });
    }
});

// Place order (public)
app.post('/api/orders', async (req, res) => {
    try {
        const { customerPhone, customerName, customerAddress, items, total } = req.body;
        
        const order = new Order({
            customerPhone,
            customerName,
            customerAddress,
            items,
            totalAmount: parseFloat(total)
        });

        await order.save();
        res.json({ message: 'Order placed successfully', orderId: order._id });
    } catch (error) {
        res.status(500).json({ error: 'Error placing order' });
    }
});

// Get all orders (admin)
app.get('/api/admin/orders', requireAuth, async (req, res) => {
    try {
        const orders = await Order.find().populate('items.productId').sort({ orderDate: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching orders' });
    }
});

// Update order status (admin)
app.put('/api/admin/orders/:id/status', requireAuth, async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
        res.json({ message: 'Order status updated successfully', order });
    } catch (error) {
        res.status(500).json({ error: 'Error updating order status' });
    }
});

// Admin login
app.post('/api/admin/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const admin = await Admin.findOne({ username });

        if (!admin) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isValidPassword = await bcrypt.compare(password, admin.password);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        req.session.isAuthenticated = true;
        req.session.adminId = admin._id;
        res.json({ message: 'Login successful' });
    } catch (error) {
        res.status(500).json({ error: 'Error during login' });
    }
});

// Admin logout
app.post('/api/admin/logout', (req, res) => {
    req.session.destroy();
    res.json({ message: 'Logout successful' });
});

// Change admin password
app.put('/api/admin/change-password', requireAuth, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const admin = await Admin.findById(req.session.adminId);

        const isValidPassword = await bcrypt.compare(currentPassword, admin.password);
        if (!isValidPassword) {
            return res.status(400).json({ error: 'Current password is incorrect' });
        }

        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        admin.password = hashedNewPassword;
        await admin.save();

        res.json({ message: 'Password changed successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Error changing password' });
    }
});

// Check admin authentication status
app.get('/api/admin/auth-status', (req, res) => {
    res.json({ isAuthenticated: !!req.session.isAuthenticated });
});

app.get('/placeholder/:width/:height/:text', (req, res) => {
    const { width, height, text } = req.params;
    const w = parseInt(width) || 300;
    const h = parseInt(height) || 200;
    const t = decodeURIComponent(text) || 'No Image';
    
    // Create a simple SVG placeholder
    const svg = `
        <svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
            <rect width="100%" height="100%" fill="#f0f0f0"/>
            <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="16" 
                  text-anchor="middle" dy=".3em" fill="#666">${t}</text>
        </svg>
    `;
    
    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(svg);
});

app.listen(PORT, () => {
    console.log(`Vedika Mini Mart server running on port ${PORT}`);
    console.log(`Customer website: http://localhost:${PORT}`);
    console.log(`Admin dashboard: http://localhost:${PORT}/admin`);
});

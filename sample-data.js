const mongoose = require('mongoose');

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/vedika', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', () => {
    console.log('Connected to MongoDB - Adding sample data...');
});

// Product Schema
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

// Category Schema
const categorySchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    icon: { type: String, default: 'fas fa-tag' },
    color: { type: String, default: '#667eea' },
    createdAt: { type: Date, default: Date.now }
});

const Product = mongoose.model('Product', productSchema);
const Category = mongoose.model('Category', categorySchema);

// Sample categories
const sampleCategories = [
    {
        name: "vegetables",
        icon: "fas fa-carrot",
        color: "#28a745"
    },
    {
        name: "fruits",
        icon: "fas fa-apple-alt",
        color: "#ffc107"
    },
    {
        name: "dairy",
        icon: "fas fa-cheese",
        color: "#17a2b8"
    },
    {
        name: "pulses",
        icon: "fas fa-seedling",
        color: "#6f42c1"
    }
];

// Sample products (without images)
const sampleProducts = [
    {
        name: "Fresh Tomatoes",
        description: "Organic red tomatoes, perfect for salads and cooking",
        price: 40.00,
        unit: "kg",
        category: "vegetables",
        inStock: true
    },
    {
        name: "Onions",
        description: "Fresh white onions, essential for Indian cooking",
        price: 30.00,
        unit: "kg",
        category: "vegetables",
        inStock: true
    },
    {
        name: "Potatoes",
        description: "Fresh potatoes, great for various dishes",
        price: 25.00,
        unit: "kg",
        category: "vegetables",
        inStock: true
    },
    {
        name: "Carrots",
        description: "Sweet and crunchy carrots, rich in vitamins",
        price: 35.00,
        unit: "kg",
        category: "vegetables",
        inStock: true
    },
    {
        name: "Spinach",
        description: "Fresh green spinach, packed with nutrients",
        price: 20.00,
        unit: "kg",
        category: "vegetables",
        inStock: true
    },
    {
        name: "Apples",
        description: "Sweet and juicy red apples",
        price: 120.00,
        unit: "kg",
        category: "fruits",
        inStock: true
    },
    {
        name: "Bananas",
        description: "Fresh yellow bananas, perfect for snacking",
        price: 60.00,
        unit: "kg",
        category: "fruits",
        inStock: true
    },
    {
        name: "Oranges",
        description: "Sweet and tangy oranges, rich in vitamin C",
        price: 80.00,
        unit: "kg",
        category: "fruits",
        inStock: true
    },
    {
        name: "Mangoes",
        description: "Sweet and juicy mangoes, king of fruits",
        price: 100.00,
        unit: "kg",
        category: "fruits",
        inStock: true
    },
    {
        name: "Grapes",
        description: "Fresh green grapes, perfect for snacking",
        price: 150.00,
        unit: "kg",
        category: "fruits",
        inStock: true
    },
    {
        name: "Fresh Milk",
        description: "Pure and fresh cow milk",
        price: 60.00,
        unit: "liter",
        category: "dairy",
        inStock: true
    },
    {
        name: "Curd",
        description: "Fresh homemade curd",
        price: 40.00,
        unit: "kg",
        category: "dairy",
        inStock: true
    },
    {
        name: "Butter",
        description: "Pure butter, perfect for cooking",
        price: 120.00,
        unit: "kg",
        category: "dairy",
        inStock: true
    },
    {
        name: "Paneer",
        description: "Fresh homemade paneer",
        price: 200.00,
        unit: "kg",
        category: "dairy",
        inStock: true
    },
    {
        name: "Cheese",
        description: "Fresh cheese, great for sandwiches",
        price: 300.00,
        unit: "kg",
        category: "dairy",
        inStock: true
    },
    {
        name: "Toor Dal",
        description: "High-quality toor dal for dal recipes",
        price: 80.00,
        unit: "kg",
        category: "pulses",
        inStock: true
    },
    {
        name: "Moong Dal",
        description: "Fresh moong dal, perfect for sprouting",
        price: 90.00,
        unit: "kg",
        category: "pulses",
        inStock: true
    },
    {
        name: "Chana Dal",
        description: "Nutritious chana dal for various dishes",
        price: 70.00,
        unit: "kg",
        category: "pulses",
        inStock: true
    },
    {
        name: "Urad Dal",
        description: "Black urad dal for idli and dosa",
        price: 85.00,
        unit: "kg",
        category: "pulses",
        inStock: true
    },
    {
        name: "Masoor Dal",
        description: "Red masoor dal, quick to cook",
        price: 75.00,
        unit: "kg",
        category: "pulses",
        inStock: true
    }
];

async function addSampleData() {
    try {
        // Clear existing data
        await Product.deleteMany({});
        await Category.deleteMany({});
        
        // Add categories first
        const categories = await Category.insertMany(sampleCategories);
        console.log(`✅ Added ${categories.length} categories`);
        
        // Add products
        const products = await Product.insertMany(sampleProducts);
        console.log(`✅ Added ${products.length} products`);
        
        console.log('\n=======================================');
        console.log('   Sample Data Added Successfully!');
        console.log('=======================================');
        console.log('\nCategories added:');
        categories.forEach(cat => console.log(`- ${cat.name}`));
        console.log('\nProducts added:');
        products.forEach(prod => console.log(`- ${prod.name} (${prod.category})`));
        console.log('\nYou can now start the application: npm start');
        
    } catch (error) {
        console.error('Error adding sample data:', error);
    } finally {
        mongoose.connection.close();
        console.log('\nDatabase connection closed.');
    }
}

addSampleData();

const mongoose = require('mongoose');

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/vedika', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', () => {
    console.log('Connected to MongoDB - Flushing database...');
});

// Define schemas and models
const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    unit: { type: String, required: true, enum: ['kg', 'gram', 'piece', 'pack'] },
    image: { type: String },
    category: { type: String, required: true },
    inStock: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
});

const orderSchema = new mongoose.Schema({
    customerPhone: { type: String, required: true },
    customerName: { type: String, required: true },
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
const Order = mongoose.model('Order', orderSchema);
const Admin = mongoose.model('Admin', adminSchema);

// Function to flush all collections
async function flushDatabase() {
    try {
        console.log('Starting database flush...');
        
        // Clear all collections
        const productResult = await Product.deleteMany({});
        console.log(`✅ Cleared ${productResult.deletedCount} products`);
        
        const orderResult = await Order.deleteMany({});
        console.log(`✅ Cleared ${orderResult.deletedCount} orders`);
        
        const adminResult = await Admin.deleteMany({});
        console.log(`✅ Cleared ${adminResult.deletedCount} admin accounts`);
        
        console.log('\n=======================================');
        console.log('   Database Flush Complete!');
        console.log('=======================================');
        console.log('\nAll data has been cleared from the database.');
        console.log('You can now run the application fresh.');
        console.log('\nTo add sample data again, run: npm run sample-data');
        console.log('To start the application: npm start');
        
    } catch (error) {
        console.error('Error flushing database:', error);
    } finally {
        mongoose.connection.close();
        console.log('\nDatabase connection closed.');
    }
}

// Run the flush
flushDatabase();

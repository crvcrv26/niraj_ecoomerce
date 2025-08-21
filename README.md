# Vedika Mini Mart - Online Grocery Store

A complete online grocery store web application with customer-facing website and admin dashboard. Built with Node.js, Express, MongoDB, and vanilla JavaScript.

## Features

### Customer Website
- 🛒 Browse products by category (Vegetables, Fruits, Dairy, Pulses)
- 🛍️ Add items to shopping cart with quantity controls
- 📱 Responsive design for mobile and desktop
- 💰 Real-time cart total calculation
- 📞 Simple checkout with phone number
- 🎨 Modern, attractive UI with smooth animations

### Admin Dashboard
- 🔐 Secure login system with password protection
- 📊 View and manage all customer orders
- 📦 Full product catalog management (Add, Edit, Delete)
- 🖼️ Base64 image upload for products (max 1MB)
- 📈 Order status management (Pending, Confirmed, Delivered, Cancelled)
- 🔑 Change admin password functionality
- 📱 Responsive admin interface

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB (local)
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Image Storage**: Base64 in MongoDB
- **Authentication**: bcryptjs, express-session
- **Styling**: CSS Grid, Flexbox, Google Fonts, Font Awesome

## Prerequisites

Before running this application, make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v14 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) (local installation)

## Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd vedika-mini-mart
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start MongoDB
Make sure MongoDB is running on your local machine:
```bash
# On Windows
mongod

# On macOS/Linux
sudo systemctl start mongod
```

### 4. Start the Application
```bash
npm start
```

For development with auto-restart:
```bash
npm run dev
```

### 5. Access the Application

- **Customer Website**: http://localhost:3000
- **Admin Dashboard**: http://localhost:3000/admin

## Default Admin Credentials

- **Username**: admin
- **Password**: admin123

⚠️ **Important**: Change the default password after first login for security!

## Project Structure

```
vedika-mini-mart/
├── public/                 # Static files
│   ├── index.html         # Customer website
│   ├── admin.html         # Admin dashboard
│   ├── styles.css         # Customer website styles
│   ├── admin-styles.css   # Admin dashboard styles
│   ├── script.js          # Customer website JavaScript
│   └── admin-script.js    # Admin dashboard JavaScript
├── uploads/               # Product images (auto-created) - No longer used
├── server.js              # Main server file
├── package.json           # Dependencies and scripts
└── README.md             # This file
```

## API Endpoints

### Public Endpoints
- `GET /api/products` - Get all available products
- `POST /api/orders` - Place a new order

### Admin Endpoints (Protected)
- `GET /api/admin/products` - Get all products (including out of stock)
- `POST /api/admin/products` - Add new product
- `PUT /api/admin/products/:id` - Update product
- `DELETE /api/admin/products/:id` - Delete product
- `GET /api/admin/orders` - Get all orders
- `PUT /api/admin/orders/:id/status` - Update order status
- `POST /api/admin/login` - Admin login
- `POST /api/admin/logout` - Admin logout
- `PUT /api/admin/change-password` - Change admin password

## Database Schema

### Product Schema
```javascript
{
  name: String (required),
  description: String (required),
  price: Number (required),
  unit: String (enum: ['kg', 'gram', 'piece', 'pack']),
  image: String (optional, base64),
  category: String (required),
  inStock: Boolean (default: true),
  createdAt: Date (default: now)
}
```

### Order Schema
```javascript
{
  customerPhone: String (required),
  customerName: String (required),
  items: [{
    productId: ObjectId,
    name: String,
    quantity: Number,
    price: Number,
    unit: String
  }],
  totalAmount: Number (required),
  status: String (enum: ['pending', 'confirmed', 'delivered', 'cancelled']),
  orderDate: Date (default: now)
}
```

### Admin Schema
```javascript
{
  username: String (required, unique),
  password: String (required, hashed),
  email: String (required)
}
```

## Features in Detail

### Customer Experience
1. **Product Browsing**: Customers can browse products by category
2. **Shopping Cart**: Add/remove items with quantity controls
3. **Checkout Process**: Simple form with name and phone number
4. **Order Confirmation**: Success message with order ID
5. **Responsive Design**: Works perfectly on mobile devices

### Admin Management
1. **Order Management**: View all orders with status updates
2. **Product Catalog**: Full CRUD operations for products
3. **Image Upload**: Support for base64 product images (max 1MB) with warnings for missing images
4. **Inventory Control**: Mark products as in/out of stock
5. **Security**: Password-protected admin access

## Deployment

### For Local Development
The application is ready to run locally with the provided setup.

### For Production Deployment (e.g., 000freehosting)
1. Update MongoDB connection to use MongoDB Atlas or cloud database
2. Set environment variables for production
3. Upload files to hosting provider
4. Configure domain and SSL if needed

## Customization

### Adding New Categories
1. Update category options in both HTML files
2. Add category filter logic in JavaScript
3. Update server-side validation if needed

### Styling Changes
- Customer website: Edit `public/styles.css`
- Admin dashboard: Edit `public/admin-styles.css`

### Adding New Features
- Backend: Add routes in `server.js`
- Frontend: Update corresponding HTML and JavaScript files

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running locally
   - Check if port 27017 is available
   - Verify MongoDB installation

2. **Image Upload Issues**
   - Ensure image is less than 1MB
   - Check image format (JPG, PNG, etc.)
   - Verify base64 encoding

3. **Port Already in Use**
   - Change port in `server.js`
   - Kill existing process on port 3000

### Error Logs
Check the console output for detailed error messages and stack traces.

## Security Considerations

- Change default admin password immediately
- Use HTTPS in production
- Implement rate limiting for API endpoints
- Add input validation and sanitization
- Consider adding CSRF protection

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please contact the development team.

---

**Vedika Mini Mart** - Fresh groceries delivered to your doorstep! 🛒🥬🍎

E-Commerce Website Requirements Document
1. Core Features
1.1 User Features
User Registration & Login
- Email/password signup & login
- JWT-based authentication
User Profile
- View and update profile information
- View order history
Product Browsing
- List products with filters (category, price range, rating)
- View product details
Search Functionality
- Full-text product search with auto-suggestions
Shopping Cart
- Add/remove items
- Update quantities
- Cart saved across sessions (for logged-in users)
Checkout
- Address input or selection
- Payment method selection (e.g., Cash on Delivery, Stripe/PayPal integration)
Order Placement
- Order summary and confirmation
- Receive confirmation email
1.2 Admin Features
Admin Dashboard
- View key stats (orders, users, revenue, top products)
Product Management
- Add/edit/delete products
- Manage stock and pricing
Order Management
- View all orders
- Update order status (Pending, Processing, Shipped, Delivered)
User Management
- View users, promote/demote roles, ban/unban accounts
2. Technical Functionality
2.1 Frontend (React)
Built with React + React Router
State management using Redux or Context API
Axios for API requests
Responsive design using TailwindCSS or Bootstrap
Token management via localStorage or cookies
2.2 Backend (Node.js + Express)
RESTful API endpoints
JWT authentication & role-based access
Mongoose (MongoDB) for database interaction
Middleware for logging, validation, and error handling
Email sending service (e.g., Nodemailer)
2.3 Database
MongoDB: Store users, products, orders, categories, reviews
2.4 Security
Input validation (e.g., express-validator)
Rate limiting & CORS policy
Password hashing with bcrypt
3. User Flow
1.Visitor visits homepage → sees product listings
2.User registers or logs in
3.User adds products to cart
4.User proceeds to checkout
5.User confirms order
6.Admin receives order and updates status
7.User can track order status in profile
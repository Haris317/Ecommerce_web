# Ecommerce Web Application

A full-stack ecommerce web application built with React.js and Node.js for selling laptops and electronics.

## Features

### User Features
- **User Authentication**: Register, login, and logout functionality
- **Product Browsing**: View products with search, filter, and pagination
- **Shopping Cart**: Add/remove items, update quantities
- **Order Management**: Place orders and track order history
- **Payment Integration**: Secure payments using Stripe
- **Email Notifications**: Receive order confirmation and delivery emails
- **User Profile**: Manage personal information and view order history

### Admin Features
- **Admin Dashboard**: Overview of orders, products, and users
- **Product Management**: Add, edit, delete, and manage product inventory
- **Order Management**: View all orders, update order status, mark as delivered
- **User Management**: View and manage user accounts
- **Image Upload**: Upload product images with file handling

## Tech Stack

### Frontend
- **React.js** - User interface library
- **Redux Toolkit** - State management
- **React Router** - Client-side routing
- **Bootstrap** - CSS framework for responsive design
- **Stripe Elements** - Payment form components
- **React Toastify** - Notifications
- **Axios** - HTTP client for API requests

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication tokens
- **Bcrypt** - Password hashing
- **Multer** - File upload handling
- **Nodemailer** - Email sending
- **Stripe** - Payment processing
- **CORS** - Cross-origin resource sharing

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB database
- Stripe account for payments
- Gmail account for email notifications

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/Haris317/Ecommerce_web.git
   cd Ecommerce_web
   ```

2. **Install server dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install client dependencies**
   ```bash
   cd ../client
   npm install
   ```

4. **Environment Configuration**
   
   Create a `.env` file in the server directory using `.env.example` as template:
   ```bash
   cd ../server
   cp .env.example .env
   ```
   
   Update the `.env` file with your credentials:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   JWT_EXPIRE=30d
   
   # Stripe Configuration
   STRIPE_SECRET_KEY=your_stripe_secret_key
   STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
   
   # Email Configuration
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_gmail_app_password
   EMAIL_FROM=Your Store Name <your_email@gmail.com>
   ```

5. **Create Admin User**
   ```bash
   node createAdminUser.js
   ```

## Running the Application

1. **Start the server**
   ```bash
   cd server
   npm run dev
   ```

2. **Start the client** (in a new terminal)
   ```bash
   cd client
   npm run dev
   ```

3. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders/myorders` - Get user orders
- `GET /api/orders/:id` - Get order by ID
- `PUT /api/orders/:id/pay` - Update order to paid
- `PUT /api/orders/:id/deliver` - Mark order as delivered (Admin)

### Payment
- `POST /api/payment/create-intent` - Create Stripe payment intent
- `GET /api/payment/config` - Get Stripe publishable key

## Project Structure

```
ecommerce-web/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── features/      # Redux slices and services
│   │   └── app/           # Store configuration
├── server/                # Node.js backend
│   ├── controllers/       # Route controllers
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   ├── utils/            # Utility functions
│   └── uploads/          # Uploaded images
└── README.md
```

## Features in Detail

### Payment Processing
- Integrated with Stripe for secure payment processing
- Support for credit/debit cards
- Real-time payment status updates

### Email System
- Automated email notifications for order delivery
- Gmail SMTP integration
- HTML email templates

### File Upload
- Product image upload functionality
- File validation and storage
- Image serving with proper CORS headers

### Security
- JWT-based authentication
- Password hashing with bcrypt
- Protected admin routes
- Input validation and sanitization

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-feature`)
3. Commit your changes (`git commit -am 'Add new feature'`)
4. Push to the branch (`git push origin feature/new-feature`)
5. Create a Pull Request

## License

This project is licensed under the MIT License.

## Contact

For any questions or support, please contact the project maintainer.
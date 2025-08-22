const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

// Load environment variables
dotenv.config();

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI, {
    maxPoolSize: 10,
    minPoolSize: 2,
    maxConnecting: 2,
  })
  .then(async () => {
    console.log('Connected to MongoDB');
    
    try {
      // Admin user details
      const adminData = {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin'
      };
      
      // Check if admin already exists
      const adminExists = await User.findOne({ email: adminData.email });
      
      if (adminExists) {
        console.log('Admin user already exists');
        
        // Update role to admin if not already
        if (adminExists.role !== 'admin') {
          adminExists.role = 'admin';
          await adminExists.save();
          console.log('User updated to admin role');
        }
      } else {
        // Create new admin user
        await User.create(adminData);
        console.log('Admin user created successfully');
      }
      
      console.log('Admin credentials:');
      console.log('Email:', adminData.email);
      console.log('Password:', adminData.password);
      
    } catch (error) {
      console.error('Error creating admin user:', error.message);
    } finally {
      // Disconnect from MongoDB
      await mongoose.disconnect();
      console.log('Disconnected from MongoDB');
    }
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  });

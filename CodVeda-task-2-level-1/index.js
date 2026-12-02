const express = require("express");
const dotenv = require('dotenv')
const cors = require('cors')
const userRoutes = require("./src/routes/userRoutes");
const productRoutes = require("./src/routes/productRoutes");
const authRoutes = require("./src/routes/authRoutes")
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
//const connectDB = require("./src/config/db");

const app = express();

dotenv.config({
    debug:true
})


const PORT = process.env.PORT;

// Configure CORS to allow your specific frontend domain
const allowedOrigins = new Set([
  'https://codveda-task-3-level-2.onrender.com'
]);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
app.use(cookieParser());
// Middleware to read JSON request bodies
app.use(express.json());

// Welcome route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to Node.js REST API"
    });
});
// User routes
app.use("/api/admin",authRoutes);
// User routes
app.use("/api/users", userRoutes);
// Product routes
app.use("/api/products", productRoutes);

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
});

// Start server
app.listen(PORT,async() => {
  try {
   const dbconnect = await mongoose.connect(process.env.MONGO_URI);

    if (dbconnect) {
      console.log(`✅ Database Connected Successfully!`);
      console.log(`🚀 Server running on port ${PORT}`);
    }
  } catch (error) {
    console.error('❌ Database Connection Error:', error);
  }
});
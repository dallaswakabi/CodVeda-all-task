const express = require("express");
const dotenv = require('dotenv')

const app = express();
dotenv.config({
  debug:true
});

const PORT = process.env.PORT || 5000;

// Middleware to read JSON request bodies
app.use(express.json());

// Welcome route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to Node.js REST API"
    });
});


// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
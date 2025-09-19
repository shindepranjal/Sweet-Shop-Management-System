// const express = require("express");
// const app = express();
// const authRoutes = require("./routes/authRoutes");
// const productRoutes = require("./routes/productRoutes");

// app.use(express.json())

// app.use("/api/auth",authRoutes)
// app.use("/api/products",productRoutes);

// module.exports = app;


const express = require("express");
const cors = require("cors");
const app = express();

// Allow frontend running on port 5173
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);

module.exports = app;

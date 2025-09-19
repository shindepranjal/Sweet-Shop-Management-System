// const { parse } = require("dotenv");
// const Product = require("../models/Product");
// const { createProduct , restockProduct } = require("../services/productService");

// exports.addProduct = async (req, res) => {
//   try {
//     const { name, category, price, quantity, imageUrl } = req.body;

//     if (!name || !category || !price || !quantity || !imageUrl) {
//       return res.status(400).json({ message: "All fields are required" });
//     }

//     const product = await createProduct({
//       name,
//       category,
//       price,
//       quantity,
//       imageUrl,
//     });
//     res.status(201).json(product);
//   } catch (error) {
//     console.error(error.message);
//     res.status(400).json({ message: error.message });
//   }
// };

// exports.getAllProducts = async (req, res) => {
//   try {
//     const products = await Product.find();
//     res.status(200).json(products);
//   } catch (error) {
//     res.status(500).json({ message: "Failed to fetch products" });
//   }
// };

// exports.searchProducts = async (req, res) => {
//   try {
//     const { name, category, minPrice, maxPrice } = req.query;

//     let query = {};

//     if (name) {
//       query.name = { $regex: name, $options: "i" };
//     }

//     if (category) {
//       query.category = category;
//     }

//     if (minPrice || maxPrice) {
//       query.price = {};
//       if (minPrice) query.price.$gte = parseFloat(minPrice);
//       if (maxPrice) query.price.$lte = parseFloat(maxPrice);
//     }

//     const sweets = await Product.find(query);
//     res.status(200).json(sweets);
//   } catch (error) {
//     res.status(500).json({ message: "Search failed", error: error.message });
//   }
// };

// exports.updateProduct = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const updateFields = req.body;

//     const updatedProduct = await Product.findByIdAndUpdate(id, updateFields, {
//       new: true,
//       runValidators: true,
//     });

//     if (!updatedProduct) {
//       return res.status(404).json({ message: "Product not found" });
//     }

//     res.status(200).json(updatedProduct);
//   } catch (error) {
//     res
//       .status(500)
//       .json({ message: "Failed to update product", error: error.message });
//   }
// };

// exports.deleteProduct = async (req, res) => {
//   try {
//     const productId = req.params.id;

//     const deleted = await Product.findByIdAndDelete(productId);

//     if (!deleted) {
//       return res.status(404).json({ message: "Product not found" });
//     }

//     res.status(200).json({ message: "Sweet deleted successfully." });
//   } catch (error) {
//     res
//       .status(500)
//       .json({ message: "Failed to delete product", error: error.message });
//   }
// };

// exports.purchaseProduct = async (req, res) => {
//   try {
//     const productId = req.params.id;
//     let { quantity } = req.body;

//     if (!quantity || isNaN(quantity) || quantity <= 0) {
//       return res
//         .status(400)
//         .json({ message: "Quantity must be a positive number" });
//     }

//     quantity = parseInt(quantity);

//     const product = await Product.findById(productId);

//     if (!product) {
//       return res.status(404).json({ message: "Product not found" });
//     }

//     if (product.quantity < quantity) {
//       return res.status(400).json({ message: "Insufficient stock" });
//     }

//     product.quantity -= quantity;
//     await product.save();

//     res
//       .status(200)
//       .json({
//         message: `${quantity} ${product.name} purchased successfully`,
//         remainingQuantity: product.quantity,
//       });
//   } catch (error) {
//     res.status(500).json({ message: "Purchase failed", error: error.message });
//   }
// };

// exports.restockProduct = async (req,res) => {
//   try {
//     const {id} = req.params;
//     const {quantity} = req.body;

//     const updated = await restockProduct(id,quantity);

//     res.status(200).json({
//       message: `Restocked ${quantity} ${updated.name} successfully.`,
//       updatedQuantity: updated.quantity,
//     });
//   } catch (error) {
//     res.status(500).json({message: "Failed to restock product", error: error.message})
//   }
// }



const { createProduct, restockProduct, getAllProducts, getProductById } = require("../services/productService");

// Add product (Admin only)
exports.addProduct = async (req, res) => {
  try {
    const { name, category, price, quantity, imageUrl } = req.body;
    if (!name || !category || !price || !quantity || !imageUrl) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const product = await createProduct({ name, category, price, quantity, imageUrl });
    res.status(201).json(product);
  } catch (error) {
    console.error("AddProduct error:", error.message);
    res.status(400).json({ message: error.message });
  }
};

// Get all products
exports.getAllProducts = async (req, res) => {
  try {
    const products = await getAllProducts();
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch products" });
  }
};

// Search products
exports.searchProducts = async (req, res) => {
  try {
    const { name, category, minPrice, maxPrice } = req.query;
    let query = "SELECT * FROM products WHERE 1=1";
    const values = [];
    let i = 1;

    if (name) {
      query += ` AND name ILIKE $${i++}`;
      values.push(`%${name}%`);
    }
    if (category) {
      query += ` AND category = $${i++}`;
      values.push(category);
    }
    if (minPrice) {
      query += ` AND price >= $${i++}`;
      values.push(minPrice);
    }
    if (maxPrice) {
      query += ` AND price <= $${i++}`;
      values.push(maxPrice);
    }

    const pool = require("../db/index");
    const result = await pool.query(query, values);
    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Search failed", error: error.message });
  }
};

// Update product (Admin only)
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, price, stock, imageUrl } = req.body;
    const pool = require("../db/index");
    const result = await pool.query(
      "UPDATE products SET name=$1, category=$2, price=$3, stock=$4, imageurl=$5 WHERE id=$6 RETURNING *",
      [name, category, price, stock, imageUrl, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Failed to update product", error: error.message });
  }
};

// Delete product (Admin only)
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = require("../db/index");
    const result = await pool.query("DELETE FROM products WHERE id=$1 RETURNING *", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json({ message: "Sweet deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete product", error: error.message });
  }
};

// Purchase product (User)
exports.purchaseProduct = async (req, res) => {
  try {
    const { id } = req.params;
    let { quantity } = req.body;
    quantity = parseInt(quantity);

    const pool = require("../db/index");
    const result = await pool.query("SELECT * FROM products WHERE id=$1", [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    const product = result.rows[0];
    if (product.stock < quantity) {
      return res.status(400).json({ message: "Insufficient stock" });
    }

    await pool.query("UPDATE products SET stock = stock - $1 WHERE id=$2", [quantity, id]);

    res.status(200).json({
      message: `${quantity} ${product.name} purchased successfully`,
      remainingQuantity: product.stock - quantity,
    });
  } catch (error) {
    res.status(500).json({ message: "Purchase failed", error: error.message });
  }
};

// Restock product (Admin only)
exports.restockProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    const updated = await restockProduct(id, quantity);
    res.status(200).json({
      message: `Restocked ${quantity} ${updated.name} successfully.`,
      updatedQuantity: updated.stock,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to restock product", error: error.message });
  }
};

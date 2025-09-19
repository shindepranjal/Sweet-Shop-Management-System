// const express = require("express");
// const router = express.Router();
// const productController = require("../controllers/productController");
// const {onlyAdmin, authorizeRoles} = require("../middleware/authorize");
// const{verifyToken} = require("../middleware/authMiddleware");

// router.post("/",verifyToken,authorizeRoles("admin"),productController.addProduct);
// router.get("/",productController.getAllProducts);
// router.get("/search",productController.searchProducts);
// router.put("/:id",verifyToken,authorizeRoles("admin"),productController.updateProduct);
// router.delete("/:id",verifyToken,authorizeRoles("admin"),productController.deleteProduct);
// router.post("/:id/purchase",productController.purchaseProduct);
// router.post("/:id/restock",verifyToken,authorizeRoles("admin"),productController.restockProduct);
// module.exports = router;




//////////main 
// const express = require("express");
// const router = express.Router();
// const productController = require("../controllers/productController");
// const { authorizeRoles } = require("../middleware/authorize");
// const { verifyToken } = require("../middleware/authMiddleware");

// // Admin-only routes
// router.post("/", verifyToken, authorizeRoles("admin"), productController.addProduct);
// router.put("/:id", verifyToken, authorizeRoles("admin"), productController.updateProduct);
// router.delete("/:id", verifyToken, authorizeRoles("admin"), productController.deleteProduct);
// router.post("/:id/restock", verifyToken, authorizeRoles("admin"), productController.restockProduct);

// // Public routes
// router.get("/", productController.getAllProducts);
// router.get("/search", productController.searchProducts);
// router.post("/:id/purchase", verifyToken, authorizeRoles("user", "admin"), productController.purchaseProduct);

// module.exports = router;



const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");

// Public routes
router.get("/", productController.getAllProducts);
router.get("/search", productController.searchProducts);

// Admin routes
router.post("/", productController.addProduct); // 🔹 removed verifyToken & authorizeRoles
router.put("/:id", productController.updateProduct);
router.delete("/:id", productController.deleteProduct);
router.post("/:id/purchase", productController.purchaseProduct);
router.post("/:id/restock", productController.restockProduct);

module.exports = router;

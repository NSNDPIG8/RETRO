import express from "express";
import ProductController from "../controllers/ProductController.js";
import { authAdminMiddleWare } from "../middleware/authMiddleware.js";

const router = express.Router();

// CRUD Product
router.post("/create", authAdminMiddleWare, ProductController.createProduct);
router.put("/update/:id", authAdminMiddleWare, ProductController.updateProduct);
router.delete("/delete/:id", authAdminMiddleWare, ProductController.deleteProduct);

router.get("/details/:id", ProductController.getProductDetails);
router.get("/all", ProductController.getAllProducts);

export default router;

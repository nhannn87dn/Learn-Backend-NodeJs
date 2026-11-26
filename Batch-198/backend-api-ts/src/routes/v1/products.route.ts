import express, { Router } from "express";
import productsController from "../../controllers/products.controller";
import { authenticateToken, authorize } from "../../middlewares/auth.middleware";
const router: Router = express.Router();

//PUBLIC ROUTES
//get all products by category id
router.get("/category/:id", productsController.findAllByCategoryId);



//PRIVATE ROUTES

// GET /api/v1/products - get all products
router.get("/", productsController.findAll);
// GET /api/v1/products/:id - get product by ID
router.get("/:id", productsController.findById);
// POST /api/v1/products - create a new product
router.post("/", authenticateToken, authorize('admin', 'staff'), productsController.create);
// PUT /api/v1/products/:id - update a product by ID
router.put("/:id", authenticateToken, authorize('admin', 'staff'), productsController.updateById);
// DELETE /api/v1/products/:id - delete a product by ID
router.delete("/:id", authenticateToken, authorize('admin'), productsController.deleteById);

export default router;

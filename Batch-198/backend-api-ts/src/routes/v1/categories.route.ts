import express, { Router } from "express";
import categoriesController from "../../controllers/categories.controller";
import { authenticateToken, authorize } from "../../middlewares/auth.middleware";

const router: Router = express.Router();

//PUBLIC ROUTES
// GET /api/v1/categories/p/categories-tree - get All categories tree
router.get("/p/categories-tree", categoriesController.getCategoriesTree);

//PRIVATE ROUTES
// GET /api/v1/categories - get All categories
router.get("/", authenticateToken, categoriesController.findAll);
// GET /api/v1/categories/:id - get Student by ID
router.get("/:id", authenticateToken, categoriesController.findById);
// POST /api/v1/categories - create a new student
router.post("/", authenticateToken, authorize('admin', 'staff'), categoriesController.create);
// PUT /api/v1/categories/:id - update a student by ID
router.put("/:id", authenticateToken, authorize('admin', 'staff'), categoriesController.updateById);
// DELETE /api/v1/categories/:id - delete a student by ID
router.delete("/:id", authenticateToken, authorize('admin'), categoriesController.deleteById);

export default router;
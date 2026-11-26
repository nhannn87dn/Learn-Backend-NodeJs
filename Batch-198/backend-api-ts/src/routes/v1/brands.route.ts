import express, { Router } from "express";
import brandsController from "../../controllers/brands.controller";
import { authenticateToken, authorize } from "../../middlewares/auth.middleware";

const router: Router = express.Router();
// GET /api/v1/brands - get all brands
router.get("/", brandsController.findAll);
// GET /api/v1/brands/:id - get brand by ID
router.get("/:id", brandsController.findById);
// POST /api/v1/brands - create a new brand
router.post("/", authenticateToken, authorize('admin', 'staff'), brandsController.create);
// PUT /api/v1/brands/:id - update a brand by ID
router.put("/:id", authenticateToken, authorize('admin', 'staff'), brandsController.updateById);
// DELETE /api/v1/brands/:id - delete a brand by ID
router.delete("/:id", authenticateToken, authorize('admin'), brandsController.deleteById);

export default router;

import express, { Router } from "express";
import staffsController from "../../controllers/staffs.controller";
import { authenticateToken, authorize } from "../../middlewares/auth.middleware";

const router: Router = express.Router();

// Quản lý nhân viên: chỉ admin
router.use(authenticateToken, authorize('admin'));

// GET /api/v1/staffs - get all staffs
router.get("/", staffsController.findAll);
// GET /api/v1/staffs/:id - get staff by ID
router.get("/:id", staffsController.findById);
// POST /api/v1/staffs - create a new staff
router.post("/", staffsController.create);
// PUT /api/v1/staffs/:id - update a staff by ID
router.put("/:id", staffsController.updateById);
// DELETE /api/v1/staffs/:id - delete a staff by ID
router.delete("/:id", staffsController.deleteById);

export default router;

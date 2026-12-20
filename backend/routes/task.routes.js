import { Router } from "express";
import {
    getTasks,
    createTask,
    updateTask,
    deleteTask
} from "../controllers/task.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = Router();
router.use(protect); // Apply authentication middleware to all routes

router.route("/").get(getTasks).post(createTask);
router.route("/:id").put(updateTask).delete(deleteTask);

export default router;
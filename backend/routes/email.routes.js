import { Router } from "express";
import { sendEmail } from "../controllers/email.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = Router();

router.use(protect);
router.post("/send", sendEmail);

export default router;

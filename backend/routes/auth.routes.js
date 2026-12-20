//yeh code authentication Routes create kar raha hai,mtlb frontend se jab user register, login, apni details dekhne ya profile update karne ki request bhejega, toh ye code decide karega ki request kis controller function tak jayegi
import { Router } from "express";
import
    { login, register, googleLogin, getMe, updateProfile } from "../controllers/auth.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/google", googleLogin);
router.get("/me", protect, getMe);
router.put("/profile", protect, updateProfile);

export default router;

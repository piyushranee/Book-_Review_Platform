import express from "express";
const router = express.Router();

import { login, register, logout, getUser } from "../controllers/authController.js";
import { isAuthenticated } from "../middleware/auth.js";


router.post("/register", register);
router.post("/login", login);
router.get("/logout", isAuthenticated, logout);
router.get("/getuser", isAuthenticated, getUser);
export default router;
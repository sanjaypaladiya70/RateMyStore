import { Router } from "express";
import { updatePassword } from "../controllers/userController";
import { authMiddleware } from "../middlewares/authMiddleware";

const router = Router();

router.put("/update-password", authMiddleware(["ADMIN", "USER", "OWNER"]), updatePassword);

export default router;

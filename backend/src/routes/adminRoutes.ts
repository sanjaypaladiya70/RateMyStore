import { Router } from "express";
import {
  addUser,
  addStore,
  getDashboard,
  getUsers,
  getStores
} from "../controllers/adminController";
import { authMiddleware } from "../middlewares/authMiddleware";

const router = Router();

router.post("/users", authMiddleware(["ADMIN"]), addUser);
router.post("/stores", authMiddleware(["ADMIN"]), addStore);
router.get("/dashboard", authMiddleware(["ADMIN"]), getDashboard);
router.get("/users", authMiddleware(["ADMIN"]), getUsers);
router.get("/stores", authMiddleware(["ADMIN"]), getStores);

export default router;

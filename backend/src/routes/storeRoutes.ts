import { Router } from "express";
import { getStores, searchStores, getGuestStores } from "../controllers/storeController";
import { authMiddleware } from "../middlewares/authMiddleware";

const router = Router();

router.get("/", authMiddleware(["USER"]), getStores);
router.get("/search", authMiddleware(["USER"]), searchStores);
router.get("/guest", getGuestStores); // No authentication required

export default router;

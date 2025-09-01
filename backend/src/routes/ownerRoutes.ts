import { Router } from "express";
import { getStoreRatings, getStoreAverage, getOwnerStores, updatePassword } from "../controllers/ownerController";
import { authMiddleware } from "../middlewares/authMiddleware";

const router = Router();

router.get("/stores", authMiddleware(["OWNER"]), getOwnerStores);
router.get("/ratings", authMiddleware(["OWNER"]), getStoreRatings);
router.get("/average", authMiddleware(["OWNER"]), getStoreAverage);
router.put("/password", authMiddleware(["OWNER"]), updatePassword);

export default router;

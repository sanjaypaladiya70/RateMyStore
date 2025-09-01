import { Router } from "express";
import { submitRating } from "../controllers/ratingController";
import { authMiddleware } from "../middlewares/authMiddleware";

const router = Router();

router.post("/:storeId", authMiddleware(["USER"]), submitRating);

export default router;

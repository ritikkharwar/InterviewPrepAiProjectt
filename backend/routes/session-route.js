import express from "express";
import { protect } from "../middlewares/auth-middleware.js";
import {
  createSession,
  getMySessions,
  getSessionById,
  updateQuestion,
} from "../controller/session-controller.js";

const router = express.Router();

router.post("/create", protect, createSession);
router.get("/my-sessions", protect, getMySessions);
router.get("/:id", protect, getSessionById);
router.put("/question/:id", protect, updateQuestion);

export default router;

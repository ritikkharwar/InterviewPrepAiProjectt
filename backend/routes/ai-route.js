import express from "express";
import { protect } from "../middlewares/auth-middleware.js";
import { generateInterviewQuestions } from "../controller/ai-controller.js";

const router = express.Router();

router.post("/generate-questions", protect, generateInterviewQuestions);

export default router;
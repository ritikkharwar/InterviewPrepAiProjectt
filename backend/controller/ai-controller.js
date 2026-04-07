import dotenv from "dotenv";
dotenv.config();

import { GoogleGenAI } from "@google/genai";
import Question from "../models/question-model.js";
import Session from "../models/session-model.js";
import {
  conceptExplainPrompt,
  questionAnswerPrompt,
} from "../utils/prompts-util.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
import { getSessionsForUser } from "../utils/session-store.js";

// @desc    Generate interview questions
// @route   POST /api/ai/generate-questions
// @access  Private
export const generateInterviewQuestions = async (req, res) => {
  try {
    const { sessionId, numQuestions = 5 } = req.body;

    if (!sessionId) {
      return res
        .status(400)
        .json({ success: false, message: "sessionId is required" });
    }

    // Get the session
    const sessions = getSessionsForUser(req.user._id);
    const session = sessions.find(s => s._id === sessionId);
    if (!session) {
      return res.status(404).json({ success: false, message: "Session not found" });
    }

    // Generate questions based on role and experience
    const questionTemplates = [
      `What are the key responsibilities of a ${session.role}?`,
      `How does ${session.experience} experience impact ${session.role} roles?`,
      `What technologies are commonly used in ${session.role} positions?`,
      `Describe a typical day for a ${session.role} with ${session.experience} experience.`,
      `What are the most important skills for a ${session.role}?`,
      `How do you stay updated in the ${session.role} field?`,
      `What challenges do ${session.role}s face in interviews?`,
      `Explain the difference between junior and senior ${session.role} roles.`,
      `What are common interview questions for ${session.role} positions?`,
      `How to prepare for a ${session.role} technical interview?`,
      `What are the career progression paths for ${session.role}s?`,
      `Describe a project that showcases ${session.role} skills.`,
      `What are the best practices in ${session.role} development?`,
      `How do you handle difficult problems as a ${session.role}?`,
      `What are the emerging trends in ${session.role} field?`,
      `How to optimize performance in ${session.role} work?`,
      `What are the ethical considerations in ${session.role} roles?`,
      `How to collaborate effectively with other teams as a ${session.role}?`,
      `What are the common mistakes ${session.role}s make?`,
      `How to demonstrate leadership in ${session.role} positions?`,
    ];

    const startingIndex = (session.questions?.length || 0) + 1;
    const mockQuestions = [];
    for (let i = 0; i < numQuestions; i++) {
      const questionIndex = startingIndex + i;
      const templateIndex = (questionIndex - 1) % questionTemplates.length;
      mockQuestions.push({
        _id: `generated_q_${sessionId}_${questionIndex}`,
        question: questionTemplates[templateIndex],
        answer: "",
        note: "",
        isPinned: false,
      });
    }

    // Add to session
    session.questions = [...(session.questions || []), ...mockQuestions];

    res.status(200).json({ success: true, questions: mockQuestions });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc    Generate explanation for an interview question
// @route   POST /api/ai/generate-explanation
// @access  Private
export const generateConceptExplanation = async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({
        success: false,
        message: "Question is required",
      });
    }

    const prompt = conceptExplainPrompt(question);

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-lite",
      contents: prompt,
    });

    let rawText = response.text;

    // Clean it: Remove backticks, json markers, and any extra formatting
    const cleanedText = rawText
      .replace(/^```json\s*/, "")
      .replace(/^```\s*/, "")
      .replace(/```$/, "")
      .replace(/^json\s*/, "")
      .trim();

    // Parse the cleaned JSON
    let explanation;
    try {
      explanation = JSON.parse(cleanedText);
    } catch (parseError) {
      // If parsing fails, try to extract JSON object from text
      const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        explanation = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("Failed to parse AI response as JSON");
      }
    }

    // Validate the response structure
    if (!explanation.title || !explanation.explanation) {
      throw new Error(
        "Response missing required fields: title and explanation",
      );
    }

    res.status(200).json({
      success: true,
      data: explanation,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to generate explanation",
      error: error.message,
    });
  }
};

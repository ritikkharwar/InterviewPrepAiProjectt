import Question from "../models/question-model.js";
import Session from "../models/session-model.js";
import { getSessionsForUser } from "../utils/session-store.js";

const createMockSession = ({ userId, role, experience, topicsToFocus, description }) => ({
  _id: `mock_session_${Date.now()}`,
  user: userId,
  role: role || "Interview Preparation",
  experience: experience || "0 years",
  topicsToFocus: topicsToFocus || "General",
  description: description || "",
  questions: [],
  createdAt: new Date().toISOString(),
});

// @desc    Create a new session and linked questions
// @route   POST /api/sessions/create
// @access  Private
export const createSession = async (req, res) => {
  try {
    console.log("createSession called", {
      body: req.body,
      user: req.user,
    });

    const { role, experience, topicsToFocus, description } = req.body;
    const userId = req.user._id;

    if (!role || !experience) {
      return res.status(400).json({ success: false, message: "Role and experience are required" });
    }

    const newSession = createMockSession({
      userId,
      role,
      experience,
      topicsToFocus,
      description,
    });

    const sessions = getSessionsForUser(userId);
    sessions.push(newSession);

    res.status(201).json({
      success: true,
      session: newSession,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};

// @desc    Get all sessions for the logged-in user
// @route   GET /api/sessions/my-sessions
// @access  Private
export const getMySessions = async (req, res) => {
  try {
    const userId = req.user._id;
    const sessions = getSessionsForUser(userId);

    res.status(200).json({
      success: true,
      count: sessions.length,
      sessions,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc    Get a session by ID with populated questions
// @route   GET /api/sessions/:id
// @access  Private
export const getSessionById = async (req, res) => {
  try {
    const sessionId = req.params.id;
    const userId = req.user._id;
    const sessions = getSessionsForUser(userId);
    const session = sessions.find((item) => item._id === sessionId);

    if (!session) {
      return res.status(404).json({ success: false, message: "Session not found" });
    }

    if (!session.questions || session.questions.length === 0) {
      // Generate mock questions based on role and experience
      session.questions = [
        {
          _id: `q_${session._id}_1`,
          question: `What is ${session.role}?`,
          answer: "",
          note: "",
          isPinned: false,
        },
        {
          _id: `q_${session._id}_2`,
          question: `Explain key concepts in ${session.role} for ${session.experience} experience`,
          answer: "",
          note: "",
          isPinned: false,
        },
        {
          _id: `q_${session._id}_3`,
          question: `What are common challenges in ${session.role} interviews?`,
          answer: "",
          note: "",
          isPinned: false,
        },
      ];
    }

    res.status(200).json({
      success: true,
      session,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// @desc    Update a question
// @route   PUT /api/sessions/question/:id
// @access  Private
export const updateQuestion = async (req, res) => {
  try {
    const { answer, note, isPinned } = req.body;
    const userId = req.user._id;
    const sessions = getSessionsForUser(userId);
    let updatedQuestion = null;

    for (const session of sessions) {
      const question = session.questions?.find((q) => q._id === req.params.id);
      if (question) {
        question.answer = answer ?? question.answer;
        question.note = note ?? question.note;
        question.isPinned = isPinned ?? question.isPinned;
        updatedQuestion = question;
        break;
      }
    }

    if (!updatedQuestion) {
      return res.status(404).json({ success: false, message: "Question not found" });
    }

    res.status(200).json({
      success: true,
      question: updatedQuestion,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};


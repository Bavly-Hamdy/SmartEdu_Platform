export type Role = "admin" | "student";

export interface User {
  uid: string;
  email: string;
  role: Role;
  isActivated: boolean;
  name: string;
}

export interface Exam {
  id: string;
  title: string;
  description: string;
  questions: Question[];
}

export interface Question {
  id: string;
  type: "mcq" | "essay";
  text: string;
  options?: string[];
  correctAnswer?: string; // For MCQ
  modelAnswer?: string; // For Essay
  maxScore: number;
}

export interface GradingResult {
  extractedText: string;
  score: number;
  maxScore: number;
  isCorrect: boolean;
  feedbackArabic: string;
  analysis: {
    strengths: string[];
    missingElements: string[];
  };
}

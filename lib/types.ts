// Core data types for PYQ Smart Analyzer

export interface Topic {
  id: string;
  name: string;
  priority: 'high' | 'medium' | 'low';
  frequency: number;
  lastStudied?: Date;
  accuracy?: number;
  relatedConcepts: string[];
  // NLP-specific fields
  difficulty?: 'easy' | 'medium' | 'hard';
  matchedTerms?: string[];
  tfidfScore?: number;
}

export interface PYQDocument {
  id: string;
  name: string;
  uploadedAt: Date;
  subject: string;
  year?: string;
  topics: Topic[];
  status: 'processing' | 'completed' | 'failed';
  rawText?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  type: 'mcq' | 'short_answer';
  options?: string[];
  correctAnswer: string;
  explanation: string;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface Quiz {
  id: string;
  title: string;
  topics: string[];
  questions: QuizQuestion[];
  createdAt: Date;
  completed: boolean;
  score?: number;
  timeTaken?: number;
}

export interface QuizAttempt {
  quizId: string;
  answers: Record<string, string>;
  score: number;
  totalQuestions: number;
  completedAt: Date;
  topicScores: Record<string, { correct: number; total: number }>;
}

export interface LearningResource {
  id: string;
  title: string;
  type: 'article' | 'video' | 'documentation';
  url: string;
  topic: string;
  description: string;
  duration?: string;
  thumbnail?: string;
}

export interface UserProgress {
  totalQuizzes: number;
  averageScore: number;
  topicsStudied: string[];
  weakTopics: string[];
  strongTopics: string[];
  studyStreak: number;
  lastActive: Date;
  topicProgress: Record<string, {
    attempts: number;
    averageScore: number;
    lastAttempt: Date;
  }>;
}

export interface Recommendation {
  topic: string;
  reason: string;
  priority: 'urgent' | 'recommended' | 'optional';
  estimatedTime: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}
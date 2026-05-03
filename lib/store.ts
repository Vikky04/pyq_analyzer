// Simple in-memory store with localStorage persistence
import type { PYQDocument, Quiz, QuizAttempt, UserProgress, Topic, Recommendation } from './types';

const STORAGE_KEYS = {
  DOCUMENTS: 'pyq_documents',
  QUIZZES: 'pyq_quizzes',
  ATTEMPTS: 'pyq_attempts',
  PROGRESS: 'pyq_progress',
};

// Helper to safely parse JSON from localStorage
function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
}

// Documents
export function getDocuments(): PYQDocument[] {
  return getFromStorage<PYQDocument[]>(STORAGE_KEYS.DOCUMENTS, []);
}

export function saveDocument(doc: PYQDocument): void {
  const docs = getDocuments();
  const existingIndex = docs.findIndex(d => d.id === doc.id);
  if (existingIndex >= 0) {
    docs[existingIndex] = doc;
  } else {
    docs.push(doc);
  }
  saveToStorage(STORAGE_KEYS.DOCUMENTS, docs);
}

export function deleteDocument(id: string): void {
  const docs = getDocuments().filter(d => d.id !== id);
  saveToStorage(STORAGE_KEYS.DOCUMENTS, docs);
}

// Quizzes
export function getQuizzes(): Quiz[] {
  return getFromStorage<Quiz[]>(STORAGE_KEYS.QUIZZES, []);
}

export function saveQuiz(quiz: Quiz): void {
  const quizzes = getQuizzes();
  const existingIndex = quizzes.findIndex(q => q.id === quiz.id);
  if (existingIndex >= 0) {
    quizzes[existingIndex] = quiz;
  } else {
    quizzes.push(quiz);
  }
  saveToStorage(STORAGE_KEYS.QUIZZES, quizzes);
}

// Quiz Attempts
export function getAttempts(): QuizAttempt[] {
  return getFromStorage<QuizAttempt[]>(STORAGE_KEYS.ATTEMPTS, []);
}

export function saveAttempt(attempt: QuizAttempt): void {
  const attempts = getAttempts();
  attempts.push(attempt);
  saveToStorage(STORAGE_KEYS.ATTEMPTS, attempts);
  updateProgressFromAttempt(attempt);
}

// User Progress
export function getProgress(): UserProgress {
  return getFromStorage<UserProgress>(STORAGE_KEYS.PROGRESS, {
    totalQuizzes: 0,
    averageScore: 0,
    topicsStudied: [],
    weakTopics: [],
    strongTopics: [],
    studyStreak: 0,
    lastActive: new Date(),
    topicProgress: {},
  });
}

function updateProgressFromAttempt(attempt: QuizAttempt): void {
  const progress = getProgress();
  
  // Update total quizzes and average score
  const totalScore = progress.averageScore * progress.totalQuizzes + attempt.score;
  progress.totalQuizzes += 1;
  progress.averageScore = totalScore / progress.totalQuizzes;
  
  // Update topic progress
  Object.entries(attempt.topicScores).forEach(([topic, scores]) => {
    if (!progress.topicProgress[topic]) {
      progress.topicProgress[topic] = {
        attempts: 0,
        averageScore: 0,
        lastAttempt: new Date(),
      };
    }
    
    const existing = progress.topicProgress[topic];
    const newTotal = existing.averageScore * existing.attempts + (scores.correct / scores.total * 100);
    existing.attempts += 1;
    existing.averageScore = newTotal / existing.attempts;
    existing.lastAttempt = new Date();
    
    // Update topics studied
    if (!progress.topicsStudied.includes(topic)) {
      progress.topicsStudied.push(topic);
    }
    
    // Categorize weak/strong topics
    if (existing.averageScore < 50) {
      if (!progress.weakTopics.includes(topic)) {
        progress.weakTopics.push(topic);
      }
      progress.strongTopics = progress.strongTopics.filter(t => t !== topic);
    } else if (existing.averageScore >= 70) {
      if (!progress.strongTopics.includes(topic)) {
        progress.strongTopics.push(topic);
      }
      progress.weakTopics = progress.weakTopics.filter(t => t !== topic);
    }
  });
  
  progress.lastActive = new Date();
  saveToStorage(STORAGE_KEYS.PROGRESS, progress);
}

// Get all topics from all documents
export function getAllTopics(): Topic[] {
  const docs = getDocuments();
  const topicsMap = new Map<string, Topic>();
  
  docs.forEach(doc => {
    doc.topics.forEach(topic => {
      if (!topicsMap.has(topic.name)) {
        topicsMap.set(topic.name, topic);
      } else {
        const existing = topicsMap.get(topic.name)!;
        existing.frequency += topic.frequency;
      }
    });
  });
  
  return Array.from(topicsMap.values()).sort((a, b) => b.frequency - a.frequency);
}

// Generate recommendations based on progress
export function getRecommendations(): Recommendation[] {
  const progress = getProgress();
  const allTopics = getAllTopics();
  const recommendations: Recommendation[] = [];
  
  // Prioritize weak topics
  progress.weakTopics.forEach(topic => {
    recommendations.push({
      topic,
      reason: 'You scored below 50% on this topic. Review the fundamentals.',
      priority: 'urgent',
      estimatedTime: '30-45 min',
    });
  });
  
  // Suggest high-frequency topics not yet studied
  allTopics
    .filter(t => t.priority === 'high' && !progress.topicsStudied.includes(t.name))
    .slice(0, 3)
    .forEach(topic => {
      recommendations.push({
        topic: topic.name,
        reason: 'High-frequency topic in PYQs. Start learning this soon.',
        priority: 'recommended',
        estimatedTime: '45-60 min',
      });
    });
  
  // Suggest revision for topics not studied recently
  Object.entries(progress.topicProgress)
    .filter(([, data]) => {
      const daysSince = (Date.now() - new Date(data.lastAttempt).getTime()) / (1000 * 60 * 60 * 24);
      return daysSince > 7 && data.averageScore < 80;
    })
    .slice(0, 2)
    .forEach(([topic]) => {
      recommendations.push({
        topic,
        reason: 'You haven\'t studied this in over a week. Time for revision!',
        priority: 'optional',
        estimatedTime: '20-30 min',
      });
    });
  
  return recommendations;
}

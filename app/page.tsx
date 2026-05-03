'use client';

import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from '@/components/sidebar';
import { DashboardView } from '@/components/dashboard-view';
import { UploadView } from '@/components/upload-view';
import { TopicsView } from '@/components/topics-view';
import { TutorView } from '@/components/tutor-view';
import { QuizView } from '@/components/quiz-view';
import { ProgressView } from '@/components/progress-view';
import { RecommendationsView } from '@/components/recommendations-view';
import {
  getDocuments,
  saveDocument,
  getProgress,
  getAttempts,
  saveAttempt,
  getAllTopics,
  getRecommendations,
} from '@/lib/store';
import type { PYQDocument, UserProgress, QuizAttempt, Topic, Recommendation } from '@/lib/types';
import { sampleTopics } from '@/lib/sample-data';

export default function Home() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [documents, setDocuments] = useState<PYQDocument[]>([]);
  const [progress, setProgress] = useState<UserProgress>({
    totalQuizzes: 0,
    averageScore: 0,
    topicsStudied: [],
    weakTopics: [],
    strongTopics: [],
    studyStreak: 0,
    lastActive: new Date(),
    topicProgress: {},
  });
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [selectedQuizTopics, setSelectedQuizTopics] = useState<string[]>([]);
  const [tutorTopic, setTutorTopic] = useState<string>('');

  // Load data from localStorage on mount
  useEffect(() => {
    const storedDocs = getDocuments();
    const storedProgress = getProgress();
    const storedAttempts = getAttempts();
    const allTopics = getAllTopics();
    const recs = getRecommendations();

    setDocuments(storedDocs);
    setProgress(storedProgress);
    setAttempts(storedAttempts);
    setTopics(allTopics.length > 0 ? allTopics : sampleTopics);
    setRecommendations(recs);
  }, []);

  // Refresh data after changes
  const refreshData = useCallback(() => {
    const allTopics = getAllTopics();
    const recs = getRecommendations();
    setTopics(allTopics.length > 0 ? allTopics : sampleTopics);
    setRecommendations(recs);
    setProgress(getProgress());
    setAttempts(getAttempts());
  }, []);

  const handleDocumentAnalyzed = useCallback((doc: PYQDocument) => {
    saveDocument(doc);
    setDocuments((prev) => [...prev, doc]);
    refreshData();
    setCurrentView('topics');
  }, [refreshData]);

  const handleQuizComplete = useCallback((attempt: QuizAttempt) => {
    saveAttempt(attempt);
    refreshData();
  }, [refreshData]);

  const handleStartQuiz = useCallback((topics: string[]) => {
    setSelectedQuizTopics(topics);
    setCurrentView('quiz');
  }, []);

  const handleOpenTutor = useCallback((topic: string) => {
    setTutorTopic(topic);
    setCurrentView('tutor');
  }, []);

  const handleLearnTopic = useCallback((topic: string, mode: 'docs' | 'videos') => {
    // For now, just open the tutor with the topic
    setTutorTopic(topic);
    setCurrentView('tutor');
  }, []);

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <DashboardView
            documents={documents}
            progress={progress}
            recommendations={recommendations}
            onNavigate={setCurrentView}
          />
        );
      case 'upload':
        return <UploadView onDocumentAnalyzed={handleDocumentAnalyzed} />;
      case 'topics':
        return (
          <TopicsView
            documents={documents}
            onStartQuiz={handleStartQuiz}
            onOpenTutor={handleOpenTutor}
            onLearnTopic={handleLearnTopic}
          />
        );
      case 'tutor':
        return <TutorView topics={topics} initialTopic={tutorTopic} />;
      case 'quiz':
        return (
          <QuizView
            topics={topics}
            initialTopics={selectedQuizTopics}
            onQuizComplete={handleQuizComplete}
          />
        );
      case 'progress':
        return <ProgressView progress={progress} attempts={attempts} />;
      case 'recommendations':
        return (
          <RecommendationsView
            recommendations={recommendations}
            progress={progress}
            topics={topics}
            onStartQuiz={handleStartQuiz}
            onOpenTutor={handleOpenTutor}
          />
        );
      default:
        return (
          <DashboardView
            documents={documents}
            progress={progress}
            recommendations={recommendations}
            onNavigate={setCurrentView}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      <main className="md:pl-64">
        <div className="p-4 md:p-8 pt-16 md:pt-8 max-w-7xl mx-auto">
          {renderView()}
        </div>
      </main>
    </div>
  );
}

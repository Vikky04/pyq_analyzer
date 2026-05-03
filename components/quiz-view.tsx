'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Spinner } from '@/components/ui/spinner';
import {
  Play,
  CheckCircle,
  XCircle,
  ArrowRight,
  ArrowLeft,
  Trophy,
  BookOpen,
  Target,
  Clock,
  RotateCcw,
} from 'lucide-react';
import type { Topic, QuizQuestion, QuizAttempt } from '@/lib/types';

interface QuizViewProps {
  topics: Topic[];
  initialTopics?: string[];
  onQuizComplete: (attempt: QuizAttempt) => void;
}

type QuizState = 'setup' | 'active' | 'review' | 'results';

export function QuizView({ topics, initialTopics, onQuizComplete }: QuizViewProps) {
  const [customTopic, setCustomTopic] = useState('');
  const [state, setState] = useState<QuizState>('setup');
  const [selectedTopics, setSelectedTopics] = useState<string[]>(initialTopics || []);
  const [questionCount, setQuestionCount] = useState(5);
  const [questionType, setQuestionType] = useState<'mixed' | 'mcq' | 'short_answer'>('mixed');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  const [results, setResults] = useState<{
    score: number;
    total: number;
    topicScores: Record<string, { correct: number; total: number }>;
  } | null>(null);

  const toggleTopic = (topicName: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topicName)
        ? prev.filter((t) => t !== topicName)
        : [...prev, topicName]
    );
  };

  const startQuiz = async () => {
    const finalTopics =
  customTopic.trim().length > 0
    ? [customTopic.trim()]
    : selectedTopics;

if (finalTopics.length === 0) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
  topics: finalTopics,
  count: questionCount,
  type: questionType,
}),
      });

      const data = await response.json();
      if (data.questions && data.questions.length > 0) {
        setQuestions(data.questions);
        setCurrentIndex(0);
        setAnswers({});
        setStartTime(Date.now());
        setState('active');
      }
    } catch (error) {
      console.error('Failed to generate quiz:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const submitAnswer = (answer: string) => {
    setAnswers((prev) => ({ ...prev, [questions[currentIndex].id]: answer }));
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setShowExplanation(false);
    } else {
      calculateResults();
    }
  };

  const prevQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setShowExplanation(false);
    }
  };

  const calculateResults = () => {
    const topicScores: Record<string, { correct: number; total: number }> = {};
    let correctCount = 0;

    questions.forEach((q) => {
      const userAnswer = answers[q.id]?.toLowerCase().trim();
      const correctAnswer = q.correctAnswer.toLowerCase().trim();
      const isCorrect = q.type === 'mcq' 
        ? userAnswer === correctAnswer
        : userAnswer?.includes(correctAnswer.split(' ')[0]) || 
          correctAnswer.includes(userAnswer || '');

      if (!topicScores[q.topic]) {
        topicScores[q.topic] = { correct: 0, total: 0 };
      }
      topicScores[q.topic].total++;

      if (isCorrect) {
        correctCount++;
        topicScores[q.topic].correct++;
      }
    });

    const score = (correctCount / questions.length) * 100;
    setResults({ score, total: questions.length, topicScores });
    setState('results');

    // Save attempt
    const attempt: QuizAttempt = {
      quizId: crypto.randomUUID(),
      answers,
      score,
      totalQuestions: questions.length,
      completedAt: new Date(),
      topicScores,
    };
    onQuizComplete(attempt);
  };

  const resetQuiz = () => {
    setState('setup');
    setQuestions([]);
    setCurrentIndex(0);
    setAnswers({});
    setResults(null);
    setShowExplanation(false);
  };

  const currentQuestion = questions[currentIndex];
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : '';
  const isCorrect =
    currentQuestion &&
    currentAnswer?.toLowerCase().trim() ===
      currentQuestion.correctAnswer.toLowerCase().trim();

  const timeTaken = Math.round((Date.now() - startTime) / 1000);
  const minutes = Math.floor(timeTaken / 60);
  const seconds = timeTaken % 60;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Quiz</h1>
        <p className="text-muted-foreground mt-1">
          Test your knowledge with auto-generated quizzes
        </p>
      </div>

      {state === 'setup' && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Topic Selection */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg">Select Topics</CardTitle>
              <CardDescription>Choose topics for your quiz</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {topics.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {topics.map((topic) => (
                    <button
                      key={topic.id}
                      onClick={() => toggleTopic(topic.name)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        selectedTopics.includes(topic.name)
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary text-foreground hover:bg-secondary/80'
                      }`}
                    >
                      {topic.name}
                      {selectedTopics.includes(topic.name) && (
                        <CheckCircle className="inline ml-2 h-4 w-4" />
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No topics available</p>
                  <p className="text-sm">Upload a PYQ to extract topics</p>
                </div>
              )}

              {selectedTopics.length > 0 && (
                <div className="pt-3 border-t border-border">
                  <p className="text-sm text-muted-foreground">
                    {selectedTopics.length} topic(s) selected
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quiz Settings */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg">Quiz Settings</CardTitle>
              <CardDescription>Configure your quiz</CardDescription>
              <div>
  <Input
    placeholder="Enter any topic (e.g. UML)"
    value={customTopic}
    onChange={(e) => setCustomTopic(e.target.value)}
  />
</div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Number of Questions
                </label>
                <div className="flex gap-2">
                  {[5, 10, 15, 20].map((num) => (
                    <Button
                      key={num}
                      variant={questionCount === num ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setQuestionCount(num)}
                    >
                      {num}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Question Type
                </label>
                <div className="flex gap-2">
                  {[
                    { value: 'mixed', label: 'Mixed' },
                    { value: 'mcq', label: 'MCQ Only' },
                    { value: 'short_answer', label: 'Short Answer' },
                  ].map((type) => (
                    <Button
                      key={type.value}
                      variant={questionType === type.value ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setQuestionType(type.value as typeof questionType)}
                    >
                      {type.label}
                    </Button>
                  ))}
                </div>
              </div>

              <Button
                className="w-full mt-4"
                onClick={startQuiz}
                disabled={(selectedTopics.length === 0 && !customTopic) || isLoading}
              >
                {isLoading ? (
                  <>
                    <Spinner className="mr-2 h-4 w-4" />
                    Generating Quiz...
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Start Quiz
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {state === 'active' && currentQuestion && (
        <Card className="border-border">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant="outline">
                  Question {currentIndex + 1} of {questions.length}
                </Badge>
                <Badge
                  variant={
                    currentQuestion.difficulty === 'easy'
                      ? 'secondary'
                      : currentQuestion.difficulty === 'medium'
                      ? 'default'
                      : 'destructive'
                  }
                >
                  {currentQuestion.difficulty}
                </Badge>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span className="text-sm">
                  {minutes}:{seconds.toString().padStart(2, '0')}
                </span>
              </div>
            </div>
            <div className="flex gap-1 mt-3">
              {questions.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1 flex-1 rounded-full ${
                    idx < currentIndex
                      ? answers[questions[idx].id]
                        ? 'bg-primary'
                        : 'bg-muted'
                      : idx === currentIndex
                      ? 'bg-primary/50'
                      : 'bg-muted'
                  }`}
                />
              ))}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Badge variant="secondary" className="mb-3">
                {currentQuestion.topic}
              </Badge>
              <h2 className="text-lg font-medium text-foreground">
                {currentQuestion.question}
              </h2>
            </div>

            {currentQuestion.type === 'mcq' && currentQuestion.options ? (
              <div className="space-y-2">
                {currentQuestion.options.map((option, idx) => (
                  <button
                    key={idx}
                    onClick={() => submitAnswer(option)}
                    disabled={showExplanation}
                    className={`w-full text-left p-4 rounded-lg border transition-all ${
                      currentAnswer === option
                        ? showExplanation
                          ? option === currentQuestion.correctAnswer
                            ? 'border-green-500 bg-green-500/10'
                            : 'border-red-500 bg-red-500/10'
                          : 'border-primary bg-primary/5'
                        : showExplanation && option === currentQuestion.correctAnswer
                        ? 'border-green-500 bg-green-500/10'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-foreground">{option}</span>
                      {showExplanation && option === currentQuestion.correctAnswer && (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      )}
                      {showExplanation &&
                        currentAnswer === option &&
                        option !== currentQuestion.correctAnswer && (
                          <XCircle className="h-5 w-5 text-red-500" />
                        )}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div>
                <Textarea
                  placeholder="Type your answer..."
                  value={currentAnswer || ''}
                  onChange={(e) => submitAnswer(e.target.value)}
                  disabled={showExplanation}
                  className="min-h-24"
                />
                {showExplanation && (
                  <div className="mt-3 p-3 rounded-lg bg-green-500/10 border border-green-500/30">
                    <p className="text-sm font-medium text-green-600 dark:text-green-400">
                      Correct Answer:
                    </p>
                    <p className="text-sm text-foreground mt-1">
                      {currentQuestion.correctAnswer}
                    </p>
                  </div>
                )}
              </div>
            )}

            {showExplanation && (
              <div className="p-4 rounded-lg bg-secondary">
                <p className="text-sm font-medium text-foreground mb-1">Explanation:</p>
                <p className="text-sm text-muted-foreground">
                  {currentQuestion.explanation}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-border">
              <Button
                variant="outline"
                onClick={prevQuestion}
                disabled={currentIndex === 0}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Previous
              </Button>

              <div className="flex gap-2">
                {!showExplanation && currentAnswer && (
                  <Button variant="outline" onClick={() => setShowExplanation(true)}>
                    Check Answer
                  </Button>
                )}
                <Button onClick={nextQuestion} disabled={!currentAnswer}>
                  {currentIndex === questions.length - 1 ? (
                    <>
                      Finish Quiz
                      <Trophy className="ml-2 h-4 w-4" />
                    </>
                  ) : (
                    <>
                      Next
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {state === 'results' && results && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Score Card */}
          <Card className="border-border">
            <CardContent className="pt-6">
              <div className="text-center">
                <div
                  className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center ${
                    results.score >= 70
                      ? 'bg-green-500/10'
                      : results.score >= 50
                      ? 'bg-chart-3/10'
                      : 'bg-destructive/10'
                  }`}
                >
                  <Trophy
                    className={`h-10 w-10 ${
                      results.score >= 70
                        ? 'text-green-500'
                        : results.score >= 50
                        ? 'text-chart-3'
                        : 'text-destructive'
                    }`}
                  />
                </div>
                <h2 className="text-3xl font-bold text-foreground mt-4">
                  {Math.round(results.score)}%
                </h2>
                <p className="text-muted-foreground">
                  You got {Object.values(results.topicScores).reduce((a, b) => a + b.correct, 0)} out of {results.total} correct
                </p>
                <div className="flex items-center justify-center gap-4 mt-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {minutes}:{seconds.toString().padStart(2, '0')}
                  </div>
                  <div className="flex items-center gap-1">
                    <Target className="h-4 w-4" />
                    {results.total} questions
                  </div>
                </div>
              </div>

              <div className="flex gap-2 mt-6">
                <Button variant="outline" className="flex-1" onClick={resetQuiz}>
                  <RotateCcw className="mr-2 h-4 w-4" />
                  New Quiz
                </Button>
                <Button
                  className="flex-1"
                  onClick={() => {
                    setCurrentIndex(0);
                    setShowExplanation(true);
                    setState('active');
                  }}
                >
                  Review Answers
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Topic Breakdown */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg">Topic Performance</CardTitle>
              <CardDescription>See how you performed in each topic</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(results.topicScores).map(([topic, scores]) => {
                const percentage = (scores.correct / scores.total) * 100;
                return (
                  <div key={topic} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-foreground">{topic}</span>
                      <span className="text-sm text-muted-foreground">
                        {scores.correct}/{scores.total}
                      </span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          percentage >= 70
                            ? 'bg-green-500'
                            : percentage >= 50
                            ? 'bg-chart-3'
                            : 'bg-destructive'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}

              {results.score < 70 && (
                <div className="mt-4 p-3 rounded-lg bg-chart-3/10 border border-chart-3/30">
                  <p className="text-sm font-medium text-chart-3">Tip</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Consider reviewing the topics where you scored below 70%. Use the AI
                    Tutor to get personalized explanations.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

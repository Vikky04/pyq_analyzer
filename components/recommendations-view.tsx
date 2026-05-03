'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Lightbulb,
  Target,
  Clock,
  BookOpen,
  Play,
  ArrowRight,
  Brain,
  Flame,
  Calendar,
  TrendingUp,
} from 'lucide-react';
import type { Recommendation, UserProgress, Topic } from '@/lib/types';

interface RecommendationsViewProps {
  recommendations: Recommendation[];
  progress: UserProgress;
  topics: Topic[];
  onStartQuiz: (topics: string[]) => void;
  onOpenTutor: (topic: string) => void;
}
const handleLearn = (topic) => {
  const query = encodeURIComponent(topic);
  window.open(`https://www.youtube.com/results?search_query=${query}`, '_blank');
};
export function RecommendationsView({
  recommendations,
  progress,
  topics,
  onStartQuiz,
  onOpenTutor,
}: RecommendationsViewProps) {
  const priorityConfig = {
    urgent: {
      color: 'text-destructive',
      bgColor: 'bg-destructive/10',
      borderColor: 'border-destructive/30',
      icon: Target,
      label: 'Urgent',
    },
    recommended: {
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      borderColor: 'border-primary/30',
      icon: Lightbulb,
      label: 'Recommended',
    },
    optional: {
      color: 'text-muted-foreground',
      bgColor: 'bg-muted',
      borderColor: 'border-border',
      icon: Clock,
      label: 'Optional',
    },
  };

  // Generate study schedule based on recommendations
  const studySchedule = [
    {
      day: 'Today',
      tasks: recommendations.filter((r) => r.priority === 'urgent').slice(0, 2),
    },
    {
      day: 'Tomorrow',
      tasks: recommendations.filter((r) => r.priority === 'recommended').slice(0, 2),
    },
    {
      day: 'This Week',
      tasks: recommendations.filter((r) => r.priority === 'optional').slice(0, 2),
    },
  ].filter((s) => s.tasks.length > 0);

  // High frequency topics not yet studied
  const unstudiedHighPriority = topics
    .filter((t) => t.priority === 'high' && !progress.topicsStudied.includes(t.name))
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Recommendations</h1>
        <p className="text-muted-foreground mt-1">
          Personalized study suggestions based on your progress
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-destructive/10">
              <Target className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {recommendations.filter((r) => r.priority === 'urgent').length}
              </p>
              <p className="text-xs text-muted-foreground">Urgent Topics</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Lightbulb className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {recommendations.filter((r) => r.priority === 'recommended').length}
              </p>
              <p className="text-xs text-muted-foreground">Suggested</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-chart-2/10">
              <TrendingUp className="h-5 w-5 text-chart-2" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {progress.strongTopics.length}
              </p>
              <p className="text-xs text-muted-foreground">Mastered</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-chart-3/10">
              <Flame className="h-5 w-5 text-chart-3" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{progress.studyStreak}</p>
              <p className="text-xs text-muted-foreground">Day Streak</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Recommendations */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                Personalized Recommendations
              </CardTitle>
              <CardDescription>
                Based on your quiz performance and study patterns
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recommendations.length > 0 ? (
                recommendations.map((rec, index) => {
                  const config = priorityConfig[rec.priority];
                  const Icon = config.icon;

                  return (
                    <div
                      key={index}
                      className={`p-4 rounded-lg border ${config.borderColor} ${config.bgColor}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-full ${config.bgColor}`}>
                          <Icon className={`h-4 w-4 ${config.color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-medium text-foreground">{rec.topic}</h3>
                            <Badge
                              variant="outline"
                              className={`${config.color} text-xs`}
                            >
                              {config.label}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">
                            {rec.reason}
                          </p>
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              {rec.estimatedTime}
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleLearn(rec.topic)}
                              >
                                <BookOpen className="h-3 w-3 mr-1" />
                                Learn
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => onStartQuiz([rec.topic])}
                              >
                                <Play className="h-3 w-3 mr-1" />
                                Quiz
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Lightbulb className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p className="font-medium">No recommendations yet</p>
                  <p className="text-sm mt-1">
                    Upload PYQs and take quizzes to get personalized suggestions
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* High Priority Unstudied Topics */}
          {unstudiedHighPriority.length > 0 && (
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="text-lg">High Priority Topics to Start</CardTitle>
                <CardDescription>
                  Frequently asked topics you haven&apos;t studied yet
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid sm:grid-cols-2 gap-3">
                  {unstudiedHighPriority.map((topic) => (
                    <div
                      key={topic.id}
                      className="p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-foreground">{topic.name}</span>
                        <Badge variant="destructive" className="text-xs">
                          High Priority
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-3">
                        Frequency: {topic.frequency} • {topic.relatedConcepts.length} concepts
                      </p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full"
                        onClick={() => onOpenTutor(topic.name)}
                      >
                        Start Learning
                        <ArrowRight className="h-3 w-3 ml-1" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Study Schedule Sidebar */}
        <div className="space-y-4">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Study Schedule
              </CardTitle>
              <CardDescription>Your recommended study plan</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {studySchedule.length > 0 ? (
                studySchedule.map((schedule, idx) => (
                  <div key={idx}>
                    <h4 className="text-sm font-medium text-foreground mb-2">
                      {schedule.day}
                    </h4>
                    <div className="space-y-2">
                      {schedule.tasks.map((task, taskIdx) => (
                        <div
                          key={taskIdx}
                          className="flex items-center gap-2 p-2 rounded-lg bg-secondary/50"
                        >
                          <div
                            className={`w-2 h-2 rounded-full ${
                              task.priority === 'urgent'
                                ? 'bg-destructive'
                                : task.priority === 'recommended'
                                ? 'bg-primary'
                                : 'bg-muted-foreground'
                            }`}
                          />
                          <span className="text-sm text-foreground flex-1 truncate">
                            {task.topic}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {task.estimatedTime}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-muted-foreground text-sm">
                  <Calendar className="h-6 w-6 mx-auto mb-2 opacity-50" />
                  <p>Your schedule will appear here</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Study Tips */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg">Study Tips</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-2">
                <div className="w-6 h-6 rounded-full bg-chart-1/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-medium text-chart-1">1</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Focus on high-priority topics first - they appear most frequently in exams
                </p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-6 h-6 rounded-full bg-chart-2/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-medium text-chart-2">2</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Review weak topics regularly to strengthen your understanding
                </p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-6 h-6 rounded-full bg-chart-3/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-medium text-chart-3">3</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Take quizzes frequently to reinforce learning and identify gaps
                </p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-6 h-6 rounded-full bg-chart-4/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-medium text-chart-4">4</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Use the AI Tutor to clarify concepts you don&apos;t fully understand
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

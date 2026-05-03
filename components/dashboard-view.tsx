'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  FileText,
  BookOpen,
  Trophy,
  TrendingUp,
  Target,
  Clock,
  ArrowRight,
  Flame,
  Lightbulb,
} from 'lucide-react';
import type { PYQDocument, UserProgress, Recommendation } from '@/lib/types';

interface DashboardViewProps {
  documents: PYQDocument[];
  progress: UserProgress;
  recommendations: Recommendation[];
  onNavigate: (view: string) => void;
}

export function DashboardView({
  documents,
  progress,
  recommendations,
  onNavigate,
}: DashboardViewProps) {
  const completedDocs = documents.filter((d) => d.status === 'completed').length;
  const totalTopics = documents.reduce((acc, doc) => acc + doc.topics.length, 0);

  const stats = [
    {
      label: 'PYQs Analyzed',
      value: completedDocs,
      icon: FileText,
      color: 'text-chart-1',
      bgColor: 'bg-chart-1/10',
    },
    {
      label: 'Topics Extracted',
      value: totalTopics,
      icon: BookOpen,
      color: 'text-chart-2',
      bgColor: 'bg-chart-2/10',
    },
    {
      label: 'Quizzes Taken',
      value: progress.totalQuizzes,
      icon: Trophy,
      color: 'text-chart-3',
      bgColor: 'bg-chart-3/10',
    },
    {
      label: 'Avg. Score',
      value: `${Math.round(progress.averageScore)}%`,
      icon: TrendingUp,
      color: 'text-chart-4',
      bgColor: 'bg-chart-4/10',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Welcome back!</h1>
          <p className="text-muted-foreground mt-1">
            {"Here's"} an overview of your learning progress
          </p>
        </div>
        {progress.studyStreak > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 bg-chart-3/10 rounded-lg">
            <Flame className="h-5 w-5 text-chart-3" />
            <span className="font-medium text-foreground">
              {progress.studyStreak} day streak!
            </span>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="border-border">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                    <Icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <Card className="border-border">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Quick Actions</CardTitle>
            <CardDescription>Start your study session</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              variant="outline"
              className="w-full justify-between h-auto py-4"
              onClick={() => onNavigate('upload')}
            >
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-primary" />
                <div className="text-left">
                  <p className="font-medium">Upload New PYQ</p>
                  <p className="text-xs text-muted-foreground">
                    Analyze question papers
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4" />
            </Button>

            <Button
              variant="outline"
              className="w-full justify-between h-auto py-4"
              onClick={() => onNavigate('quiz')}
            >
              <div className="flex items-center gap-3">
                <Target className="h-5 w-5 text-chart-2" />
                <div className="text-left">
                  <p className="font-medium">Take a Quiz</p>
                  <p className="text-xs text-muted-foreground">
                    Test your knowledge
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4" />
            </Button>

            <Button
              variant="outline"
              className="w-full justify-between h-auto py-4"
              onClick={() => onNavigate('tutor')}
            >
              
            </Button>
          </CardContent>
        </Card>

        {/* Recommendations */}
        <Card className="border-border">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Recommended Next Steps</CardTitle>
            <CardDescription>Based on your progress</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {recommendations.length > 0 ? (
              recommendations.slice(0, 3).map((rec, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50"
                >
                  <div
                    className={`p-2 rounded-full ${
                      rec.priority === 'urgent'
                        ? 'bg-destructive/10'
                        : rec.priority === 'recommended'
                        ? 'bg-chart-2/10'
                        : 'bg-muted'
                    }`}
                  >
                    {rec.priority === 'urgent' ? (
                      <Target className="h-4 w-4 text-destructive" />
                    ) : (
                      <Lightbulb className="h-4 w-4 text-chart-2" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-foreground truncate">
                        {rec.topic}
                      </p>
                      <Badge
                        variant={
                          rec.priority === 'urgent'
                            ? 'destructive'
                            : rec.priority === 'recommended'
                            ? 'default'
                            : 'secondary'
                        }
                        className="text-xs"
                      >
                        {rec.priority}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {rec.reason}
                    </p>
                    <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {rec.estimatedTime}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>Upload PYQs and take quizzes to get personalized recommendations</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Documents */}
      {documents.length > 0 && (
        <Card className="border-border">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Recent Uploads</CardTitle>
                <CardDescription>Your analyzed question papers</CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={() => onNavigate('topics')}>
                View All
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {documents.slice(0, 3).map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-secondary/50"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium text-foreground">{doc.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {doc.topics.length} topics extracted
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={doc.status === 'completed' ? 'default' : 'secondary'}
                  >
                    {doc.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}



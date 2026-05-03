'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Trophy,
  Target,
  TrendingUp,
  TrendingDown,
  BookOpen,
  Clock,
  Award,
  Flame,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import type { UserProgress, QuizAttempt } from '@/lib/types';

interface ProgressViewProps {
  progress: UserProgress;
  attempts: QuizAttempt[];
}

export function ProgressView({ progress, attempts }: ProgressViewProps) {
  // Prepare chart data
  const recentAttempts = attempts.slice(-10).map((attempt, idx) => ({
    name: `Quiz ${idx + 1}`,
    score: Math.round(attempt.score),
    date: new Date(attempt.completedAt).toLocaleDateString(),
  }));

  const topicPerformance = Object.entries(progress.topicProgress)
    .map(([topic, data]) => ({
      topic: topic.length > 15 ? topic.substring(0, 15) + '...' : topic,
      fullTopic: topic,
      score: Math.round(data.averageScore),
      attempts: data.attempts,
    }))
    .sort((a, b) => b.attempts - a.attempts)
    .slice(0, 6);

  const stats = [
    {
      label: 'Total Quizzes',
      value: progress.totalQuizzes,
      icon: Target,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      label: 'Average Score',
      value: `${Math.round(progress.averageScore)}%`,
      icon: Trophy,
      color: 'text-chart-3',
      bgColor: 'bg-chart-3/10',
    },
    {
      label: 'Topics Studied',
      value: progress.topicsStudied.length,
      icon: BookOpen,
      color: 'text-chart-2',
      bgColor: 'bg-chart-2/10',
    },
    {
      label: 'Study Streak',
      value: `${progress.studyStreak} days`,
      icon: Flame,
      color: 'text-chart-4',
      bgColor: 'bg-chart-4/10',
    },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'hsl(var(--chart-2))';
    if (score >= 50) return 'hsl(var(--chart-3))';
    return 'hsl(var(--destructive))';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Progress</h1>
        <p className="text-muted-foreground mt-1">
          Track your learning journey and performance
        </p>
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
        {/* Score Trend */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-lg">Score Trend</CardTitle>
            <CardDescription>Your quiz performance over time</CardDescription>
          </CardHeader>
          <CardContent>
            {recentAttempts.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={recentAttempts}>
                  <defs>
                    <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    axisLine={{ stroke: 'hsl(var(--border))' }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    axisLine={{ stroke: 'hsl(var(--border))' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    labelStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    fill="url(#scoreGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <TrendingUp className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Take quizzes to see your progress</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Topic Performance */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-lg">Topic Performance</CardTitle>
            <CardDescription>Average score per topic</CardDescription>
          </CardHeader>
          <CardContent>
            {topicPerformance.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={topicPerformance} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    axisLine={{ stroke: 'hsl(var(--border))' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="topic"
                    width={100}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    axisLine={{ stroke: 'hsl(var(--border))' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number, name: string, props: { payload: { fullTopic: string } }) => [
                      `${value}%`,
                      props.payload.fullTopic,
                    ]}
                  />
                  <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                    {topicPerformance.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={getScoreColor(entry.score)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Complete quizzes to see topic performance</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Strong Topics */}
        <Card className="border-border">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              <CardTitle className="text-lg">Strong Topics</CardTitle>
            </div>
            <CardDescription>Topics where you score 70% or higher</CardDescription>
          </CardHeader>
          <CardContent>
            {progress.strongTopics.length > 0 ? (
              <div className="space-y-2">
                {progress.strongTopics.map((topic) => {
                  const data = progress.topicProgress[topic];
                  return (
                    <div
                      key={topic}
                      className="flex items-center justify-between p-3 rounded-lg bg-green-500/5 border border-green-500/20"
                    >
                      <div className="flex items-center gap-2">
                        <Award className="h-4 w-4 text-green-500" />
                        <span className="font-medium text-foreground">{topic}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="bg-green-500/10 text-green-600">
                          {Math.round(data?.averageScore || 0)}%
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {data?.attempts || 0} attempts
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Award className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>Score 70% or higher to add topics here</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Weak Topics */}
        <Card className="border-border">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-destructive" />
              <CardTitle className="text-lg">Topics to Improve</CardTitle>
            </div>
            <CardDescription>Topics where you score below 50%</CardDescription>
          </CardHeader>
          <CardContent>
            {progress.weakTopics.length > 0 ? (
              <div className="space-y-2">
                {progress.weakTopics.map((topic) => {
                  const data = progress.topicProgress[topic];
                  return (
                    <div
                      key={topic}
                      className="flex items-center justify-between p-3 rounded-lg bg-destructive/5 border border-destructive/20"
                    >
                      <div className="flex items-center gap-2">
                        <Target className="h-4 w-4 text-destructive" />
                        <span className="font-medium text-foreground">{topic}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="bg-destructive/10 text-destructive">
                          {Math.round(data?.averageScore || 0)}%
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {data?.attempts || 0} attempts
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Target className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>Great job! No weak topics identified</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      {attempts.length > 0 && (
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-lg">Recent Activity</CardTitle>
            <CardDescription>Your latest quiz attempts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {attempts.slice(-5).reverse().map((attempt, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-lg bg-secondary/50"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        attempt.score >= 70
                          ? 'bg-green-500/10'
                          : attempt.score >= 50
                          ? 'bg-chart-3/10'
                          : 'bg-destructive/10'
                      }`}
                    >
                      <Trophy
                        className={`h-5 w-5 ${
                          attempt.score >= 70
                            ? 'text-green-500'
                            : attempt.score >= 50
                            ? 'text-chart-3'
                            : 'text-destructive'
                        }`}
                      />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">
                        Quiz completed - {Math.round(attempt.score)}%
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {attempt.totalQuestions} questions • {Object.keys(attempt.topicScores).length} topics
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span className="text-sm">
                      {new Date(attempt.completedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

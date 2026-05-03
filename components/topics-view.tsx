'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  BookOpen,
  Search,
  Play,
  FileText,
  TrendingUp,
  ChevronRight,
  Filter,
} from 'lucide-react';
import type { Topic, PYQDocument, LearningResource } from '@/lib/types';
import { getResourcesForTopic } from '@/lib/sample-data';

interface TopicsViewProps {
  documents: PYQDocument[];
  onStartQuiz: (topics: string[]) => void;
  onOpenTutor: (topic: string) => void;
  onLearnTopic: (topic: string, mode: 'docs' | 'videos') => void;
}

export function TopicsView({
  documents,
  onStartQuiz,
  onOpenTutor,
  onLearnTopic,
}: TopicsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [learnMode, setLearnMode] = useState<'docs' | 'videos'>('docs');

  // Aggregate topics from all documents
  const allTopics = documents.reduce<Map<string, Topic>>((acc, doc) => {
    doc.topics.forEach((topic) => {
      if (acc.has(topic.name)) {
        const existing = acc.get(topic.name)!;
        acc.set(topic.name, {
          ...existing,
          frequency: existing.frequency + topic.frequency,
        });
      } else {
        acc.set(topic.name, { ...topic });
      }
    });
    return acc;
  }, new Map());

  const topics = Array.from(allTopics.values())
    .filter((topic) => {
      const matchesSearch = topic.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPriority = priorityFilter === 'all' || topic.priority === priorityFilter;
      return matchesSearch && matchesPriority;
    })
    .sort((a, b) => b.frequency - a.frequency);

  const highPriorityCount = topics.filter((t) => t.priority === 'high').length;
  const mediumPriorityCount = topics.filter((t) => t.priority === 'medium').length;
  const lowPriorityCount = topics.filter((t) => t.priority === 'low').length;

  const getPriorityStyles = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-destructive/10 text-destructive border-destructive/30';
      case 'medium':
        return 'bg-chart-3/10 text-chart-3 border-chart-3/30';
      case 'low':
        return 'bg-chart-2/10 text-chart-2 border-chart-2/30';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const resources = selectedTopic ? getResourcesForTopic(selectedTopic.name) : [];
  const filteredResources = resources.filter((r) =>
    learnMode === 'docs' ? r.type !== 'video' : r.type === 'video'
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Topics</h1>
          <p className="text-muted-foreground mt-1">
            Explore and learn from extracted topics
          </p>
        </div>
        {topics.length > 0 && (
          <Button onClick={() => onStartQuiz(topics.map((t) => t.name))}>
            <Play className="mr-2 h-4 w-4" />
            Quiz All Topics
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-border">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-destructive/10">
              <TrendingUp className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{highPriorityCount}</p>
              <p className="text-xs text-muted-foreground">High Priority</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-chart-3/10">
              <TrendingUp className="h-5 w-5 text-chart-3" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{mediumPriorityCount}</p>
              <p className="text-xs text-muted-foreground">Medium Priority</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-chart-2/10">
              <TrendingUp className="h-5 w-5 text-chart-2" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{lowPriorityCount}</p>
              <p className="text-xs text-muted-foreground">Low Priority</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Topics List */}
        <div className="lg:col-span-2 space-y-4">
          {/* Search and Filter */}
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-1">
              {(['all', 'high', 'medium', 'low'] as const).map((filter) => (
                <Button
                  key={filter}
                  variant={priorityFilter === filter ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setPriorityFilter(filter)}
                  className="capitalize"
                >
                  {filter === 'all' && <Filter className="h-4 w-4 mr-1" />}
                  {filter}
                </Button>
              ))}
            </div>
          </div>

          {/* Topics Grid */}
          {topics.length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-3">
              {topics.map((topic) => (
                <Card
                  key={topic.id}
                  className={`border-border cursor-pointer transition-all hover:shadow-md ${
                    selectedTopic?.id === topic.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setSelectedTopic(topic)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-5 w-5 text-primary" />
                        <h3 className="font-medium text-foreground">{topic.name}</h3>
                      </div>
                      <Badge
                        variant="outline"
                        className={`${getPriorityStyles(topic.priority)} text-xs`}
                      >
                        {topic.priority}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        Frequency: {topic.frequency}
                      </span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex flex-wrap gap-1 mt-3">
                      {topic.relatedConcepts.slice(0, 3).map((concept, idx) => (
                        <span
                          key={idx}
                          className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground"
                        >
                          {concept}
                        </span>
                      ))}
                      {topic.relatedConcepts.length > 3 && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                          +{topic.relatedConcepts.length - 3}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-border">
              <CardContent className="py-12 text-center">
                <BookOpen className="h-12 w-12 mx-auto mb-3 text-muted-foreground/30" />
                <p className="text-muted-foreground">
                  {documents.length === 0
                    ? 'No documents uploaded yet. Upload a PYQ to extract topics.'
                    : 'No topics match your search criteria.'}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Topic Details Panel */}
        <div className="space-y-4">
          <Card className="border-border sticky top-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                {selectedTopic ? selectedTopic.name : 'Topic Details'}
              </CardTitle>
              <CardDescription>
                {selectedTopic
                  ? 'Learning resources and actions'
                  : 'Select a topic to view details'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedTopic ? (
                <div className="space-y-4">
                  {/* Related Concepts */}
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-2">
                      Related Concepts
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {selectedTopic.relatedConcepts.map((concept, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {concept}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2">
                    <Button
                      className="w-full"
                      onClick={() => onOpenTutor(selectedTopic.name)}
                    >
                      <BookOpen className="mr-2 h-4 w-4" />
                      Ask AI Tutor
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => onStartQuiz([selectedTopic.name])}
                    >
                      <Play className="mr-2 h-4 w-4" />
                      Take Quiz
                    </Button>
                  </div>

                  {/* Learning Mode Toggle */}
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-2">
                      Learning Resources
                    </h4>
                    <div className="flex gap-2 mb-3">
                      <Button
                        size="sm"
                        variant={learnMode === 'docs' ? 'default' : 'outline'}
                        onClick={() => setLearnMode('docs')}
                      >
                        <FileText className="mr-1 h-4 w-4" />
                        Docs
                      </Button>
                      <Button
                        size="sm"
                        variant={learnMode === 'videos' ? 'default' : 'outline'}
                        onClick={() => setLearnMode('videos')}
                      >
                        <Play className="mr-1 h-4 w-4" />
                        Videos
                      </Button>
                    </div>

                    {/* Resources List */}
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {filteredResources.length > 0 ? (
                        filteredResources.map((resource) => (
                          <a
                            key={resource.id}
                            href={resource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
                          >
                            <p className="font-medium text-sm text-foreground line-clamp-1">
                              {resource.title}
                            </p>
                            <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                              {resource.description}
                            </p>
                            {resource.duration && (
                              <p className="text-xs text-primary mt-1">
                                Duration: {resource.duration}
                              </p>
                            )}
                          </a>
                        ))
                      ) : (
                        <p className="text-sm text-muted-foreground text-center py-4">
                          No {learnMode === 'docs' ? 'documentation' : 'video'} resources
                          available
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Click on a topic to see details</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

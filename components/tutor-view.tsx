'use client';

import { useState, useRef, useEffect } from 'react';
import { useChat } from '@ai-sdk/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import {
  Send,
  Bot,
  User,
  BookOpen,
  Sparkles,
  RefreshCw,
  ChevronDown,
} from 'lucide-react';
import type { Topic } from '@/lib/types';

interface TutorViewProps {
  topics: Topic[];
  initialTopic?: string;
}

export function TutorView({ topics, initialTopic }: TutorViewProps) {
  const [selectedTopic, setSelectedTopic] = useState(initialTopic || '');
  const [showTopicSelector, setShowTopicSelector] = useState(!initialTopic);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { messages, input, setInput, append, isLoading, setMessages } =
    useChat({
      api: '/api/chat',
      body: { topic: selectedTopic },
      initialMessages: selectedTopic
        ? [
            {
              id: 'welcome',
              role: 'assistant',
              content: `Hello! I'm your AI tutor for **${selectedTopic}**. I'm here to help you understand this topic better. Feel free to ask me anything!\n\nHere are some things you can ask:\n- Explain the basic concepts\n- Give me examples\n- What are the key points to remember?\n- How is this used in practice?`,
            },
          ]
        : [],
    });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const selectTopic = (topic: string) => {
    setSelectedTopic(topic);
    setShowTopicSelector(false);
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: `Hello! I'm your AI tutor for **${topic}**. I'm here to help you understand this topic better. Feel free to ask me anything!\n\nHere are some things you can ask:\n- Explain the basic concepts\n- Give me examples\n- What are the key points to remember?\n- How is this used in practice?`,
      },
    ]);
  };

  const suggestedQuestions = [
    `Explain ${selectedTopic || 'this topic'} in simple terms`,
    'What are the key concepts I should know?',
    'Can you give me a practical example?',
    'What are common mistakes to avoid?',
  ];

  // const handleSuggestedQuestion = (question: string) => {
  //   const fakeEvent = {
  //     preventDefault: () => {},
  //   } as React.FormEvent;
  //   handleInputChange({
  //     target: { value: question },
  //   } as React.ChangeEvent<HTMLInputElement>);
  //   setTimeout(() => handleSubmit(fakeEvent), 100);
  // };
  const handleSuggestedQuestion = (question: string) => {
  const fakeEvent = {
    preventDefault: () => {},
  } as React.FormEvent;

  const handleSuggestedQuestion = (question: string) => {
  setInput(question);

  setTimeout(() => {
    handleSubmit({
      preventDefault: () => {},
    } as React.FormEvent);
  }, 100);
};

  setTimeout(() => handleSubmit(fakeEvent), 100);
};
  return (
    <div className="space-y-6 h-full">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">AI Tutor</h1>
          <p className="text-muted-foreground mt-1">
            Get personalized explanations and help
          </p>
        </div>
        {selectedTopic && (
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="px-3 py-1">
              <BookOpen className="h-4 w-4 mr-1" />
              {selectedTopic}
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowTopicSelector(true)}
            >
              Change Topic
            </Button>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-4 gap-6 h-[calc(100vh-220px)]">
        {/* Topic Selector / Quick Topics */}
        <Card className="border-border lg:col-span-1 h-fit">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Topics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 max-h-96 overflow-y-auto">
            {topics.length > 0 ? (
              topics.map((topic) => (
                <button
                  key={topic.id}
                  onClick={() => selectTopic(topic.name)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    selectedTopic === topic.name
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-secondary text-foreground'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="truncate">{topic.name}</span>
                    <Badge
                      variant="secondary"
                      className={`text-xs ml-2 ${
                        selectedTopic === topic.name
                          ? 'bg-primary-foreground/20 text-primary-foreground'
                          : ''
                      }`}
                    >
                      {topic.priority}
                    </Badge>
                  </div>
                </button>
              ))
            ) : (
              <div className="text-center py-4 text-muted-foreground text-sm">
                <p>No topics available</p>
                <p className="mt-1">Upload a PYQ to get started</p>
              </div>
            )}

            {/* Manual Topic Input */}
            <div className="pt-3 border-t border-border mt-3">
              <p className="text-xs text-muted-foreground mb-2">Or enter a topic:</p>
              <div className="flex gap-2">
                <Input
                  placeholder="Any topic..."
                  value={selectedTopic}
                  onChange={(e) => {
                    if (e.target.value) {
                      setSelectedTopic(e.target.value);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && selectedTopic) {
                      selectTopic(selectedTopic);
                    }
                  }}
                  className="text-sm"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Chat Area */}
        <Card className="border-border lg:col-span-3 flex flex-col h-full">
          <CardContent className="flex-1 flex flex-col p-4 overflow-hidden">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
              {!selectedTopic && showTopicSelector ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <Sparkles className="h-12 w-12 text-primary mb-4" />
                  <h2 className="text-lg font-semibold text-foreground mb-2">
                    Welcome to AI Tutor
                  </h2>
                  <p className="text-muted-foreground mb-4 max-w-md">
                    Select a topic from the sidebar or enter any topic you want to learn
                    about. I&apos;ll explain concepts, answer questions, and help you study.
                  </p>
                  <ChevronDown className="h-6 w-6 text-muted-foreground animate-bounce" />
                </div>
              ) : (
                <>
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${
                        message.role === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {message.role === 'assistant' && (
                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                          <Bot className="h-4 w-4 text-primary-foreground" />
                        </div>
                      )}
                      <div
                        className={`max-w-[80%] rounded-lg px-4 py-3 ${
                          message.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-secondary text-foreground'
                        }`}
                      >
                        <div className="prose prose-sm dark:prose-invert max-w-none">
                          {(message.content || '').split('\n').map((line, i) => (
                            <p key={i} className="mb-1 last:mb-0">
                              {line.startsWith('**') && line.endsWith('**') ? (
                                <strong>{line.slice(2, -2)}</strong>
                              ) : line.startsWith('- ') ? (
                                <span className="flex items-start gap-2">
                                  <span className="text-primary">•</span>
                                  {line.slice(2)}
                                </span>
                              ) : (
                                line || '\u00A0'
                              )}
                            </p>
                          ))}
                        </div>
                      </div>
                      {message.role === 'user' && (
                        <div className="w-8 h-8 rounded-full bg-chart-2 flex items-center justify-center flex-shrink-0">
                          <User className="h-4 w-4 text-chart-2-foreground" />
                        </div>
                      )}
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                        <Bot className="h-4 w-4 text-primary-foreground" />
                      </div>
                      <div className="bg-secondary rounded-lg px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Spinner className="h-4 w-4" />
                          <span className="text-sm text-muted-foreground">
                            Thinking...
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Suggested Questions */}
            {selectedTopic && messages.length <= 1 && (
              <div className="mb-4">
                <p className="text-xs text-muted-foreground mb-2">Suggested questions:</p>
                <div className="flex flex-wrap gap-2">
                  {suggestedQuestions.map((question, idx) => (
                    <Button
                      key={idx}
                      variant="outline"
                      size="sm"
                      onClick={() => handleSuggestedQuestion(question)}
                      className="text-xs"
                    >
                      {question}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Form */}
            <form onSubmit={handleSubmit} className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  selectedTopic
                    ? `Ask about ${selectedTopic}...`
                    : 'Select a topic first...'
                }
                disabled={!selectedTopic || isLoading}
                className="flex-1"
              />
              <Button type="submit" disabled={!selectedTopic || isLoading || !input?.trim()}>
                {isLoading ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

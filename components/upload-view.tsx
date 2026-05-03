'use client';

import { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Spinner } from '@/components/ui/spinner';
import {
  Upload,
  FileText,
  X,
  CheckCircle,
  AlertCircle,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Cpu,
  Hash,
  Filter,
  Layers,
  BarChart3,
} from 'lucide-react';
import type { PYQDocument, Topic } from '@/lib/types';

interface NLPMetrics {
  totalTokens: number;
  uniqueTokens: number;
  tokensAfterStopwordRemoval: number;
  lemmatizedTokens: number;
  bigramsGenerated: number;
  trigramsGenerated: number;
  topTerms: { term: string; frequency: number }[];
  processingSteps: {
    step: string;
    description: string;
    result: string;
  }[];
}

interface UploadViewProps {
  onDocumentAnalyzed: (doc: PYQDocument) => void;
}

export function UploadView({ onDocumentAnalyzed }: UploadViewProps) {
  const [file, setFile] = useState<File | null>(null);
  const [textInput, setTextInput] = useState('');
  const [subject, setSubject] = useState('');
  const [year, setYear] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<{
    topics: Topic[];
    rawText: string;
    nlpMetrics?: NLPMetrics;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showNLPDetails, setShowNLPDetails] = useState(true);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      setFile(droppedFile);
      setError(null);
      setAnalysisResult(null);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
      setAnalysisResult(null);
    }
  };

  const analyzeContent = async () => {
    if (!file && !textInput.trim()) {
      setError('Please upload a file or paste text content');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const formData = new FormData();
      if (file) {
        formData.append('file', file);
      } else {
        formData.append('text', textInput);
      }

      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to analyze content');
      }

      const data = await response.json();
      setAnalysisResult({
        topics: data.topics,
        rawText: data.rawTextPreview,
        nlpMetrics: data.nlpMetrics,
      });
    } catch (err) {
      setError('Failed to analyze the document. Please try again.');
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const saveDocument = () => {
    if (!analysisResult) return;

    const doc: PYQDocument = {
      id: crypto.randomUUID(),
      name: file?.name || 'Text Input',
      uploadedAt: new Date(),
      subject: subject || 'General',
      year: year || undefined,
      topics: analysisResult.topics,
      status: 'completed',
      rawText: analysisResult.rawText,
    };

    onDocumentAnalyzed(doc);

    // Reset form
    setFile(null);
    setTextInput('');
    setSubject('');
    setYear('');
    setAnalysisResult(null);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'medium':
        return 'bg-chart-3/10 text-chart-3 border-chart-3/20';
      case 'low':
        return 'bg-chart-2/10 text-chart-2 border-chart-2/20';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getStepIcon = (step: string) => {
    if (step.includes('Cleaning')) return <FileText className="h-4 w-4" />;
    if (step.includes('Token')) return <Hash className="h-4 w-4" />;
    if (step.includes('Stopword')) return <Filter className="h-4 w-4" />;
    if (step.includes('Lemma')) return <Layers className="h-4 w-4" />;
    if (step.includes('N-gram')) return <Cpu className="h-4 w-4" />;
    if (step.includes('TF') || step.includes('Frequency')) return <BarChart3 className="h-4 w-4" />;
    return <Cpu className="h-4 w-4" />;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Upload PYQ</h1>
        <p className="text-muted-foreground mt-1">
          Upload question papers to extract important topics using NLP preprocessing
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upload Section */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="text-lg">Upload Document</CardTitle>
            <CardDescription>
              PDF, Image, or Text file of your question paper
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Drag & Drop Zone */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                isDragging
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              {file ? (
                <div className="flex items-center justify-center gap-3">
                  <FileText className="h-8 w-8 text-primary" />
                  <div className="text-left">
                    <p className="font-medium text-foreground">{file.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setFile(null)}
                    className="ml-2"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <>
                  <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                  <p className="text-sm text-muted-foreground mb-2">
                    Drag and drop your file here, or
                  </p>
                  <label>
                    <Input
                      type="file"
                      className="hidden"
                      accept=".pdf,.png,.jpg,.jpeg,.txt"
                      onChange={handleFileSelect}
                    />
                    <Button variant="outline" size="sm" asChild>
                      <span className="cursor-pointer">Browse Files</span>
                    </Button>
                  </label>
                  <p className="text-xs text-muted-foreground mt-2">
                    Supports PDF, PNG, JPG, TXT
                  </p>
                </>
              )}
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Or paste text</span>
              </div>
            </div>

            {/* Text Input */}
            <Textarea
              placeholder="Paste your question paper content here..."
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              className="min-h-32 resize-none"
              disabled={!!file}
            />

            {/* Metadata */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-1 block">
                  Subject
                </label>
                <Input
                  placeholder="e.g., Computer Science"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1 block">
                  Year (Optional)
                </label>
                <Input
                  placeholder="e.g., 2023"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}

            <Button
              className="w-full"
              onClick={analyzeContent}
              disabled={isAnalyzing || (!file && !textInput.trim())}
            >
              {isAnalyzing ? (
                <>
                  <Spinner className="mr-2 h-4 w-4" />
                  Running NLP Pipeline...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Analyze with NLP
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Results Section */}
        <div className="space-y-6">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg">Extracted Topics</CardTitle>
              <CardDescription>
                Topics identified using TF-IDF scoring
              </CardDescription>
            </CardHeader>
            <CardContent>
              {analysisResult ? (
                <div className="space-y-4">
                  {/* Priority Groups */}
                  {(['high', 'medium', 'low'] as const).map((priority) => {
                    const topics = analysisResult.topics.filter(
                      (t) => t.priority === priority
                    );
                    if (topics.length === 0) return null;

                    return (
                      <div key={priority}>
                        <h3 className="text-sm font-medium text-foreground mb-2 capitalize">
                          {priority} Priority Topics
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {topics.map((topic) => (
                            <Badge
                              key={topic.id}
                              variant="outline"
                              className={`${getPriorityColor(topic.priority)} px-3 py-1`}
                            >
                              {topic.name}
                              <span className="ml-1 opacity-70">
                                (TF-IDF: {topic.tfidfScore?.toFixed(1) || topic.frequency})
                              </span>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    );
                  })}

                  {/* Topic Details */}
                  <div className="pt-4 border-t border-border">
                    <h3 className="text-sm font-medium text-foreground mb-3">
                      Topic Details
                    </h3>
                    <div className="space-y-3 max-h-48 overflow-y-auto">
                      {analysisResult.topics.map((topic) => (
                        <div
                          key={topic.id}
                          className="p-3 rounded-lg bg-secondary/50"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-foreground">
                              {topic.name}
                            </span>
                            <div className="flex gap-2">
                              <Badge variant="secondary" className="text-xs">
                                Score: {topic.tfidfScore?.toFixed(1) || topic.frequency}
                              </Badge>
                              {topic.difficulty && (
                                <Badge variant="outline" className="text-xs">
                                  {topic.difficulty}
                                </Badge>
                              )}
                            </div>
                          </div>
                          {topic.matchedTerms && topic.matchedTerms.length > 0 && (
                            <div className="mb-2">
                              <span className="text-xs text-muted-foreground">Matched Terms: </span>
                              <span className="text-xs text-foreground">
                                {topic.matchedTerms.slice(0, 8).join(', ')}
                                {topic.matchedTerms.length > 8 && ` +${topic.matchedTerms.length - 8} more`}
                              </span>
                            </div>
                          )}
                          <div className="flex flex-wrap gap-1">
                            {topic.relatedConcepts.map((concept, idx) => (
                              <span
                                key={idx}
                                className="text-xs px-2 py-0.5 rounded bg-background text-muted-foreground"
                              >
                                {concept}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Button className="w-full" onClick={saveDocument}>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Save Analysis
                  </Button>
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>Upload a document to see extracted topics</p>
                  <p className="text-sm mt-1">
                    Topics will be scored using TF-IDF
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* NLP Processing Details */}
          {analysisResult?.nlpMetrics && (
            <Card className="border-border">
              <CardHeader className="pb-2">
                <button
                  onClick={() => setShowNLPDetails(!showNLPDetails)}
                  className="flex items-center justify-between w-full"
                >
                  <div>
                    <CardTitle className="text-lg text-left">NLP Processing Pipeline</CardTitle>
                    <CardDescription className="text-left">
                      Step-by-step preprocessing details
                    </CardDescription>
                  </div>
                  {showNLPDetails ? (
                    <ChevronUp className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                  )}
                </button>
              </CardHeader>
              {showNLPDetails && (
                <CardContent className="pt-2">
                  {/* Processing Stats */}
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 text-center">
                      <p className="text-2xl font-bold text-primary">
                        {analysisResult.nlpMetrics.totalTokens}
                      </p>
                      <p className="text-xs text-muted-foreground">Total Tokens</p>
                    </div>
                    <div className="p-3 rounded-lg bg-chart-2/5 border border-chart-2/20 text-center">
                      <p className="text-2xl font-bold text-chart-2">
                        {analysisResult.nlpMetrics.uniqueTokens}
                      </p>
                      <p className="text-xs text-muted-foreground">Unique Terms</p>
                    </div>
                    <div className="p-3 rounded-lg bg-chart-3/5 border border-chart-3/20 text-center">
                      <p className="text-2xl font-bold text-chart-3">
                        {analysisResult.nlpMetrics.bigramsGenerated}
                      </p>
                      <p className="text-xs text-muted-foreground">Bigrams</p>
                    </div>
                  </div>

                  {/* Processing Steps */}
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-foreground">Processing Steps</h4>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {analysisResult.nlpMetrics.processingSteps.map((step, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3 p-2 rounded-lg bg-secondary/30"
                        >
                          <div className="p-1.5 rounded bg-primary/10 text-primary mt-0.5">
                            {getStepIcon(step.step)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-medium text-foreground">
                                {idx + 1}. {step.step}
                              </p>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {step.description}
                            </p>
                            <p className="text-xs text-primary font-mono mt-1">
                              {step.result}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Top Terms */}
                  <div className="mt-4 pt-4 border-t border-border">
                    <h4 className="text-sm font-medium text-foreground mb-2">
                      Top Terms (by frequency)
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {analysisResult.nlpMetrics.topTerms.map((item, idx) => (
                        <Badge
                          key={idx}
                          variant="outline"
                          className="font-mono text-xs"
                        >
                          {item.term}: {item.frequency}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
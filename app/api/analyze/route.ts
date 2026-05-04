import { NextResponse } from 'next/server';
import type { Topic } from '@/lib/types';
import { processText } from '@/lib/nlp-processor';
import pdfParse from 'pdf-parse';

/**
 * Dynamic Topic Extraction (FIXED FILTERING)
 */

function extractTopicsFromProcessedData(
  processingResult: ReturnType<typeof processText>
): { topics: Topic[]; nlpMetrics: object } {

  const {
    termFrequency,
    processingSteps,
    tokens,
    filteredTokens,
    lemmatizedTokens,
    bigrams,
    trigrams
  } = processingResult;

  const topics: Topic[] = [];

  // ✅ NEW: unwanted words list
  const badWords = new Set([
    'page', 'roll', 'number', 'section', 'name',
    'print', 'cs', 'cs201', 'university', 'exam',
    'paper', 'attempt'
  ]);

  // ✅ NEW: topic validation
  const isValidTopic = (term: string) => {
    return (
      term.length > 2 &&
      !/\d/.test(term) &&              // remove numbers like cs201
      !badWords.has(term.toLowerCase())
    );
  };

  const sortedTerms = Object.entries(termFrequency)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 20); // slightly more to compensate filtering

  // ✅ FILTERED TERMS
  for (const [term, freq] of sortedTerms) {

    if (!isValidTopic(term)) continue; // 🚀 FIX

    let priority: 'high' | 'medium' | 'low' = 'low';
    if (freq >= 5) priority = 'high';
    else if (freq >= 3) priority = 'medium';

    topics.push({
      id: crypto.randomUUID(),
      name: term,
      priority,
      frequency: freq,
      difficulty: 'medium',
      relatedConcepts: [],
      matchedTerms: [term],
      tfidfScore: freq
    });
  }

  const safeJoin = (x: any) => {
    if (Array.isArray(x)) return x.join(' ');
    if (typeof x === 'string') return x;
    return '';
  };

  // ✅ NEW: phrase validation
  const isValidPhrase = (phrase: string) => {
    const lower = phrase.toLowerCase();
    return (
      phrase.length > 4 &&
      !/\d/.test(phrase) &&
      ![...badWords].some(w => lower.includes(w))
    );
  };

  const phraseTerms = [
    ...bigrams.slice(0, 5).map(safeJoin),
    ...trigrams.slice(0, 3).map(safeJoin)
  ].filter(p => p && isValidPhrase(p)); // 🚀 FIX

  phraseTerms.forEach((p) => {
    topics.push({
      id: crypto.randomUUID(),
      name: p,
      priority: 'medium',
      frequency: 2,
      difficulty: 'medium',
      relatedConcepts: [],
      matchedTerms: [p],
      tfidfScore: 2
    });
  });

  if (topics.length === 0) {
    topics.push({
      id: crypto.randomUUID(),
      name: 'General',
      priority: 'medium',
      frequency: 1,
      difficulty: 'medium',
      relatedConcepts: [],
    });
  }

  const nlpMetrics = {
    totalTokens: tokens.length,
    uniqueTokens: Object.keys(termFrequency).length,
    tokensAfterStopwordRemoval: filteredTokens.length,
    lemmatizedTokens: lemmatizedTokens.length,
    bigramsGenerated: bigrams.length,
    trigramsGenerated: trigrams.length,
    topTerms: sortedTerms.map(([term, freq]) => ({
      term,
      frequency: freq
    })),
    processingSteps,
  };

  return { topics, nlpMetrics };
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const text = formData.get('text') as string | null;

    let contentToAnalyze = '';

    // ✅ HANDLE FILE
    if (file) {

      if (file.type === 'text/plain') {
        contentToAnalyze = await file.text();
      }

      else if (file.type === 'application/pdf') {
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const pdfData = await pdfParse(buffer);
        contentToAnalyze = pdfData.text;
      }

      else {
        contentToAnalyze = await file.text();
      }
    }

    // ✅ HANDLE DIRECT TEXT
    else if (text) {
      contentToAnalyze = text;
    }

    else {
      return NextResponse.json(
        { error: 'No file or text provided' },
        { status: 400 }
      );
    }

    // ❗ SAFETY CHECK
    if (!contentToAnalyze || contentToAnalyze.trim().length < 20) {
      return NextResponse.json({
        error: 'Failed to extract meaningful text from document'
      }, { status: 400 });
    }

    // ✅ NLP Processing
    const processingResult = processText(contentToAnalyze);

    const { topics, nlpMetrics } =
      extractTopicsFromProcessedData(processingResult);

    return NextResponse.json({
      success: true,
      topics,
      nlpMetrics,
      preprocessingInfo: {
        originalLength: contentToAnalyze.length,
        cleanedLength: processingResult.cleanedText.length,
        tokenCount: processingResult.tokens.length,
        uniqueTerms: Object.keys(processingResult.termFrequency).length,
      },
      rawTextPreview: contentToAnalyze.substring(0, 500),
    });

  } catch (error) {
    console.error('Analysis error:', error);

    return NextResponse.json(
      { error: 'Failed to analyze document' },
      { status: 500 }
    );
  }
}

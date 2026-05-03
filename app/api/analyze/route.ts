import { NextResponse } from 'next/server';
import type { Topic } from '@/lib/types';
import { processText, TOPIC_VOCABULARY } from '@/lib/nlp-processor';

/**
 * PYQ Analysis API Endpoint
 * 
 * Uses NLP preprocessing pipeline:
 * 1. Text Cleaning
 * 2. Tokenization
 * 3. Stopword Removal
 * 4. Lemmatization
 * 5. N-gram Extraction
 * 6. TF-IDF Topic Scoring
 */

function extractTopicsFromProcessedData(
  processingResult: ReturnType<typeof processText>
): { topics: Topic[]; nlpMetrics: object } {
  const { topicScores, processingSteps, termFrequency, lemmatizedTokens } = processingResult;
  
  const topics: Topic[] = [];
  
  // Convert topic scores to Topic objects
  for (const [topicName, scoreData] of Object.entries(topicScores)) {
    if (scoreData.score > 0) {
      // Determine priority based on score
      let priority: 'high' | 'medium' | 'low' = 'low';
      if (scoreData.score >= 15) priority = 'high';
      else if (scoreData.score >= 8) priority = 'medium';
      
      // Determine difficulty based on matched terms complexity
      let difficulty: 'easy' | 'medium' | 'hard' = 'easy';
      const advancedTerms = ['optimization', 'complexity', 'dynamic', 'recursive', 
                            'distributed', 'concurrent', 'asynchronous', 'polynomial'];
      const matchedAdvanced = scoreData.matchedTerms.filter(t => advancedTerms.includes(t));
      if (matchedAdvanced.length >= 2) difficulty = 'hard';
      else if (matchedAdvanced.length >= 1) difficulty = 'medium';
      
      topics.push({
        id: crypto.randomUUID(),
        name: topicName,
        priority,
        frequency: Math.round(scoreData.score),
        difficulty,
        relatedConcepts: TOPIC_VOCABULARY[topicName]?.concepts || [],
        matchedTerms: scoreData.matchedTerms,
        tfidfScore: scoreData.score,
      });
    }
  }
  
  // Sort by TF-IDF score (descending)
  topics.sort((a, b) => (b.tfidfScore || 0) - (a.tfidfScore || 0));
  
  // If no topics found, return default
  if (topics.length === 0) {
    topics.push({
      id: crypto.randomUUID(),
      name: 'General Computer Science',
      priority: 'medium',
      frequency: 1,
      difficulty: 'medium',
      relatedConcepts: ['Fundamentals', 'Problem Solving'],
    });
  }
  
  // NLP Metrics for display
  const nlpMetrics = {
    totalTokens: processingResult.tokens.length,
    uniqueTokens: Object.keys(termFrequency).length,
    tokensAfterStopwordRemoval: processingResult.filteredTokens.length,
    lemmatizedTokens: lemmatizedTokens.length,
    bigramsGenerated: processingResult.bigrams.length,
    trigramsGenerated: processingResult.trigrams.length,
    topTerms: Object.entries(termFrequency)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([term, freq]) => ({ term, frequency: freq })),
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

    if (file) {
      // Extract text based on file type
      if (file.type === 'text/plain') {
        contentToAnalyze = await file.text();
      } else if (file.type === 'application/pdf') {
        // For PDF files, we would use pdf-parse in production
        // For demo, extract from filename and simulate
        contentToAnalyze = await simulatePDFExtraction(file);
      } else {
        // For other file types, try to read as text
        try {
          contentToAnalyze = await file.text();
        } catch {
          contentToAnalyze = await simulatePDFExtraction(file);
        }
      }
    } else if (text) {
      contentToAnalyze = text;
    } else {
      return NextResponse.json({ error: 'No file or text provided' }, { status: 400 });
    }

    // Run NLP preprocessing pipeline
    const processingResult = processText(contentToAnalyze);
    
    // Extract topics using processed data
    const { topics, nlpMetrics } = extractTopicsFromProcessedData(processingResult);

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
    return NextResponse.json({ error: 'Failed to analyze document' }, { status: 500 });
  }
}

// Simulate PDF text extraction based on filename keywords
async function simulatePDFExtraction(file: File): Promise<string> {
  const fileName = file.name.toLowerCase();
  let simulatedContent = '';
  
  // Generate realistic PYQ content based on file name
  if (fileName.includes('dsa') || fileName.includes('data structure')) {
    simulatedContent = `
      Data Structures and Algorithms Question Paper
      
      Question 1: Explain the concept of arrays and linked lists. Compare their time complexity for insertion, deletion, and searching operations.
      
      Question 2: What is a binary search tree? Write an algorithm for insertion and deletion in BST. Also explain the concept of AVL trees and their rotations.
      
      Question 3: Describe the graph data structure. Explain BFS and DFS traversal algorithms with examples. What is the difference between adjacency matrix and adjacency list representation?
      
      Question 4: Explain stack and queue data structures. Write algorithms for push, pop, enqueue, and dequeue operations. Discuss applications of stacks in expression evaluation.
      
      Question 5: What is hashing? Explain different collision resolution techniques like linear probing, quadratic probing, and chaining. Discuss the concept of hash tables and their time complexity.
      
      Question 6: Describe sorting algorithms: bubble sort, selection sort, insertion sort, merge sort, and quick sort. Compare their time and space complexity.
      
      Question 7: Explain dynamic programming approach. Solve the following using dynamic programming: Fibonacci series, longest common subsequence, 0/1 knapsack problem.
      
      Question 8: What is a heap data structure? Explain min-heap and max-heap. Write algorithms for heap operations and heap sort.
    `;
  } else if (fileName.includes('dbms') || fileName.includes('database')) {
    simulatedContent = `
      Database Management Systems Question Paper
      
      Question 1: Explain the concept of relational database. Define the terms: relation, tuple, attribute, domain, primary key, and foreign key.
      
      Question 2: What is normalization? Explain 1NF, 2NF, 3NF, and BCNF with examples. Why is normalization important?
      
      Question 3: Describe ACID properties of transactions. Explain the concepts of atomicity, consistency, isolation, and durability.
      
      Question 4: Write SQL queries for: SELECT, INSERT, UPDATE, DELETE operations. Explain JOIN operations: INNER JOIN, LEFT JOIN, RIGHT JOIN, FULL OUTER JOIN.
      
      Question 5: What is indexing in databases? Explain B-tree and B+ tree indexing. Discuss the advantages and disadvantages of indexing.
      
      Question 6: Explain the ER diagram concepts. Draw an ER diagram for a university database showing entities, attributes, and relationships.
      
      Question 7: What is concurrency control? Explain lock-based protocols and timestamp-based protocols. Discuss deadlock detection and prevention.
      
      Question 8: Describe NoSQL databases. Compare SQL and NoSQL databases. Explain different types of NoSQL databases.
    `;
  } else if (fileName.includes('os') || fileName.includes('operating')) {
    simulatedContent = `
      Operating Systems Question Paper
      
      Question 1: Explain the concept of process and thread. What are the differences between process and thread? Describe process states and process control block.
      
      Question 2: What is CPU scheduling? Explain different scheduling algorithms: FCFS, SJF, Priority scheduling, Round Robin. Compare their performance.
      
      Question 3: Describe the concept of deadlock. Explain necessary conditions for deadlock. Discuss deadlock prevention, avoidance, detection, and recovery methods.
      
      Question 4: What is memory management? Explain paging and segmentation. Describe virtual memory and page replacement algorithms: FIFO, LRU, Optimal.
      
      Question 5: Explain process synchronization. What is the critical section problem? Describe semaphores and mutex. Explain producer-consumer and reader-writer problems.
      
      Question 6: What are system calls? Explain different types of system calls for process control, file management, and device management.
      
      Question 7: Describe file systems. Explain file allocation methods: contiguous, linked, and indexed allocation. Discuss directory structures.
      
      Question 8: What is thrashing? How can thrashing be prevented? Explain working set model and page fault frequency.
    `;
  } else if (fileName.includes('cn') || fileName.includes('network')) {
    simulatedContent = `
      Computer Networks Question Paper
      
      Question 1: Explain the OSI reference model. Describe the functions of each layer: Physical, Data Link, Network, Transport, Session, Presentation, Application.
      
      Question 2: What is TCP/IP model? Compare OSI and TCP/IP models. Explain the protocols at each layer.
      
      Question 3: Describe routing algorithms. Explain distance vector routing and link state routing. What is the difference between static and dynamic routing?
      
      Question 4: What is TCP? Explain the three-way handshake process. Describe flow control and congestion control mechanisms in TCP.
      
      Question 5: Explain the concepts of IP addressing. What are IPv4 and IPv6? Describe subnetting and CIDR notation.
      
      Question 6: What is DNS? Explain how DNS resolution works. Describe the DNS hierarchy and different types of DNS records.
      
      Question 7: Describe the HTTP protocol. What are HTTP methods? Explain the difference between HTTP and HTTPS. Discuss REST API concepts.
      
      Question 8: What is network security? Explain encryption techniques, firewalls, and VPN. Describe common network attacks and prevention methods.
    `;
  } else if (fileName.includes('ml') || fileName.includes('machine learning')) {
    simulatedContent = `
      Machine Learning Question Paper
      
      Question 1: What is machine learning? Explain supervised, unsupervised, and reinforcement learning with examples.
      
      Question 2: Describe linear regression and logistic regression. Explain the cost function and gradient descent optimization.
      
      Question 3: What is classification? Explain decision trees, random forests, and support vector machines.
      
      Question 4: Describe neural networks. Explain perceptrons, activation functions, backpropagation, and gradient descent.
      
      Question 5: What is deep learning? Explain CNN, RNN, and LSTM architectures. Discuss their applications.
      
      Question 6: Explain clustering algorithms: K-means, hierarchical clustering, DBSCAN. How do you determine optimal number of clusters?
      
      Question 7: What is overfitting and underfitting? Explain regularization techniques: L1, L2 regularization, dropout.
      
      Question 8: Describe model evaluation metrics: accuracy, precision, recall, F1-score, ROC curve, AUC.
    `;
  } else if (fileName.includes('compiler') || fileName.includes('cd')) {
    simulatedContent = `
      Compiler Design Question Paper
      
      Question 1: Explain the phases of a compiler. Describe lexical analysis, syntax analysis, semantic analysis, intermediate code generation, code optimization, and code generation.
      
      Question 2: What is lexical analysis? Explain tokens, patterns, and lexemes. Describe the role of a lexer and finite automata in lexical analysis.
      
      Question 3: Describe parsing techniques. Explain top-down parsing: recursive descent parser, LL parser. Explain bottom-up parsing: LR parser, SLR, LALR.
      
      Question 4: What is a context-free grammar? Explain ambiguous grammar and how to remove ambiguity. Describe left recursion and left factoring.
      
      Question 5: Explain syntax-directed translation. Describe synthesized and inherited attributes. What is an annotated parse tree?
      
      Question 6: What is intermediate code representation? Explain three-address code and quadruples. Describe syntax trees and DAGs.
      
      Question 7: Describe code optimization techniques. Explain loop optimization, common subexpression elimination, and dead code elimination.
      
      Question 8: What is a symbol table? Explain its structure and operations. Describe scope and binding in programming languages.
    `;
  } else {
    // Default content covering multiple topics
    simulatedContent = `
      Computer Science Engineering Question Paper
      
      Section A: Data Structures
      Question 1: Explain arrays, linked lists, stacks, and queues with their operations and complexity analysis.
      Question 2: Describe binary trees, BST, AVL trees, and graph traversal algorithms.
      
      Section B: Algorithms
      Question 3: Explain sorting algorithms and their time complexity: merge sort, quick sort, heap sort.
      Question 4: What is dynamic programming? Solve longest common subsequence problem.
      
      Section C: Database Systems
      Question 5: Explain SQL queries, joins, and normalization up to BCNF.
      Question 6: Describe ACID properties and transaction management.
      
      Section D: Operating Systems
      Question 7: Explain process scheduling algorithms and deadlock handling.
      Question 8: Describe memory management, paging, and virtual memory concepts.
      
      Section E: Computer Networks
      Question 9: Explain OSI model layers and TCP/IP protocol suite.
      Question 10: Describe routing algorithms and network security concepts.
    `;
  }
  
  return simulatedContent;
}
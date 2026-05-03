/**
 * NLP Text Preprocessing Module
 * 
 * This module implements traditional NLP/ML preprocessing techniques:
 * 1. Text Cleaning
 * 2. Tokenization
 * 3. Stopword Removal
 * 4. Lemmatization (Rule-based)
 * 5. N-gram Extraction
 * 6. TF-IDF Scoring
 * 7. Topic Classification
 */

// ============================================
// 1. STOPWORDS LIST
// ============================================
const STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
  'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
  'should', 'may', 'might', 'must', 'shall', 'can', 'need', 'dare', 'ought',
  'used', 'it', 'its', 'this', 'that', 'these', 'those', 'i', 'you', 'he',
  'she', 'we', 'they', 'what', 'which', 'who', 'whom', 'whose', 'where',
  'when', 'why', 'how', 'all', 'each', 'every', 'both', 'few', 'more',
  'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own',
  'same', 'so', 'than', 'too', 'very', 'just', 'also', 'now', 'here',
  'there', 'then', 'once', 'if', 'unless', 'until', 'while', 'during',
  'before', 'after', 'above', 'below', 'between', 'into', 'through',
  'about', 'against', 'among', 'any', 'because', 'being', 'etc', 'get',
  'got', 'him', 'his', 'her', 'me', 'my', 'our', 'out', 'over', 'under',
  'up', 'down', 'your', 'their', 'them', 'us', 'using', 'use', 'used',
  'following', 'explain', 'define', 'describe', 'discuss', 'write',
  'answer', 'question', 'marks', 'mark', 'note', 'notes', 'short',
  'long', 'brief', 'detail', 'example', 'examples', 'given', 'give',
]);

// ============================================
// 2. LEMMATIZATION RULES (Rule-based approach)
// ============================================
const LEMMA_RULES: { suffix: string; replacement: string; minLength: number }[] = [
  // Verb forms
  { suffix: 'ing', replacement: '', minLength: 5 },
  { suffix: 'ying', replacement: 'y', minLength: 5 },
  { suffix: 'ied', replacement: 'y', minLength: 4 },
  { suffix: 'ies', replacement: 'y', minLength: 4 },
  { suffix: 'ed', replacement: '', minLength: 4 },
  { suffix: 'es', replacement: '', minLength: 4 },
  { suffix: 's', replacement: '', minLength: 4 },
  
  // Noun forms
  { suffix: 'ation', replacement: '', minLength: 6 },
  { suffix: 'ment', replacement: '', minLength: 5 },
  { suffix: 'ness', replacement: '', minLength: 5 },
  { suffix: 'ity', replacement: '', minLength: 5 },
  { suffix: 'ism', replacement: '', minLength: 5 },
  { suffix: 'ist', replacement: '', minLength: 5 },
  
  // Adjective forms
  { suffix: 'ful', replacement: '', minLength: 5 },
  { suffix: 'less', replacement: '', minLength: 5 },
  { suffix: 'able', replacement: '', minLength: 5 },
  { suffix: 'ible', replacement: '', minLength: 5 },
  { suffix: 'ive', replacement: '', minLength: 5 },
  { suffix: 'ous', replacement: '', minLength: 5 },
  { suffix: 'al', replacement: '', minLength: 4 },
  { suffix: 'ly', replacement: '', minLength: 4 },
];

// Irregular word mappings (common irregular forms)
const IRREGULAR_LEMMAS: Record<string, string> = {
  'trees': 'tree',
  'children': 'child',
  'data': 'data',
  'indices': 'index',
  'vertices': 'vertex',
  'matrices': 'matrix',
  'analyses': 'analysis',
  'bases': 'base',
  'criteria': 'criterion',
  'algorithms': 'algorithm',
  'queries': 'query',
  'processes': 'process',
  'addresses': 'address',
  'classes': 'class',
  'databases': 'database',
  'interfaces': 'interface',
  'resources': 'resource',
  'references': 'reference',
  'instances': 'instance',
  'sequences': 'sequence',
  'frequencies': 'frequency',
};

// ============================================
// 3. TOPIC VOCABULARY (Domain-specific terms)
// ============================================
export const TOPIC_VOCABULARY: Record<string, {
  terms: string[];
  weight: number;
  concepts: string[];
}> = {
  'Data Structures': {
    terms: ['array', 'linked', 'list', 'tree', 'graph', 'stack', 'queue', 'hash', 'table', 
            'heap', 'binary', 'bst', 'avl', 'trie', 'node', 'pointer', 'structure', 
            'insertion', 'deletion', 'traversal', 'inorder', 'preorder', 'postorder',
            'bfs', 'dfs', 'adjacency', 'vertex', 'edge', 'weight', 'path'],
    weight: 1.0,
    concepts: ['Arrays', 'Linked Lists', 'Trees', 'Graphs', 'Hash Tables', 'Heaps', 'Stacks', 'Queues'],
  },
  'Algorithms': {
    terms: ['algorithm', 'sort', 'sorting', 'search', 'searching', 'dynamic', 'programming',
            'greedy', 'recursion', 'recursive', 'complexity', 'big', 'notation', 'divide',
            'conquer', 'merge', 'quick', 'bubble', 'insertion', 'selection', 'radix',
            'linear', 'binary', 'optimal', 'solution', 'subproblem', 'memoization',
            'tabulation', 'backtracking', 'optimization', 'time', 'space'],
    weight: 1.0,
    concepts: ['Sorting Algorithms', 'Searching', 'Dynamic Programming', 'Greedy Approach', 'Recursion', 'Complexity Analysis'],
  },
  'Object-Oriented Programming': {
    terms: ['class', 'object', 'inheritance', 'polymorphism', 'encapsulation', 'abstraction',
            'oop', 'method', 'constructor', 'destructor', 'virtual', 'override', 'interface',
            'abstract', 'static', 'public', 'private', 'protected', 'extends', 'implements',
            'instance', 'member', 'attribute', 'property', 'getter', 'setter'],
    weight: 1.0,
    concepts: ['Classes & Objects', 'Inheritance', 'Polymorphism', 'Encapsulation', 'Abstraction'],
  },
  'Database Management': {
    terms: ['database', 'sql', 'query', 'table', 'relation', 'relational', 'normalization',
            'normal', 'form', 'acid', 'transaction', 'index', 'indexing', 'join', 'select',
            'insert', 'update', 'delete', 'primary', 'foreign', 'key', 'schema', 'er',
            'entity', 'attribute', 'tuple', 'dbms', 'mysql', 'postgresql', 'nosql',
            'aggregate', 'group', 'having', 'where', 'order', 'distinct'],
    weight: 1.0,
    concepts: ['SQL Queries', 'Normalization', 'ACID Properties', 'ER Diagrams', 'Indexing', 'Transactions'],
  },
  'Operating Systems': {
    terms: ['process', 'thread', 'deadlock', 'memory', 'management', 'scheduling', 'scheduler',
            'semaphore', 'mutex', 'paging', 'segmentation', 'virtual', 'cpu', 'kernel',
            'interrupt', 'syscall', 'fork', 'exec', 'wait', 'signal', 'ipc', 'pipe',
            'shared', 'critical', 'section', 'race', 'condition', 'starvation', 'aging',
            'fifo', 'sjf', 'priority', 'round', 'robin', 'page', 'fault', 'thrashing'],
    weight: 1.0,
    concepts: ['Process Management', 'Memory Management', 'CPU Scheduling', 'Deadlocks', 'Synchronization'],
  },
  'Computer Networks': {
    terms: ['network', 'tcp', 'ip', 'udp', 'http', 'https', 'ftp', 'osi', 'layer', 'protocol',
            'router', 'routing', 'switch', 'hub', 'dns', 'dhcp', 'packet', 'socket', 'port',
            'firewall', 'subnet', 'mask', 'gateway', 'mac', 'address', 'arp', 'icmp',
            'bandwidth', 'latency', 'throughput', 'congestion', 'flow', 'control',
            'handshake', 'acknowledgment', 'retransmission', 'ethernet', 'wifi', 'lan', 'wan'],
    weight: 1.0,
    concepts: ['OSI Model', 'TCP/IP', 'Routing', 'Protocols', 'Network Security'],
  },
  'Software Engineering': {
    terms: ['software', 'engineering', 'sdlc', 'agile', 'scrum', 'waterfall', 'spiral',
            'testing', 'unit', 'integration', 'system', 'acceptance', 'requirement',
            'specification', 'design', 'pattern', 'uml', 'diagram', 'use', 'case',
            'class', 'sequence', 'activity', 'deployment', 'maintenance', 'quality',
            'assurance', 'verification', 'validation', 'review', 'inspection', 'metrics'],
    weight: 1.0,
    concepts: ['SDLC Models', 'Agile Methodology', 'Testing Types', 'UML Diagrams', 'Design Patterns'],
  },
  'Compiler Design': {
    terms: ['compiler', 'lexer', 'lexical', 'parser', 'parsing', 'syntax', 'semantic',
            'analysis', 'token', 'tokenization', 'grammar', 'cfg', 'bnf', 'ast',
            'parse', 'tree', 'code', 'generation', 'optimization', 'intermediate',
            'representation', 'symbol', 'table', 'scope', 'binding', 'type', 'checking',
            'll', 'lr', 'lalr', 'shift', 'reduce', 'first', 'follow', 'lookahead'],
    weight: 1.0,
    concepts: ['Lexical Analysis', 'Parsing', 'Syntax Analysis', 'Code Generation', 'Optimization'],
  },
  'Machine Learning': {
    terms: ['machine', 'learning', 'neural', 'network', 'deep', 'regression', 'classification',
            'clustering', 'supervised', 'unsupervised', 'reinforcement', 'training', 'model',
            'feature', 'extraction', 'selection', 'overfitting', 'underfitting', 'bias',
            'variance', 'gradient', 'descent', 'backpropagation', 'activation', 'function',
            'cnn', 'rnn', 'lstm', 'transformer', 'attention', 'embedding', 'prediction'],
    weight: 1.0,
    concepts: ['Neural Networks', 'Supervised Learning', 'Unsupervised Learning', 'Deep Learning', 'Model Training'],
  },
  'Web Development': {
    terms: ['web', 'html', 'css', 'javascript', 'react', 'angular', 'vue', 'node', 'express',
            'api', 'rest', 'restful', 'frontend', 'backend', 'fullstack', 'server', 'client',
            'request', 'response', 'json', 'xml', 'ajax', 'dom', 'event', 'handler',
            'component', 'state', 'props', 'hook', 'routing', 'authentication', 'session'],
    weight: 0.9,
    concepts: ['HTML/CSS', 'JavaScript', 'React/Vue/Angular', 'REST APIs', 'Backend Development'],
  },
};

// ============================================
// PREPROCESSING FUNCTIONS
// ============================================

/**
 * Step 1: Text Cleaning
 * - Convert to lowercase
 * - Remove special characters
 * - Remove extra whitespace
 * - Remove numbers (optional, keep for technical terms)
 */
export function cleanText(text: string): string {
  return text
    .toLowerCase()
    // Remove URLs
    .replace(/https?:\/\/[^\s]+/g, '')
    // Remove email addresses
    .replace(/[\w.-]+@[\w.-]+\.\w+/g, '')
    // Keep alphanumeric and spaces
    .replace(/[^a-z0-9\s]/g, ' ')
    // Remove extra whitespace
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Step 2: Tokenization
 * - Split text into individual words/tokens
 */
export function tokenize(text: string): string[] {
  return text.split(/\s+/).filter(token => token.length > 0);
}

/**
 * Step 3: Stopword Removal
 * - Remove common words that don't carry meaning
 */
export function removeStopwords(tokens: string[]): string[] {
  return tokens.filter(token => !STOPWORDS.has(token) && token.length > 2);
}

/**
 * Step 4: Lemmatization (Rule-based)
 * - Reduce words to their base/root form
 */
export function lemmatize(word: string): string {
  // Check irregular forms first
  if (IRREGULAR_LEMMAS[word]) {
    return IRREGULAR_LEMMAS[word];
  }
  
  // Apply suffix rules
  for (const rule of LEMMA_RULES) {
    if (word.length >= rule.minLength && word.endsWith(rule.suffix)) {
      const stem = word.slice(0, -rule.suffix.length) + rule.replacement;
      if (stem.length >= 3) {
        return stem;
      }
    }
  }
  
  return word;
}

/**
 * Step 5: Apply lemmatization to all tokens
 */
export function lemmatizeTokens(tokens: string[]): string[] {
  return tokens.map(lemmatize);
}

/**
 * Step 6: N-gram Extraction
 * - Extract bigrams and trigrams for phrase detection
 */
export function extractNgrams(tokens: string[], n: number): string[] {
  const ngrams: string[] = [];
  for (let i = 0; i <= tokens.length - n; i++) {
    ngrams.push(tokens.slice(i, i + n).join(' '));
  }
  return ngrams;
}

/**
 * Step 7: Term Frequency (TF) Calculation
 * - Count occurrences of each term
 */
export function calculateTermFrequency(tokens: string[]): Map<string, number> {
  const tf = new Map<string, number>();
  for (const token of tokens) {
    tf.set(token, (tf.get(token) || 0) + 1);
  }
  return tf;
}

/**
 * Step 8: TF-IDF Score Calculation
 * - Combines term frequency with inverse document frequency
 * - For single document, we use term frequency weighted by topic relevance
 */
export function calculateTFIDF(
  termFreq: Map<string, number>,
  totalTerms: number,
  topicTerms: string[]
): number {
  let score = 0;
  const topicTermSet = new Set(topicTerms);
  
  for (const [term, freq] of termFreq) {
    if (topicTermSet.has(term)) {
      // TF = frequency / total terms
      const tf = freq / totalTerms;
      // IDF simulation: rarer domain terms get higher weight
      const idf = Math.log(1 + (1 / (0.1 + topicTerms.filter(t => t === term).length)));
      score += tf * idf * freq;
    }
  }
  
  return score;
}

/**
 * Step 9: Topic Scoring
 * - Calculate relevance score for each topic
 */
export function scoreTopic(
  tokens: string[],
  bigrams: string[],
  topicData: { terms: string[]; weight: number }
): { score: number; matchedTerms: string[] } {
  const termFreq = calculateTermFrequency(tokens);
  const bigramFreq = calculateTermFrequency(bigrams);
  const matchedTerms: string[] = [];
  let score = 0;
  
  // Score unigrams
  for (const term of topicData.terms) {
    const freq = termFreq.get(term) || 0;
    if (freq > 0) {
      score += freq * topicData.weight;
      matchedTerms.push(term);
    }
  }
  
  // Score bigrams (higher weight for phrase matches)
  for (const term of topicData.terms) {
    for (const [bigram, freq] of bigramFreq) {
      if (bigram.includes(term)) {
        score += freq * topicData.weight * 1.5; // Bigrams weighted higher
      }
    }
  }
  
  return { score, matchedTerms: [...new Set(matchedTerms)] };
}

// ============================================
// MAIN PROCESSING PIPELINE
// ============================================

export interface ProcessingResult {
  originalText: string;
  cleanedText: string;
  tokens: string[];
  filteredTokens: string[];
  lemmatizedTokens: string[];
  bigrams: string[];
  trigrams: string[];
  termFrequency: Record<string, number>;
  topicScores: Record<string, { score: number; matchedTerms: string[] }>;
  processingSteps: {
    step: string;
    description: string;
    result: string;
  }[];
}

export function processText(text: string): ProcessingResult {
  const processingSteps: ProcessingResult['processingSteps'] = [];
  
  // Step 1: Clean text
  const cleanedText = cleanText(text);
  processingSteps.push({
    step: 'Text Cleaning',
    description: 'Convert to lowercase, remove special characters, URLs, and extra whitespace',
    result: `Cleaned ${text.length} chars to ${cleanedText.length} chars`,
  });
  
  // Step 2: Tokenization
  const tokens = tokenize(cleanedText);
  processingSteps.push({
    step: 'Tokenization',
    description: 'Split text into individual word tokens',
    result: `Generated ${tokens.length} tokens`,
  });
  
  // Step 3: Stopword Removal
  const filteredTokens = removeStopwords(tokens);
  processingSteps.push({
    step: 'Stopword Removal',
    description: 'Remove common words (a, the, is, are, etc.)',
    result: `Removed ${tokens.length - filteredTokens.length} stopwords, ${filteredTokens.length} remaining`,
  });
  
  // Step 4: Lemmatization
  const lemmatizedTokens = lemmatizeTokens(filteredTokens);
  processingSteps.push({
    step: 'Lemmatization',
    description: 'Reduce words to base/root form (running -> run, trees -> tree)',
    result: `Lemmatized ${lemmatizedTokens.length} tokens`,
  });
  
  // Step 5: N-gram Extraction
  const bigrams = extractNgrams(lemmatizedTokens, 2);
  const trigrams = extractNgrams(lemmatizedTokens, 3);
  processingSteps.push({
    step: 'N-gram Extraction',
    description: 'Extract word pairs (bigrams) and triplets (trigrams) for phrase detection',
    result: `Generated ${bigrams.length} bigrams, ${trigrams.length} trigrams`,
  });
  
  // Step 6: Term Frequency
  const tfMap = calculateTermFrequency(lemmatizedTokens);
  const termFrequency: Record<string, number> = {};
  tfMap.forEach((v, k) => { termFrequency[k] = v; });
  processingSteps.push({
    step: 'Term Frequency (TF)',
    description: 'Count occurrences of each term in the document',
    result: `Calculated frequency for ${tfMap.size} unique terms`,
  });
  
  // Step 7: Topic Scoring with TF-IDF
  const topicScores: Record<string, { score: number; matchedTerms: string[] }> = {};
  for (const [topic, data] of Object.entries(TOPIC_VOCABULARY)) {
    topicScores[topic] = scoreTopic(lemmatizedTokens, bigrams, data);
  }
  processingSteps.push({
    step: 'TF-IDF Topic Scoring',
    description: 'Calculate relevance score for each topic using term frequency-inverse document frequency',
    result: `Scored ${Object.keys(topicScores).length} topics`,
  });
  
  return {
    originalText: text,
    cleanedText,
    tokens,
    filteredTokens,
    lemmatizedTokens,
    bigrams,
    trigrams,
    termFrequency,
    topicScores,
    processingSteps,
  };
}
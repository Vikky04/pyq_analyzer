// Sample data for demonstration
import type { Topic, LearningResource } from './types';

export const sampleTopics: Topic[] = [
  {
    id: '1',
    name: 'Data Structures',
    priority: 'high',
    frequency: 45,
    relatedConcepts: ['Arrays', 'Linked Lists', 'Trees', 'Graphs', 'Hash Tables'],
  },
  {
    id: '2',
    name: 'Algorithms',
    priority: 'high',
    frequency: 42,
    relatedConcepts: ['Sorting', 'Searching', 'Dynamic Programming', 'Greedy'],
  },
  {
    id: '3',
    name: 'Object-Oriented Programming',
    priority: 'high',
    frequency: 38,
    relatedConcepts: ['Inheritance', 'Polymorphism', 'Encapsulation', 'Abstraction'],
  },
  {
    id: '4',
    name: 'Database Management',
    priority: 'medium',
    frequency: 28,
    relatedConcepts: ['SQL', 'Normalization', 'ACID Properties', 'Indexing'],
  },
  {
    id: '5',
    name: 'Operating Systems',
    priority: 'medium',
    frequency: 25,
    relatedConcepts: ['Process Management', 'Memory Management', 'File Systems', 'Deadlocks'],
  },
  {
    id: '6',
    name: 'Computer Networks',
    priority: 'medium',
    frequency: 22,
    relatedConcepts: ['OSI Model', 'TCP/IP', 'HTTP', 'DNS'],
  },
  {
    id: '7',
    name: 'Software Engineering',
    priority: 'low',
    frequency: 15,
    relatedConcepts: ['SDLC', 'Agile', 'Testing', 'Design Patterns'],
  },
  {
    id: '8',
    name: 'Compiler Design',
    priority: 'low',
    frequency: 12,
    relatedConcepts: ['Lexical Analysis', 'Parsing', 'Code Generation'],
  },
];

export const sampleResources: Record<string, LearningResource[]> = {
  'Data Structures': [
    {
      id: 'ds-1',
      title: 'Introduction to Data Structures',
      type: 'article',
      url: 'https://www.geeksforgeeks.org/data-structures/',
      topic: 'Data Structures',
      description: 'Comprehensive guide covering all fundamental data structures with examples.',
    },
    {
      id: 'ds-2',
      title: 'Data Structures Full Course',
      type: 'video',
      url: 'https://www.youtube.com/watch?v=RBSGKlAvoiM',
      topic: 'Data Structures',
      description: 'Complete course covering arrays, linked lists, trees, graphs, and more.',
      duration: '8 hours',
    },
    {
      id: 'ds-3',
      title: 'Visualizing Data Structures',
      type: 'documentation',
      url: 'https://visualgo.net/en',
      topic: 'Data Structures',
      description: 'Interactive visualizations for learning data structures and algorithms.',
    },
  ],
  'Algorithms': [
    {
      id: 'algo-1',
      title: 'Introduction to Algorithms',
      type: 'article',
      url: 'https://www.geeksforgeeks.org/fundamentals-of-algorithms/',
      topic: 'Algorithms',
      description: 'Learn about sorting, searching, and optimization algorithms.',
    },
    {
      id: 'algo-2',
      title: 'Algorithms Course by Abdul Bari',
      type: 'video',
      url: 'https://www.youtube.com/watch?v=0IAPZzGSbME',
      topic: 'Algorithms',
      description: 'In-depth explanations of algorithms with visual demonstrations.',
      duration: '10 hours',
    },
  ],
  'Object-Oriented Programming': [
    {
      id: 'oop-1',
      title: 'OOP Concepts Explained',
      type: 'article',
      url: 'https://www.geeksforgeeks.org/object-oriented-programming-oops-concept-in-java/',
      topic: 'Object-Oriented Programming',
      description: 'Master the four pillars of OOP with practical examples.',
    },
    {
      id: 'oop-2',
      title: 'OOP in Python',
      type: 'video',
      url: 'https://www.youtube.com/watch?v=Ej_02ICOIgs',
      topic: 'Object-Oriented Programming',
      description: 'Complete OOP tutorial using Python with real-world examples.',
      duration: '2 hours',
    },
  ],
  'Database Management': [
    {
      id: 'db-1',
      title: 'Database Design Tutorial',
      type: 'article',
      url: 'https://www.geeksforgeeks.org/dbms/',
      topic: 'Database Management',
      description: 'Learn database concepts from basics to advanced.',
    },
    {
      id: 'db-2',
      title: 'SQL Complete Course',
      type: 'video',
      url: 'https://www.youtube.com/watch?v=HXV3zeQKqGY',
      topic: 'Database Management',
      description: 'Master SQL queries and database management.',
      duration: '4 hours',
    },
  ],
  'Operating Systems': [
    {
      id: 'os-1',
      title: 'Operating System Concepts',
      type: 'article',
      url: 'https://www.geeksforgeeks.org/operating-systems/',
      topic: 'Operating Systems',
      description: 'Comprehensive guide to OS concepts and principles.',
    },
    {
      id: 'os-2',
      title: 'OS Course by Neso Academy',
      type: 'video',
      url: 'https://www.youtube.com/watch?v=vBURTt97EkA',
      topic: 'Operating Systems',
      description: 'Complete operating systems course with detailed explanations.',
      duration: '6 hours',
    },
  ],
  'Computer Networks': [
    {
      id: 'cn-1',
      title: 'Computer Networks Tutorial',
      type: 'article',
      url: 'https://www.geeksforgeeks.org/computer-network-tutorials/',
      topic: 'Computer Networks',
      description: 'Learn networking concepts from OSI model to protocols.',
    },
    {
      id: 'cn-2',
      title: 'Networking Fundamentals',
      type: 'video',
      url: 'https://www.youtube.com/watch?v=qiQR5rTSshw',
      topic: 'Computer Networks',
      description: 'Complete networking course for beginners.',
      duration: '5 hours',
    },
  ],
};

export function getResourcesForTopic(topicName: string): LearningResource[] {
  // Try exact match first
  if (sampleResources[topicName]) {
    return sampleResources[topicName];
  }
  
  // Try partial match
  const key = Object.keys(sampleResources).find(k => 
    k.toLowerCase().includes(topicName.toLowerCase()) ||
    topicName.toLowerCase().includes(k.toLowerCase())
  );
  
  return key ? sampleResources[key] : [];
}

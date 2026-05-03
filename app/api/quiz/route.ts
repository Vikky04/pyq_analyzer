import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import type { QuizQuestion } from '@/lib/types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL,
});

export async function POST(request: Request) {
  try {
    const { topics, count = 5, type = 'mixed' } = await request.json();

    if (!topics || !Array.isArray(topics) || topics.length === 0) {
      return NextResponse.json({ error: 'Topics are required' }, { status: 400 });
    }

    const prompt = `
Generate ${count} exam-level questions.

Topics: ${topics.join(', ')}

Rules:
- Type: ${type}
- Use ONLY: "mcq" or "short_answer"
- Mix difficulty: easy, medium, hard
- MCQ must have EXACTLY 4 options
- Include correctAnswer
- Include explanation
- Include topic
- Include difficulty

IMPORTANT:
Return ONLY valid JSON array.
No extra text.

Format:
[
  {
    "id": "q1",
    "question": "string",
    "type": "mcq",
    "options": ["A","B","C","D"],
    "correctAnswer": "string",
    "explanation": "string",
    "topic": "string",
    "difficulty": "easy"
  }
]
`;

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'You generate structured academic quizzes in strict JSON.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.8,
    });

    let text = completion.choices[0].message.content || '[]';

    // clean markdown
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();

    // extract JSON safely
    const start = text.indexOf('[');
    const end = text.lastIndexOf(']');

    if (start === -1 || end === -1) {
      throw new Error('Invalid AI format');
    }

    const jsonString = text.slice(start, end + 1);

    let parsed: any[] = [];

    try {
      parsed = JSON.parse(jsonString);
    } catch (err) {
      console.error('JSON parse failed:', jsonString);
      return NextResponse.json(
        { error: 'Invalid AI response format' },
        { status: 500 }
      );
    }

    const questions: QuizQuestion[] = parsed.map((q, i) => ({
      id: q.id || `q-${i}`,
      question: q.question || 'Question missing',
      type: q.type === 'mcq' ? 'mcq' : 'short_answer',
      options:
        q.type === 'mcq'
          ? (q.options?.length === 4 ? q.options : ['A', 'B', 'C', 'D'])
          : undefined,
      correctAnswer: q.correctAnswer || '',
      explanation: q.explanation || 'No explanation provided',
      topic: q.topic || topics[0],
      difficulty:
        q.difficulty === 'easy' || q.difficulty === 'medium' || q.difficulty === 'hard'
          ? q.difficulty
          : 'medium',
    }));

    return NextResponse.json({
      success: true,
      questions,
      totalAvailable: questions.length,
    });

  } catch (error) {
    console.error('Quiz generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate quiz' },
      { status: 500 }
    );
  }
}
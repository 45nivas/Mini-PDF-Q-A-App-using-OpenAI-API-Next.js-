import { NextRequest, NextResponse } from 'next/server';
import { OpenAI } from 'openai';

interface VectorDocument {
  id: string;
  content: string;
  embedding: number[];
}

// Extend global to include our vector store
declare global {
  var vectorStore: VectorDocument[] | undefined;
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Function to calculate cosine similarity
function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error('Vectors must have the same length');
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  if (normA === 0 || normB === 0) {
    return 0;
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export async function POST(request: NextRequest) {
  try {
    const { question } = await request.json();

    if (!question || question.trim().length === 0) {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 });
    }

    // Check if we have any documents
    const vectorStore: VectorDocument[] = global.vectorStore || [];
    
    if (vectorStore.length === 0) {
      return NextResponse.json({ 
        error: 'No documents found. Please upload a PDF first.' 
      }, { status: 400 });
    }

    // Generate embedding for the question
    const questionEmbeddingResponse = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: question,
    });

    const questionEmbedding = questionEmbeddingResponse.data[0].embedding;

    // Find most similar chunks
    const similarities = vectorStore.map(doc => ({
      ...doc,
      similarity: cosineSimilarity(questionEmbedding, doc.embedding)
    }));

    // Sort by similarity and take top 3 chunks
    const topChunks = similarities
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 3);

    // Combine relevant chunks as context
    const context = topChunks.map(chunk => chunk.content).join('\n\n');

    // Generate answer using OpenAI
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that answers questions based on the provided context. If you cannot answer the question based on the context, say so clearly.'
        },
        {
          role: 'user',
          content: `Context:\n${context}\n\nQuestion: ${question}\n\nAnswer based on the context above:`
        }
      ],
      max_tokens: 500,
      temperature: 0.7,
    });

    const answer = completion.choices[0].message.content;

    return NextResponse.json({
      answer,
      relevantChunks: topChunks.length,
      topSimilarity: topChunks[0]?.similarity || 0
    });

  } catch (error) {
    console.error('Ask error:', error);
    return NextResponse.json(
      { error: 'Failed to process question' },
      { status: 500 }
    );
  }
}

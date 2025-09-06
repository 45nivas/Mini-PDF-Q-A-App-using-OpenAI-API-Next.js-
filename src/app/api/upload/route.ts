import { NextRequest, NextResponse } from 'next/server';
import pdf from 'pdf-parse';
import { OpenAI } from 'openai';
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';

// Simple in-memory vector store
interface VectorDocument {
  id: string;
  content: string;
  embedding: number[];
}

// Extend global to include our vector store
declare global {
  var vectorStore: VectorDocument[] | undefined;
}

// Global in-memory store (in production, use a proper database)
global.vectorStore = global.vectorStore || [];

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    if (file.type !== 'application/pdf') {
      return NextResponse.json({ error: 'Only PDF files are allowed' }, { status: 400 });
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Parse PDF
    const pdfData = await pdf(buffer);
    const text = pdfData.text;

    if (!text || text.trim().length === 0) {
      return NextResponse.json({ error: 'No text found in PDF' }, { status: 400 });
    }

    // Split text into chunks
    const textSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });

    const chunks = await textSplitter.splitText(text);

    // Generate embeddings for each chunk
    const documents: VectorDocument[] = [];
    
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      
      const embeddingResponse = await openai.embeddings.create({
        model: 'text-embedding-3-small',
        input: chunk,
      });

      const embedding = embeddingResponse.data[0].embedding;

      documents.push({
        id: `${Date.now()}-${i}`,
        content: chunk,
        embedding: embedding,
      });
    }

    // Clear previous documents and store new ones
    global.vectorStore = documents;

    return NextResponse.json({ 
      message: 'PDF processed successfully',
      chunksProcessed: chunks.length 
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to process PDF' },
      { status: 500 }
    );
  }
}

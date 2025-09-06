# PDF Q&A App

A Next.js 14 application that allows users to upload PDF files and ask questions about their content using AI-powered embeddings and retrieval.

## Features

- 📄 **PDF Upload**: Upload and process PDF files
- 🤖 **AI-Powered Q&A**: Ask questions about PDF content using OpenAI GPT-4o-mini
- 🔍 **Semantic Search**: Uses text embeddings for accurate content retrieval
- 💾 **Vector Storage**: In-memory vector store for document chunks
- 🎨 **Modern UI**: Clean, responsive interface with TailwindCSS

## Technology Stack

- **Frontend**: Next.js 14, React, TypeScript, TailwindCSS
- **Backend**: Next.js API Routes
- **AI**: OpenAI GPT-4o-mini, text-embedding-3-small
- **PDF Processing**: pdf-parse
- **Text Processing**: LangChain RecursiveCharacterTextSplitter
- **Vector Storage**: In-memory store (can be extended to Pinecone)

## Prerequisites

- Node.js 18+ 
- OpenAI API key

## Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd pdf-qa-app
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env.local` file in the root directory:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   
   # Optional Pinecone configuration (currently using in-memory store)
   PINECONE_API_KEY=your_pinecone_api_key_here
   PINECONE_INDEX_NAME=pdf-qa-index
   PINECONE_ENVIRONMENT=your_pinecone_environment_here
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## How It Works

### Upload Process (`/api/upload`)
1. User uploads a PDF file
2. PDF is parsed and text is extracted using `pdf-parse`
3. Text is split into chunks using LangChain's `RecursiveCharacterTextSplitter`
4. Each chunk is converted to embeddings using OpenAI's `text-embedding-3-small`
5. Embeddings are stored in an in-memory vector store

### Question Answering (`/api/ask`)
1. User submits a question
2. Question is converted to an embedding
3. System finds the most similar document chunks using cosine similarity
4. Top 3 relevant chunks are passed to OpenAI GPT-4o-mini as context
5. AI generates an answer based on the provided context

## Usage

1. **Upload a PDF**: Click "Upload & Process PDF" and select your PDF file
2. **Wait for processing**: The system will extract text and create embeddings
3. **Ask questions**: Type your question in the text area and click "Ask Question"
4. **Get answers**: The AI will provide answers based on the PDF content

## API Endpoints

### POST `/api/upload`
- **Purpose**: Upload and process PDF files
- **Input**: FormData with PDF file
- **Output**: Success message with chunk count

### POST `/api/ask`
- **Purpose**: Answer questions about uploaded PDF
- **Input**: JSON with question string
- **Output**: AI-generated answer with relevance metrics

## File Structure

```
src/
├── app/
│   ├── api/
│   │   ├── upload/
│   │   │   └── route.ts     # PDF upload and processing
│   │   └── ask/
│   │       └── route.ts     # Question answering endpoint
│   ├── page.tsx             # Main UI component
│   ├── layout.tsx           # App layout
│   └── globals.css          # Global styles
└── types/                   # TypeScript type definitions
```

## Configuration

### Environment Variables
- `OPENAI_API_KEY`: Required for AI functionality
- `PINECONE_*`: Optional for Pinecone vector storage (currently using in-memory)

### Customization Options
- **Chunk size**: Modify `chunkSize` in RecursiveCharacterTextSplitter (default: 1000)
- **Chunk overlap**: Adjust `chunkOverlap` for better context continuity (default: 200)
- **Similarity threshold**: Customize number of chunks used for context (default: top 3)
- **AI model**: Change OpenAI model in API routes (currently: gpt-4o-mini)

## Development

### Running Tests
```bash
npm test
```

### Building for Production
```bash
npm run build
npm start
```

### Code Quality
```bash
npm run lint
```

## Limitations

- **Storage**: Currently uses in-memory storage (resets on server restart)
- **File size**: Large PDFs may take longer to process
- **Concurrent users**: In-memory store is shared across all users
- **Context limit**: Uses top 3 chunks for answering (may miss relevant info)

## Future Enhancements

- [ ] Persistent vector storage with Pinecone
- [ ] User authentication and document management
- [ ] Support for multiple file formats
- [ ] Advanced search and filtering
- [ ] Chat history and conversation memory
- [ ] Document summarization
- [ ] Batch processing for multiple files

## Troubleshooting

### Common Issues

1. **"No documents found" error**:
   - Ensure you've uploaded a PDF first
   - Check that the PDF contains extractable text

2. **API key errors**:
   - Verify your OpenAI API key is correct in `.env.local`
   - Ensure you have sufficient API credits

3. **Upload failures**:
   - Check file size (large PDFs may timeout)
   - Ensure the file is a valid PDF format

### Error Codes
- `400`: Bad request (missing file, invalid format, etc.)
- `500`: Server error (API issues, processing failures)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

---

**Note**: Remember to add your OpenAI API key to `.env.local` before running the application!

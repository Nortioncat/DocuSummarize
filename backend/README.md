# DocuSummarize Backend (Flask API)

This is the Python/Flask backend for the DocuSummarize web application. It processes PDF files, extracts text, and uses Hugging Face models (BART/DistilBART) to generate page-level summaries and an overall document gist.

## Prerequisites

- Python 3.8+
- (Optional but Recommended) A machine with enough memory and preferably a GPU to run the Hugging Face transformer models efficiently.

## Setup Instructions

1. **Navigate to the backend folder**
   ```bash
   cd backend
   ```

2. **Create and activate a virtual environment**
   - Windows:
     ```bash
     python -m venv venv
     venv\Scripts\activate
     ```
   - macOS / Linux:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the server**
   ```bash
   python run.py
   ```
   The server will start on `http://127.0.0.1:5000`.

*Note: The first time you summarize a document, the Hugging Face `transformers` library will automatically download the summarization model weights (approx. ~1.2 GB). This may take several minutes depending on your internet connection.*

## Testing

To run the automated test suite (which mocks the slow summarization pipeline):
```bash
pytest tests/
```

## Documentation

See [api-documentation.md](./api-documentation.md) for details on the REST API endpoints.

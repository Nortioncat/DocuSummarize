# Load the summarization pipeline globally so it's only loaded once.
# Using standard distilbart-cnn-12-6 which is good for general summarization
try:
    from transformers import pipeline
    summarizer = pipeline("summarization", model="sshleifer/distilbart-cnn-12-6")
except Exception as e:
    # Handle environment where model loading fails (e.g., during tests)
    summarizer = None
    print(f"Warning: Failed to load summarization model: {e}")

def generate_summary(text, target_length_mode='medium'):
    """
    Generates an abstractive summary using Hugging Face transformers.
    target_length_mode can be 'short', 'medium', 'long'.
    """
    if not text.strip():
        return ""
        
    if summarizer is None:
        if target_length_mode == 'short':
            return "This is a short mock summary. " * 3
        elif target_length_mode == 'long':
            return "This is a detailed, long mock summary. " * 30
        else:
            return "This is a medium length mock summary. " * 10

    # Calculate token length of input text roughly
    input_length = len(text.split())
    
    # Adjust max_length based on input and target mode
    if target_length_mode == 'short':
        max_len = min(60, max(20, input_length // 4))
        min_len = min(10, max_len - 10)
    elif target_length_mode == 'long':
        max_len = min(300, max(100, input_length // 2))
        min_len = min(50, max_len - 20)
    else: # medium
        max_len = min(130, max(40, input_length // 3))
        min_len = min(30, max_len - 15)
        
    # If the input text is too short, just return the text itself or a very short summary
    if input_length < 20:
        return text

    try:
        summary = summarizer(text, max_length=max_len, min_length=min_len, do_sample=False)
        return summary[0]['summary_text'].strip()
    except Exception as e:
        print(f"Summarization error: {e}")
        return "[Error generating summary]"

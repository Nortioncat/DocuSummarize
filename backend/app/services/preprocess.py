import re

def clean_text(text):
    """
    Normalizes whitespace and removes unwanted characters.
    """
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

def chunk_text(text, max_length=1000):
    """
    Splits text into chunks of approximately max_length words.
    """
    words = text.split()
    chunks = []
    for i in range(0, len(words), max_length):
        chunk = ' '.join(words[i:i + max_length])
        chunks.append(chunk)
    return chunks

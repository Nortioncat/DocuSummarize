import fitz  # PyMuPDF

def extract_text_from_pdf(filepath):
    """
    Extracts text from a PDF file page by page.
    Returns a list of dictionaries with page_number and text.
    """
    pages = []
    try:
        doc = fitz.open(filepath)
        for page_num in range(len(doc)):
            page = doc.load_page(page_num)
            text = page.get_text("text").strip()
            pages.append({
                "page_number": page_num + 1,
                "text": text
            })
        doc.close()
    except Exception as e:
        raise Exception(f"Failed to read PDF: {str(e)}")
        
    return pages

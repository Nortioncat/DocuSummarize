import threading
from datetime import datetime
from app.models.database import db, Document, Page, Summary, Job
from app.services.pdf_reader import extract_text_from_pdf
from app.services.preprocess import clean_text, chunk_text
from app.services.summarizer import generate_summary
import os

def process_document(app, job_id, document_id, filepath, target_length):
    """
    Background task to process the PDF:
    1. Extract text page by page.
    2. Chunk and summarize.
    3. Aggregate overall gist.
    """
    with app.app_context():
        job = Job.query.get(job_id)
        doc = Document.query.get(document_id)
        
        try:
            # 1. Extraction
            job.current_step = "Extracting text"
            job.progress = 10.0
            db.session.commit()
            
            pages_data = extract_text_from_pdf(filepath)
            doc.page_count = len(pages_data)
            db.session.commit()
            
            # Save pages
            db_pages = []
            for p in pages_data:
                page_record = Page(document_id=doc.id, page_number=p['page_number'], text=clean_text(p['text']))
                db.session.add(page_record)
                db_pages.append(page_record)
            db.session.commit()
            
            # 2. Page Summarization
            job.current_step = "Generating page summaries"
            job.progress = 30.0
            db.session.commit()
            
            all_page_summaries = []
            total_pages = len(db_pages)
            
            for i, p in enumerate(db_pages):
                # Chunk text if it's too long
                chunks = chunk_text(p.text, max_length=600)
                chunk_summaries = []
                
                for chunk in chunks:
                    c_sum = generate_summary(chunk, target_length)
                    chunk_summaries.append(c_sum)
                
                # Combine chunk summaries into page summary
                page_summary_text = " ".join(chunk_summaries)
                
                summary_record = Summary(
                    document_id=doc.id,
                    page_from=p.page_number,
                    page_to=p.page_number,
                    summary_type="PAGE",
                    content=page_summary_text
                )
                db.session.add(summary_record)
                all_page_summaries.append(page_summary_text)
                
                # Update progress
                job.progress = 30.0 + (50.0 * (i + 1) / total_pages)
                db.session.commit()
                
            # 3. Overall Document Gist
            job.current_step = "Generating overall gist"
            job.progress = 80.0
            db.session.commit()
            
            # Summarize the page summaries to get the gist
            combined_page_summaries = " ".join(all_page_summaries)
            gist_chunks = chunk_text(combined_page_summaries, max_length=600)
            gist_summaries = [generate_summary(c, target_length) for c in gist_chunks]
            
            final_gist = " ".join(gist_summaries)
            # If the gist is still too long, summarize it one more time
            if len(final_gist.split()) > 400:
                final_gist = generate_summary(final_gist, target_length)
                
            gist_record = Summary(
                document_id=doc.id,
                summary_type="DOCUMENT",
                content=final_gist
            )
            db.session.add(gist_record)
            
            # Finalize
            job.current_step = "Completed"
            job.progress = 100.0
            job.status = "completed"
            job.completed_at = datetime.utcnow()
            doc.status = "completed"
            db.session.commit()
            
        except Exception as e:
            job.status = "failed"
            job.error_message = str(e)
            doc.status = "error"
            db.session.commit()
        finally:
            # Clean up the file
            if os.path.exists(filepath):
                try:
                    os.remove(filepath)
                except:
                    pass

def start_processing_job(app, document, filepath, target_length):
    job = Job(document_id=document.id, status="in_progress", current_step="Initializing")
    db.session.add(job)
    db.session.commit()
    
    # Run in background thread
    thread = threading.Thread(
        target=process_document,
        args=(app, job.id, document.id, filepath, target_length)
    )
    thread.daemon = True
    thread.start()
    
    return job.id

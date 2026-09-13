# API Documentation

Base URL: `http://localhost:5000/api`

---

### 1. Upload and Summarize PDF
- **Endpoint:** `/documents`
- **Method:** `POST`
- **Description:** Uploads a PDF document and starts an asynchronous summarization job.
- **Content-Type:** `multipart/form-data`
- **Form Data:**
  - `pdf` (File, required): The text-readable PDF file.
  - `length_mode` (String, optional): The desired summary length. Options: `short`, `medium`, `long`. Defaults to `medium`.
- **Success Response (201 Created):**
  ```json
  {
    "document_id": 1,
    "job_id": 1,
    "status": "processing"
  }
  ```

### 2. Check Job Status
- **Endpoint:** `/jobs/<job_id>`
- **Method:** `GET`
- **Description:** Poll this endpoint to check the progress of the summarization task.
- **Success Response (200 OK):**
  ```json
  {
    "status": "in_progress",
    "progress": 45.5,
    "current_step": "Generating page summaries",
    "error": null
  }
  ```
  *(Status can be: `pending`, `in_progress`, `completed`, `failed`)*

### 3. Get Document Results
- **Endpoint:** `/documents/<doc_id>/summary`
- **Method:** `GET`
- **Description:** Retrieves the final generated overall gist and page-by-page summaries. Will return an error if the document status is not yet `completed`.
- **Success Response (200 OK):**
  ```json
  {
    "document_id": 1,
    "status": "completed",
    "page_count": 3,
    "overall_summary": "The main point of this document is...",
    "page_summaries": [
      {
        "page": 1,
        "summary": "This page introduces the topic."
      },
      {
        "page": 2,
        "summary": "This page details the methodology."
      }
    ]
  }
  ```

### 4. Delete Document
- **Endpoint:** `/documents/<doc_id>`
- **Method:** `DELETE`
- **Description:** Deletes a document's metadata, job history, and all generated summaries from the database.
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "status": "deleted"
  }
  ```

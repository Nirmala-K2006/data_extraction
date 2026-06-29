# 📄 Document Content Extraction and Retrieval System

## Project Overview

The Document Content Extraction and Retrieval System is a web application developed using Flask that allows users to upload PDF documents and automatically extracts structured information from them.

The application extracts:
- Images
- Tables
- Text

The extracted contents are stored separately and can be viewed directly from the web interface. Users can also ask questions related to the uploaded document, and the system retrieves relevant answers by searching the extracted content using keyword-based retrieval (without using any Large Language Model).

---

## Features

- Upload PDF documents
- Extract images from PDF
- Extract tables from PDF
- Convert extracted tables into HTML
- Extract text and save it as PDF
- Display extracted content in the webpage
- Delete uploaded and extracted files
- Keyword-based Question Answering
- No LLM or AI model used
- Simple and lightweight Flask application

---

## Technologies Used

### Frontend
- HTML
- CSS

### Backend
- Python
- Flask

### Libraries
- pdfplumber
- PyMuPDF (fitz)
- FPDF
- Pandas

---


```
##  Workflow

```
Upload PDF
      ↓
Store Uploaded File
      ↓
Extract Images
      ↓
Extract Tables
      ↓
Extract Text
      ↓
Store Extracted Content
      ↓
Display on Webpage
      ↓
Ask Question
      ↓
Keyword Search
      ↓
Return Relevant Answer
```

---

## Algorithms Used

- PDF Parsing
- Table Structure Detection
- Image Extraction
- Keyword Matching
- Information Retrieval

---

## Libraries Used

 Library - Purpose 
--------------------
 Flask - Web Framework 
 pdfplumber - Text and Table Extraction 
 PyMuPDF - Image Extraction 
 FPDF - Text PDF Generation 
 Pandas - Table Processing 

---

##  Future Enhancements

- Support DOCX, PPTX and Excel files
- OCR for scanned PDF documents
- Semantic document search
- Advanced question answering
- User authentication
- Database integration
- Cloud storage support
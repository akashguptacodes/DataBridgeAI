'use client';

import { useState, useEffect } from 'react';
import { apiFetch, apiFetchFormData } from '@/lib/api';

type Document = {
  id: string;
  name: string;
  cloudinaryUrl: string;
  createdAt: string;
};

export default function DocumentsPage() {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState(true);

  const fetchDocuments = async () => {
    setIsLoadingDocs(true);
    try {
      const res = await apiFetch('/documents');
      if (!res.ok) throw new Error('Failed to fetch documents');
      const data = await res.json();

      // Extract from the updated Node API format
      setDocuments(data.documents || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingDocs(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setUploadStatus(null);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}? This will remove it from the AI's knowledge base and Cloudinary.`)) return;

    try {
      const res = await apiFetch(`/documents/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete document');
      }
      fetchDocuments();
    } catch (err: any) {
      alert(err.message || 'Failed to delete');
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setUploadStatus(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await apiFetchFormData('/documents/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || data.details || 'Upload failed');
      }

      setUploadStatus({ type: 'success', message: `Successfully uploaded ${file.name}` });
      setFile(null);
      // Reset input element
      const fileInput = document.getElementById('file-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

      // Refresh documents
      fetchDocuments();
    } catch (err: any) {
      setUploadStatus({ type: 'error', message: err.message || 'An error occurred during upload.' });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-transparent p-8">
      <div className="max-w-3xl mx-auto w-full space-y-8">

        <header className="bg-card rounded-xl shadow-sm border border-border p-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Document Management</h1>
            <p className="text-muted-foreground text-sm mt-1">Upload files to the Enterprise Knowledge Base</p>
          </div>
        </header>

        {/* Upload Section */}
        <section className="bg-card rounded-xl shadow-sm border border-border p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Upload Document</h2>

          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <label
                htmlFor="file-upload"
                className="flex items-center justify-center w-full px-4 py-6 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors bg-background/50"
              >
                <div className="text-center">
                  <svg className="mx-auto h-12 w-12 text-muted-foreground" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <p className="mt-1 text-sm text-foreground">
                    {file ? <span className="font-semibold text-blue-600 dark:text-blue-400">{file.name}</span> : <span>Click to select a file</span>}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Supported: PDF, DOCX, TXT (Max 10MB)</p>
                </div>
                <input id="file-upload" type="file" accept=".pdf,.docx,.txt" className="sr-only" onChange={handleFileChange} />
              </label>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              onClick={handleUpload}
              disabled={!file || isUploading}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-medium rounded-lg shadow-sm transition-colors flex items-center space-x-2"
            >
              {isUploading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Processing & Uploading...</span>
                </>
              ) : (
                <span>Upload to RAG</span>
              )}
            </button>
          </div>

          {uploadStatus && (
            <div className={`mt-4 p-4 rounded-lg flex items-start space-x-3 ${uploadStatus.type === 'success' ? 'bg-green-500/10 text-green-700 dark:text-green-400 border border-green-200/50' : 'bg-red-500/10 text-red-700 dark:text-red-400 border border-red-200/50'}`}>
              <div className="flex-1 text-sm font-medium">{uploadStatus.message}</div>
            </div>
          )}
        </section>

        {/* Documents List */}
        <section className="bg-card rounded-xl shadow-sm border border-border p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4 flex justify-between items-center">
            <span>Available Documents</span>
            <button onClick={fetchDocuments} className="text-sm text-blue-600 hover:text-blue-800 flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </button>
          </h2>

          {isLoadingDocs ? (
            <div className="py-8 text-center text-muted-foreground">Loading documents...</div>
          ) : documents.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground border-2 border-dashed border-border rounded-lg bg-background/50">
              No documents found. Upload one to get started.
            </div>
          ) : (
            <ul className="divide-y divide-border border-t border-border">
              {documents.map((doc) => (
                <li key={doc.id} className="py-4 flex items-center justify-between">
                  <div className="flex items-center">
                    <svg className="h-6 w-6 text-muted-foreground mr-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    <div>
                      <span className="text-foreground font-medium block">{doc.name}</span>
                      <span className="text-xs text-muted-foreground">{new Date(doc.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <a 
                      href={doc.cloudinaryUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium px-3 py-1 bg-blue-50 dark:bg-blue-900/30 rounded-lg transition-colors"
                    >
                      View
                    </a>
                    <button 
                      onClick={() => handleDelete(doc.id, doc.name)}
                      className="text-sm text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 font-medium px-3 py-1 bg-red-50 dark:bg-red-900/30 rounded-lg transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

      </div>
    </div>
  );
}

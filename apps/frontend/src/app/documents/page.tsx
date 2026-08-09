'use client';

import { useState, useEffect } from 'react';

type DocumentResponse = {
  documents: string[];
};

export default function DocumentsPage() {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [documents, setDocuments] = useState<string[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState(true);
  
  const fetchDocuments = async () => {
    setIsLoadingDocs(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      // In a real app we'd use apiClient which injects auth headers.
      // For this demo, we'll pass x-tenant-slug manually for the backend to resolve.
      const res = await fetch(`${apiUrl}/documents`, {
        headers: {
          'x-tenant-slug': 'acme'
        }
      });
      if (!res.ok) throw new Error('Failed to fetch documents');
      const data = await res.json();
      
      // Ensure we extract the documents array correctly
      if (data && Array.isArray(data.documents)) {
        setDocuments(data.documents);
      } else if (data && data.result && Array.isArray(data.result.documents)) {
        setDocuments(data.result.documents);
      } else {
        setDocuments([]);
      }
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

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setUploadStatus(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      const res = await fetch(`${apiUrl}/documents/upload`, {
        method: 'POST',
        headers: {
          'x-tenant-slug': 'acme'
        },
        body: formData, // fetch sets the correct multipart boundary automatically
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
    <div className="flex flex-col min-h-screen bg-gray-50 text-gray-900 p-8">
      <div className="max-w-3xl mx-auto w-full space-y-8">
        
        <header className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Document Management</h1>
            <p className="text-gray-500 text-sm mt-1">Upload files to the Enterprise Knowledge Base</p>
          </div>
        </header>

        {/* Upload Section */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Upload Document</h2>
          
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <label 
                htmlFor="file-upload" 
                className="flex items-center justify-center w-full px-4 py-6 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
              >
                <div className="text-center">
                  <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <p className="mt-1 text-sm text-gray-600">
                    {file ? <span className="font-semibold text-blue-600">{file.name}</span> : <span>Click to select a file</span>}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Supported: PDF, DOCX, TXT (Max 10MB)</p>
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
            <div className={`mt-4 p-4 rounded-lg flex items-start space-x-3 ${uploadStatus.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
              <div className="flex-1 text-sm font-medium">{uploadStatus.message}</div>
            </div>
          )}
        </section>

        {/* Documents List */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex justify-between items-center">
            <span>Available Documents</span>
            <button onClick={fetchDocuments} className="text-sm text-blue-600 hover:text-blue-800 flex items-center">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
               </svg>
               Refresh
            </button>
          </h2>
          
          {isLoadingDocs ? (
            <div className="py-8 text-center text-gray-500">Loading documents...</div>
          ) : documents.length === 0 ? (
            <div className="py-8 text-center text-gray-500 border-2 border-dashed border-gray-200 rounded-lg">
              No documents found. Upload one to get started.
            </div>
          ) : (
            <ul className="divide-y divide-gray-200 border-t border-gray-200">
              {documents.map((doc, idx) => (
                <li key={idx} className="py-4 flex items-center justify-between">
                  <div className="flex items-center">
                    <svg className="h-6 w-6 text-gray-400 mr-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    <span className="text-gray-800 font-medium">{doc}</span>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Ingested
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

      </div>
    </div>
  );
}

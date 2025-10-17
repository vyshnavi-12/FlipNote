import React, { useState, useEffect, useRef } from "react";
import { Search, Plus, Upload, X, Eye, Trash2 } from "lucide-react";
import Header from "./Header";
import PDFViewer from "./PDFViewer";

// Main Dashboard Component
const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showPDFViewer, setShowPDFViewer] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [selectedPDF, setSelectedPDF] = useState(null);
  const [savedPDFs, setSavedPDFs] = useState([]);
  const [pdfjsLoaded, setPdfjsLoaded] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    // Load PDF.js library
    const loadPDFJS = async () => {
      try {
        if (!window.pdfjsLib) {
          const script = document.createElement('script');
          script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
          document.head.appendChild(script);

          script.onload = () => {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            setPdfjsLoaded(true);
          };
        } else {
          setPdfjsLoaded(true);
        }
      } catch (error) {
        console.error('Error loading PDF.js:', error);
        setPdfjsLoaded(false);
      }
    };

    loadPDFJS();

    const userData = { name: "Demo User" };
    setUser(userData);
    setIsLoading(false);
  }, []);

  const generateThumbnail = async (file) => {
    try {
      if (!window.pdfjsLib || !pdfjsLoaded) {
        return generateFallbackThumbnail();
      }

      const arrayBuffer = await file.arrayBuffer();
      const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const page = await pdf.getPage(1);

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      const viewport = page.getViewport({ scale: 0.5 });
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      const renderContext = {
        canvasContext: ctx,
        viewport: viewport
      };

      await page.render(renderContext).promise;

      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          const thumbnailUrl = URL.createObjectURL(blob);
          resolve(thumbnailUrl);
        }, 'image/png', 0.8);
      });

    } catch (error) {
      console.error('Error generating PDF thumbnail:', error);
      return generateFallbackThumbnail();
    }
  };

  const generateFallbackThumbnail = () => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      canvas.width = 200;
      canvas.height = 280;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 1;
      ctx.strokeRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#6b7280';
      ctx.font = 'bold 24px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('PDF', canvas.width / 2, canvas.height / 2);

      canvas.toBlob((blob) => {
        const thumbnailUrl = URL.createObjectURL(blob);
        resolve(thumbnailUrl);
      });
    });
  };

  const handleFileUpload = (files) => {
    const file = files[0];
    if (file && file.type === "application/pdf") {
      setUploadedFile(file);
      console.log("PDF uploaded:", file.name);
    } else {
      alert("Please upload only PDF files");
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    handleFileUpload(files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    handleFileUpload(files);
  };

  const resetUpload = () => {
    setUploadedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const closeModal = () => {
    setShowUploadModal(false);
    resetUpload();
  };

  const handleViewPDF = async () => {
    if (uploadedFile) {
      // Generate thumbnail
      const thumbnailUrl = await generateThumbnail(uploadedFile);

      // Create PDF object with thumbnail
      const pdfObject = {
        id: Date.now(),
        file: uploadedFile,
        name: uploadedFile.name,
        size: uploadedFile.size,
        uploadDate: new Date().toLocaleDateString(),
        thumbnailUrl: thumbnailUrl
      };

      // Add to saved PDFs
      setSavedPDFs(prev => [...prev, pdfObject]);

      // Open PDF viewer (this will trigger the processing)
      setSelectedPDF(pdfObject);
      setShowPDFViewer(true);
      setShowUploadModal(false);
    }
  };

  const handleClosePDFViewer = () => {
    setShowPDFViewer(false);
    setSelectedPDF(null);
    resetUpload();
  };

  const handleViewSavedPDF = (pdfObject) => {
    setSelectedPDF(pdfObject);
    setShowPDFViewer(true);
  };

  const handleDeletePDF = (pdfId) => {
    setSavedPDFs(prev => {
      const updatedPDFs = prev.filter(pdf => pdf.id !== pdfId);
      const pdfToDelete = prev.find(pdf => pdf.id === pdfId);
      if (pdfToDelete && pdfToDelete.thumbnailUrl) {
        URL.revokeObjectURL(pdfToDelete.thumbnailUrl);
      }
      return updatedPDFs;
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-black"></div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <Header />

      {/* Main Content */}
      <main className="w-full px-6 py-8 pt-24">
        {/* Search Bar */}
        <div className="flex justify-center mb-8">
          <div
            className="flex items-center border border-gray-300 rounded-lg px-4 py-3 bg-white shadow-sm"
            style={{ width: "500px" }}
          >
            <Search className="w-5 h-5 text-gray-400 mr-3" />
            <input
              type="text"
              placeholder="Search Notes"
              className="flex-1 outline-none text-gray-700 placeholder-gray-400 bg-transparent"
            />
          </div>
        </div>

        {/* My Notes Section */}
        <div className="w-full">
          <h2 className="text-3xl font-medium text-gray-900 mb-8">My Notes</h2>

          {/* PDF Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {/* Add Button */}
            <div
              onClick={() => setShowUploadModal(true)}
              className="w-full h-80 flex flex-col items-center justify-center border-2 border-dashed border-gray-400 rounded-lg text-gray-500 hover:bg-blue-50 hover:border-blue-400 hover:text-blue-600 hover:shadow-lg transform hover:scale-105 transition-all duration-300 ease-in-out cursor-pointer group"
            >
              <Plus className="w-12 h-12 mb-4 group-hover:rotate-90 transition-transform duration-300" />
              <span className="text-lg font-medium">Add New PDF</span>
            </div>

            {/* PDF Thumbnails */}
            {savedPDFs.map((pdf) => (
              <div
                key={pdf.id}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105 group"
              >
                {/* Thumbnail */}
                <div className="relative">
                  <img
                    src={pdf.thumbnailUrl}
                    alt={`${pdf.name} thumbnail`}
                    className="w-full h-56 object-cover rounded-t-lg"
                  />

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-t-lg flex items-center justify-center space-x-4">
                    <button
                      onClick={() => handleViewSavedPDF(pdf)}
                      className="p-3 bg-white text-black rounded-full hover:bg-gray-100 transition-colors shadow-md"
                      title="View PDF"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDeletePDF(pdf.id)}
                      className="p-3 bg-white text-black rounded-full hover:bg-gray-100 transition-colors shadow-md"
                      title="Delete PDF"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* PDF Info */}
                <div className="p-4">
                  <h3 className="text-sm font-medium text-gray-900 truncate mb-2" title={pdf.name}>
                    {pdf.name}
                  </h3>
                  <div className="flex items-center text-xs text-gray-500 space-x-4">
                    <span>{(pdf.size / 1024 / 1024).toFixed(2)} MB</span>
                    <span>{pdf.uploadDate}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Background Overlay */}
          <div
            className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm"
            onClick={closeModal}
          ></div>

          {/* Modal Content */}
          <div className="relative bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md mx-4 transform transition-all duration-300 scale-100">
            {/* Close Button */}
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Modal Header */}
            <div className="text-center mb-6">
              <h3 className="text-2xl font-semibold text-gray-900 mb-2">
                Upload PDF
              </h3>
              <p className="text-gray-600">
                Upload your PDF document to create notes
              </p>
            </div>

            {/* Upload Area */}
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 ${
                dragOver
                  ? "border-blue-400 bg-blue-50"
                  : uploadedFile
                  ? "border-green-400 bg-green-50"
                  : "border-gray-300 hover:border-blue-400 hover:bg-blue-50"
              }`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              {uploadedFile ? (
                <div className="space-y-4">
                  <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center">
                    <Upload className="w-8 h-8 text-green-600" />
                  </div>
                  <div>
                    <p className="text-green-700 font-medium">
                      {uploadedFile.name}
                    </p>
                    <p className="text-sm text-green-600">
                      {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <button
                    onClick={resetUpload}
                    className="text-sm text-blue-600 hover:text-blue-700 underline"
                  >
                    Upload different file
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                    <Upload className="w-8 h-8 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-lg font-medium text-gray-700">
                      {dragOver ? "Drop your PDF here" : "Drag & drop your PDF"}
                    </p>
                    <p className="text-gray-500">or</p>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="text-blue-600 hover:text-blue-700 font-medium underline"
                    >
                      browse files
                    </button>
                  </div>
                  <p className="text-sm text-gray-400">
                    Only PDF files are supported
                  </p>
                </div>
              )}
            </div>

            {/* Hidden File Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileSelect}
              className="hidden"
            />

            {/* Action Buttons */}
            <div className="flex space-x-3 mt-8">
              <button
                onClick={closeModal}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleViewPDF}
                disabled={!uploadedFile}
                className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                  uploadedFile
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                View
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PDF Viewer Component */}
      <PDFViewer
        isOpen={showPDFViewer}
        onClose={handleClosePDFViewer}
        pdfObject={selectedPDF}
      />
    </div>
  );
};

export default Dashboard;
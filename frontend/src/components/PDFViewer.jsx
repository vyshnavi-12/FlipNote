import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, 
  ChevronRight, 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  Download, 
  Search,
  Home,
  Menu,
  X
} from 'lucide-react';

const PDFViewer = () => {
  const navigate = useNavigate();
  const [pdf, setPdf] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [scale, setScale] = useState(1.2);
  const [rotation, setRotation] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSidebar, setShowSidebar] = useState(false);
  const [pdfInfo, setPdfInfo] = useState(null);
  const [thumbnails, setThumbnails] = useState([]);
  
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const pdfLibLoadedRef = useRef(false);

  // Load PDF.js library
  useEffect(() => {
    loadPDFJS();
  }, []);

  // Load PDF from global storage
  useEffect(() => {
    if (pdfLibLoadedRef.current) {
      loadPDFFromGlobalStorage();
    }
  }, [pdfLibLoadedRef.current]);

  // Check if PDF data exists on component mount
  useEffect(() => {
    if (!window.currentPdf) {
      console.log('No PDF data found, redirecting to dashboard');
      setError('No PDF data found. Please upload a PDF first.');
      setLoading(false);
    }
  }, []);

  // Render page when dependencies change
  useEffect(() => {
    if (pdf && currentPage > 0 && canvasRef.current) {
      renderPage(currentPage);
    }
  }, [pdf, currentPage, scale, rotation]);

  // Generate thumbnails when PDF is loaded
  useEffect(() => {
    if (pdf) {
      generateThumbnails();
    }
  }, [pdf]);

  const loadPDFJS = async () => {
    if (window.pdfjsLib && window.pdfjsLib.getDocument) {
      pdfLibLoadedRef.current = true;
      // Load PDF after library is ready
      if (window.currentPdf) {
        loadPDFFromGlobalStorage();
      }
      return;
    }

    try {
      // Load PDF.js library
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      
      script.onload = () => {
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = 
            'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
          pdfLibLoadedRef.current = true;
          
          // Load PDF after library is ready
          if (window.currentPdf) {
            loadPDFFromGlobalStorage();
          }
        }
      };

      script.onerror = () => {
        setError('Failed to load PDF.js library');
        setLoading(false);
      };

      document.head.appendChild(script);
    } catch (err) {
      setError('Failed to initialize PDF viewer');
      setLoading(false);
    }
  };

  const loadPDFFromGlobalStorage = async () => {
    console.log('Loading PDF from global storage:', window.currentPdf); // Debug log
    
    if (!window.currentPdf) {
      setError('No PDF data found. Please upload a PDF first.');
      setLoading(false);
      return;
    }

    const { file, fileName } = window.currentPdf;
    console.log('PDF file:', file, 'fileName:', fileName); // Debug log
    
    setPdfInfo({ fileName });
    await loadPDF(file);
  };

  const loadPDF = async (file) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Loading PDF file:', file); // Debug log

      if (!window.pdfjsLib) {
        throw new Error('PDF.js library not loaded');
      }

      if (!file) {
        throw new Error('No file provided');
      }

      const arrayBuffer = await file.arrayBuffer();
      console.log('PDF arrayBuffer created, size:', arrayBuffer.byteLength); // Debug log
      
      const loadingTask = window.pdfjsLib.getDocument({ 
        data: arrayBuffer,
        cMapUrl: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/cmaps/',
        cMapPacked: true,
      });
      
      const pdfDoc = await loadingTask.promise;
      console.log('PDF loaded successfully, pages:', pdfDoc.numPages); // Debug log
      
      setPdf(pdfDoc);
      setTotalPages(pdfDoc.numPages);
      setCurrentPage(1);
      setLoading(false);
    } catch (err) {
      console.error('Error loading PDF:', err);
      setError(`Failed to load PDF: ${err.message}`);
      setLoading(false);
    }
  };

  const renderPage = async (pageNum) => {
    if (!pdf || !canvasRef.current || pageNum < 1 || pageNum > totalPages) return;

    try {
      const page = await pdf.getPage(pageNum);
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      const viewport = page.getViewport({ 
        scale: scale,
        rotation: rotation 
      });

      canvas.height = viewport.height;
      canvas.width = viewport.width;

      // Clear canvas
      context.clearRect(0, 0, canvas.width, canvas.height);

      const renderContext = {
        canvasContext: context,
        viewport: viewport
      };

      await page.render(renderContext).promise;
    } catch (err) {
      console.error('Error rendering page:', err);
      setError('Failed to render page.');
    }
  };

  const generateThumbnails = async () => {
    if (!pdf) return;

    try {
      const thumbnailsArray = [];
      const maxThumbnails = Math.min(totalPages, 20); // Limit for performance
      
      for (let i = 1; i <= maxThumbnails; i++) {
        try {
          const page = await pdf.getPage(i);
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          
          const viewport = page.getViewport({ scale: 0.25 });
          canvas.height = viewport.height;
          canvas.width = viewport.width;

          await page.render({
            canvasContext: context,
            viewport: viewport
          }).promise;

          thumbnailsArray.push({
            page: i,
            dataUrl: canvas.toDataURL('image/jpeg', 0.8)
          });
        } catch (err) {
          console.error(`Error generating thumbnail for page ${i}:`, err);
          // Create a placeholder thumbnail
          thumbnailsArray.push({
            page: i,
            dataUrl: createPlaceholderThumbnail(i)
          });
        }
      }
      
      setThumbnails(thumbnailsArray);
    } catch (err) {
      console.error('Error generating thumbnails:', err);
    }
  };

  const createPlaceholderThumbnail = (pageNum) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = 120;
    canvas.height = 160;
    
    // Background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Border
    ctx.strokeStyle = '#d1d5db';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, canvas.width, canvas.height);
    
    // Page number
    ctx.fillStyle = '#6b7280';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`Page ${pageNum}`, canvas.width / 2, canvas.height / 2);
    
    return canvas.toDataURL();
  };

  const goToPage = (pageNum) => {
    if (pageNum >= 1 && pageNum <= totalPages) {
      setCurrentPage(pageNum);
    }
  };

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const zoomIn = () => {
    setScale(prevScale => Math.min(prevScale + 0.25, 3));
  };

  const zoomOut = () => {
    setScale(prevScale => Math.max(prevScale - 0.25, 0.5));
  };

  const rotate = () => {
    setRotation((rotation + 90) % 360);
  };

  const downloadPDF = () => {
    if (pdfInfo && window.currentPdf) {
      const { file, fileName } = window.currentPdf;
      const url = URL.createObjectURL(file);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const handleSearch = async () => {
    if (!pdf || !searchTerm.trim()) return;

    try {
      const results = [];
      for (let i = 1; i <= totalPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const text = textContent.items.map(item => item.str).join(' ');
        
        const lowerText = text.toLowerCase();
        const lowerSearchTerm = searchTerm.toLowerCase();
        
        if (lowerText.includes(lowerSearchTerm)) {
          const index = lowerText.indexOf(lowerSearchTerm);
          const start = Math.max(0, index - 50);
          const snippet = text.substring(start, start + 100);
          
          results.push({
            page: i,
            snippet: snippet
          });
        }
      }
      setSearchResults(results);
    } catch (err) {
      console.error('Error searching PDF:', err);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading PDF...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center p-8">
          <div className="text-red-500 text-6xl mb-4">⚠</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Error Loading PDF</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 px-4 py-3 relative z-40">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Back to Dashboard"
            >
              <Home className="w-5 h-5" />
            </button>
            
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors lg:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>

            <h1 className="text-lg font-semibold text-gray-900 truncate max-w-md">
              {pdfInfo?.fileName || 'PDF Document'}
            </h1>
          </div>

          <div className="flex items-center space-x-2">
            {/* Search */}
            <div className="hidden md:flex items-center space-x-2">
              <input
                type="text"
                placeholder="Search in document..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={handleKeyPress}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-48"
              />
              <button
                onClick={handleSearch}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                title="Search"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={downloadPDF}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Download PDF"
            >
              <Download className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar with Thumbnails */}
        <div className={`${showSidebar ? 'translate-x-0' : '-translate-x-full'} 
          lg:translate-x-0 fixed lg:relative z-30 w-64 bg-white border-r border-gray-200 
          h-full transition-transform duration-300 ease-in-out flex flex-col`}>
          
          <div className="p-4 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
            <h3 className="font-medium text-gray-900">Pages ({totalPages})</h3>
            <button
              onClick={() => setShowSidebar(false)}
              className="lg:hidden p-1 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-3">
              {thumbnails.map((thumb) => (
                <button
                  key={thumb.page}
                  onClick={() => {
                    goToPage(thumb.page);
                    setShowSidebar(false);
                  }}
                  className={`w-full p-2 rounded-lg border-2 transition-all group ${
                    currentPage === thumb.page
                      ? 'border-blue-500 bg-blue-50 shadow-md'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50 hover:shadow-sm'
                  }`}
                >
                  <div className="relative">
                    <img
                      src={thumb.dataUrl}
                      alt={`Page ${thumb.page}`}
                      className="w-full h-auto rounded shadow-sm"
                      style={{ maxHeight: '120px', objectFit: 'contain' }}
                    />
                    {currentPage === thumb.page && (
                      <div className="absolute inset-0 bg-blue-500 bg-opacity-10 rounded"></div>
                    )}
                  </div>
                  <p className={`text-xs mt-2 font-medium ${
                    currentPage === thumb.page ? 'text-blue-700' : 'text-gray-600'
                  }`}>
                    Page {thumb.page}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Toolbar */}
          <div className="bg-white border-b border-gray-200 px-4 py-3 flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <button
                  onClick={prevPage}
                  disabled={currentPage === 1}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    value={currentPage}
                    onChange={(e) => {
                      const page = parseInt(e.target.value);
                      if (!isNaN(page)) {
                        goToPage(page);
                      }
                    }}
                    className="w-16 px-2 py-1 text-center border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="1"
                    max={totalPages}
                  />
                  <span className="text-sm text-gray-600">of {totalPages}</span>
                </div>

                <button
                  onClick={nextPage}
                  disabled={currentPage === totalPages}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={zoomOut}
                  disabled={scale <= 0.5}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-5 h-5" />
                </button>
                
                <span className="text-sm text-gray-600 w-16 text-center font-medium">
                  {Math.round(scale * 100)}%
                </span>
                
                <button
                  onClick={zoomIn}
                  disabled={scale >= 3}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
                  title="Zoom In"
                >
                  <ZoomIn className="w-5 h-5" />
                </button>

                <button
                  onClick={rotate}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Rotate"
                >
                  <RotateCw className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* PDF Canvas Container */}
          <div 
            ref={containerRef}
            className="flex-1 overflow-auto bg-gray-200 p-4"
          >
            <div className="flex justify-center">
              <div className="bg-white shadow-2xl rounded-lg overflow-hidden">
                <canvas
                  ref={canvasRef}
                  className="block max-w-full h-auto"
                  style={{ display: 'block' }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search Results Panel */}
      {searchResults.length > 0 && (
        <div className="fixed bottom-4 right-4 w-80 bg-white rounded-lg shadow-xl border border-gray-200 p-4 max-h-64 overflow-y-auto z-50">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-medium text-gray-900">
              Search Results ({searchResults.length})
            </h4>
            <button
              onClick={() => setSearchResults([])}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-2">
            {searchResults.map((result, index) => (
              <button
                key={index}
                onClick={() => {
                  goToPage(result.page);
                  setSearchResults([]);
                }}
                className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200 transition-colors"
              >
                <div className="text-sm font-medium text-blue-600 mb-1">
                  Page {result.page}
                </div>
                <div className="text-xs text-gray-600 line-clamp-2">
                  ...{result.snippet}...
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mobile sidebar overlay */}
      {showSidebar && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-20"
          onClick={() => setShowSidebar(false)}
        />
      )}
    </div>
  );
};

export default PDFViewer;
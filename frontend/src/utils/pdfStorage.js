// src/utils/pdfStorage.js

class PDFStorage {
  constructor() {
    if (!window.pdfStorage) {
      window.pdfStorage = new Map();
    }
    this.storage = window.pdfStorage;
  }

  // Store a PDF with its metadata
  store(id, pdfData) {
    this.storage.set(id, {
      id,
      file: pdfData.file,
      fileName: pdfData.fileName,
      uploadDate: pdfData.uploadDate || new Date().toLocaleDateString(),
      size: pdfData.size || pdfData.file.size,
      thumbnail: pdfData.thumbnail || null
    });
  }

  // Retrieve a PDF by ID
  get(id) {
    return this.storage.get(id);
  }

  // Get all stored PDFs
  getAll() {
    return Array.from(this.storage.values());
  }

  // Delete a PDF by ID
  delete(id) {
    return this.storage.delete(id);
  }

  // Check if PDF exists
  exists(id) {
    return this.storage.has(id);
  }

  // Clear all PDFs
  clear() {
    this.storage.clear();
  }

  // Generate unique ID
  generateId() {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  // Get storage size (number of PDFs)
  size() {
    return this.storage.size;
  }
}

// Export singleton instance
export default new PDFStorage();
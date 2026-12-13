'use client';

import { useState, useEffect } from 'react';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Eye, 
  Edit, 
  Trash2,
  Download,
  Filter,
  Search,
  Plus,
  AlertCircle,
  CheckSquare,
  Square,
  BarChart3,
  RefreshCw,
  File,
  Image,
  FileImage,
  FileVideo,
  AlertTriangle
} from 'lucide-react';

interface Document {
  _id: string;
  document_type: string;
  file_name: string;
  file_type: string;
  file_size: number;
  status: 'pending' | 'verified' | 'rejected' | 'under_review';
  description?: string;
  verification_notes?: string;
  verified_by?: {
    username: string;
    email: string;
  };
  verification_date?: string;
  s3_url?: string;
  signed_url?: string;
  expires_at?: string;
  createdAt: string;
  updatedAt: string;
}

interface DocumentType {
  type: string;
  name: string;
  description: string;
  required: boolean;
  max_size: string;
  allowed_formats: string[];
}

interface DocumentStats {
  total_documents: number;
  status_breakdown: {
    pending: number;
    verified: number;
    rejected: number;
    under_review: number;
  };
  completion_percentage: number;
  recent_uploads: Document[];
}

export default function SellerDocuments() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [documentTypes, setDocumentTypes] = useState<DocumentType[]>([]);
  const [stats, setStats] = useState<DocumentStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedDocuments, setSelectedDocuments] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [vendorId, setVendorId] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    status: '',
    document_type: '',
    search: ''
  });
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadData, setUploadData] = useState({
    document_type: '',
    description: '',
    file: null as File | null
  });

  useEffect(() => {
    // Get vendor ID by fetching vendor profile
    fetchVendorProfile();
  }, []);

  const fetchVendorProfile = async () => {
    try {
      setError(null);
      const token = localStorage.getItem('admin_token');
      
      if (!token) {
        setError('Authentication token not found. Please log in again.');
        setLoading(false);
        return;
      }

      // First, get the vendor profile to get the vendor ID
      const profileResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/vendor/profile`,
        {
          headers: { 'Authorization': `Bearer ${token}` },
        }
      );

      if (profileResponse.ok) {
        const profileData = await profileResponse.json();
        if (profileData.success && profileData.data && profileData.data.vendor_id) {
          const vendorId = profileData.data.vendor_id;
          setVendorId(vendorId);
          fetchDocumentData(vendorId);
        } else {
          setError('Vendor profile not found. Please complete your vendor registration first.');
          setLoading(false);
        }
      } else {
        const errorData = await profileResponse.json();
        setError(errorData.message || 'Failed to fetch vendor profile');
        setLoading(false);
      }
    } catch (error) {
      console.error('Error fetching vendor profile:', error);
      setError('Failed to load vendor profile. Please try again.');
      setLoading(false);
    }
  };

  const fetchDocumentData = async (vendorId: string) => {
    try {
      setError(null);
      const token = localStorage.getItem('admin_token');
      
      if (!token) {
        setError('Authentication token not found. Please log in again.');
        return;
      }
      
      // Fetch documents
      const docsResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/documents?entity_type=SELLER&entity_id=${vendorId}`,
        {
          headers: { 'Authorization': `Bearer ${token}` },
        }
      );
      
      // Fetch document types
      const typesResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/documents/types/vendor`,
        {
          headers: { 'Authorization': `Bearer ${token}` },
        }
      );
      
      // Fetch statistics
      const statsResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/documents/statistics?entity_type=SELLER&entity_id=${vendorId}`,
        {
          headers: { 'Authorization': `Bearer ${token}` },
        }
      );

      if (docsResponse.ok) {
        const docsData = await docsResponse.json();
        if (docsData.success) {
          setDocuments(docsData.data.documents || []);
        } else {
          console.error('Documents API error:', docsData.message);
        }
      } else {
        console.error('Documents API failed:', docsResponse.status);
      }

      if (typesResponse.ok) {
        const typesData = await typesResponse.json();
        if (typesData.success) {
          setDocumentTypes(typesData.data);
        } else {
          console.error('Document types API error:', typesData.message);
        }
      } else {
        console.error('Document types API failed:', typesResponse.status);
      }

      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        if (statsData.success) {
          setStats(statsData.data);
        } else {
          console.error('Statistics API error:', statsData.message);
        }
      } else {
        console.error('Statistics API failed:', statsResponse.status);
      }
    } catch (error) {
      console.error('Error fetching document data:', error);
      setError('Failed to load document data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async () => {
    if (!uploadData.file || !uploadData.document_type || !vendorId) return;

    setUploading(true);
    try {
      const token = localStorage.getItem('admin_token');
      if (!token) {
        setError('Authentication token not found. Please log in again.');
        return;
      }

      // Step 0: Cleanup existing documents with presigned URLs before creating new ones
      await cleanupExistingDocumentUrls(token);

      // Step 1: Get presigned URL
      const urlResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/documents/upload-url`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            entity_type: 'SELLER',
            entity_id: vendorId,
            document_type: uploadData.document_type,
            file_name: uploadData.file.name,
            content_type: uploadData.file.type,
          }),
        }
      );

      if (!urlResponse.ok) {
        const errorData = await urlResponse.json();
        throw new Error(errorData.message || 'Failed to get upload URL');
      }

      const urlData = await urlResponse.json();
      const { upload_url, s3_key, max_size } = urlData.data;

      // Step 2: Upload file to S3 using presigned URL
      const uploadResponse = await fetch(upload_url, {
        method: 'PUT',
        body: uploadData.file,
        headers: {
          'Content-Type': uploadData.file.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload file to S3');
      }

      // Step 3: Create document record in database
      // Extract clean base URL from the presigned URL (remove query parameters)
      const cleanS3Url = upload_url.split('?')[0];
      const recordResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/documents`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            entity_type: 'SELLER',
            entity_id: vendorId,
            document_type: uploadData.document_type,
            file_name: uploadData.file.name,
            file_type: uploadData.file.type,
            file_size: uploadData.file.size,
            s3_key: s3_key,
            s3_url: cleanS3Url,
            description: uploadData.description,
          }),
        }
      );

      if (!recordResponse.ok) {
        const errorData = await recordResponse.json();
        throw new Error(errorData.message || 'Failed to create document record');
      }

      // Success
      setShowUploadModal(false);
      setUploadData({ document_type: '', description: '', file: null });
      fetchDocumentData(vendorId);
    } catch (error) {
      console.error('Error uploading document:', error);
      setError(error instanceof Error ? error.message : 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleViewDocument = async (documentId: string) => {
    try {
      // Find the document in the current list
      const document = documents.find(doc => doc._id === documentId);
      if (!document || !document.s3_url) {
        setError('Document not found or no URL available');
        return;
      }

      // Open document using the base s3_url directly
      window.open(document.s3_url, '_blank', 'noopener,noreferrer');
    } catch (error) {
      console.error('Error viewing document:', error);
      setError('Failed to open document. Please try again.');
    }
  };

  const handleDeleteDocument = async (documentId: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    try {
      const token = localStorage.getItem('admin_token');
      if (!token) {
        setError('Authentication token not found. Please log in again.');
        return;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/documents/${documentId}`,
        {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` },
        }
      );

      if (response.ok) {
        fetchDocumentData(vendorId!);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Delete failed');
      }
    } catch (error) {
      console.error('Error deleting document:', error);
      setError('Delete failed. Please try again.');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedDocuments.length === 0 || !vendorId) return;
    if (!confirm(`Are you sure you want to delete ${selectedDocuments.length} documents?`)) return;

    try {
      const token = localStorage.getItem('admin_token');
      if (!token) {
        setError('Authentication token not found. Please log in again.');
        return;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/documents/bulk`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            operation: 'delete',
            document_ids: selectedDocuments,
            reason: 'Bulk deletion by seller'
          }),
        }
      );

      if (response.ok) {
        setSelectedDocuments([]);
        fetchDocumentData(vendorId);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Bulk delete failed');
      }
    } catch (error) {
      console.error('Error bulk deleting documents:', error);
      setError('Bulk delete failed. Please try again.');
    }
  };

  // Cleanup function to fix existing documents with presigned URLs (called before document creation)
  const cleanupExistingDocumentUrls = async (token: string) => {
    if (!vendorId) return;

    try {
      // Get all documents for this vendor
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/documents?entity_type=SELLER&entity_id=${vendorId}&limit=1000`,
        {
          headers: { 'Authorization': `Bearer ${token}` },
        }
      );

      if (!response.ok) {
        console.warn('Failed to fetch documents for cleanup check');
        return; // Don't throw error, just continue with upload
      }

      const data = await response.json();
      const documents = data.data.documents;

      // Find documents with presigned URLs
      const documentsToUpdate = documents.filter((doc: any) => 
        doc.s3_url && doc.s3_url.includes('?X-Amz-Algorithm')
      );

      if (documentsToUpdate.length === 0) {
        return; // No cleanup needed
      }

      console.log(`Found ${documentsToUpdate.length} documents with presigned URLs, cleaning up...`);

      // Update each document with clean URL
      let updatedCount = 0;
      for (const doc of documentsToUpdate) {
        const s3Bucket = process.env.NEXT_PUBLIC_S3_BUCKET || 'lastminutedeal';
        const s3Region = process.env.NEXT_PUBLIC_S3_REGION || 'ap-south-1';
        const cleanS3Url = `https://${s3Bucket}.s3.${s3Region}.amazonaws.com/${doc.s3_key}`;

        const updateResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/documents/${doc._id}/metadata`,
          {
            method: 'PATCH',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              metadata: {
                ...doc.metadata,
                s3_url: cleanS3Url,
                cleanup_timestamp: Date.now(),
              }
            }),
          }
        );

        if (updateResponse.ok) {
          updatedCount++;
        }
      }

      if (updatedCount > 0) {
        console.log(`Successfully cleaned up ${updatedCount} documents with presigned URLs`);
      }
    } catch (error) {
      console.warn('Error during document cleanup:', error);
      // Don't throw error, just continue with upload
    }
  };

  // Cleanup function to fix existing products with presigned URLs
  const handleCleanupProductUrls = async () => {
    if (!vendorId) return;
    if (!confirm('This will update all products with presigned URLs to use clean base URLs. Continue?')) return;

    try {
      const token = localStorage.getItem('admin_token');
      if (!token) {
        setError('Authentication token not found. Please log in again.');
        return;
      }

      // Get all products for this vendor
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/products/vendor/${vendorId}?limit=1000`,
        {
          headers: { 'Authorization': `Bearer ${token}` },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch products');
      }

      const data = await response.json();
      const products = data.data.products || [];

      // Find products with presigned URLs in images
      const productsToUpdate = products.filter((product: any) => {
        if (product.images && Array.isArray(product.images)) {
          return product.images.some((img: any) => 
            img.url && img.url.includes('?X-Amz-Algorithm')
          );
        }
        return false;
      });

      if (productsToUpdate.length === 0) {
        alert('No products with presigned URLs found. All products are already using clean URLs.');
        return;
      }

      // Update each product with clean URLs
      let updatedCount = 0;
      for (const product of productsToUpdate) {
        const updatedImages = product.images.map((img: any) => {
          if (img.url && img.url.includes('?X-Amz-Algorithm')) {
            // Extract the S3 key from the presigned URL
            const urlParts = img.url.split('?')[0].split('/');
            const s3Key = urlParts.slice(3).join('/'); // Remove https://bucket.s3.region.amazonaws.com/
            
            const s3Bucket = process.env.NEXT_PUBLIC_S3_BUCKET || 'lastminutedeal';
            const s3Region = process.env.NEXT_PUBLIC_S3_REGION || 'ap-south-1';
            const cleanS3Url = `https://${s3Bucket}.s3.${s3Region}.amazonaws.com/${s3Key}`;
            
            return { ...img, url: cleanS3Url };
          }
          return img;
        });

        const updateResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/products/${product._id}`,
          {
            method: 'PUT',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              ...product,
              images: updatedImages,
            }),
          }
        );

        if (updateResponse.ok) {
          updatedCount++;
        }
      }

      alert(`Successfully updated ${updatedCount} out of ${productsToUpdate.length} products with clean URLs.`);
    } catch (error) {
      console.error('Error cleaning up product URLs:', error);
      setError(error instanceof Error ? error.message : 'Product cleanup failed. Please try again.');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'under_review':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getFileIcon = (fileType: string) => {
    if (!fileType) return <File className="w-5 h-5 text-gray-500" />;
    
    if (fileType.startsWith('image/')) {
      return <FileImage className="w-5 h-5 text-blue-500" />;
    } else if (fileType === 'application/pdf') {
      return <FileText className="w-5 h-5 text-red-500" />;
    } else if (fileType.startsWith('video/')) {
      return <FileVideo className="w-5 h-5 text-purple-500" />;
    }
    return <File className="w-5 h-5 text-gray-500" />;
  };

  const formatFileSize = (bytes: number) => {
    if (!bytes || bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const filteredDocuments = documents.filter(doc => {
    if (filters.status && doc.status !== filters.status) return false;
    if (filters.document_type && doc.document_type !== filters.document_type) return false;
    if (filters.search && !doc.file_name.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  // Error state
  if (error) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <AlertTriangle className="mx-auto h-12 w-12 text-red-400 mb-4" />
          <h3 className="text-lg font-medium text-red-800 mb-2">Error Loading Documents</h3>
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => {
              setError(null);
              setLoading(true);
              fetchVendorProfile();
            }}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Document Management</h1>
          <p className="text-gray-600 mt-2">Manage your business documents and compliance requirements</p>
          {vendorId && (
            <p className="text-sm text-gray-500 mt-1">Vendor ID: {vendorId}</p>
          )}
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
        >
          <Plus className="w-5 h-5" />
          Upload Document
        </button>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Documents</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total_documents}</p>
              </div>
              <BarChart3 className="w-8 h-8 text-blue-500" />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Verified</p>
                <p className="text-2xl font-bold text-green-600">{stats.status_breakdown.verified}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.status_breakdown.pending}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completion</p>
                <p className="text-2xl font-bold text-blue-600">{stats.completion_percentage}%</p>
              </div>
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 font-bold text-sm">{stats.completion_percentage}%</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters and Actions */}
      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex flex-col md:flex-row gap-4 flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search documents..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
              <option value="under_review">Under Review</option>
            </select>
            
            <select
              value={filters.document_type}
              onChange={(e) => setFilters({ ...filters, document_type: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Types</option>
              {documentTypes.map(type => (
                <option key={type.type} value={type.type}>{type.name}</option>
              ))}
            </select>
          </div>
          
          {selectedDocuments.length > 0 && (
            <button
              onClick={handleBulkDelete}
              className="bg-red-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-red-700"
            >
              <Trash2 className="w-4 h-4" />
              Delete Selected ({selectedDocuments.length})
            </button>
          )}
        </div>
      </div>

      {/* Documents Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={selectedDocuments.length === filteredDocuments.length && filteredDocuments.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedDocuments(filteredDocuments.map(doc => doc._id));
                      } else {
                        setSelectedDocuments([]);
                      }
                    }}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Document
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Size
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Uploaded
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredDocuments.map((document) => (
                <tr key={document._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedDocuments.includes(document._id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedDocuments([...selectedDocuments, document._id]);
                        } else {
                          setSelectedDocuments(selectedDocuments.filter(id => id !== document._id));
                        }
                      }}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getFileIcon(document.file_type)}
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{document.file_name}</div>
                        {document.description && (
                          <div className="text-sm text-gray-500">{document.description}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {documentTypes.find(t => t.type === document.document_type)?.name || document.document_type}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getStatusIcon(document.status)}
                      <span className="ml-2 text-sm text-gray-900 capitalize">{document.status?.replace('_', ' ') || 'Unknown'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatFileSize(document.file_size)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(document.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleViewDocument(document._id)}
                        className="text-blue-600 hover:text-blue-900"
                        title="View document"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteDocument(document._id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredDocuments.length === 0 && (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No documents found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {filters.search || filters.status || filters.document_type 
                ? 'Try adjusting your filters.' 
                : 'Get started by uploading your first document.'}
            </p>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Upload Document</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Document Type *
                  </label>
                  <select
                    value={uploadData.document_type}
                    onChange={(e) => setUploadData({ ...uploadData, document_type: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select document type</option>
                    {documentTypes.map(type => (
                      <option key={type.type} value={type.type}>{type.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={uploadData.description}
                    onChange={(e) => setUploadData({ ...uploadData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    placeholder="Optional description..."
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    File *
                  </label>
                  <input
                    type="file"
                    onChange={(e) => setUploadData({ ...uploadData, file: e.target.files?.[0] || null })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    accept=".jpg,.jpeg,.png,.pdf,.mp4"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Max size: 10MB. Allowed formats: JPG, PNG, PDF, MP4
                  </p>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleFileUpload}
                  disabled={uploading || !uploadData.file || !uploadData.document_type}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploading ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 
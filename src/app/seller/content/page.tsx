'use client';

import { useState, useEffect } from 'react';
import {
  Upload,
  Download,
  Search,
  Filter,
  Grid3x3,
  List,
  Image as ImageIcon,
  FileText,
  Video,
  File,
  Trash2,
  Eye,
  Edit,
  Copy,
  Tag,
  Folder,
  BarChart3,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  X,
  Plus,
  MoreHorizontal,
  Archive,
  ExternalLink,
  ZoomIn
} from 'lucide-react';

interface MediaFile {
  _id: string;
  fileName: string;
  originalName: string;
  fileSize: number;
  mimeType: string;
  fileExtension: string;
  s3Key: string;
  s3Url: string;
  cdnUrl?: string;
  contentType: 'image' | 'video' | 'document' | 'spreadsheet' | 'presentation' | 'archive' | 'catalog' | 'certificate' | 'banner' | 'logo' | 'other';
  category: string;
  tags: string[];
  description?: string;
  isUsed: boolean;
  usedInProducts: string[];
  usageCount: number;
  lastUsedAt?: string;
  isPublic: boolean;
  accessLevel: 'private' | 'vendor' | 'public' | 'restricted';
  lmdLink?: string;
  status: 'uploaded' | 'processing' | 'ready' | 'failed' | 'archived' | 'deleted';
  width?: number;
  height?: number;
  duration?: number;
  downloads: number;
  views: number;
  createdAt: string;
  updatedAt: string;
}

interface ContentStats {
  totalFiles: number;
  totalSize: number;
  totalSizeMB: string;
  byContentType: Array<{
    _id: string;
    count: number;
    size: number;
  }>;
  totalImages: number;
  totalVideos: number;
  totalDocuments: number;
  usedFiles: number;
  unusedFiles: number;
}

type ViewMode = 'grid' | 'list';
type SortBy = 'date' | 'name' | 'size' | 'usage';

export default function ContentDashboard() {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [filteredFiles, setFilteredFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [contentTypeFilter, setContentTypeFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('ready');
  const [usageFilter, setUsageFilter] = useState<'all' | 'used' | 'unused'>('all');
  const [sortBy, setSortBy] = useState<SortBy>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Selection
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);

  // Modal states
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<MediaFile | null>(null);
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadAccessLevel, setUploadAccessLevel] = useState<'private' | 'vendor' | 'public' | 'restricted'>('vendor');
  const [uploadCategory, setUploadCategory] = useState<string>('product');

  // Stats
  const [stats, setStats] = useState<ContentStats>({
    totalFiles: 0,
    totalSize: 0,
    totalSizeMB: '0',
    byContentType: [],
    totalImages: 0,
    totalVideos: 0,
    totalDocuments: 0,
    usedFiles: 0,
    unusedFiles: 0,
  });

  // Edit form states
  const [editFormData, setEditFormData] = useState({
    category: '',
    tags: [] as string[],
    description: '',
    accessLevel: 'vendor',
  });
  const [newTag, setNewTag] = useState('');

  useEffect(() => {
    fetchFiles();
    fetchStats();
  }, []);

  useEffect(() => {
    filterAndSortFiles();
  }, [files, searchTerm, contentTypeFilter, categoryFilter, statusFilter, usageFilter, sortBy, sortOrder]);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(''), 5000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(''), 8000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      setError('');

      const token = localStorage.getItem('admin_token');
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/vendor-content/list?limit=1000`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch files');
      }

      const data = await response.json();

      if (data.success) {
        setFiles(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching files:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch files');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/vendor-content/analytics/summary`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setStats(data.data || stats);
        }
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const filterAndSortFiles = () => {
    let filtered = [...files];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(file =>
        file.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        file.originalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        file.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        file.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Content type filter
    if (contentTypeFilter !== 'all') {
      filtered = filtered.filter(file => file.contentType === contentTypeFilter);
    }

    // Category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(file => file.category === categoryFilter);
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(file => file.status === statusFilter);
    }

    // Usage filter
    if (usageFilter === 'used') {
      filtered = filtered.filter(file => file.isUsed);
    } else if (usageFilter === 'unused') {
      filtered = filtered.filter(file => !file.isUsed);
    }

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'date':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case 'name':
          comparison = a.fileName.localeCompare(b.fileName);
          break;
        case 'size':
          comparison = a.fileSize - b.fileSize;
          break;
        case 'usage':
          comparison = a.usageCount - b.usageCount;
          break;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    setFilteredFiles(filtered);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setUploadFiles(files);
  };

  const handleUpload = async () => {
    if (uploadFiles.length === 0) {
      setError('Please select files to upload');
      return;
    }

    try {
      setUploadLoading(true);
      setError('');
      setUploadProgress(0);

      const token = localStorage.getItem('admin_token');

      // Use batch presigned URLs for upload
      const filesData = uploadFiles.map(file => ({
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        contentType: file.type.startsWith('image/') ? 'image' :
          file.type.startsWith('video/') ? 'video' :
            file.type.includes('pdf') || file.type.includes('document') ? 'document' : 'other',
        category: uploadCategory,
        accessLevel: uploadAccessLevel,
      }));

      // Get presigned URLs
      const presignedResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/vendor-content/batch-presigned-urls`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ files: filesData }),
        }
      );

      if (!presignedResponse.ok) {
        throw new Error('Failed to get upload URLs');
      }

      const presignedData = await presignedResponse.json();

      if (!presignedData.success) {
        throw new Error('Failed to get upload URLs');
      }

      // Upload files to S3
      let uploadedCount = 0;
      for (let i = 0; i < uploadFiles.length; i++) {
        const file = uploadFiles[i];
        const uploadInfo = presignedData.data.uploads[i];

        if (!uploadInfo.success) {
          console.error(`Failed to get URL for ${file.name}`);
          continue;
        }

        // Upload to S3
        const s3Response = await fetch(uploadInfo.presignedUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': file.type,
          },
          body: file,
        });

        if (s3Response.ok) {
          // Confirm upload
          await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/vendor-content/confirm/${uploadInfo.contentId}`,
            {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                fileSize: file.size,
              }),
            }
          );
          uploadedCount++;
        }

        setUploadProgress(((i + 1) / uploadFiles.length) * 100);
      }

      setSuccess(`Successfully uploaded ${uploadedCount} file(s)`);
      setUploadFiles([]);
      setShowUploadModal(false);
      setUploadProgress(0);
      fetchFiles();
      fetchStats();
      setUploadLoading(false);

    } catch (error) {
      console.error('Error uploading files:', error);
      setError(error instanceof Error ? error.message : 'Failed to upload files');
      setUploadLoading(false);
    }
  };

  const handleDelete = async (fileId: string) => {
    if (!confirm('Are you sure you want to delete this file?')) return;

    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/vendor-content/${fileId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        setSuccess('File deleted successfully');
        fetchFiles();
        fetchStats();
      } else {
        throw new Error('Failed to delete file');
      }
    } catch (error) {
      console.error('Error deleting file:', error);
      setError('Failed to delete file');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedFiles.length === 0) {
      setError('Please select files to delete');
      return;
    }

    if (!confirm(`Are you sure you want to delete ${selectedFiles.length} file(s)?`)) return;

    try {
      const token = localStorage.getItem('admin_token');

      // Delete files one by one
      let deletedCount = 0;
      for (const fileId of selectedFiles) {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/vendor-content/${fileId}`,
          {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          }
        );

        if (response.ok) {
          deletedCount++;
        }
      }

      setSuccess(`Successfully deleted ${deletedCount} file(s)`);
      setSelectedFiles([]);
      fetchFiles();
      fetchStats();
    } catch (error) {
      console.error('Error deleting files:', error);
      setError('Failed to delete files');
    }
  };

  const handleEditSubmit = async () => {
    if (!selectedFile) return;

    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/vendor-content/${selectedFile._id}`,
        {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(editFormData),
        }
      );

      if (response.ok) {
        setSuccess('File updated successfully');
        setShowEditModal(false);
        setSelectedFile(null);
        fetchFiles();
      } else {
        throw new Error('Failed to update file');
      }
    } catch (error) {
      console.error('Error updating file:', error);
      setError('Failed to update file');
    }
  };

  const handleCopyUrl = (file: MediaFile) => {
    const lmdUrl = file.lmdLink
      ? `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/content/${file.lmdLink}`
      : file.cdnUrl || file.s3Url;
    navigator.clipboard.writeText(lmdUrl);
    setSuccess('LMD link copied to clipboard');
  };

  const openEditModal = (file: MediaFile) => {
    setSelectedFile(file);
    setEditFormData({
      category: file.category,
      tags: file.tags,
      description: file.description || '',
      accessLevel: file.accessLevel,
    });
    setShowEditModal(true);
  };

  const addTag = () => {
    if (newTag && !editFormData.tags.includes(newTag)) {
      setEditFormData({
        ...editFormData,
        tags: [...editFormData.tags, newTag]
      });
      setNewTag('');
    }
  };

  const removeTag = (tag: string) => {
    setEditFormData({
      ...editFormData,
      tags: editFormData.tags.filter(t => t !== tag)
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const getContentTypeIcon = (type: string) => {
    switch (type) {
      case 'image':
        return <ImageIcon className="h-5 w-5" />;
      case 'video':
        return <Video className="h-5 w-5" />;
      case 'document':
      case 'spreadsheet':
      case 'presentation':
        return <FileText className="h-5 w-5" />;
      default:
        return <File className="h-5 w-5" />;
    }
  };

  const getContentTypeColor = (type: string) => {
    switch (type) {
      case 'image':
        return 'text-blue-600 bg-blue-100';
      case 'video':
        return 'text-purple-600 bg-purple-100';
      case 'document':
        return 'text-green-600 bg-green-100';
      case 'spreadsheet':
        return 'text-yellow-600 bg-yellow-100';
      case 'presentation':
        return 'text-orange-600 bg-orange-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Content Gallery</h1>
          <p className="text-gray-600 text-sm sm:text-base">Manage your images, videos, documents, and other media files</p>
        </div>
        <div className="flex space-x-3 w-full sm:w-auto">
          <button
            onClick={() => fetchFiles()}
            disabled={loading}
            className="flex-1 sm:flex-none inline-flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => setShowUploadModal(true)}
            className="flex-1 sm:flex-none inline-flex justify-center items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
          >
            <Upload className="h-4 w-4 mr-2" />
            Upload Files
          </button>
        </div>
      </div>

      {/* Messages */}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center">
          <CheckCircle className="h-5 w-5 mr-2" />
          {success}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
          <AlertTriangle className="h-5 w-5 mr-2" />
          {error}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Folder className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Files</dt>
                  <dd className="text-2xl font-semibold text-gray-900">{stats.totalFiles}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ImageIcon className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Images</dt>
                  <dd className="text-2xl font-semibold text-gray-900">{stats.totalImages}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Video className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Videos</dt>
                  <dd className="text-2xl font-semibold text-gray-900">{stats.totalVideos}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FileText className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Documents</dt>
                  <dd className="text-2xl font-semibold text-gray-900">{stats.totalDocuments}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <BarChart3 className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Size</dt>
                  <dd className="text-2xl font-semibold text-gray-900">{stats.totalSizeMB} MB</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and View Options */}
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
        <div className="flex flex-col space-y-4">
          {/* Search and View Toggle */}
          <div className="flex justify-between gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search files..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500 text-sm"
              />
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => setShowMobileFilters(true)}
                className="h-[38px] w-[38px] sm:hidden flex items-center justify-center rounded-md text-gray-600 hover:bg-gray-100 border border-gray-300"
                aria-label="Filters"
              >
                <Filter className="h-5 w-5" />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`h-[38px] w-[38px] flex items-center justify-center rounded-md ${viewMode === 'grid' ? 'bg-green-100 text-green-700' : 'text-gray-600 hover:bg-gray-100 border border-gray-300 sm:border-transparent'}`}
                aria-label="Grid View"
              >
                <Grid3x3 className="h-5 w-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`h-[38px] w-[38px] flex items-center justify-center rounded-md ${viewMode === 'list' ? 'bg-green-100 text-green-700' : 'text-gray-600 hover:bg-gray-100 border border-gray-300 sm:border-transparent'}`}
                aria-label="List View"
              >
                <List className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Desktop Filters */}
          <div className="hidden sm:flex flex-wrap gap-2">
            <select
              value={contentTypeFilter}
              onChange={(e) => setContentTypeFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500 text-sm"
            >
              <option value="all">All Types</option>
              <option value="image">Images</option>
              <option value="video">Videos</option>
              <option value="document">Documents</option>
              <option value="spreadsheet">Spreadsheets</option>
              <option value="presentation">Presentations</option>
              <option value="archive">Archives</option>
              <option value="other">Other</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500 text-sm"
            >
              <option value="all">All Categories</option>
              <option value="product">Product</option>
              <option value="variant">Variant</option>
              <option value="category">Category</option>
              <option value="banner">Banner</option>
              <option value="catalog">Catalog</option>
              <option value="certificate">Certificate</option>
              <option value="marketing">Marketing</option>
              <option value="other">Other</option>
            </select>

            <select
              value={usageFilter}
              onChange={(e) => setUsageFilter(e.target.value as 'all' | 'used' | 'unused')}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500 text-sm"
            >
              <option value="all">All Files</option>
              <option value="used">Used</option>
              <option value="unused">Unused</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500 text-sm"
            >
              <option value="date">Sort by Date</option>
              <option value="name">Sort by Name</option>
              <option value="size">Sort by Size</option>
              <option value="usage">Sort by Usage</option>
            </select>

            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center justify-center text-sm"
            >
              {sortOrder === 'asc' ? '↑ Asc' : '↓ Desc'}
            </button>

            <button
              onClick={() => {
                setSearchTerm('');
                setContentTypeFilter('all');
                setCategoryFilter('all');
                setStatusFilter('ready');
                setUsageFilter('all');
              }}
              className="px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 text-sm whitespace-nowrap"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Filters Bottom Sheet */}
      {showMobileFilters && (
        <div
          className="fixed inset-0 z-50 sm:hidden transition-opacity bg-transparent"
          onClick={() => setShowMobileFilters(false)}
        >
          <div
            className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl max-h-[90vh] overflow-y-auto transform transition-transform"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag Handle Indicator */}
            <div className="flex justify-center pt-3 pb-2 sticky top-0 bg-white z-10 rounded-t-2xl">
              <div className="w-12 h-1.5 bg-gray-300 rounded-full"></div>
            </div>

            <div className="p-4 pt-0 space-y-4">
              <div>
                <select
                  value={contentTypeFilter}
                  onChange={(e) => setContentTypeFilter(e.target.value)}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-gray-700 bg-gray-50"
                >
                  <option value="all">All Content Types</option>
                  <option value="image">Images</option>
                  <option value="video">Videos</option>
                  <option value="document">Documents</option>
                  <option value="spreadsheet">Spreadsheets</option>
                  <option value="presentation">Presentations</option>
                  <option value="archive">Archives</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-gray-700 bg-gray-50"
                >
                  <option value="all">All Categories</option>
                  <option value="product">Product</option>
                  <option value="variant">Variant</option>
                  <option value="category">Category</option>
                  <option value="banner">Banner</option>
                  <option value="catalog">Catalog</option>
                  <option value="certificate">Certificate</option>
                  <option value="marketing">Marketing</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <select
                  value={usageFilter}
                  onChange={(e) => setUsageFilter(e.target.value as 'all' | 'used' | 'unused')}
                  className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-gray-700 bg-gray-50"
                >
                  <option value="all">All Usage</option>
                  <option value="used">Used</option>
                  <option value="unused">Unused</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortBy)}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 text-gray-700 bg-gray-50"
                  >
                    <option value="date">Sort by Date</option>
                    <option value="name">Sort by Name</option>
                    <option value="size">Sort by Size</option>
                    <option value="usage">Sort by Usage</option>
                  </select>
                </div>
                <div>
                  <button
                    onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                    className="w-full px-3 py-3 border border-gray-300 rounded-lg hover:bg-gray-100 flex items-center justify-center bg-gray-50 text-gray-700"
                  >
                    {sortOrder === 'asc' ? '↑ Ascending' : '↓ Descending'}
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t flex gap-3">
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setContentTypeFilter('all');
                    setCategoryFilter('all');
                    setStatusFilter('ready');
                    setUsageFilter('all');
                  }}
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-md hover:bg-gray-50 text-gray-700 font-medium"
                >
                  Clear All
                </button>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="flex-1 px-4 py-2.5 bg-green-600 text-white rounded-md hover:bg-green-700 font-medium"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        </div>
      )}


      {/* Bulk Actions */}
      {selectedFiles.length > 0 && (
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-green-500">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <span className="text-sm text-gray-600 font-medium">
              {selectedFiles.length} file(s) selected
            </span>
            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              <button
                onClick={handleBulkDelete}
                className="flex-1 sm:flex-none px-3 py-1.5 text-sm bg-red-100 text-red-800 rounded hover:bg-red-200 text-center"
              >
                Delete Selected
              </button>
              <button
                onClick={() => setSelectedFiles([])}
                className="flex-1 sm:flex-none px-3 py-1.5 text-sm bg-gray-100 text-gray-800 rounded hover:bg-gray-200 text-center"
              >
                Clear Selection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Files Grid/List */}
      <div className="bg-white rounded-lg shadow">
        {filteredFiles.length === 0 ? (
          <div className="text-center py-12">
            <Folder className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No files found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || contentTypeFilter !== 'all' || categoryFilter !== 'all'
                ? 'Try adjusting your search or filter criteria.'
                : 'Get started by uploading your first file.'
              }
            </p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="p-4 sm:p-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {filteredFiles.map((file) => (
              <div
                key={file._id}
                className="group relative bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
              >
                {/* Checkbox */}
                <div className="absolute top-2 left-2 z-10">
                  <input
                    type="checkbox"
                    checked={selectedFiles.includes(file._id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedFiles([...selectedFiles, file._id]);
                      } else {
                        setSelectedFiles(selectedFiles.filter(id => id !== file._id));
                      }
                    }}
                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                  />
                </div>

                {/* Preview */}
                <div className="aspect-square bg-gray-100 flex items-center justify-center">
                  {file.contentType === 'image' ? (
                    <img
                      src={file.cdnUrl || file.s3Url}
                      alt={file.originalName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className={`p-4 rounded-lg ${getContentTypeColor(file.contentType)}`}>
                      {getContentTypeIcon(file.contentType)}
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-3">
                  <p className="text-sm font-medium text-gray-900 truncate" title={file.originalName}>
                    {file.originalName}
                  </p>
                  <p className="text-xs text-gray-500">{formatFileSize(file.fileSize)}</p>
                  {file.isUsed && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 mt-1">
                      Used ({file.usageCount})
                    </span>
                  )}
                </div>

                {/* Actions (show on hover) */}
                <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                  <button
                    onClick={() => {
                      setSelectedFile(file);
                      setShowPreviewModal(true);
                    }}
                    className="p-2 bg-white rounded-full hover:bg-gray-100"
                    title="Preview"
                  >
                    <Eye className="h-4 w-4 text-gray-700" />
                  </button>
                  <button
                    onClick={() => openEditModal(file)}
                    className="p-2 bg-white rounded-full hover:bg-gray-100"
                    title="Edit"
                  >
                    <Edit className="h-4 w-4 text-gray-700" />
                  </button>
                  <button
                    onClick={() => handleCopyUrl(file)}
                    className="p-2 bg-white rounded-full hover:bg-gray-100"
                    title="Copy LMD Link"
                  >
                    <Copy className="h-4 w-4 text-gray-700" />
                  </button>
                  <button
                    onClick={() => handleDelete(file._id)}
                    className="p-2 bg-white rounded-full hover:bg-gray-100"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left">
                    <input
                      type="checkbox"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedFiles(filteredFiles.map(f => f._id));
                        } else {
                          setSelectedFiles([]);
                        }
                      }}
                      checked={selectedFiles.length === filteredFiles.length && filteredFiles.length > 0}
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Preview</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Size</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usage</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredFiles.map((file) => (
                  <tr key={file._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedFiles.includes(file._id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedFiles([...selectedFiles, file._id]);
                          } else {
                            setSelectedFiles(selectedFiles.filter(id => id !== file._id));
                          }
                        }}
                        className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                      />
                    </td>
                    <td className="px-6 py-4">
                      {file.contentType === 'image' ? (
                        <img
                          src={file.cdnUrl || file.s3Url}
                          alt={file.originalName}
                          className="h-10 w-10 rounded object-cover"
                        />
                      ) : (
                        <div className={`h-10 w-10 rounded flex items-center justify-center ${getContentTypeColor(file.contentType)}`}>
                          {getContentTypeIcon(file.contentType)}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{file.originalName}</div>
                      <div className="text-xs text-gray-500 truncate max-w-xs">{file.fileName}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getContentTypeColor(file.contentType)}`}>
                        {file.contentType}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{formatFileSize(file.fileSize)}</td>
                    <td className="px-6 py-4 text-sm">
                      {file.isUsed ? (
                        <span className="text-green-600">Used ({file.usageCount}x)</span>
                      ) : (
                        <span className="text-gray-500">Unused</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(file.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            setSelectedFile(file);
                            setShowPreviewModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-900"
                          title="Preview"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => openEditModal(file)}
                          className="text-green-600 hover:text-green-900"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleCopyUrl(file)}
                          className="text-purple-600 hover:text-purple-900"
                          title="Copy LMD Link"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(file._id)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-2xl shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-medium text-gray-900">Upload Files</h3>
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setUploadFiles([]);
                  setUploadProgress(0);
                  setUploadAccessLevel('vendor');
                  setUploadCategory('product');
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Access Level and Category Selection */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Access Level
                  </label>
                  <select
                    value={uploadAccessLevel}
                    onChange={(e) => setUploadAccessLevel(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="vendor">Vendor Only</option>
                    <option value="private">Private</option>
                    <option value="public">Public</option>
                    <option value="restricted">Restricted</option>
                  </select>
                  <p className="mt-1 text-xs text-gray-500">
                    {uploadAccessLevel === 'vendor' && 'Accessible by you and your store'}
                    {uploadAccessLevel === 'private' && 'Only you can access'}
                    {uploadAccessLevel === 'public' && 'Anyone can access'}
                    {uploadAccessLevel === 'restricted' && 'Specific users only'}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="product">Product</option>
                    <option value="variant">Variant</option>
                    <option value="category">Category</option>
                    <option value="banner">Banner</option>
                    <option value="catalog">Catalog</option>
                    <option value="certificate">Certificate</option>
                    <option value="marketing">Marketing</option>
                    <option value="other">Other</option>
                  </select>
                  <p className="mt-1 text-xs text-gray-500">
                    Organize your files by category
                  </p>
                </div>
              </div>

              {/* Settings Summary */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <CheckCircle className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-blue-800">
                      <span className="font-medium">Upload Settings:</span> Files will be uploaded as{' '}
                      <span className="font-semibold">
                        {uploadAccessLevel === 'vendor' && 'Vendor Only'}
                        {uploadAccessLevel === 'private' && 'Private'}
                        {uploadAccessLevel === 'public' && 'Public'}
                        {uploadAccessLevel === 'restricted' && 'Restricted'}
                      </span>
                      {' '}in the{' '}
                      <span className="font-semibold capitalize">{uploadCategory}</span> category.
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                <div className="text-center">
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="mt-4">
                    <label htmlFor="file-upload-modal" className="cursor-pointer">
                      <span className="mt-2 block text-sm font-medium text-gray-900">
                        {uploadFiles.length > 0
                          ? `${uploadFiles.length} file(s) selected`
                          : 'Choose files or drag and drop'}
                      </span>
                      <span className="mt-1 block text-xs text-gray-500">
                        Images, videos, documents up to 50MB each
                      </span>
                      <input
                        id="file-upload-modal"
                        name="file-upload-modal"
                        type="file"
                        multiple
                        className="sr-only"
                        onChange={handleFileUpload}
                        disabled={uploadLoading}
                      />
                    </label>
                  </div>
                </div>

                {uploadFiles.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {uploadFiles.map((file, index) => (
                      <div key={index} className="flex items-center justify-between text-sm text-gray-600 bg-gray-50 p-2 rounded">
                        <span>{file.name}</span>
                        <span className="text-xs">{formatFileSize(file.size)}</span>
                      </div>
                    ))}
                  </div>
                )}

                {uploadProgress > 0 && uploadProgress < 100 && (
                  <div className="mt-4">
                    <div className="relative pt-1">
                      <div className="flex mb-2 items-center justify-between">
                        <div>
                          <span className="text-xs font-semibold inline-block text-blue-600">
                            Uploading...
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-semibold inline-block text-blue-600">
                            {Math.round(uploadProgress)}%
                          </span>
                        </div>
                      </div>
                      <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-blue-200">
                        <div
                          style={{ width: `${uploadProgress}%` }}
                          className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-500 transition-all duration-300"
                        ></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowUploadModal(false);
                    setUploadFiles([]);
                    setUploadProgress(0);
                    setUploadAccessLevel('vendor');
                    setUploadCategory('product');
                  }}
                  disabled={uploadLoading}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpload}
                  disabled={uploadFiles.length === 0 || uploadLoading}
                  className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:opacity-50"
                >
                  {uploadLoading ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin inline" />
                      Uploading...
                    </>
                  ) : (
                    'Upload Files'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {showPreviewModal && selectedFile && (
        <div className="fixed inset-0 bg-black bg-opacity-75 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
          <div className="relative bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-lg font-medium text-gray-900">{selectedFile.originalName}</h3>
              <button
                onClick={() => {
                  setShowPreviewModal(false);
                  setSelectedFile(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto max-h-[70vh]">
              {selectedFile.contentType === 'image' ? (
                <img
                  src={selectedFile.cdnUrl || selectedFile.s3Url}
                  alt={selectedFile.originalName}
                  className="w-full h-auto max-h-[60vh] object-contain"
                />
              ) : selectedFile.contentType === 'video' ? (
                <video
                  src={selectedFile.cdnUrl || selectedFile.s3Url}
                  controls
                  className="w-full h-auto max-h-[60vh]"
                />
              ) : (
                <div className="text-center py-12">
                  <div className={`inline-flex p-4 rounded-lg ${getContentTypeColor(selectedFile.contentType)}`}>
                    {getContentTypeIcon(selectedFile.contentType)}
                  </div>
                  <p className="mt-4 text-sm text-gray-600">Preview not available for this file type</p>
                  <a
                    href={selectedFile.s3Url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center mt-4 px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-800"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Open in new tab
                  </a>
                </div>
              )}

              <div className="mt-4 p-4 bg-gray-50 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">File Size:</span>
                  <span className="text-gray-900 font-medium">{formatFileSize(selectedFile.fileSize)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Type:</span>
                  <span className="text-gray-900 font-medium">{selectedFile.contentType}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Usage:</span>
                  <span className="text-gray-900 font-medium">
                    {selectedFile.isUsed ? `Used ${selectedFile.usageCount}x` : 'Unused'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Uploaded:</span>
                  <span className="text-gray-900 font-medium">
                    {new Date(selectedFile.createdAt).toLocaleString()}
                  </span>
                </div>
                {selectedFile.lmdLink && (
                  <div className="flex justify-between text-sm items-center">
                    <span className="text-gray-600">LMD Link:</span>
                    <div className="flex items-center gap-2">
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {selectedFile.lmdLink.substring(0, 16)}...
                      </code>
                      <button
                        onClick={() => handleCopyUrl(selectedFile)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Copy full link"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
                {selectedFile.tags && selectedFile.tags.length > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tags:</span>
                    <div className="flex flex-wrap gap-1">
                      {selectedFile.tags.map((tag, i) => (
                        <span key={i} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end space-x-3 p-4 border-t">
              <button
                onClick={() => handleCopyUrl(selectedFile)}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <Copy className="h-4 w-4 mr-2" />
                Copy LMD Link
              </button>
              <a
                href={selectedFile.s3Url}
                download
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedFile && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-2xl shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-medium text-gray-900">Edit File</h3>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setSelectedFile(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  value={editFormData.category}
                  onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                >
                  <option value="product">Product</option>
                  <option value="variant">Variant</option>
                  <option value="category">Category</option>
                  <option value="banner">Banner</option>
                  <option value="catalog">Catalog</option>
                  <option value="certificate">Certificate</option>
                  <option value="marketing">Marketing</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Access Level</label>
                <select
                  value={editFormData.accessLevel}
                  onChange={(e) => setEditFormData({ ...editFormData, accessLevel: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                >
                  <option value="private">Private</option>
                  <option value="vendor">Vendor</option>
                  <option value="public">Public</option>
                  <option value="restricted">Restricted</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={editFormData.description}
                  onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  placeholder="Enter file description..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
                <div className="flex space-x-2 mb-2">
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    placeholder="Add a tag..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  />
                  <button
                    onClick={addTag}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {editFormData.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                    >
                      {tag}
                      <button
                        onClick={() => removeTag(tag)}
                        className="ml-2 text-blue-600 hover:text-blue-800"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedFile(null);
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleEditSubmit}
                  className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


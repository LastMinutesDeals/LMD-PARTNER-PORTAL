'use client';

import { useState, useEffect } from 'react';
import {
  Search,
  Grid3x3,
  List,
  Image as ImageIcon,
  X,
  Check,
  Folder,
  RefreshCw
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

interface ContentLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (selectedImages: Array<{ url: string; is_primary: boolean }>) => void;
  multiple?: boolean;
  maxSelection?: number;
}

type ViewMode = 'grid' | 'list';

export default function ContentLibraryModal({
  isOpen,
  onClose,
  onSelect,
  multiple = true,
  maxSelection = 10
}: ContentLibraryModalProps) {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [filteredFiles, setFilteredFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<MediaFile[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [contentTypeFilter, setContentTypeFilter] = useState<string>('image');

  useEffect(() => {
    if (isOpen) {
      fetchFiles();
      setSelectedFiles([]);
      setSearchTerm('');
    }
  }, [isOpen]);

  useEffect(() => {
    filterFiles();
  }, [files, searchTerm, contentTypeFilter]);

  const fetchFiles = async () => {
    try {
      setLoading(true);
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
    } finally {
      setLoading(false);
    }
  };

  const filterFiles = () => {
    let filtered = [...files];

    // Filter by content type (only show images by default)
    if (contentTypeFilter !== 'all') {
      filtered = filtered.filter(file => file.contentType === contentTypeFilter);
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(file =>
        file.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        file.originalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        file.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        file.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    setFilteredFiles(filtered);
  };

  const handleFileSelect = (file: MediaFile) => {
    if (!multiple) {
      setSelectedFiles([file]);
    } else {
      const isSelected = selectedFiles.find(f => f._id === file._id);
      if (isSelected) {
        setSelectedFiles(selectedFiles.filter(f => f._id !== file._id));
      } else if (selectedFiles.length < maxSelection) {
        setSelectedFiles([...selectedFiles, file]);
      }
    }
  };

  const handleConfirmSelection = () => {
    const selectedImages = selectedFiles.map((file, index) => ({
      url: file.cdnUrl || file.s3Url,
      is_primary: index === 0 && selectedFiles.length > 0
    }));
    onSelect(selectedImages);
    onClose();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-4 mx-auto p-5 border w-11/12 max-w-6xl shadow-lg rounded-md bg-white max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-lg font-medium text-gray-900">Select Images from Content Library</h3>
            <p className="text-sm text-gray-500">
              {selectedFiles.length} of {maxSelection} selected
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search images..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="flex space-x-2">
            <select
              value={contentTypeFilter}
              onChange={(e) => setContentTypeFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="image">Images Only</option>
              <option value="all">All Types</option>
            </select>

            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md ${viewMode === 'grid' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              <Grid3x3 className="h-5 w-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md ${viewMode === 'list' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              <List className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
              <span className="ml-2">Loading images...</span>
            </div>
          ) : filteredFiles.length === 0 ? (
            <div className="text-center py-12">
              <Folder className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No images found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm ? 'Try adjusting your search criteria.' : 'No images in your content library.'}
              </p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 p-4">
              {filteredFiles.map((file) => {
                const isSelected = selectedFiles.find(f => f._id === file._id);
                return (
                  <div
                    key={file._id}
                    onClick={() => handleFileSelect(file)}
                    className={`group relative bg-white border-2 rounded-lg overflow-hidden cursor-pointer hover:shadow-lg transition-all ${
                      isSelected ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {/* Selection indicator */}
                    {isSelected && (
                      <div className="absolute top-2 right-2 z-10">
                        <div className="bg-blue-600 text-white rounded-full p-1">
                          <Check className="h-4 w-4" />
                        </div>
                      </div>
                    )}

                    {/* Image preview */}
                    <div className="aspect-square bg-gray-100 flex items-center justify-center">
                      {file.contentType === 'image' ? (
                        <img
                          src={file.cdnUrl || file.s3Url}
                          alt={file.originalName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="p-4 rounded-lg text-gray-400">
                          <ImageIcon className="h-8 w-8" />
                        </div>
                      )}
                    </div>

                    {/* File info */}
                    <div className="p-2">
                      <p className="text-xs font-medium text-gray-900 truncate" title={file.originalName}>
                        {file.originalName}
                      </p>
                      <p className="text-xs text-gray-500">{formatFileSize(file.fileSize)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Select</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Preview</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Size</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredFiles.map((file) => {
                    const isSelected = selectedFiles.find(f => f._id === file._id);
                    return (
                      <tr 
                        key={file._id} 
                        onClick={() => handleFileSelect(file)}
                        className={`hover:bg-gray-50 cursor-pointer ${isSelected ? 'bg-blue-50' : ''}`}
                      >
                        <td className="px-6 py-4">
                          <input
                            type="checkbox"
                            checked={!!isSelected}
                            onChange={() => handleFileSelect(file)}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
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
                            <div className="h-10 w-10 rounded bg-gray-100 flex items-center justify-center">
                              <ImageIcon className="h-5 w-5 text-gray-400" />
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">{file.originalName}</div>
                          <div className="text-xs text-gray-500 truncate max-w-xs">{file.fileName}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">{formatFileSize(file.fileSize)}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {new Date(file.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center pt-4 border-t">
          <div className="text-sm text-gray-600">
            {selectedFiles.length > 0 && (
              <span>
                {selectedFiles.length} image{selectedFiles.length !== 1 ? 's' : ''} selected
              </span>
            )}
          </div>
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmSelection}
              disabled={selectedFiles.length === 0}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Select {selectedFiles.length > 0 ? `(${selectedFiles.length})` : ''}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

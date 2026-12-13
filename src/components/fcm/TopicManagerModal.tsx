'use client';

import { useState, useEffect } from 'react';
import { X, Plus, Users, Trash2, Settings, Loader2, Edit2 } from 'lucide-react';
import { getTopics, createTopic, updateTopic, deleteTopic, type Topic } from '@/lib/api/fcm';

interface TopicManagerModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function TopicManagerModal({ onClose, onSuccess }: TopicManagerModalProps) {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTopicName, setNewTopicName] = useState('');
  const [newTopicDesc, setNewTopicDesc] = useState('');
  const [newTopicCategory, setNewTopicCategory] = useState('custom');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchTopics();
  }, []);

  const fetchTopics = async () => {
    try {
      setLoading(true);
      const data = await getTopics();
      setTopics(data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch topics:', error);
      // Fallback to empty list
      setTopics([]);
      setLoading(false);
    }
  };

  const handleAddTopic = async () => {
    if (!newTopicName.trim() || !newTopicDesc.trim()) {
      setError('Topic name and description are required');
      return;
    }

    try {
      setError(null);
      setSuccess(null);
      await createTopic({
        name: newTopicName.trim().toLowerCase(),
        description: newTopicDesc.trim(),
        category: newTopicCategory,
      });
      setSuccess('Topic created successfully!');
      setNewTopicName('');
      setNewTopicDesc('');
      setNewTopicCategory('custom');
      setShowAddForm(false);
      fetchTopics();
      setTimeout(() => setSuccess(null), 3000);
    } catch (error: any) {
      console.error('Failed to create topic:', error);
      setError(error.message || 'Failed to create topic');
    }
  };

  const handleUpdateTopic = async (topic: Topic) => {
    if (!editingTopic) return;

    try {
      setError(null);
      setSuccess(null);
      await updateTopic(editingTopic._id!, {
        description: editingTopic.description,
        category: editingTopic.category,
        is_active: editingTopic.is_active,
      });
      setSuccess('Topic updated successfully!');
      setEditingTopic(null);
      fetchTopics();
      setTimeout(() => setSuccess(null), 3000);
    } catch (error: any) {
      console.error('Failed to update topic:', error);
      setError(error.message || 'Failed to update topic');
    }
  };

  const handleDeleteTopic = async (topic: Topic) => {
    if (!topic._id) return;
    
    if (topic.is_system) {
      setError('Cannot delete system topics');
      setTimeout(() => setError(null), 3000);
      return;
    }

    if (!confirm(`Are you sure you want to delete the topic "${topic.name}"?`)) return;

    try {
      setError(null);
      setSuccess(null);
      await deleteTopic(topic._id);
      setSuccess('Topic deleted successfully!');
      fetchTopics();
      setTimeout(() => setSuccess(null), 3000);
    } catch (error: any) {
      console.error('Failed to delete topic:', error);
      setError(error.message || 'Failed to delete topic');
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
      <div className="relative bg-white rounded-lg shadow-xl max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">Manage Topics</h3>
            <p className="text-sm text-gray-600 mt-1">Create and manage notification topics</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Success/Error Messages */}
          {success && (
            <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg">
              {success}
            </div>
          )}
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          {/* Add Topic Button */}
          {!showAddForm && !editingTopic && (
            <button
              onClick={() => setShowAddForm(true)}
              className="w-full mb-6 flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
            >
              <Plus className="h-5 w-5 mr-2" />
              <span className="font-medium">Create New Topic</span>
            </button>
          )}

          {/* Add Topic Form */}
          {showAddForm && !editingTopic && (
            <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-4">Create New Topic</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Topic Name
                  </label>
                  <input
                    type="text"
                    value={newTopicName}
                    onChange={(e) => setNewTopicName(e.target.value)}
                    placeholder="e.g., flash_sales"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-600 mt-1">
                    Use lowercase letters, numbers, underscores, and hyphens only
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <input
                    type="text"
                    value={newTopicDesc}
                    onChange={(e) => setNewTopicDesc(e.target.value)}
                    placeholder="Brief description of this topic"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={newTopicCategory}
                    onChange={(e) => setNewTopicCategory(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="custom">Custom</option>
                    <option value="marketing">Marketing</option>
                    <option value="transactional">Transactional</option>
                    <option value="promotional">Promotional</option>
                  </select>
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => {
                      setShowAddForm(false);
                      setNewTopicName('');
                      setNewTopicDesc('');
                      setNewTopicCategory('custom');
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddTopic}
                    disabled={!newTopicName.trim() || !newTopicDesc.trim()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Create Topic
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Edit Topic Form */}
          {editingTopic && (
            <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-4">Edit Topic</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Topic Name
                  </label>
                  <input
                    type="text"
                    value={editingTopic.name}
                    disabled
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600"
                  />
                  <p className="text-xs text-gray-600 mt-1">Topic name cannot be changed</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <input
                    type="text"
                    value={editingTopic.description}
                    onChange={(e) =>
                      setEditingTopic({ ...editingTopic, description: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                {!editingTopic.is_system && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category
                      </label>
                      <select
                        value={editingTopic.category || 'custom'}
                        onChange={(e) =>
                          setEditingTopic({ ...editingTopic, category: e.target.value as any })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="custom">Custom</option>
                        <option value="marketing">Marketing</option>
                        <option value="transactional">Transactional</option>
                        <option value="promotional">Promotional</option>
                      </select>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="is_active"
                        checked={editingTopic.is_active !== false}
                        onChange={(e) =>
                          setEditingTopic({ ...editingTopic, is_active: e.target.checked })
                        }
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <label htmlFor="is_active" className="ml-2 text-sm text-gray-700">
                        Active
                      </label>
                    </div>
                  </>
                )}
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => setEditingTopic(null)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleUpdateTopic(editingTopic)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Topics List */}
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            </div>
          ) : (
            <div className="space-y-3">
              {topics.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No topics found</p>
                </div>
              ) : (
                topics.map((topic) => (
                  <div
                    key={topic._id || topic.name}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-gray-200"
                  >
                    <div className="flex items-center space-x-4 flex-1">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Users className="h-5 w-5 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h5 className="font-medium text-gray-900">{topic.name}</h5>
                          {topic.is_system && (
                            <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-800 rounded">
                              System
                            </span>
                          )}
                          {topic.is_active === false && (
                            <span className="px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-800 rounded">
                              Inactive
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">{topic.description}</p>
                        <div className="flex items-center space-x-4 mt-1">
                          <p className="text-xs text-gray-500">
                            {(topic.subscribers ?? topic.subscriber_count ?? 0).toLocaleString()} subscribers
                          </p>
                          {topic.category && (
                            <span className="text-xs text-gray-500 capitalize">
                              {topic.category}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setEditingTopic(topic)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit topic"
                      >
                        <Edit2 className="h-5 w-5" />
                      </button>
                      {!topic.is_system && (
                        <button
                          onClick={() => handleDeleteTopic(topic)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete topic"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}


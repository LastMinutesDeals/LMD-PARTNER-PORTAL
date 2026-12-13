'use client';

import { useState } from 'react';
import { buildS3Url, isValidS3Url, API_CONFIG } from '../../config/api';

export default function S3ImageTest() {
  const [testKey, setTestKey] = useState('advertising/banners/banner-1751981578601.jpg');
  const [generatedUrl, setGeneratedUrl] = useState('');
  const [isValid, setIsValid] = useState(false);

  const testUrlConstruction = () => {
    try {
      const url = buildS3Url(testKey);
      setGeneratedUrl(url);
      setIsValid(isValidS3Url(url));
      console.log('S3 Configuration:', API_CONFIG.S3);
      console.log('Generated URL:', url);
      console.log('Is Valid:', isValidS3Url(url));
    } catch (error) {
      console.error('Error generating URL:', error);
      setGeneratedUrl('Error: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setIsValid(false);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h3 className="text-lg font-medium mb-4">S3 URL Test</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            S3 Key
          </label>
          <input
            type="text"
            value={testKey}
            onChange={(e) => setTestKey(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2"
            placeholder="Enter S3 key"
          />
        </div>

        <button
          onClick={testUrlConstruction}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Generate URL
        </button>

        {generatedUrl && (
          <div className="space-y-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">Generated URL:</label>
              <div className="mt-1 p-2 bg-gray-100 rounded text-sm break-all">
                {generatedUrl}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Valid S3 URL:</label>
              <span className={`inline-block px-2 py-1 rounded text-sm ${
                isValid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {isValid ? 'Yes' : 'No'}
              </span>
            </div>

            {isValid && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Image Preview:</label>
                <div className="mt-2">
                  <img
                    src={generatedUrl}
                    alt="Test image"
                    className="max-w-full h-32 object-cover rounded border"
                    onError={(e) => {
                      console.error('Image failed to load:', generatedUrl);
                      e.currentTarget.style.display = 'none';
                    }}
                    onLoad={() => {
                      console.log('Image loaded successfully:', generatedUrl);
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-4 p-3 bg-gray-50 rounded">
          <h4 className="font-medium text-sm text-gray-700 mb-2">S3 Configuration:</h4>
          <div className="text-xs text-gray-600">
            <div>Bucket: {API_CONFIG.S3.BUCKET_NAME}</div>
            <div>Region: {API_CONFIG.S3.REGION}</div>
          </div>
        </div>
      </div>
    </div>
  );
} 
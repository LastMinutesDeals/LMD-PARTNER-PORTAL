'use client';

import { RotateCcw, Clock, Percent } from 'lucide-react';

interface VariantCancellationProps {
  formData: {
    cancellation_policy: {
      allowed: boolean;
      refund_percentage: number;
      cancellation_window: number;
    };
  };
  updateFormData: (field: any, value: any) => void;
  updateNestedField: (field: string, nestedField: string, value: any) => void;
}

export default function VariantCancellation({ formData, updateFormData, updateNestedField }: VariantCancellationProps) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <RotateCcw className="h-5 w-5 text-red-600" />
        <h2 className="text-lg font-semibold text-gray-900">Cancellation Policy</h2>
      </div>

      <div className="space-y-6">
        {/* Cancellation Allowed */}
        <div>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={formData.cancellation_policy.allowed}
              onChange={(e) => updateNestedField('cancellation_policy', 'allowed', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm font-medium text-gray-700">Allow Cancellations</span>
          </label>
          <p className="text-sm text-gray-500 mt-1 ml-7">
            When enabled, customers can cancel their bookings
          </p>
        </div>

        {formData.cancellation_policy.allowed && (
          <>
            {/* Refund Percentage */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Refund Percentage
                </label>
                <div className="flex items-center gap-2">
                  <Percent className="h-4 w-4 text-gray-400" />
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.cancellation_policy.refund_percentage || ''}
                    onChange={(e) => updateNestedField('cancellation_policy', 'refund_percentage', parseInt(e.target.value) || 0)}
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="100"
                  />
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Percentage of amount to refund (0-100%)
                </p>
              </div>

              {/* Cancellation Window */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cancellation Window (hours)
                </label>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-gray-400" />
                  <input
                    type="number"
                    min="0"
                    value={formData.cancellation_policy.cancellation_window || ''}
                    onChange={(e) => updateNestedField('cancellation_policy', 'cancellation_window', parseInt(e.target.value) || 0)}
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="24"
                  />
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Hours before the event/booking when cancellation is allowed
                </p>
              </div>
            </div>

            {/* Policy Summary */}
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <h3 className="text-sm font-medium text-green-800 mb-2">Cancellation Policy Summary</h3>
              <div className="text-sm text-green-700 space-y-1">
                <p>• Cancellations are <strong>allowed</strong></p>
                <p>• Refund amount: <strong>{formData.cancellation_policy.refund_percentage}%</strong> of booking value</p>
                <p>• Cancellation deadline: <strong>{formData.cancellation_policy.cancellation_window} hours</strong> before the event</p>
                {formData.cancellation_policy.refund_percentage === 100 && (
                  <p className="font-medium">✓ Full refund policy</p>
                )}
                {formData.cancellation_policy.refund_percentage === 0 && (
                  <p className="font-medium text-orange-600">⚠ No refund policy</p>
                )}
              </div>
            </div>
          </>
        )}

        {!formData.cancellation_policy.allowed && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4 text-red-600" />
              <span className="text-sm text-red-800">
                <strong>No Cancellations:</strong> Customers cannot cancel their bookings once confirmed.
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> Cancellation policies are important for time-based products and help manage customer expectations.
        </p>
      </div>
    </div>
  );
} 
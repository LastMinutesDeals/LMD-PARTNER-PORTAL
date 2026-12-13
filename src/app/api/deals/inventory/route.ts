import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const variantId = searchParams.get('variant_id');
    const vendorStoreId = searchParams.get('vendor_store_id');

    // Build query parameters
    const queryParams = new URLSearchParams();
    if (variantId) {
      queryParams.append('variant_id', variantId);
    }
    if (vendorStoreId) {
      queryParams.append('vendor_store_id', vendorStoreId);
    }

    // Get the token from the request headers
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');

    if (!token) {
      return NextResponse.json(
        { error: 'Authentication token required' },
        { status: 401 }
      );
    }

    // Make request to backend API
    const backendUrl = (process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_BASE_URL || '').replace(/\/+$/, '').replace(/\/lmd\/api(?:\/v1)?$/, '');
    const response = await fetch(`${backendUrl}/lmd/api/v1/retail/deals/inventory?${queryParams}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        { error: errorData.message || 'Failed to fetch deal inventory' },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching deal inventory:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 
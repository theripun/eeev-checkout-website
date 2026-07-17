import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface PaymentRequest {
  eventId: string;
  attendeeData: {
    name: string;
    email: string;
    phone: string;
  };
  amount: number;
}

export interface PaymentResponse {
  success: boolean;
  data?: {
    paymentId: string;
    merchantOrderId: string;
    orderId: string;
    redirectUrl: string;
    amount: number;
    breakdown: {
      baseAmount: number;
      platformFee: number;
      gst: number;
      totalAmount: number;
    };
  };
  message?: string;
}

export const createPayment = async (paymentData: PaymentRequest, token: string): Promise<PaymentResponse> => {
  try {
    const response = await api.post('/payments/create', paymentData, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('Payment creation error:', error);
    if (axios.isAxiosError(error) && error.response) {
      return {
        success: false,
        message: error.response.data?.message || 'Failed to create payment'
      };
    }
    return {
      success: false,
      message: 'Network error occurred'
    };
  }
};

export const checkPaymentStatus = async (merchantOrderId: string, token: string): Promise<any> => {
  try {
    const response = await api.get(`/payments/status/${merchantOrderId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('Payment status check error:', error);
    if (axios.isAxiosError(error) && error.response) {
      return {
        success: false,
        message: error.response.data?.message || 'Failed to check payment status'
      };
    }
    return {
      success: false,
      message: 'Network error occurred'
    };
  }
};

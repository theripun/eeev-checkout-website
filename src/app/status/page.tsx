'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { checkPaymentStatus } from '@/lib/api';
import { cn } from '@/lib/utils';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  Loader2, 
  ArrowLeft,
  CreditCard,
  Calendar,
  User,
  Shield
} from 'lucide-react';

interface PaymentStatus {
  success: boolean;
  data?: {
    status: string;
    amount: number;
    merchantOrderId: string;
    orderId: string;
    transactionId?: string;
    paymentMode?: string;
    timestamp?: number;
  };
  message?: string;
}

function PaymentStatusPageContent() {
  const searchParams = useSearchParams();
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);

  // Ensure we're on the client side
  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;

    const checkStatus = async () => {
      try {
        const merchantOrderId = searchParams.get('orderId');
        const urlToken = searchParams.get('token');

        if (!merchantOrderId) {
          setError('No payment reference found');
          setIsLoading(false);
          return;
        }

        // Get token from URL or localStorage
        let authToken = urlToken;
        if (!authToken) {
          authToken = localStorage.getItem('token');
        }
        
        if (!authToken) {
          setError('Authentication token required');
          setIsLoading(false);
          return;
        }

        setToken(authToken);

        // Check payment status from server
        const response = await checkPaymentStatus(merchantOrderId, authToken);
        setPaymentStatus(response);
        setIsLoading(false);
      } catch (err) {
        console.error('Error checking payment status:', err);
        setError('Failed to check payment status');
        setIsLoading(false);
      }
    };

    checkStatus();
  }, [searchParams, isClient]);

  const handleGoBack = () => {
    window.history.back();
  };

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'success':
        return (
          <div className="w-16 h-16 bg-green-50 flex items-center justify-center">
            <CheckCircle className="h-8 w-8 text-green-500" />
          </div>
        );
      case 'failed':
      case 'error':
        return (
          <div className="w-16 h-16 bg-red-50 flex items-center justify-center">
            <XCircle className="h-8 w-8 text-red-500" />
          </div>
        );
      case 'pending':
        return (
          <div className="w-16 h-16 bg-yellow-50 flex items-center justify-center">
            <Clock className="h-8 w-8 text-yellow-500" />
          </div>
        );
      default:
        return (
          <div className="w-16 h-16 bg-gray-50 flex items-center justify-center">
            <Clock className="h-8 w-8 text-gray-500" />
          </div>
        );
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'success':
        return 'text-green-600';
      case 'failed':
      case 'error':
        return 'text-red-600';
      case 'pending':
        return 'text-yellow-600';
      default:
        return 'text-gray-600';
    }
  };

  const getStatusMessage = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'success':
        return 'Payment Successful!';
      case 'failed':
      case 'error':
        return 'Payment Failed';
      case 'pending':
        return 'Payment Pending';
      default:
        return 'Payment Status Unknown';
    }
  };

  // Don't render anything until we're on the client side
  if (!isClient) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-gray-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-gray-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Checking payment status...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="bg-white border border-gray-300 p-8 text-center">
            <div className="w-16 h-16 bg-red-50 flex items-center justify-center mx-auto mb-4">
              <XCircle className="h-8 w-8 text-red-500" />
            </div>
            <h1 className="text-xl font-semibold text-gray-900 mb-2">Error</h1>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={handleGoBack}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white hover:bg-gray-800 transition-colors font-medium"
            >
              <ArrowLeft className="h-4 w-4" />
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!paymentStatus) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="bg-white border border-gray-300 p-8 text-center">
            <div className="w-16 h-16 bg-red-50 flex items-center justify-center mx-auto mb-4">
              <XCircle className="h-8 w-8 text-red-500" />
            </div>
            <h1 className="text-xl font-semibold text-gray-900 mb-2">Payment Not Found</h1>
            <p className="text-gray-600 mb-6">The payment details could not be retrieved.</p>
            <button
              onClick={handleGoBack}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white hover:bg-gray-800 transition-colors font-medium"
            >
              <ArrowLeft className="h-4 w-4" />
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const status = paymentStatus.data?.status || 'unknown';
  const isSuccess = status.toLowerCase() === 'completed' || status.toLowerCase() === 'success';

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="mb-6">
            {getStatusIcon(status)}
          </div>
          <h1 className={cn("text-3xl font-bold mb-3", getStatusColor(status))}>
            {getStatusMessage(status)}
          </h1>
          <p className="text-gray-600 text-lg">
            {isSuccess 
              ? "Your payment has been processed successfully. You will receive a confirmation email shortly."
              : "There was an issue processing your payment. Please try again."
            }
          </p>
        </div>

        {/* Payment Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Grid 1: Amount */}
          {paymentStatus.data?.amount && (
            <div className="bg-white border border-gray-300 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-gray-100 flex items-center justify-center">
                  <CreditCard className="h-4 w-4 text-gray-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Amount</h3>
              </div>
              <p className="text-2xl font-bold text-gray-900">₹{paymentStatus.data.amount}</p>
            </div>
          )}

          {/* Grid 2: Order ID */}
          {paymentStatus.data?.merchantOrderId && (
            <div className="bg-white border border-gray-300 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-gray-100 flex items-center justify-center">
                  <Calendar className="h-4 w-4 text-gray-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Order ID</h3>
              </div>
              <p className="font-mono text-sm text-gray-900 break-all">
                {paymentStatus.data.merchantOrderId}
              </p>
            </div>
          )}

          {/* Grid 3: Transaction ID */}
          {paymentStatus.data?.orderId && (
            <div className="bg-white border border-gray-300 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-gray-100 flex items-center justify-center">
                  <User className="h-4 w-4 text-gray-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Transaction ID</h3>
              </div>
              <p className="font-mono text-sm text-gray-900 break-all">
                {paymentStatus.data.orderId}
              </p>
            </div>
          )}

          {/* Grid 4: Payment Method */}
          {paymentStatus.data?.paymentMode && (
            <div className="bg-white border border-gray-300 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 bg-gray-100 flex items-center justify-center">
                  <Shield className="h-4 w-4 text-gray-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Payment Method</h3>
              </div>
              <p className="font-medium text-gray-900">{paymentStatus.data.paymentMode}</p>
            </div>
          )}
        </div>

        {/* Status Message */}
        <div className="mb-8">
          {isSuccess ? (
            <div className="bg-green-50 border border-green-300 p-6">
              <div className="flex items-center gap-3 text-green-700">
                <CheckCircle className="h-5 w-5" />
                <span className="font-medium">Payment completed successfully!</span>
              </div>
              <p className="text-green-600 text-sm mt-2">
                You will receive a confirmation email with your ticket details.
              </p>
            </div>
          ) : (
            <div className="bg-yellow-50 border border-yellow-300 p-6">
              <div className="flex items-center gap-3 text-yellow-700">
                <Clock className="h-5 w-5" />
                <span className="font-medium">Payment is being processed</span>
              </div>
              <p className="text-yellow-600 text-sm mt-2">
                Please wait while we confirm your payment status.
              </p>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="text-center mb-8">
          <button
            onClick={handleGoBack}
            className="inline-flex items-center gap-2 px-8 py-4 bg-gray-900 text-white hover:bg-gray-800 transition-colors font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Event
          </button>
        </div>

        {/* Additional Information */}
        <div className="bg-gray-50 border border-gray-300 p-6">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-blue-100 flex items-center justify-center flex-shrink-0">
              <Shield className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Need Help?</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                If you have any questions about your payment or ticket, please contact our support team.
                You can reach us at support@eeev.in or call us at +91-XXXXXXXXXX.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PaymentStatusPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-gray-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading...</p>
        </div>
      </div>
    }>
      <PaymentStatusPageContent />
    </Suspense>
  );
}

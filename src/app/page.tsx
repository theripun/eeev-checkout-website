'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { decryptPaymentData, type PaymentData } from '@/lib/crypto';
import { createPayment, type PaymentResponse } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useClient } from '@/hooks/use-client';
import { 
  CreditCard, 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  MapPin, 
  Loader2, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  ArrowLeft,
  Shield,
  Lock
} from 'lucide-react';

function CheckoutPageContent() {
  const searchParams = useSearchParams();
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentResponse, setPaymentResponse] = useState<PaymentResponse | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);

  // Ensure we're on the client side
  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;

    const initializeCheckout = async () => {
      try {
        const encryptedData = searchParams.get('data');
        const urlToken = searchParams.get('token');
        
        if (!encryptedData) {
          setError('No payment data provided');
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

        // Decrypt the payment data
        const decryptedData = decryptPaymentData(encryptedData);
        setPaymentData(decryptedData);
        setIsLoading(false);
      } catch (err) {
        console.error('Error initializing checkout:', err);
        setError(err instanceof Error ? err.message : 'Failed to load payment data');
        setIsLoading(false);
      }
    };

    initializeCheckout();
  }, [searchParams, isClient]);

  const handleGoBack = () => {
    window.history.back();
  };

  // Helper function to calculate the correct total amount
  const calculateTotalAmount = () => {
    const basePrice = Number(paymentData?.ticketPrice || 0);
    const platformFee = basePrice * 0.06;
    const gst = (basePrice + platformFee) * 0.18;
    return basePrice + platformFee + gst;
  };

  const handlePayment = async () => {
    if (!paymentData || !token) return;

    setIsProcessing(true);
    setError(null);

    try {
      const correctTotalAmount = calculateTotalAmount();
      
      const response = await createPayment({
        eventId: paymentData.eventId,
        attendeeData: {
          name: paymentData.attendeeName,
          email: paymentData.attendeeEmail,
          phone: paymentData.attendeePhone,
        },
        amount: correctTotalAmount,
      }, token);

      if (response.success && response.data) {
        setPaymentResponse(response);
        // Redirect to PhonePe payment page
        window.location.href = response.data.redirectUrl;
      } else {
        setError(response.message || 'Failed to create payment');
      }
    } catch (err) {
      console.error('Payment error:', err);
      setError('Failed to process payment. Please try again.');
    } finally {
      setIsProcessing(false);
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
          <p className="text-gray-600 font-medium">Loading payment details...</p>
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
            <h1 className="text-xl font-semibold text-gray-900 mb-2">Payment Error</h1>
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

  if (!paymentData) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="bg-white border border-gray-300 p-8 text-center">
            <div className="w-16 h-16 bg-red-50 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="h-8 w-8 text-red-500" />
            </div>
            <h1 className="text-xl font-semibold text-gray-900 mb-2">Invalid Payment Data</h1>
            <p className="text-gray-600 mb-6">The payment data is invalid or has expired.</p>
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

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gray-900 flex items-center justify-center">
              <Lock className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Secure Checkout</h1>
          </div>
          <p className="text-gray-600 text-lg">Complete your payment to register for the event</p>
        </div>

        {/* 4-Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Grid 1: Event Details */}
          <div className="bg-white border border-gray-300 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-gray-100 flex items-center justify-center">
                <Calendar className="h-4 w-4 text-gray-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Event Details</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">Event Name</p>
                <p className="font-medium text-gray-900">{paymentData.eventName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Ticket Type</p>
                <p className="font-medium text-gray-900">General Admission</p>
              </div>
            </div>
          </div>

          {/* Grid 2: Payment Breakdown */}
          <div className="bg-white border border-gray-300 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-gray-100 flex items-center justify-center">
                <CreditCard className="h-4 w-4 text-gray-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Payment Breakdown</h2>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Base Price</span>
                <span className="font-medium text-gray-900">₹{Number(paymentData.ticketPrice || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Platform Fee (6%)</span>
                <span className="font-medium text-gray-900">₹{Number((paymentData.ticketPrice || 0) * 0.06).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">GST (18%)</span>
                <span className="font-medium text-gray-900">₹{Number(((paymentData.ticketPrice || 0) * 1.06) * 0.18).toFixed(2)}</span>
              </div>
              <div className="border-t border-gray-300 pt-3">
                <div className="flex justify-between font-semibold">
                  <span className="text-gray-900">Total Amount</span>
                  <span className="text-xl font-bold text-gray-900">₹{calculateTotalAmount().toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Grid 3: Attendee Information */}
          <div className="bg-white border border-gray-300 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-gray-100 flex items-center justify-center">
                <User className="h-4 w-4 text-gray-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Attendee Details</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">Full Name</p>
                <p className="font-medium text-gray-900">{paymentData.attendeeName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Email</p>
                <p className="font-medium text-gray-900">{paymentData.attendeeEmail}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Phone</p>
                <p className="font-medium text-gray-900">{paymentData.attendeePhone}</p>
              </div>
            </div>
          </div>

          {/* Grid 4: Payment Actions */}
          <div className="bg-white border border-gray-300 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-gray-100 flex items-center justify-center">
                <Shield className="h-4 w-4 text-gray-600" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Payment</h2>
            </div>
            
            <div className="space-y-4">
              <button
                onClick={handlePayment}
                disabled={isProcessing}
                className={cn(
                  "w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-gray-900 text-white font-medium transition-colors",
                  "hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2",
                  "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                {isProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" />
                    Pay ₹{calculateTotalAmount().toFixed(2)}
                  </>
                )}
              </button>
              
              <button
                onClick={handleGoBack}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-gray-600 hover:text-gray-800 transition-colors font-medium border border-gray-300 hover:border-gray-400"
              >
                <ArrowLeft className="h-4 w-4" />
                Go Back
              </button>
            </div>

            <div className="mt-6 pt-4 border-t border-gray-300">
              <div className="flex items-start gap-2">
                <Shield className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Secure Payment</p>
                  <p className="text-xs text-gray-600 mt-1">
                    Your payment information is encrypted and secure.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-gray-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading...</p>
        </div>
      </div>
    }>
      <CheckoutPageContent />
    </Suspense>
  );
}

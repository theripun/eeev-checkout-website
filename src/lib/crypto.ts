import CryptoJS from 'crypto-js';

// Secret key for encryption/decryption (should be stored in environment variables)
const SECRET_KEY = process.env.NEXT_PUBLIC_ENCRYPTION_KEY || 'your-secret-key-here';

export interface PaymentData {
  eventId: string;
  eventName: string;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone: string;
  ticketPrice: number;
  totalAmount: number;
  timestamp: number;
}

export const encryptPaymentData = (data: PaymentData): string => {
  try {
    const jsonString = JSON.stringify(data);
    const encrypted = CryptoJS.AES.encrypt(jsonString, SECRET_KEY).toString();
    return encodeURIComponent(encrypted);
  } catch (error) {
    console.error('Encryption error:', error);
    throw new Error('Failed to encrypt payment data');
  }
};

export const decryptPaymentData = (encryptedData: string): PaymentData => {
  try {
    const decoded = decodeURIComponent(encryptedData);
    const decrypted = CryptoJS.AES.decrypt(decoded, SECRET_KEY).toString(CryptoJS.enc.Utf8);
    const data = JSON.parse(decrypted);
    
    // Validate the data structure
    if (!data.eventId || !data.attendeeName || !data.attendeeEmail || !data.attendeePhone) {
      throw new Error('Invalid payment data structure');
    }
    
    // Check if the data is not too old (5 minutes)
    const now = Date.now();
    const dataAge = now - data.timestamp;
    if (dataAge > 5 * 60 * 1000) { // 5 minutes
      throw new Error('Payment data has expired');
    }
    
    return data;
  } catch (error) {
    console.error('Decryption error:', error);
    throw new Error('Something went wrong. Please try again.');
  }
};

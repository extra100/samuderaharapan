import { useState } from 'react';
import { CLIENT_ID, CLIENT_SECRET, HOST } from '../../config';
import TOKEN from '../../token';

type SaveInvoiceResult = {
  success: boolean;
  message?: string;
  data?: any;
};

export function SavePembelian() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const savePembelian = async (invoiceData: any): Promise<SaveInvoiceResult> => {
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch(`${HOST}/finance/purchaseInvoices`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(invoiceData),
      });

      const responseData = await response.json();

      if (!response.ok || !responseData.success) {
        console.log('Error response data:', responseData);
        throw new Error(responseData.message || 'Gagal menyimpan invoice.');
      }

      console.log('Invoice data saved successfully');
      setSuccess(true);

      return {
        success: true,
        message: responseData.message,
        data: responseData.data,
      };
    } catch (err: any) {
      console.error('Error saving invoice data:', err);
      setError(err.message || 'Gagal menyimpan invoice.');

      return {
        success: false,
        message: err.message,
      };
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    success,
    savePembelian,
  };
}

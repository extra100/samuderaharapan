import { useState } from 'react';
import { HOST } from '../../config';
import TOKEN from '../../token';
import { message } from 'antd';

type SaveReturnResult = {
  success: boolean;
  message?: string;
  data?: any;
};

export function SaveReturnPembelianInvoice() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const saveReturnPembelian = async (invoiceData: any): Promise<SaveReturnResult> => {
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch(`${HOST}/finance/purchaseReturns`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(invoiceData),
      });

      const responseData = await response.json();
      console.log('Response data:', responseData);

      if (!response.ok || !responseData.success) {
        throw new Error(responseData.message || 'Gagal menyimpan data return invoice.');
      }

      setSuccess(true);
      message.success(responseData.message || 'Data return invoice berhasil disimpan!');
      console.log('Save return berhasil:', responseData);

      return {
        success: true,
        message: responseData.message,
        data: responseData.data,
      };
    } catch (error: any) {
      console.error('Error saat save return invoice:', error);
      const errorMessage = error?.message || 'Terjadi kesalahan saat save return invoice.';
      setError(errorMessage);
      message.error(errorMessage);

      return {
        success: false,
        message: errorMessage,
      };
    } finally {
      setLoading(false);
    }
  };

  return {
    saveReturnPembelian,
    loading,
    error,
    success,
  };
}

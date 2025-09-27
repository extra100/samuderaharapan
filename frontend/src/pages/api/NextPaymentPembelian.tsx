import { useState } from 'react'
import { CLIENT_ID, CLIENT_SECRET, HOST } from '../../config'
import TOKEN from '../../token'

// Define the type for the API response
type SaveNextPaymentPembelian = {
  success: boolean
  message: string
  data?: any // data bisa di-optional tapi harus ada
}

export function savePembelianToApiNextPayment() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const SavaPembelianNextPaymnet = async (
    invoiceData: any
  ): Promise<SaveNextPaymentPembelian> => {
    setLoading(true)
    setError(null)
    setSuccess(false)

    console.log('Data before saving:', invoiceData) // Debugging log

    try {
      const response = await fetch(
        `${HOST}/finance/bankTrans/purchasePayment`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(invoiceData),
        }
      )

      const savedData = await response.json()

      if (!response.ok) {
        setError(savedData.message)
        return {
          success: false,
          message: savedData.message,
          data: savedData.data,
        }
      }

      console.log('Data after saving:', savedData)
      setSuccess(true)
      return {
        success: true,
        message: savedData.message,
        data: savedData.data, // ⬅️ tambahin ini
      }
    } catch (error: any) {
      console.error('Error occurred:', error.message) // Debugging log
      setError(error.message)
      return { success: false, message: error.message } // If an error occurs during fetch, return it
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    error,
    success,
    SavaPembelianNextPaymnet,
  }
}

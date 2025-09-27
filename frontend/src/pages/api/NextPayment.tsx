import { useState } from 'react'
import { CLIENT_ID, CLIENT_SECRET, HOST } from '../../config'
import TOKEN from '../../token'

// Define the type for the API response
type SaveNextPaymentResponse = {
  success: boolean
  message: string
  data?: any // data bisa di-optional tapi harus ada
}
export function saveToApiNextPayment() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const saveNextPayment = async (invoiceData: any): Promise<any> => {
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const response = await fetch(`${HOST}/finance/bankTrans/invoicePayment`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(invoiceData),
      })

      const savedData = await response.json()

      if (!response.ok) {
        setError(savedData.message)
        return { success: false, message: savedData.message }
      }

      setSuccess(true)
      // KEMBALIKAN SELURUH DATA DARI API
      console.log('Data after saving:', savedData) // Di dalam saveNextPayment, sebelum return

      return savedData // <-- penting ini, supaya response punya properti 'data' dan 'items'
    } catch (error: any) {
      setError(error.message)
      return { success: false, message: error.message }
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    error,
    success,
    saveNextPayment,
  }
}

import { useState } from 'react'
import TOKEN from '../../token'

type SaveTransferResult = {
  success: boolean
  message?: string
  data?: any
}

export function useSaveTransferDanaKeKledo() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const saveTransferData = async (
    transferData: any
  ): Promise<SaveTransferResult> => {
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const response = await fetch(
        'https://sejahtera.api.kledo.com/api/v1/finance/bankTrans/transfer',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(transferData),
        }
      )

      const responseData = await response.json()

      if (!response.ok || !responseData.success) {
        console.log('Error response data:', responseData)
        throw new Error(
          responseData.message || 'Gagal menyimpan transfer dana.'
        )
      }

      console.log('Transfer dana berhasil disimpan')
      setSuccess(true)

      return {
        success: true,
        message: responseData.message,
        data: responseData.data,
      }
    } catch (err: any) {
      console.error('Error saving transfer data:', err)
      setError(err.message || 'Gagal menyimpan transfer dana.')

      return {
        success: false,
        message: err.message,
      }
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    error,
    success,
    saveTransferData,
  }
}

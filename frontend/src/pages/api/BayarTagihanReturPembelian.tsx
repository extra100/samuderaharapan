import { useState } from 'react'
import { CLIENT_ID, CLIENT_SECRET, HOST } from '../../config'
import TOKEN from '../../token'

type bayarTagihanRreturPembelianResponse = {
  success: boolean
  message: string
  data?: any
}

export function BayarTagihanRreturPembelian() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const bayarTagihanRreturPembelian = async (
    invoiceData: any
  ): Promise<bayarTagihanRreturPembelianResponse> => {
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const response = await fetch(
        `${HOST}/finance/bankTrans/debitMemoPayment`,

        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(invoiceData),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        const errorMsg = data?.message || 'Gagal menyimpan invoice'
        setError(errorMsg)
        return { success: false, message: errorMsg }
      }

      setSuccess(true)
      return {
        success: true,
        message: data.message || 'Invoice berhasil disimpan',
        data,
      }
    } catch (error: any) {
      const errMsg = error.message || 'Terjadi kesalahan saat menyimpan invoice'
      setError(errMsg)
      return { success: false, message: errMsg }
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    error,
    success,
    bayarTagihanRreturPembelian,
  }
}

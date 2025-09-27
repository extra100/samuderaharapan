import { useState } from 'react'
import { HOST } from '../../config'
import TOKEN from '../../token'
import { message } from 'antd'

type VoidPembiayaanResponse = {
  success: boolean
  message: string
}

export function useVoidPembiayaan() {
  const [voidLoading, setVoidLoading] = useState(false)
  const [voidError, setVoidError] = useState<string | null>(null)
  const [voidSuccess, setVoidSuccess] = useState(false)

  const voidPembiayaan = async (invoiceId: string): Promise<VoidPembiayaanResponse> => {
    if (!invoiceId) {
      const errorMessage = 'Pembiayaan ID tidak ditemukan'
      setVoidError(errorMessage)
      message.error(errorMessage)
      return { success: false, message: errorMessage }
    }

    setVoidLoading(true)
    setVoidError(null)
    setVoidSuccess(false)

    try {
      const response = await fetch(`${HOST}/finance/expenses/${invoiceId}/void`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${TOKEN}`,
        },
      })

      const responseData = await response.json()

      if (!response.ok) {
        throw new Error(responseData?.message || 'Gagal melakukan void pada invoice')
      }

      setVoidSuccess(true)
      return {
        success: true,
        message: responseData?.message || 'Transaksi berhasil dibatalkan!',
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Terjadi kesalahan saat void invoice'
      setVoidError(errorMessage)
      return { success: false, message: errorMessage }
    } finally {
      setVoidLoading(false)
    }
  }

  return { voidPembiayaan, voidLoading, voidError, voidSuccess }
}

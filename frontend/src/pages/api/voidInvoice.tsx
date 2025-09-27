import { useState } from 'react'
import { HOST } from '../../config'
import TOKEN from '../../token'
import { message } from 'antd'

type VoidInvoiceResponse = {
  success: boolean
  message: string
}

export function useVoidInvoice() {
  const [voidLoading, setVoidLoading] = useState(false)
  const [voidError, setVoidError] = useState<string | null>(null)
  const [voidSuccess, setVoidSuccess] = useState(false)

  const voidInvoice = async (
    invoiceId: string
  ): Promise<VoidInvoiceResponse> => {
    if (!invoiceId) {
      const errorMessage = 'Invoice ID tidak ditemukan'
      setVoidError(errorMessage)
      message.error(errorMessage)
      return { success: false, message: errorMessage }
    }

    setVoidLoading(true)
    setVoidError(null)
    setVoidSuccess(false)

    try {
      const response = await fetch(
        `${HOST}/finance/invoices/${invoiceId}/void`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${TOKEN}`,
          },
          body: JSON.stringify({}),
        }
      )

      const responseData = await response.json()

      if (!response.ok) {
        throw new Error(
          responseData?.message || 'Gagal melakukan void pada invoice'
        )
      }

      setVoidSuccess(true)
      return {
        success: true,
        message: responseData?.message || 'Transaksi berhasil dibatalkan!',
      }
    } catch (error: any) {
      const errorMessage =
        error.message || 'Terjadi kesalahan saat void invoice'
      setVoidError(errorMessage)
      return { success: false, message: errorMessage }
    } finally {
      setVoidLoading(false)
    }
  }

  return { voidInvoice, voidLoading, voidError, voidSuccess }
}

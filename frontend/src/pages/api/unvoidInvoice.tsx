import { useState } from 'react'
import { HOST } from '../../config'
import TOKEN from '../../token'
import { message } from 'antd'

type UnvoidInvoiceResponse = {
  success: boolean
  message: string
}

export function useUnvoidInvoice() {
  const [voidLoading, setVoidLoading] = useState(false)
  const [voidError, setVoidError] = useState<string | null>(null)
  const [voidSuccess, setVoidSuccess] = useState(false)

  const unvoidInvoice = async (
    invoiceId: any
  ): Promise<UnvoidInvoiceResponse> => {
    if (!invoiceId) {
      const errorMessage = 'Invoice ID tidak ditemukan'
      setVoidError(errorMessage)
      message.error(errorMessage)
      return { success: false, message: errorMessage }
    }
    //
    setVoidLoading(true)
    setVoidError(null)
    setVoidSuccess(false)

    try {
      const response = await fetch(
        `${HOST}/finance/invoices/${invoiceId}/unvoid`,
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
          responseData?.message || 'Gagal melakukan unvoid pada invoice'
        )
      }

      setVoidSuccess(true)
      const successMessage =
        responseData?.message || 'Transaksi berhasil diaktifkan kembali!'
      message.success(successMessage)
      return { success: true, message: successMessage }
    } catch (error: any) {
      const errorMessage =
        error.message || 'Terjadi kesalahan saat unvoid invoice'
      setVoidError(errorMessage)
      message.error(errorMessage)
      return { success: false, message: errorMessage }
    } finally {
      setVoidLoading(false)
    }
  }

  return { unvoidInvoice, voidLoading, voidError, voidSuccess }
}

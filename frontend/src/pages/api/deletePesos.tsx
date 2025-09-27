import { useState } from 'react'
import { HOST } from '../../config'
import TOKEN from '../../token'
import { message } from 'antd'

type DeletePesoInvoiceResponse = {
  success: boolean
  message: string
}

export function deletePeso() {
  const [deletePesoLoading, setDeletePesoLoading] = useState(false)
  const [deletePesoError, setDeletePesoError] = useState<string | null>(null)
  const [deletePesoSuccess, setDeletePesoSuccess] = useState(false)

  const deletePesoInvoice = async (
    invoiceId: string
  ): Promise<DeletePesoInvoiceResponse> => {
    if (!invoiceId) {
      const errorMessage = 'Invoice ID tidak ditemukan'
      setDeletePesoError(errorMessage)
      message.error(errorMessage)
      return { success: false, message: errorMessage }
    }

    setDeletePesoLoading(true)
    setDeletePesoError(null)
    setDeletePesoSuccess(false)

    try {
      const response = await fetch(
        `${HOST}/finance/stockAdjustments/${invoiceId}`,
        {
          method: 'DELETE',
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
          responseData?.message || 'Gagal melakukan deletePeso pada invoice'
        )
      }

      setDeletePesoSuccess(true)
      return {
        success: true,
        message: responseData?.message || 'Transaksi berhasil dibatalkan!',
      }
    } catch (error: any) {
      const errorMessage =
        error.message || 'Terjadi kesalahan saat deletePeso invoice'
      setDeletePesoError(errorMessage)
      return { success: false, message: errorMessage }
    } finally {
      setDeletePesoLoading(false)
    }
  }

  return {
    deletePesoInvoice,
    deletePesoLoading,
    deletePesoError,
    deletePesoSuccess,
  }
}

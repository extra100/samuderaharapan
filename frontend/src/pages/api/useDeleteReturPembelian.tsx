import { useState } from 'react'
import { HOST } from '../../config'
import TOKEN from '../../token'
import { message } from 'antd'

type deleteReturPembelianResponse = {
  success: boolean
  message: string
}

export function useDeleteReturPembelian() {
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleteSuccess, setDeleteSuccess] = useState(false)

  const deleteReturPembelian = async (
    returTransId: string
  ): Promise<deleteReturPembelianResponse> => {
    if (!returTransId) {
      const errorMessage = 'retur transaction ID tidak ditemukan'
      setDeleteError(errorMessage)
      message.error(errorMessage)
      return { success: false, message: errorMessage }
    }

    setDeleteLoading(true)
    setDeleteError(null)
    setDeleteSuccess(false)

    try {
      const response = await fetch(
        `${HOST}/finance/purchaseReturns/${returTransId}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${TOKEN}`,
          },
        }
      )

      if (!response.ok) {
        throw new Error(`Error: ${response.status} - ${response.statusText}`)
      }

      setDeleteSuccess(true)
      message.success('✅ retur transaction berhasil dihapus!')
      return {
        success: true,
        message: 'retur transaction berhasil dihapus!',
      }
    } catch (error: any) {
      const errorMessage =
        error.message || 'Terjadi kesalahan saat menghapus retur transaction'
      setDeleteError(errorMessage)
      return { success: false, message: errorMessage }
    } finally {
      setDeleteLoading(false)
    }
  }

  return { deleteReturPembelian, deleteLoading, deleteError, deleteSuccess }
}

import { useState } from 'react'
import { HOST } from '../../config'
import TOKEN from '../../token'
import { message } from 'antd'

type DeleteBankTransactionResponse = {
  success: boolean
  message: string
}

export function useDeleteBankTransaction() {
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleteSuccess, setDeleteSuccess] = useState(false)

  const deleteBankTransaction = async (
    bankTransId: string
  ): Promise<DeleteBankTransactionResponse> => {
    if (!bankTransId) {
      const errorMessage = 'Bank transaction ID tidak ditemukan'
      setDeleteError(errorMessage)
      message.error(errorMessage)
      return { success: false, message: errorMessage }
    }

    setDeleteLoading(true)
    setDeleteError(null)
    setDeleteSuccess(false)

    try {
      const response = await fetch(`${HOST}/finance/bankTrans/${bankTransId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${TOKEN}`,
        },
      })

      if (!response.ok) {
        throw new Error(`Error: ${response.status} - ${response.statusText}`)
      }

      setDeleteSuccess(true)
      message.success('✅ Bank transaction berhasil dihapus!')
      return {
        success: true,
        message: 'Bank transaction berhasil dihapus!',
      }
    } catch (error: any) {
      const errorMessage =
        error.message || 'Terjadi kesalahan saat menghapus bank transaction'
      setDeleteError(errorMessage)
      return { success: false, message: errorMessage }
    } finally {
      setDeleteLoading(false)
    }
  }

  return { deleteBankTransaction, deleteLoading, deleteError, deleteSuccess }
}

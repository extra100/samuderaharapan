import { useState } from 'react'
import { HOST } from '../../config'
import TOKEN from '../../token'
import { message } from 'antd'

export interface InvoicePembelian {
  id: number
  ref_number: string
}

type DeleteInvoicePembelianResponse = {
  success: boolean
  message: string
}

export function useDeleteInvoicePembelian() {
  const [hapusLoading, setHapusLoading] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleteSuccess, setDeleteSuccess] = useState(false)

  const deleteInvoicePembelian = async (id: number): Promise<DeleteInvoicePembelianResponse> => {
    if (!id) {
      const errorMessage = 'ID invoice pembelian tidak ditemukan'
      setDeleteError(errorMessage)
      message.error(errorMessage)
      return { success: false, message: errorMessage }
    }

    setHapusLoading(true)
    setDeleteError(null)
    setDeleteSuccess(false)

    try {
      const storedData = sessionStorage.getItem('getIdAtInvoicePembelian')
      if (storedData) {
        const parsedData: InvoicePembelian[] = JSON.parse(storedData)
        const matched = parsedData.find((item) => item.id === id)

        if (matched) {
          const updatedData = parsedData.filter((item) => item.id !== id)
          sessionStorage.setItem('getIdAtInvoicePembelian', JSON.stringify(updatedData))
        }
      }

      const response = await fetch(`${HOST}/finance/purchaseInvoices/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${TOKEN}`,
        },
      })

      const responseData = await response.json()

      if (!response.ok) {
        throw new Error(responseData?.message || 'Gagal menghapus invoice pembelian')
      }

      const successMessage = responseData?.message || 'Invoice pembelian berhasil dihapus'
      setDeleteSuccess(true)
      message.success(successMessage)
      return { success: true, message: successMessage }
    } catch (error: any) {
      const errorMessage = error.message || 'Terjadi kesalahan saat menghapus invoice pembelian'
      setDeleteError(errorMessage)
      message.error(errorMessage)
      return { success: false, message: errorMessage }
    } finally {
      setHapusLoading(false)
    }
  }

  return {
    deleteInvoicePembelian,
    hapusLoading,
    deleteError,
    deleteSuccess,
  }
}

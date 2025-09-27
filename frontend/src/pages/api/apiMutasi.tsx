import { useState } from 'react'
import { message } from 'antd'
import { CLIENT_ID, CLIENT_SECRET, HOST } from '../../config'
import TOKEN from '../../token'

export type addInvoice = {
  success: boolean
  message: any
  data?: any
}

export function saveMutation() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const saveInvoiceMutasi = async (invoiceData: any): Promise<addInvoice> => {
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const response = await fetch(`${HOST}/finance/warehouses/transfers`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(invoiceData),
      })

      const data = await response.json()

      if (!response.ok) {
        const errorMsg = data?.message || 'Gagal menyimpan invoice'
        message.error(errorMsg)
        throw new Error(errorMsg)
      }

      message.success(data?.message || 'Invoice berhasil disimpan')
      setSuccess(true)

      return {
        success: true,
        message: data?.message || 'Invoice berhasil disimpan',
        data,
      }
    } catch (error: any) {
      console.error('Error saving invoice data:', error)
      const errMsg = error.message || 'Terjadi kesalahan saat menyimpan invoice'
      message.error(errMsg)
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
    saveInvoiceMutasi,
  }
}

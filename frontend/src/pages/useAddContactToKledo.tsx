import { useState } from 'react'
import { message } from 'antd'
import TOKEN from '../token'

export type AddContactResponse = {
  success: boolean
  message: string
  data?: any
}
//
export function useAddContactToKledo() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const addContact = async (payload: any): Promise<AddContactResponse> => {
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const res = await fetch(
        `https://sejahtera.api.kledo.com/api/v1/finance/contacts`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${TOKEN}`,
          },
          body: JSON.stringify(payload),
        }
      )

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data?.message || 'Gagal menambahkan kontak')
      }

      setSuccess(true)
      message.success(data?.message || 'Kontak berhasil ditambahkan')
      return {
        success: true,
        message: data?.message || 'Kontak berhasil ditambahkan',
        data,
      }
    } catch (err: any) {
      const errorMessage =
        err.message || 'Terjadi kesalahan saat menambahkan kontak'
      setError(errorMessage)
      message.error(errorMessage)
      return { success: false, message: errorMessage }
    } finally {
      setLoading(false)
    }
  }

  return { addContact, loading, error, success }
}

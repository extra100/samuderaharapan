import { message } from 'antd'
import { HOST } from '../../config'
import TOKEN from '../../token'

export type DeleteResponse = {
  success: boolean
  message: string
}

export async function deleteTransferById(id: number): Promise<DeleteResponse> {
  try {
    const response = await fetch(`${HOST}/finance/warehouses/transfers/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        'Content-Type': 'application/json',
      },
    })

    const data = await response.json()

    if (!response.ok) {
      const errorMsg = data?.message || 'Gagal menghapus transfer'
      message.error(errorMsg)
      return { success: false, message: errorMsg }
    }

    message.success(data?.message || 'Transfer berhasil dihapus')
    return {
      success: true,
      message: data?.message || 'Transfer berhasil dihapus',
    }
  } catch (error: any) {
    const errMsg = error.message || 'Terjadi kesalahan saat menghapus transfer'
    message.error(errMsg)
    return { success: false, message: errMsg }
  }
}

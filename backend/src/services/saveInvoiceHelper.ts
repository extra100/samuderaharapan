import { CLIENT_ID, CLIENT_SECRET, HOST } from '../config'
import { TransactionModel } from '../models/transactionModel'
import TOKEN from '../token'

export async function saveInvoiceDataToExternal(invoiceData: any) {
  try {
    console.log('🔹 Mengirim invoice ke external API...')
    const response = await fetch(`${HOST}/finance/invoices`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(invoiceData),
    })
    const responseData = await response.json()
    console.log('🔹 Response dari external API:', responseData)

    if (!response.ok || !responseData.success) {
      throw new Error(responseData.message || 'Gagal menyimpan invoice.')
    }

    return {
      success: true,
      data: responseData.data,
      message: responseData.message,
    }
  } catch (err: any) {
    console.error('❌ Error fetch ke external API:', err.message)
    return { success: false, message: err.message }
  }
}

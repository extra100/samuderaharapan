import { HOST } from '../config'
import TOKEN from '../token'
export async function getInvoiceByRefNumber(refNumber: string) {
  try {
    const response = await fetch(
      `${HOST}/finance/invoices?search=${encodeURIComponent(refNumber)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          'Content-Type': 'application/json',
        },
      }
    )

    const responseData = await response.json()

    if (!response.ok) {
      throw new Error(responseData.message || 'Gagal cek invoice by ref_number')
    }

    const invoices = responseData?.data?.data || []
    if (invoices.length > 0) {
      const exact = invoices.find((inv: any) => inv.ref_number === refNumber)
      return exact || null
    }

    return null
  } catch (err: any) {
    console.error('❌ Error fetch search ke external API:', err.message)
    return null
  }
}

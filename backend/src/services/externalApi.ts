// src/services/externalApi.ts
import axios from 'axios'
import TOKEN from '../token'
import { HOST } from '../config'

export type SaveInvoiceResult = {
  success: boolean
  message?: string
  data?: any
  id?: any
  memo?: any
  statusCode?: number
}

export type VoidInvoiceResult = SaveInvoiceResult

const axiosInstance = axios.create({
  baseURL: HOST,
  timeout: 15000, // 15 detik
})

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// save invoice dengan retry 1x

// save invoice ke eksternal, pakai id sebagai idempotency key
export async function saveInvoiceData(
  invoiceData: any,
  id: any
): Promise<SaveInvoiceResult> {
  return saveInvoiceWithRetry(invoiceData, id, 1)
}

async function saveInvoiceWithRetry(
  invoiceData: any,
  id: string,
  retries: number
): Promise<SaveInvoiceResult> {
  try {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': id, // pakai id
    }

    const resp = await axiosInstance.post('/finance/invoices', invoiceData, {
      headers,
    })
    const d = resp.data

    if (!d || !d.success) {
      return {
        success: false,
        message: d?.message || 'Gagal simpan invoice (eksternal)',
        data: d,
        statusCode: resp.status,
      }
    }

    const eksternalId =
      d.data?.id || d.data?.invoiceId || d.data?.externalId || null

    return {
      success: true,
      message: d.message,
      data: d.data,
      id: eksternalId,
      statusCode: resp.status,
    }
  } catch (err: any) {
    console.error('[externalApi.saveInvoiceData] ', err?.message || err)

    // Retry jika timeout
    if (err.code === 'ECONNABORTED' && retries > 0) {
      console.log(`⚡ Timeout, retry... (${retries} retries left)`)
      return saveInvoiceWithRetry(invoiceData, id, retries - 1)
    }

    if (err.response) {
      return {
        success: false,
        message:
          err.response.data?.message || 'Gagal simpan invoice (response error)',
        data: err.response.data,
        statusCode: err.response.status,
      }
    }

    return {
      success: false,
      message: err.message || 'Gagal komunikasi ke API eksternal',
    }
  }
}

// void invoice eksternal
export async function voidInvoice(
  invoiceId: string,
  id: string
): Promise<VoidInvoiceResult> {
  if (!invoiceId)
    return { success: false, message: 'invoiceId kosong', id: undefined }

  try {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `${id}:void`,
    }

    const resp = await axiosInstance.post(
      `/finance/invoices/${invoiceId}/void`,
      {},
      { headers }
    )
    const d = resp.data

    if (!d || !d.success) {
      return {
        success: false,
        message: d?.message || 'Gagal void invoice (eksternal)',
        data: d,
        statusCode: resp.status,
      }
    }

    return {
      success: true,
      message: d.message,
      data: d.data,
      id: invoiceId,
      statusCode: resp.status,
    }
  } catch (err: any) {
    console.error('[externalApi.voidInvoice] ', err?.message || err)
    if (err.response) {
      return {
        success: false,
        message: err.response.data?.message || 'Gagal void (response error)',
        data: err.response.data,
        statusCode: err.response.status,
      }
    }
    return {
      success: false,
      message: err.message || 'Gagal komunikasi saat void ke API eksternal',
    }
  }
}

// simulasi delay untuk test timeout
export async function saveInvoiceDataWithDelay(
  invoiceData: any,
  id: string,
  simulateDelay = 20000
): Promise<SaveInvoiceResult> {
  try {
    console.log(`⚡ Simulasi delay ${simulateDelay}ms`)
    await delay(simulateDelay)
    return await saveInvoiceData(invoiceData, id)
  } catch (err: any) {
    return { success: false, message: err.message || 'Error simulasi delay' }
  }
}

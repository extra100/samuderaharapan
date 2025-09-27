import { TransactionModel } from '../models/transactionModel'
import {
  ExternalInvoiceItem,
  ExternalInvoiceResponse,
  ExternalInvoiceWitholding,
} from '../types/externalInvoice'

import { getInvoiceByRefNumber } from './getInvoiceByRefNumber'
import { saveInvoiceDataToExternal } from './saveInvoiceHelper'

// 🔹 Pastikan tags selalu number[]
const normalizeTags = (tags: any): number[] => {
  if (!tags) return []
  if (Array.isArray(tags)) {
    return tags.map((t) =>
      typeof t === 'object' && t.id ? Number(t.id) : Number(t)
    )
  }
  return [Number(tags)]
}

export const syncInvoiceToExternal = async (
  invoiceId: string
): Promise<ExternalInvoiceResponse> => {
  // Step 0: ambil invoice dari DB
  const invoice = await TransactionModel.findById(invoiceId)
  if (!invoice) throw new Error(`Invoice ${invoiceId} tidak ditemukan`)

  // 🔹 Normalize tags dari database internal
  const tags = normalizeTags(invoice.tages)

  // Step 1: cek apakah sudah ada di external
  const existingExternal = await getInvoiceByRefNumber(invoice.ref_number)

  if (existingExternal?.id) {
    console.log(
      `ℹ️ Invoice ${invoice.ref_number} sudah ada di external (id=${existingExternal.id}), update local DB.`
    )

    invoice.externalId = existingExternal.id
    invoice.syncStatus = 'synced'
    invoice.errorMsg = undefined
    await invoice.save()

    return {
      success: true,
      data: {
        id: existingExternal.id,
        items: invoice.items as ExternalInvoiceItem[],
        tags, // ✅ langsung dari DB
        transactions: invoice.witholdings as ExternalInvoiceWitholding[],
        contact: invoice.contacts,
      },
      message: 'Invoice sudah ada di external, skip POST',
    }
  }

  // Step 2: siapkan payload POST ke external
  const payload = {
    ...invoice.toObject(),
    tags, // ✅ override pakai hasil normalizeTags
  }

  console.log(
    '🚀 Payload final yang dikirim ke external:',
    JSON.stringify(payload, null, 2)
  )

  const externalResult = await saveInvoiceDataToExternal(payload)

  if (!externalResult.success) {
    console.error(
      `❌ Gagal sync invoice ${invoice._id}: ${externalResult.message}`
    )
    invoice.syncStatus = 'error'
    invoice.errorMsg = externalResult.message
    await invoice.save()

    return {
      success: false,
      data: {
        id: invoice.id,
        items: invoice.items as ExternalInvoiceItem[],
        tags, // ✅ tetap kirim hasil normalize
        transactions: invoice.witholdings as ExternalInvoiceWitholding[],
        contact: invoice.contacts,
      },
      message: externalResult.message || 'Gagal sync eksternal',
    }
  }

  // Step 3: update externalId kalau berhasil
  if (externalResult.data?.id) {
    invoice.externalId = externalResult.data.id
    invoice.id = externalResult.data.id
    invoice.syncStatus = 'synced'
    invoice.errorMsg = undefined
    await invoice.save()

    console.log(
      `✅ Invoice ${invoice.ref_number} berhasil disync ke external (id=${externalResult.data.id}).`
    )
  }

  return {
    success: true,
    data: {
      ...externalResult.data,
      tags, // ✅ array number sesuai schema
    },
    message: 'Invoice berhasil disync ke external',
  }
}

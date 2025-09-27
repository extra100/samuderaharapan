import { TransactionModel } from '../models/transactionModel'
import { syncInvoiceToExternal } from '../services/syncInvoiceToExternal'

export const syncPendingInvoices = async () => {
  console.log('🔹 Worker syncPendingInvoices jalan!')

  try {
    while (true as any) {
      const invoice = await TransactionModel.findOneAndUpdate(
        {
          syncStatus: { $in: ['pending', 'error'] },
          // warehouse_id: 3,
        },
        { $set: { syncStatus: 'processing' } },
        { new: true }
      )

      if (!invoice) {
        console.log('✅ Tidak ada invoice pending/error untuk diproses.')
        break
      }

      try {
        const externalResponse = await syncInvoiceToExternal(
          invoice._id.toString()
        )

        if (externalResponse.success) {
          console.log(`✅ Invoice ${invoice.ref_number} sukses disync.`)
        } else {
          console.error(
            `❌ Sync gagal untuk ${invoice.ref_number}: ${externalResponse.message}`
          )

          await TransactionModel.findByIdAndUpdate(invoice._id, {
            $set: { syncStatus: 'error', errorMsg: externalResponse.message },
          })
        }
      } catch (err) {
        console.error(`❌ Error fatal saat proses ${invoice.ref_number}:`, err)

        await TransactionModel.findByIdAndUpdate(invoice._id, {
          $set: { syncStatus: 'error', errorMsg: (err as Error).message },
        })
      }
    }
  } catch (err) {
    console.error('❌ Error global di worker syncPendingInvoices:', err)
  }
}

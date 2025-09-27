import { useEffect, useState } from 'react'
import TOKEN from '../../token'
import { HOST } from '../../config'
import { useAddTransactionMutation } from '../../hooks/transactionHooks'

interface KledoItem {
id: number
tran_id: number
finance_account_id: number
trans_type_id: number
tax_id: number | null
desc: string
qty: number
price: number
price_after_tax: number
amount: number
amount_after_tax: number
discount_percent: number
discount_amount: number
additional_discount_amount: number
taxable: number
tax: number
subtotal: number
name: string
}

interface KledoRelation {
id: number
trans_type_id: number
trans_date: string
amount_after_tax: number
bank_account_id: number
trans_type: string
}
interface KledoTransactions {
id: number
trans_type_id: number
trans_date: string
amount_after_tax: number
bank_account_id: number
trans_type: string
}
interface KledoContact {
id: number
name: string
group_id: number
}

interface KledoTag {
id: number
name: string
}

interface KledoInvoice {
id: number
business_tran_id: number | null
trans_type_id: number
trans_date: string
due_date: string
contact_id: number
status_id: number
ref_number: string
amount: number
amount_after_tax: number
due: number
warehouse_id: number
term_id: number
down_payment: number
attachment: any[]
memo: string
desc: string
tax: any[]
total_tax: number
subtotal: number
items: KledoItem[]
relations: KledoRelation[]
transactions: KledoTransactions[]
tags: KledoTag[]
contact: KledoContact
include_tax: number
down_payment_bank_account_id: number
}

export function useFetchAndSaveInvoices(startId: number) {
const [loading, setLoading] = useState(true)
const addPosMutation = useAddTransactionMutation()

useEffect(() => {
let currentId = startId

    const fetchAndSave = async () => {
      try {
        while (true) {
          const url = `${HOST}/finance/invoices/${currentId}`
          const res = await fetch(url, {
            headers: { Authorization: `Bearer ${TOKEN}` },
          })

          const data = await res.json()

          if (res.status === 404 || (data && data.success === false)) {
            // Data tidak ditemukan → lanjut ID berikutnya
            console.log(
              'Invoice ID',
              currentId,
              'tidak ditemukan, lanjut ke ID berikutnya'
            )
            currentId += 1
            continue
          }

          const invoice: KledoInvoice = data.data

          const internalData = {
            amount: invoice.amount,
            attachment: invoice.attachment || [],
            contact_id: invoice.contact.id,
            contacts: [{ id: invoice.contact.id, name: invoice.contact.name }],
            down_payment: invoice.transactions[0].amount_after_tax ?? 0,
            down_payment_bank_account_id:
              invoice.transactions[0]?.bank_account_id ?? null,
            due: invoice.due ?? 0,
            id: invoice.id,
            trans_date: invoice.trans_date,
            due_date: invoice.due_date,
            unique_id: 0, // default kalau belum ada
            ref_transaksi: invoice.ref_number, // wajib
            reason_id: 'unvoid',
            sales_id: null,
            status_id: invoice.status_id,
            include_tax: invoice.include_tax ?? 0,
            term_id: invoice.term_id ?? 1,
            ref_number: invoice.ref_number,
            memo: invoice.ref_number,

            jalur: 'external',
            items: invoice.items.map((i) => ({
              id: i.id,
              finance_account_id: i.finance_account_id,
              name: i.name,
              qty: i.qty,
              qty_update: i.qty,
              price: i.price,
              amount: i.amount,
              discount_percent: i.discount_percent,
              discount_amount: i.discount_amount,
              nilai_diskon_manual: 0,
            })),
            witholdings: invoice.transactions.map((r) => ({
              id: r.id,
              trans_type_id: r.trans_type_id,
              trans_date: r.trans_date,
              amount_after_tax: r.amount_after_tax,
              down_payment: r.amount_after_tax,
              bank_account_id: r.bank_account_id,
              trans_type: r.trans_type,
              status: 1,
              deskripsi: 'Auto',
              name: 'nama bisa diskip',
              trans_time: new Date().toISOString(),
              witholding_account_id: r.bank_account_id,
            })),
            warehouses: invoice.tags.map((t, idx) => ({
              warehouse_id: invoice.warehouse_id,
              name: t.name,
            })),
            warehouse_id: invoice.warehouse_id,
            tages: invoice.tags.map((t) => ({ id: t.id, name: t.name })),
            witholding_percent: 0,
            witholding_amount: 0,
            witholding_account_id:
              invoice.transactions[0]?.bank_account_id ?? null,
          }

          await addPosMutation.mutateAsync(internalData as any)
          console.log('Invoice ID', currentId, 'disimpan')

          // Lanjut ke invoice berikutnya
          currentId += 1
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchAndSave()

}, [startId])

return { loading }
}

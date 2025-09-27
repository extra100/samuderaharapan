import { useEffect, useState } from 'react'
import TOKEN from '../../token'
import { HOST } from '../../config'
import { useAddTransactionMutation } from '../../hooks/transactionHooks'

export function useFetchInvoices() {
  const [loading, setLoading] = useState(true)
  const [invoices, setInvoices] = useState<any[]>([])
  const addPosMutation = useAddTransactionMutation()

  // Fetch invoices
  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        const listRes = await fetch(
          `${HOST}/finance/invoices?status_id=1,2&per_page=500`,
          { headers: { Authorization: `Bearer ${TOKEN}` } }
        )
        if (!listRes.ok) throw new Error('Gagal fetch daftar invoice')

        const listData = await listRes.json()
        const invoicesList = listData.data?.data || []

        setInvoices(invoicesList)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchInvoices()
  }, [])

  // Function untuk simpan invoice ke DB
  const saveInvoice = async (invoice: any) => {
    try {
      const invoiceDetailRes = await fetch(
        `${HOST}/finance/invoices/${invoice.id}`,
        {
          headers: { Authorization: `Bearer ${TOKEN}` },
        }
      )
      if (!invoiceDetailRes.ok)
        throw new Error('Gagal fetch detail invoice ' + invoice.id)

      const data = await invoiceDetailRes.json()
      const inv = data.data

      const internalData = {
        id: invoice.id,
        trans_date: inv.trans_date,
        due_date: inv.due_date,
        unique_id: invoice.id,
        contact_id: inv.contact.id,
        amount: inv.amount,
        ref_transaksi: inv.ref_number,
        down_payment: 0,
        reason_id: 'unvoid',
        status_id: inv.status_id,
        due: inv.due,
        term_id: inv.term_id || 0,
        ref_number: inv.ref_number,
        jalur: 'penjualan',
        include_tax: 0,
        memo: inv.ref_number,
        down_payment_bank_account_id: 2,
        attachment: inv.attachment,
        items: inv.items.map((i: any) => ({
          id: i.id,
          finance_account_id: i.finance_account_id,
          name: i.product?.name || i.desc || 'Item ' + i.id,

          qty: i.qty,
          qty_update: i.qty,
          price: i.price,
          amount: i.amount,
          discount_percent: i.discount_percent,
          discount_amount: i.discount_amount,
          nilai_diskon_manual: 0,
        })),
        witholdings: inv.relations
          .filter((r: any) => r.amount && r.amount > 0) // hanya ambil yang ada pembayaran
          .map((r: any) => ({
            id: r.id,
            trans_type_id: r.trans_type_id,
            trans_date: r.trans_date,
            amount: Number(r.amount),
            amount_after_tax: r.amount_after_tax,
            bank_account_id: r.bank_account_id,
            trans_type: r.trans_type,
            trans_time: '212',
            deskripsi: r.trans_type,
            down_payment: r.amount,
            name: 'Witholding ' + r.id,
            status: 1,
            witholding_account_id: r.bank_account_id || 0,
            jalur: r.trans_type,
          })),

        contacts: [{ id: inv.contact.id, name: inv.contact.name }],
        warehouses: inv.tags.map((t: any) => ({
          warehouse_id: inv.warehouse_id,
          name: t.name,
        })),
        warehouse_id: inv.warehouse_id,
        tages: inv.tags.map((t: any) => ({ id: t.id, name: t.name })),
        witholding_percent: 0,
        witholding_amount: 0,
        witholding_account_id: 0,
      }

      await addPosMutation.mutateAsync(internalData as any)
      console.log('Invoice', invoice.id, 'disimpan.')
    } catch (err) {
      console.error(err)
    }
  }

  return { loading, invoices, saveInvoice }
}

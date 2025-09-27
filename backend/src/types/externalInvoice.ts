export interface ExternalInvoiceItem {
  id: number
  finance_account_id: number
  name: string
  qty: number
  qty_update: number
  price: number
  amount: number
  discount_percent: number
  discount_amount: number
  nilai_diskon_manual: number
}

export interface ExternalInvoiceWitholding {
  id: number
  witholding_account_id: number
  down_payment: number
  status: number
  name: string
  trans_date: string
  witholding_amount: number
  witholding_percent: number
  deskripsi?: string
  trans_time?: string
}

// 🚀 Ganti ini: dari { id:number }[] → number[]
export interface ExternalInvoiceResponse {
  success: boolean
  data: {
    id: number
    items: ExternalInvoiceItem[]
    tags: number[] // ✅ sesuai API external (array of number)
    transactions: ExternalInvoiceWitholding[]
    contact: any
    message?: { message: string }
  }
  message: string
}

export type DanaPenjualan = {
  amount: number
  from_bank_account_id: number
  to_bank_account_id: number
  ref_number: string
  memo: string
  trans_date: string
  id: number
  attachment: any[]
  jalur: string
  _id: string
  due_date: string
  sales_id: number | null
  status_id: number
  createdAt: string
  term_id: number
  reason_id: string
  trans_time: any

  warehouses: {
    warehouse_id: number
    name: string
  }[]
  warehouse_id: number
  message: string

  tages: {
    id: number
    name: string
  }[]
}
//

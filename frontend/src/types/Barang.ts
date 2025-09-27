export type Barang = {
  _id: string
  id: number
  name: string
  code: string
  price: number
  unit_id: number
  hpp: number
  min_qty_sold: number
  limit_stok: number
  id_outlet: number[]
  hpp_wow: number
  pos_product_category_id: number
  percent_discount: any

  unit?: {
    id: number
    name: string
  }
}

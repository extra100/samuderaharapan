export type WakandaBarangType = {
  _id: string
  id_outlet: number
  qty: number
  id: number
  name: string
  code: string
  price: number
  unit_id: number
  hpp: number
  pos_product_category_id: number

  unit?: {
    id: number
    name: string
  }
}

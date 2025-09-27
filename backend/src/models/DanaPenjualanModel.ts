import {
  modelOptions,
  prop,
  getModelForClass,
  index,
} from '@typegoose/typegoose'

@index({ trans_date: 1, warehouse_id: 1 }) // Index untuk pencarian berdasarkan tanggal dan gudang
@index({ unique_id: 1 }) // Index untuk pencarian cepat berdasarkan unique_id
@index({ contact_id: 1 }) // Index untuk pencarian berdasarkan pelanggan/vendor
@index({ ref_transaksi: 1 }) // Index untuk pencarian berdasarkan referensi transaksi
@modelOptions({ schemaOptions: { timestamps: true } })
export class DanaPenjualan {
  @prop({ required: true })
  public amount!: number

  @prop({ type: () => [String], required: false })
  public attachment!: any[]

  @prop({ required: true })
  public from_bank_account_id!: number

  @prop()
  public memo?: string
  @prop({ required: true })
  public ref_number!: string
  @prop({ required: true })
  public to_bank_account_id!: number
  @prop({ required: true })
  public trans_date?: string

  @prop({ required: false })
  public id?: number

  @prop({ required: true })
  public jalur?: string
  @prop({ required: false })
  public due_date?: string

  @prop({ required: false })
  public reason_id!: string
  @prop()
  public sales_id?: number | null

  @prop({ required: true })
  public status_id!: number

  @prop({ required: false })
  public term_id!: number

  @prop({ type: () => [Warehouses], required: true })
  public warehouses!: Warehouses[]

  @prop({ required: true })
  public warehouse_id?: number
  @prop({ required: false })
  public trans_time?: any
  @prop({ required: false })
  public message?: string
  @prop({ type: () => [Tages], required: true })
  public tages!: Tages[]
}

class Warehouses {
  @prop({ required: true })
  public warehouse_id!: number
  @prop({ required: false })
  public name!: string
}
class Tages {
  @prop({ required: true })
  public id!: number

  @prop({ required: true })
  public name!: string
}

export const DanaPenjualanModel = getModelForClass(DanaPenjualan)

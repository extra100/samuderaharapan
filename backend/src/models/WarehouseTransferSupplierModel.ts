import { modelOptions, prop, getModelForClass } from '@typegoose/typegoose'

@modelOptions({ schemaOptions: { timestamps: true } })
export class TransferItemSupplier {
  @prop({ required: true })
  public product_id!: number
  @prop({ required: true })
  public id!: number
  @prop()
  public finance_account_id!: number
  @prop({ required: true })
  public product_name!: string
  @prop({ required: true })
  public qty!: number
  @prop({ required: true })
  public qty_minta!: number
  @prop({ required: true })
  public before_qty_dari!: number
  @prop({ required: true })
  public before_qty_tujuan!: number
  @prop({ required: true })
  public unit_name!: string
  @prop({ required: true })
  public code!: string
  @prop({ required: true })
  public sku!: string
}

@modelOptions({ schemaOptions: { timestamps: true } })
export class WarehouseTransferSupplier {
  public _id?: string
  @prop({ required: true })
  public from_warehouse_id!: number
  @prop({ required: true })
  public id!: number
  @prop({ required: true })
  public code!: number
  @prop({ required: true })
  public to_warehouse_id!: number
  @prop({ required: true })
  public eksekusi!: string
  @prop()
  public from_warehouse_name!: string

  @prop()
  public to_warehouse_name!: string

  @prop()
  public ref_number!: string

  @prop()
  public memo!: string
  @prop()
  @prop({ type: () => [TransferItemSupplier], required: true })
  public items!: TransferItemSupplier[]

  @prop({ type: () => [String], default: [] })
  public attachment!: string[]

  @prop({ required: true })
  public trans_date!: string
}

export const WarehouseTransferSupplierModel = getModelForClass(
  WarehouseTransferSupplier
)
export const TransferItemSupplierModel = getModelForClass(TransferItemSupplier)

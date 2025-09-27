import { modelOptions, prop, getModelForClass } from '@typegoose/typegoose'

@modelOptions({ schemaOptions: { timestamps: true } })
export class Barang {
  public _id?: string
  @prop({ required: true })
  public id!: number
  @prop({ required: true })
  public name!: string
  @prop({ required: true })
  public code!: string
  @prop({ required: false })
  public price!: number
  @prop()
  public unit_id!: number
  @prop({ required: true })
  public unit?: {
    id: number
    name: string
  }
  @prop({ required: true })
  public pos_product_category_id!: number
  @prop({ required: false })
  public hpp!: number
  @prop({ required: false })
  public min_qty_sold!: number
  @prop({ required: false })
  public hpp_wow!: number
  @prop({ required: false })
  public limit_stok!: number
  @prop({ required: false, type: () => [Number] })
  public id_outlet!: number[]
}
export const BarangModel = getModelForClass(Barang)

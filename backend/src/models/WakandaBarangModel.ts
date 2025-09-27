import { modelOptions, prop, getModelForClass, index } from '@typegoose/typegoose'

// ✅ Index ditambahkan, tidak ada unique di id_outlet
@index({ id_outlet: 1 })
@modelOptions({ schemaOptions: { timestamps: true } })
export class WakandaBarang {
  public _id?: string

  @prop({ required: true, unique: true })
  public id!: number

  @prop({ required: true, unique: true })
  public name!: string

  @prop({ required: true, unique: true })
  public code!: string

  @prop({ required: true })
  public price!: number

  @prop()
  public unit_id!: number

  @prop()
  public unit?: {
    id: number
    name: string
  }

  @prop({ required: true })
  public pos_product_category_id!: number

  @prop({ required: true }) // ⛔ Jangan unique
  public id_outlet!: number

  @prop({ required: true }) // ⛔ Jangan unique
  public qty!: number
}

export const WakandaBarangModel = getModelForClass(WakandaBarang)

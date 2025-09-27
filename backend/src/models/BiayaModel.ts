import { modelOptions, prop, getModelForClass } from '@typegoose/typegoose'

@modelOptions({ schemaOptions: { timestamps: true } })
export class AccountCategory {
  @prop({ required: true })
  public id!: number

  @prop({ required: true })
  public name!: string
}

@modelOptions({ schemaOptions: { timestamps: true } })
export class Biaya {
  public _id?: string

  @prop({ required: true })
  public id!: number

  @prop({ required: true })
  public name!: string

  @prop({ required: true })
  public finance_account_category_id!: number

  @prop({ required: true })
  public ref_code!: string

  @prop({ required: true })
  public formatted!: string

  @prop({ required: true })
  public is_parent!: number

  @prop({ required: true, _id: false })
  public account_category!: AccountCategory

  @prop()
  public currency_id!: number | null
}

export const BiayaModel = getModelForClass(Biaya)

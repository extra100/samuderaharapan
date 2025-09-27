import { prop, getModelForClass, modelOptions } from '@typegoose/typegoose'

class Group {
  @prop()
  id!: number

  @prop()
  code?: string

  @prop()
  name!: string

  @prop()
  is_active!: boolean

  @prop()
  local_id!: string
}

@modelOptions({ schemaOptions: { timestamps: true } })
export class Supplier {
  public _id?: string

  @prop({ required: true })
  public id!: number

  @prop({ required: true })
  public local_id!: string

  @prop({ required: true })
  public name!: string

  @prop()
  public company!: string

  @prop()
  public phone?: string

  @prop()
  public email?: string

  @prop()
  public receivable!: string

  @prop()
  public payable!: string

  @prop()
  public shipping_address?: string

  @prop()
  public address!: string

  @prop()
  public ref_number?: string

  @prop()
  public receivable_account_id!: number

  @prop()
  public payable_account_id!: number

  @prop()
  public is_archive!: number

  @prop()
  public type_id!: number

  @prop()
  public group_id!: number

  @prop()
  public district_id?: number

  @prop()
  public village_id?: number

  @prop()
  public finance_term_id?: number

  @prop({ type: () => [Number] })
  public type_ids!: number[]

  @prop()
  public edit_address?: string

  @prop({ _id: false })
  public group!: Group

  @prop({ default: [] })
  public finance_contact_emails!: string[]

  @prop()
  public district?: any

  @prop()
  public village?: any

  @prop()
  public term?: any

  @prop()
  public country?: any

  @prop()
  public province?: any

  @prop()
  public city?: any
}

export const SupplierModel = getModelForClass(Supplier)

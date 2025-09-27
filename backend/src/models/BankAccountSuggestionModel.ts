import { prop, getModelForClass, modelOptions } from '@typegoose/typegoose'

class AccountCategory {
  @prop()
  public id!: number

  @prop()
  public name!: string
}

@modelOptions({ schemaOptions: { timestamps: true } })
export class BankAccountSuggestion {
  public _id?: string

  @prop({ required: true })
  public id!: number

  @prop({ required: true })
  public name!: string

  @prop({ required: true })
  public finance_account_category_id!: number

  @prop({ required: true })
  public ref_code!: string

  @prop()
  public currency_id?: number

  @prop({ required: true })
  public is_parent!: number

  @prop({ _id: false })
  public account_category!: AccountCategory

  @prop({ required: true })
  public formatted!: string
}

export const BankAccountSuggestionModel = getModelForClass(BankAccountSuggestion)

import { modelOptions, prop, getModelForClass } from '@typegoose/typegoose'

@modelOptions({ schemaOptions: { timestamps: true } })
export class Contact {
  @prop({ required: true })
  public id!: number

  @prop({ required: true })
  public name!: string

  @prop({ required: true })
  public group_id!: number

  @prop({ required: true })
  public id_outlet!: number

  @prop({ required: true })
  public type_id!: number

  @prop()
  public phone?: string

  @prop()
  public address?: any

  @prop()
  public country_id?: any

  @prop()
  public province_id?: any

  @prop()
  public city_id?: any

  @prop()
  public village_id?: any

  @prop()
  public district_id?: any

  @prop({ required: true })
  public outlet_name!: string

  @prop()
  public salutation_id?: any

  @prop()
  public company?: any

  @prop()
  public birthday?: any

  @prop()
  public email?: any

  @prop()
  public finance_contact_emails?: any

  @prop()
  public npwp?: any

  @prop()
  public shipping_addresses?: any

  @prop()
  public group?: {
    id: number
    name: string
  }

  public _id?: string
}

export const ContactModel = getModelForClass(Contact)

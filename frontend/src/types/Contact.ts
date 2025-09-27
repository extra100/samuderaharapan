export type Contact = {
  id: number
  name: string
  group_id: number
  id_outlet: number
  type_id: number
  phone: string
  address: any
  country_id: any
  province_id: any
  city_id: any
  village_id: any
  district_id: any
  outlet_name: string
  salutation_id: any
  company: any
  birthday: any
  email: any
  finance_contact_emails: any
  npwp: any
  shipping_addresses: any

  group?: {
    id: number
    name: string
  }
}

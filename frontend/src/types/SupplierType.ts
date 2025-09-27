export type Supplier = {
  id: number
  local_id: string
  name: string
  company: string
  phone: string | null
  email: string | null
  receivable: string
  payable: string
  shipping_address: string | null
  address: string
  ref_number: string | null
  receivable_account_id: number
  payable_account_id: number
  is_archive: number
  type_id: number
  group_id: number
  district_id: number | null
  village_id: number | null
  finance_term_id: number | null
  type_ids: number[]
  edit_address: string | null
  group: {
    id: number
    code: string | null
    name: string
    is_active: boolean
    local_id: string
  }
  district: any | null
  village: any | null
  term: any | null
  finance_contact_emails: string[]
  country: any | null
  province: any | null
  city: any | null
}

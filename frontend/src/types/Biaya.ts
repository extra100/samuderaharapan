
// export type Biaya = {
//     _id: string,
//   name: string
//   kategori: string


// }
export interface AccountCategory {
  id: number
  name: string
}

export interface Biaya {
    _id: string,

  id: number
  name: string
  finance_account_category_id: number
  ref_code: string
  formatted: string
  is_parent: number
  account_category: AccountCategory
  currency_id: number | null
}
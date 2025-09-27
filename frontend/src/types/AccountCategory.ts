export type AccountCategory = {
  id: number
  name: string
}

export type BankAccountSuggestion = {
  id: number
  name: string
  finance_account_category_id: number
  ref_code: string
  currency_id: number | null
  is_parent: number
  formatted: string
  account_category: AccountCategory
  id_outlet: any
}

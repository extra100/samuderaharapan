import { useEffect, useState } from 'react'
import { HOST } from '../../config'
import TOKEN from '../../token'

export interface AccountCategory {
  id: number
  name: string
}

export interface BankAccountSuggestion {
  id: number
  name: string
  finance_account_category_id: number
  ref_code: string
  currency_id: number | null
  is_parent: number
  account_category: AccountCategory
  formatted: string
}

export function useBankAccountSuggestions(page: number = 1) {
  const [masihLoading, setLoading] = useState(true)
  const [bankAccounts, setBankAccounts] = useState<BankAccountSuggestion[]>([])

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        const url = new URL(`${HOST}/finance/accounts/suggestionPerPage`)
        url.searchParams.append(
          'containerId',
          'suggestion-account-down_payment_bank_account_id'
        )
        url.searchParams.append('finance_account_category_ids', '1,17,14')
        url.searchParams.append('page', String(page))
        url.searchParams.append('per_page', '1000') // <== Tambahan ini
        url.searchParams.append('paginate', 'true')

        const res = await fetch(url.toString(), {
          headers: {
            Authorization: `Bearer ${TOKEN}`,
          },
        })

        if (!res.ok) throw new Error('Gagal fetch data')

        const json = await res.json()
        const data = json.data?.data ?? []

        const formatted: BankAccountSuggestion[] = data.map((item: any) => ({
          id: item.id,
          name: item.name,
          finance_account_category_id: item.finance_account_category_id,
          ref_code: item.ref_code,
          currency_id: item.currency_id,
          is_parent: item.is_parent,
          account_category: {
            id: item.account_category.id,
            name: item.account_category.name,
          },
          formatted: item.formatted,
        }))

        setBankAccounts(formatted)
        setLoading(false)
      } catch (error) {
        console.error('Fetch bank account suggestions error:', error)
        setLoading(false)
      }
    }

    fetchSuggestions()
  }, [page])

  return { masihLoading, bankAccounts }
}

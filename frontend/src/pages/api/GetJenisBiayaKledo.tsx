import { useState, useEffect, useMemo } from 'react'
import { HOST } from '../../config'
import TOKEN from '../../token'

export interface AccountCategory {
  id: number
  name: string
}

export interface FinanceAccountSuggestion {
  id: number
  name: string
  finance_account_category_id: number
  ref_code: string
  formatted: string
  is_parent: number
  account_category: AccountCategory
  currency_id: number | null
}

export function useFinanceAccountSuggestion() {
  const [loading, setLoading] = useState(true) // loading halaman pertama
  const [loadingMore, setLoadingMore] = useState(false) // loading halaman berikutnya
  const [financeAccounts, setFinanceAccounts] = useState<FinanceAccountSuggestion[]>([])

  useEffect(() => {
    let isMounted = true // biar aman kalau komponen unmount

    const fetchAllFinanceAccounts = async () => {
      let allData: any[] = []
      let page = 1
      let lastPage = 1

      do {
        if (page === 1) {
          setLoading(true)
        } else {
          setLoadingMore(true)
        }

        const response = await fetch(
          `${HOST}/finance/accounts/suggestionPerPage?containerId=suggestion-account-0%2Cfinance_account_id&page=${page}&paginate=true`,
          {
            headers: {
              Authorization: `Bearer ${TOKEN}`,
            },
          }
        )

        if (!response.ok) {
          throw new Error('Failed to fetch data')
        }

        const result = await response.json()
        const pageData = result.data.data
        lastPage = result.data.last_page

        allData = [...allData, ...pageData]

        if (isMounted) {
          // Data yang sudah didapatkan langsung tampil
          const formattedData: FinanceAccountSuggestion[] = allData.map((item: any) => ({
            id: item.id,
            name: item.name,
            finance_account_category_id: item.finance_account_category_id,
            ref_code: item.ref_code,
            formatted: item.formatted,
            is_parent: item.is_parent,
            account_category: {
              id: item.account_category.id,
              name: item.account_category.name,
            },
            currency_id: item.currency_id,
          }))
          setFinanceAccounts(formattedData)
        }

        page += 1

        if (page === 2) {
          setLoading(false) // loading pertama selesai
        }

      } while (page <= lastPage)

      if (isMounted) {
        setLoadingMore(false)
      }
    }

    fetchAllFinanceAccounts()

    return () => {
      isMounted = false
    }
  }, [])

  const memoizedData = useMemo(() => financeAccounts, [financeAccounts])

  return { loading, loadingMore, financeAccounts: memoizedData }
}

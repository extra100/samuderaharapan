import { useState, useEffect, useMemo, useCallback } from 'react'
import { HOST } from '../../config'
import TOKEN from '../../token'

export interface BankTransaction {
  id: number
  trans_date: string
  desc: string
  memo: string
  tags: { id: number; name: string; color: string }[]
  received: number
  spent: number
  balance: number
  status_id: number
  business_tran_id: number | null
  trans_type_id: number
}

export function useBankTransactions(bankAccountId: number, dateFrom: string, dateTo: string) {
  const [loading, setLoading] = useState(true)
  const [bankTransactions, setBankTransactions] = useState<BankTransaction[]>([])

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)

      const storedData = sessionStorage.getItem(`BankTransactions_${bankAccountId}_${dateFrom}_${dateTo}`)
      if (storedData) {
        setBankTransactions(JSON.parse(storedData))
        setLoading(false)
        return
      }

      const response = await fetch(
        `${HOST}/finance/bankTrans?date_from=${dateFrom}&date_to=${dateTo}&page=1&bank_account_id=${bankAccountId}&show_columns=trans_date,desc,memo,tags,received,spent,balance,status_id,business_tran_id,trans_type_id&include_total=1`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${TOKEN}`,
            'Content-Type': 'application/json',
          },
        }
      )

      if (!response.ok) {
        throw new Error('Failed to fetch transactions')
      }

      const data = await response.json()
      console.log("Full API Response:", data) // Debugging
      console.log("Data di dalam response:", data.data?.data) // Cek isi data

      const formattedData: BankTransaction[] = data.data?.data?.map((item: any) => ({
        id: item.id,
        trans_date: item.trans_date,
        desc: item.desc,
        memo: item.memo,
        tags: item.tags || [], // Pastikan tags selalu array
        received: item.amount_after_tax || 0,
        spent: item.amount || 0,
        balance: item.balance || 0,
        status_id: item.status_id,
        business_tran_id: item.business_tran_id,
        trans_type_id: item.trans_type_id,
      })) || []

      console.log("Formatted Data:", formattedData) // Debugging hasil mapping

      setBankTransactions(formattedData)
      sessionStorage.setItem(`BankTransactions_${bankAccountId}_${dateFrom}_${dateTo}`, JSON.stringify(formattedData))
      setLoading(false)
    } catch (error) {
      console.error('Error fetching data:', error)
      setLoading(false)
    }
  }, [bankAccountId, dateFrom, dateTo])

  useEffect(() => {
    if (bankAccountId && dateFrom && dateTo) {
      fetchData()
    }
  }, [fetchData])

  const memoizedData = useMemo(() => bankTransactions, [bankTransactions])

  return { loading, bankTransactions: memoizedData }
}

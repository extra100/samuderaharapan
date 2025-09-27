import { useState, useEffect, useMemo, useCallback } from 'react'
import { HOST } from '../../config'
import TOKEN from '../../token'

export interface ContactTransaction {
  id: number
  trans_type: string
  trans_type_id: number
  trans_date: string
  ref_number: string
  memo: string
  amount_after_tax: number
  due: number
  due_date: string
  currency_id: number
  bank_account_id: number | null
  desc: string
}

export function useContactTransactions(
  contactId: number,
  dateFrom: string,
  dateTo: string
) {
  const [loading, setLoading] = useState(true)
  const [contactTransactions, setContactTransactions] = useState<
    ContactTransaction[]
  >([])

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)

      const storedData = sessionStorage.getItem(
        `ContactTransactions_${contactId}_${dateFrom}_${dateTo}`
      )
      if (storedData) {
        setContactTransactions(JSON.parse(storedData))
        setLoading(false)
        return
      }

      const response = await fetch(
        `${HOST}/finance/contacts/${contactId}/transactions?page=1&date_from=${dateFrom}&date_to=${dateTo}&per_page=100`,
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

      const formattedData: ContactTransaction[] =
        data.data?.data?.map((item: any) => ({
          id: item.id,
          trans_type: item.trans_type,
          trans_type_id: item.trans_type_id,
          trans_date: item.trans_date,
          ref_number: item.ref_number,
          memo: item.memo,
          amount_after_tax: item.amount_after_tax,
          due: item.due,
          due_date: item.due_date,
          currency_id: item.currency_id,
          bank_account_id: item.bank_account_id,
          desc: item.desc,
        })) || []

      console.log('Formatted Data:', formattedData) // Cek hasil mapping

      setContactTransactions(formattedData)
      sessionStorage.setItem(
        `ContactTransactions_${contactId}_${dateFrom}_${dateTo}`,
        JSON.stringify(formattedData)
      )
      setLoading(false)
    } catch (error) {
      console.error('Error fetching data:', error)
      setLoading(false)
    }
  }, [contactId, dateFrom, dateTo])

  useEffect(() => {
    if (contactId && dateFrom && dateTo) {
      fetchData()
    }
  }, [fetchData])

  const memoizedData = useMemo(() => contactTransactions, [contactTransactions])

  return { loading, contactTransactions: memoizedData }
}

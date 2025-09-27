import { useState, useEffect, useMemo } from 'react'
import { HOST } from '../../config'
import TOKEN from '../../token'

export interface TransactionItem {
    id: number
    amount_after_tax_pembayaran: number
    trans_date: string
    [key: string]: any
  }
  
  export interface Contact {
    id: string
    ref_number: string
    status_id: string
    contact_id: string
    name: string
    due: number
    warehouse_id: number
    trans_date: string
    amount_after_tax: number
    transactions: TransactionItem[]
  }
  

export function TakePiutangToPerContactStatusIdAndMemoMnyTanpaContact(
  search: string | null,
  status_id: string | null
) {
  const [loading, setLoading] = useState(true)
  const [
    takedueanContactStatusIdandMemoMnyTanpaContact,
    setTakedueanContactStatusIdandMemoMny,
  ] = useState<Contact[]>([])

  useEffect(() => {
    if (!search && !status_id) return

    const fetchData = async () => {
      setLoading(true)
      try {
        let allContacts: Contact[] = []
        let page = 1
        let hasMoreData = true

        while (hasMoreData) {
          const response = await fetch(
            `${HOST}/finance/debitMemos?search=${search || ''}&status_id=${status_id || ''}&per_page=150000000&page=${page}`,
            {
              headers: {
                Authorization: `Bearer ${TOKEN}`,
              },
            }
          )

          if (!response.ok) {
            throw new Error('Failed to fetch contacts')
          }

          const data = await response.json()
          const formattedData: Contact[] = (data?.data?.data || []).map((item: any) => {
            const transactions: TransactionItem[] = item.transactions?.map((tx: any) => ({
              id: tx.id,
              trans_date: tx.trans_date,
              amount_after_tax_pembayaran: tx.amount_after_tax || 0, // ini yang penting bro
            })) || []
          
            return {
              id: item.id,
              ref_number: item.ref_number,
              status_id: item.status_id,
              name: item.contact?.name || 'Unknown',
              due: item.due,
              contact_id: item.contact_id,
              trans_date: item.trans_date,
              warehouse_id: item.warehouse_id ?? 0,

              amount_after_tax: item.amount_after_tax,
              transactions, // simpan transactions di sini
            }
          })
          

          allContacts = [...allContacts, ...formattedData]

          if (data.data.data.length < 150000000) {
            hasMoreData = false
          } else {
            page++
          }
        }

        setTakedueanContactStatusIdandMemoMny(allContacts)
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [search, status_id])

  const memoizedData = useMemo(
    () => takedueanContactStatusIdandMemoMnyTanpaContact,
    [takedueanContactStatusIdandMemoMnyTanpaContact]
  )

  return { loading, takedueanContactStatusIdandMemoMnyTanpaContact }
}

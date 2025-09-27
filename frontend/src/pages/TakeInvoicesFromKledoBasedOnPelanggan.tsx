import { useState, useEffect, useMemo } from 'react'
import { HOST } from '../config'
import TOKEN from '../token'

export interface Contact {
  id: string
  contact_id: string
  warehouse_id: string
  name: string
  due: number
  amount_after_tax: number
  amount: number
  trans_date: string
  ref_number: string
}

export function TakeInvoicesFromKledoBasedOnPelanggan(contactId: any | null) {
  const [loading, setLoading] = useState(true)
  const [
    takeInvoicesFromKledoBasedOnPelanggan,
    settakeInvoicesFromKledoBasedOnPelanggan,
  ] = useState<Contact[]>([])
  console.log(
    'takeInvoicesFromKledoBasedOnPelanggan',
    takeInvoicesFromKledoBasedOnPelanggan
  )
  useEffect(() => {
    if (!contactId) return

    const fetchData = async () => {
      setLoading(true)
      try {
        let allContacts: Contact[] = []
        let page = 1
        let hasMoreData = true

        while (hasMoreData) {
          const response = await fetch(
            `${HOST}/finance/invoices?per_page=100000000&page=${page}&contact_id=${contactId}`,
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
          console.log({ data })
          const formattedData: Contact[] = data.data.data
            .filter((item: any) => item.due > 0)
            .map((item: any) => ({
              id: item.id,
              contact_id: item.contact_id,
              warehouse_id: item.warehouse_id,
              name: item.contact.name,
              due: item.due,
              amount: item.amount,
              amount_after_tax: item.amount_after_tax,
              trans_date: item.trans_date,
              ref_number: item.ref_number,
            }))
          allContacts = [...allContacts, ...formattedData]
          console.log({ allContacts })
          if (data.data.data.length < 100000000) {
            hasMoreData = false
          } else {
            page++
          }
        }

        settakeInvoicesFromKledoBasedOnPelanggan(allContacts)
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [contactId])

  const memoizedData = useMemo(
    () => takeInvoicesFromKledoBasedOnPelanggan,
    [takeInvoicesFromKledoBasedOnPelanggan]
  )

  return { loading, takeInvoicesFromKledoBasedOnPelanggan: memoizedData }
}

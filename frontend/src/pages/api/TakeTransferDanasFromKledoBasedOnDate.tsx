import { useState, useEffect, useMemo } from 'react'
import { HOST } from '../../config'
import TOKEN from '../../token'

export interface TransferDana {
  id: number
  amount: number
  from_bank_account_id: number
  to_bank_account_id: number
  ref_number: string
  memo: string
  trans_date: string
  attachment: any[]
  jalur: string
  _id: string
  due_date: string
  sales_id: number | null
  status_id: number
  createdAt: string
  term_id: number
  reason_id: string
  warehouses: {
    warehouse_id: number
    name: string
  }[]
  warehouse_id: number
  message: string

  tages: {
    id: number
    name: string
  }[]
}

export function TakeTransferDanasFromKledoBasedOnDate(
  dateFrom: string | null,
  dateTo: string | null,
  bank_account_id?: string,
  search?: string
) {
  const [loading, setLoading] = useState(true)
  const [getInvFromDataTrasnferKledoBasedDate, setGetInvFromDataTrasnferKledo] =
    useState<TransferDana[]>([])

  useEffect(() => {
    if (!dateFrom || !dateTo) return

    const fetchData = async () => {
      setLoading(true)
      try {
        let allTransferDanas: TransferDana[] = []
        let page = 1
        let hasMoreData = true
        while (hasMoreData) {
          const url = `${HOST}/finance/bankTrans?per_page=500&page=${page}&search=${search}&date_from=${dateFrom}&date_to=${dateTo}${
            bank_account_id ? `&bank_account_id=${bank_account_id}` : ''
          }&include_total=1`

          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${TOKEN}`,
            },
          })

          if (!response.ok) {
            throw new Error('Failed to fetch TransferDanas')
          }

          const data = await response.json()
          console.log({ data })
          const formattedData: TransferDana[] = data.data.data.map(
            (inv: any) => ({
              id: inv.id,
              _id: inv._id,
              ref_number: inv.ref_number,
              amount: inv.amount,
              from_bank_account_id: inv.from_bank_account_id,
              to_bank_account_id: inv.to_bank_account_id,
              memo: inv.memo,
              trans_date: inv.trans_date,
              attachment: inv.attachment || [],
              jalur: inv.jalur || '',
              due_date: inv.due_date,
              sales_id: inv.sales_id,
              status_id: inv.status_id,
              createdAt: inv.createdAt,
              term_id: inv.term_id,
              reason_id: inv.reason_id,
              warehouse_id: inv.warehouse_id,
              warehouses: inv.warehouses || [
                {
                  warehouse_id: inv.warehouse_id,
                  name: inv.contact?.name || 'Unknown Contact',
                },
              ],
              message: inv.message || '',
              tages: inv.tages || [],
            })
          )

          allTransferDanas = [...allTransferDanas, ...formattedData]

          if (data.data.data.length < 500) {
            hasMoreData = false
          } else {
            page++
          }
        }

        setGetInvFromDataTrasnferKledo(allTransferDanas)
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }
    //

    fetchData()
  }, [dateFrom, dateTo, bank_account_id, search])

  const memoizedData = useMemo(
    () => getInvFromDataTrasnferKledoBasedDate,
    [getInvFromDataTrasnferKledoBasedDate]
  )

  return { loading, getInvFromDataTrasnferKledoBasedDate }
}

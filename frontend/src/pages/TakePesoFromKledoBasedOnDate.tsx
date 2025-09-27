import { useState, useEffect, useMemo } from 'react'
import { HOST } from '../config'
import TOKEN from '../token'

export interface Pesooice {
  id: string
  account_id: number
  attachment: string
  conversion_serial_numbers: []
  ref_number: string
  contact_id: string
  warehouse_id: string
  name: string
  due: number
  amount: number
  trans_date: string
  memo: string
  message: string
  success: string
  type_id: number
  items: {
    qty_actual: number
    diff_qty: number
    id: number
    original_price: number
    price: number
    product_id: number
    finance_account_id: number
    tran_id: number
    trans_type_id: number
    amount: number
    price_after_tax: number
    amount_after_tax: number
    discount_amount: number
    discount_persen: number
  }[]

}

export function TakePesoFromKledoBasedOnDate(
  dateFrom: string | null,
  dateTo: string | null,
  warehouseId?: string,
  search?: string
) {
  const [loading, setLoading] = useState(true)
  const [getPesoFromKledoBasedDate, setGetPesoFromKledo] = useState<Pesooice[]>([])

  useEffect(() => {
    if (!dateFrom || !dateTo) return

    const fetchData = async () => {
      setLoading(true)
      try {
        let allPeso: Pesooice[] = []
        let page = 1
        let hasMoreData = true
        while (hasMoreData) {
          const url = `${HOST}/finance/stockAdjustments?per_page=500&page=${page}&search=${search}&date_from=${dateFrom}&date_to=${dateTo}${
            warehouseId ? `&warehouse_id=${warehouseId}` : ''
          }&include_stock_movement=1`

          const response = await fetch(url, {
            headers: {
              Authorization: `Bearer ${TOKEN}`,
            },
          })

          if (!response.ok) {
            throw new Error('Failed to fetch stockAdjustments')
          }

          const data = await response.json()
          console.log({ data })
          const formattedData: Pesooice[] = data.data.data.map((inv: any) => ({
            id: inv.id,
            account_id: inv.account_id || 0, 
            attachment: inv.attachment || '', 
            conversion_serial_numbers: inv.conversion_serial_numbers || [],
            ref_number: inv.ref_number,
            contact_id: inv.contact_id,
            warehouse_id: inv.warehouse_id,
            name: inv.contact?.name || 'Unknown Contact',
            due: inv.due,
            amount: inv.amount,
            trans_date: inv.trans_date,
            memo: inv.memo,
            message: inv.message || '', 
            success: inv.success || '', 
            type_id: inv.type_id || 0, 
            items: Array.isArray(inv.items)
              ? inv.items.map((item: any) => ({
                  qty_actual: item.qty_actual || 0,
                  diff_qty: item.diff_qty || 0,
                  id: item.id,
                  original_price: item.original_price || 0,
                  price: item.price,
                  product_id: item.product_id || 0,
                  finance_account_id: item.finance_account_id,
                  tran_id: item.tran_id,
                  trans_type_id: item.trans_type_id,
                  amount: item.amount,
                  price_after_tax: item.price_after_tax,
                  amount_after_tax: item.amount_after_tax,
                  discount_amount: item.discount_amount,
                  discount_persen: item.discount_persen,
                }))
              : [],
          }))
          

          allPeso = [...allPeso, ...formattedData]

          if (data.data.data.length < 500) {
            hasMoreData = false
          } else {
            page++
          }
        }

        setGetPesoFromKledo(allPeso)
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [dateFrom, dateTo, warehouseId, search])

  const memoizedData = useMemo(
    () => getPesoFromKledoBasedDate,
    [getPesoFromKledoBasedDate]
  )

  return { loading, getPesoFromKledoBasedDate }
}

import { useEffect, useState, useMemo } from 'react'
import { HOST } from '../../config'
import TOKEN from '../../token'

export type StockMovementTransaction = {
  id: number
  desc: string

  product_id: number
  warehouse_id: number
  trans_type_id: number
  business_tran_id: number
  business_tran_item_id: number
  company: string
  created_at: string
  deleted_at: string | null
  is_stock_lock: number
  position: number
  price: string
  product_val: number
  actual_qty: string
  qty: string
  qty_movement: string
  trans_date: string
  transaction: string
  updated_at: string
  valid: boolean
}

export function useInventoryStockMovements(
  productId: number,
  warehouseId: number,
  dateFrom?: string,
  dateTo?: string
) {
  const [data, setData] = useState<StockMovementTransaction[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const cacheKey = `${productId}-${warehouseId}-${dateFrom ?? 'null'}-${
    dateTo ?? 'null'
  }`

  const memoizedData = useMemo(() => data, [data])

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)

      const cached = sessionStorage.getItem(cacheKey)
      if (cached) {
        const parsedData: StockMovementTransaction[] = JSON.parse(cached)
        setData(parsedData)
        setLoading(false)
        return
      }

      const params = new URLSearchParams({
        product_id: productId.toString(),
        warehouse_id: warehouseId.toString(),
        page: '1', // Assuming we are paginating, default to page 1
        per_page: '5000', // Default per_page value
      })
      if (dateFrom) params.append('date_from', dateFrom)
      if (dateTo) params.append('date_to', dateTo)

      const url = `https://sejahtera.api.kledo.com/api/v1/reportings/inventoryStockMovementDetail?${params.toString()}`

      try {
        const res = await fetch(url, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${TOKEN}`,
          },
        })

        if (!res.ok) {
          const text = await res.text()
          throw new Error(`Fetch failed (${res.status}) - ${text}`)
        }

        const json = await res.json()
        const transaction: StockMovementTransaction[] =
          json.data.transaction || []

        setData(transaction)
        sessionStorage.setItem(cacheKey, JSON.stringify(transaction))
      } catch (error) {
        console.error('Error fetching stock movement transactions:', error)
      } finally {
        setLoading(false)
      }
    }

    if (productId && warehouseId) {
      fetchData()
    }
  }, [productId, warehouseId, dateFrom, dateTo, cacheKey])

  return { loading, data: memoizedData }
}

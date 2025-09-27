import { useEffect, useState, useMemo } from 'react'
import TOKEN from '../../token'

export type StockTransfer = {
  id: number
  trans_date: string
  to_warehouse_id: number
  from_warehouse_id: number
  memo: string
  qty: number
  ref_number: string
  status_id: number
  approval_level: number | null
  approval_log: any[]
}

export function useTransferGudangPo(
  productId: number,
  dateFrom?: string,
  dateTo?: string
) {
  const [transferPO, setTransferPo] = useState<StockTransfer[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const cacheKey = `${productId}-${dateFrom ?? 'null'}-${dateTo ?? 'null'}`

  const memoizedData = useMemo(() => transferPO, [transferPO])

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)

      const cached = sessionStorage.getItem(cacheKey)
      if (cached) {
        const parsedData: StockTransfer[] = JSON.parse(cached)
        setTransferPo(parsedData)
        setLoading(false)
        return
      }

      const params = new URLSearchParams({
        product_id: productId.toString(),
        page: '1',
        per_page: '5000',
      })
      if (dateFrom) params.append('date_from', dateFrom)
      if (dateTo) params.append('date_to', dateTo)

      const url = `https://sejahtera.api.kledo.com/api/v1/finance/warehouses/transfers?${params.toString()}`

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
        const transfers: StockTransfer[] = json.data?.data || []

        setTransferPo(transfers)
        sessionStorage.setItem(cacheKey, JSON.stringify(transfers))
      } catch (error) {
        console.error('Error fetching warehouse transfers:', error)
      } finally {
        setLoading(false)
      }
    }

    if (productId) {
      fetchData()
    }
  }, [productId, dateFrom, dateTo, cacheKey])

  return { loading, transferPO: memoizedData }
}

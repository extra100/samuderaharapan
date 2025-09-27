import { useState, useEffect, useRef } from 'react'
import { HOST } from '../../config'
import TOKEN from '../../token'

export interface StockAdjustment {
  id: number
  trans_date: string
  warehouse_id: number
  memo: string
  ref_number: string
  type_id: number
  tags: string[]
}

interface StockAdjustmentResponse {
  current_page: number
  data: StockAdjustment[]
  total?: number
}

export function useStockAdjustments(
  warehouseId: number,
  dateFrom?: string,
  dateTo?: string
) {
  const [adjustments, setAdjustments] = useState<StockAdjustment[]>([])
  const [loading, setLoading] = useState(true)

  const cacheRef = useRef<Map<string, StockAdjustment[]>>(new Map())
  const cacheKey = `${warehouseId}-${dateFrom ?? 'null'}-${dateTo ?? 'null'}`

  const fetchAdjustmentsByPage = async (
    page: number
  ): Promise<{ data: StockAdjustment[]; total: number }> => {
    const params = new URLSearchParams({
      warehouse_id: warehouseId.toString(),
      page: page.toString(),
    })

    if (dateFrom) params.append('date_from', dateFrom)
    if (dateTo) params.append('date_to', dateTo)

    const url = `https://sejahtera.api.kledo.com/api/v1/finance/stockAdjustments?${params.toString()}`

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${TOKEN}`,
      },
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Fetch failed (${response.status}) - ${errorText}`)
    }

    const res = await response.json()

    return {
      data: res.data.data,
      total: res.data.total ?? res.data.data.length,
    }
  }

  const fetchAllAdjustments = async () => {
    let allData: StockAdjustment[] = []
    let page = 1

    const firstPage = await fetchAdjustmentsByPage(page)
    allData = firstPage.data

    const totalPages = Math.ceil(firstPage.total / 5000)
    for (let i = 2; i <= totalPages; i++) {
      const result = await fetchAdjustmentsByPage(i)
      allData = [...allData, ...result.data]
    }

    return allData
  }

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)

      const cached = cacheRef.current.get(cacheKey)
      if (cached?.length) {
        setAdjustments(cached)
        setLoading(false)
        return
      }

      try {
        const result = await fetchAllAdjustments()
        setAdjustments(result)
        cacheRef.current.set(cacheKey, result)
      } catch (error) {
        console.error('Fetch error:', error)
      } finally {
        setLoading(false)
      }
    }

    if (warehouseId) {
      fetchData()
    }
  }, [warehouseId, dateFrom, dateTo])

  return { adjustments, loading }
}

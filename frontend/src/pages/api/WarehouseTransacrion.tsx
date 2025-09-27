import { useState, useEffect, useRef } from 'react'
import { HOST } from '../../config'
import TOKEN from '../../token'

export interface ProductTransaction {
  id: number
  trans_date: string
  memo: string
}

export function useProductTransactions(
  productId: number,
  warehouseId: number,
  dateFrom?: string,
  dateTo?: string
) {
  const [transactions, setTransactions] = useState<ProductTransaction[]>([])
  const [loading, setLoading] = useState(true)

  const cacheRef = useRef<Map<string, ProductTransaction[]>>(new Map())
  const cacheKey = `${productId}-${warehouseId}-${dateFrom ?? 'null'}-${
    dateTo ?? 'null'
  }`

  const fetchTransactionsByPage = async (
    page: number
  ): Promise<{
    data: ProductTransaction[]
    total: number
  }> => {
    const params = new URLSearchParams({
      product_id: productId.toString(),
      warehouse_id: warehouseId.toString(),
      page: '1', // Assuming we are paginating, default to page 1
      per_page: '5000', // Default per_page value
    })
    if (dateFrom) params.append('date_from', dateFrom)
    if (dateTo) params.append('date_to', dateTo)

    const url = `https://sejahtera.api.kledo.com/api/v1/finance/invoices?${params.toString()}`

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

  const fetchAllTransactions = async () => {
    let allData: ProductTransaction[] = []
    let page = 1

    const firstPage = await fetchTransactionsByPage(page)
    allData = firstPage.data

    const totalPages = Math.ceil(firstPage.total / 5000)
    for (let i = 2; i <= totalPages; i++) {
      const result = await fetchTransactionsByPage(i)
      allData = [...allData, ...result.data]
    }

    return allData
  }

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)

      const cached = cacheRef.current.get(cacheKey)
      if (cached?.length) {
        setTransactions(cached)
        setLoading(false)
        return
      }

      try {
        const result = await fetchAllTransactions()
        setTransactions(result)
        cacheRef.current.set(cacheKey, result)
      } catch (error) {
        console.error('Fetch error:', error)
      } finally {
        setLoading(false)
      }
    }

    if (productId && warehouseId) {
      fetchData()
    }
  }, [warehouseId, productId, dateFrom, dateTo])

  return { transactions, loading }
}

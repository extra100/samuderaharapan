import { useState, useEffect, useRef } from 'react'
import { HOST } from '../../config'
import TOKEN from '../../token'

// Tambahkan definisi untuk produk
export interface Product {
  name: string
  qty: number
}

// Perluas ProductTransaction agar menyertakan `products`
export interface ProductTransaction {
  id: number
  trans_date: string
  memo: string
  ref_number: string
  products: Product[]
}

export function useReturTransaksi(
  warehouseId: number,
  dateFrom?: string,
  dateTo?: string
) {
  const [datareturn, setDataRetur] = useState<ProductTransaction[]>([])
  const [loading, setLoading] = useState(true)

  const cacheRef = useRef<Map<string, ProductTransaction[]>>(new Map())
  const cacheKey = `${warehouseId}-${dateFrom ?? 'null'}-${dateTo ?? 'null'}`

  const fetchReturn = async (
    page: number
  ): Promise<{
    data: ProductTransaction[]
    total: number
  }> => {
    const params = new URLSearchParams({
      warehouse_id: warehouseId.toString(),
      page: page.toString(),
      per_page: '5000',
    })

    if (dateFrom) params.append('date_from', dateFrom)
    if (dateTo) params.append('date_to', dateTo)

    const url = `https://sejahtera.api.kledo.com/api/v1/finance/returns?${params.toString()}`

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

    // Transformasi data agar sesuai dengan tipe ProductTransaction
    const formattedData: ProductTransaction[] = res.data.data.map(
      (item: any) => ({
        id: item.id,
        trans_date: item.trans_date,
        memo: item.memo,
        ref_number: item.ref_number,
        products: item.products || [], // pastikan aman kalau kosong
      })
    )

    return {
      data: formattedData,
      total: res.data.total ?? formattedData.length,
    }
  }

  const fetchAllTransactions = async () => {
    let allData: ProductTransaction[] = []
    let page = 1

    const firstPage = await fetchReturn(page)
    allData = firstPage.data

    const totalPages = Math.ceil(firstPage.total / 5000) // karena per_page 5000
    for (let i = 2; i <= totalPages; i++) {
      const result = await fetchReturn(i)
      allData = [...allData, ...result.data]
    }

    return allData
  }

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)

      const cached = cacheRef.current.get(cacheKey)
      if (cached?.length) {
        setDataRetur(cached)
        setLoading(false)
        return
      }

      try {
        const result = await fetchAllTransactions()
        setDataRetur(result)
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

  return { datareturn, setDataRetur, loading }
}

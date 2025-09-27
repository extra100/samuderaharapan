import { useState, useEffect, useRef } from 'react'
import { HOST } from '../../config'
import TOKEN from '../../token'

export interface WarehouseStock {
  id: number
  name: string
  code: string
  stock: number
  stock_total: number
  avg_price: number
  pos_product_category_id: number
}

export function useWarehouseStock(date: string, warehouseIds: number) {
  const [stokLoading, setLoading] = useState(true)
  const [warehouseStock, setWarehouseStock] = useState<WarehouseStock[]>([])
  console.log({ warehouseStock })

  const cacheRef = useRef<Map<string, WarehouseStock[]>>(new Map())
  const cacheKey = `${date}-${warehouseIds}`

  const fetchWarehousesByPage = async (page: number, perPage: number) => {
    const response = await fetch(
      `${HOST}/reportings/warehouseStock?date=${date}&warehouse_ids=${warehouseIds}&per_page=${perPage}&hide_zero_qty=1&page=${page}`,
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
        },
      }
    )

    if (!response.ok) {
      throw new Error('Failed to fetch warehouse stock')
    }

    const data = await response.json()

    return {
      data: data.data.data.map((item: any) => ({
        id: item.id,
        name: item.name,
        code: item.code,
        pos_product_category_id: item.pos_product_category_id,
        stock: item.stock[warehouseIds] || 0,
        stock_total: item.stock_total || 0,
      })),
      total: data.data.total,
    }
  }

  const fetchAllWarehouseStock = async (perPage: number) => {
    let allWarehouseStock: WarehouseStock[] = []
    let page = 1

    const firstPageResult = await fetchWarehousesByPage(page, perPage)
    allWarehouseStock = firstPageResult.data
    setWarehouseStock([...allWarehouseStock])

    const totalPages = Math.ceil(firstPageResult.total / perPage)

    const batchSize = 5
    for (let i = 2; i <= totalPages; i += batchSize) {
      const requests = []
      for (let j = i; j < i + batchSize && j <= totalPages; j++) {
        requests.push(fetchWarehousesByPage(j, perPage))
      }

      const results = await Promise.all(requests)
      results.forEach((result) => {
        allWarehouseStock = allWarehouseStock.concat(result.data)
        setWarehouseStock((prev) => [...prev, ...result.data])
      })
    }

    return allWarehouseStock
  }

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)

      const cached = cacheRef.current.get(cacheKey)
      if (cached && cached.length > 0) {
        // jangan kosongin dulu, langsung tampilkan cache
        setWarehouseStock(cached)
        setLoading(false)
        return
      }

      try {
        const perPage = 20000
        const allWarehouseStock = await fetchAllWarehouseStock(perPage)

        cacheRef.current.set(cacheKey, allWarehouseStock)
        setWarehouseStock(allWarehouseStock) // penting!
      } catch (error) {
        console.error('Error fetching warehouse stock:', error)
      } finally {
        setLoading(false)
      }
    }

    if (warehouseIds) {
      fetchData()
    }
  }, [date, warehouseIds])

  return { warehouseStock, stokLoading }
}

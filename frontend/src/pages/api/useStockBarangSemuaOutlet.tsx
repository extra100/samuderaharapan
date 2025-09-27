import { useState, useCallback } from 'react'
import TOKEN from '../../token'

export const useStockBarangSemuaOutlet = () => {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)

  const fetchStokByPage = useCallback(
    async (page: number, pageSize: number) => {
      setLoading(true)

      try {
        const url = `https://sejahtera.api.kledo.com/api/v1/finance/products?include_archive=0&include_warehouse_qty=0&manage_expiry=0&page=${page}&per_page=${pageSize}&include_total=1`

        const response = await fetch(url, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${TOKEN}`,
          },
        })

        const json = await response.json()
        setData(json.data.data)
        setTotal(json.data.total)
      } catch (err) {
        console.error('Gagal fetch data per halaman:', err)
      } finally {
        setLoading(false)
      }
    },
    []
  )

  return {
    data,
    loading,
    total,
    fetchStokByPage,
  }
}

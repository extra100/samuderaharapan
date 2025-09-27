import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Barang } from '../types/Barang'
import apiClient from '../apiClient'


const BARANGS_STORAGE_KEY = 'cached_barangs'

export function useCachedBarangsQuery() {
  const queryClient = useQueryClient()
  const [initialData, setInitialData] = useState<Barang[] | undefined>(() => {
    const cached = localStorage.getItem(BARANGS_STORAGE_KEY)
    return cached ? JSON.parse(cached) : undefined
  })

  const query = useQuery({
    queryKey: ['barangs'],
    queryFn: async () => {
      const data = (await apiClient.get<Barang[]>(`/api/barangs`)).data
      localStorage.setItem(BARANGS_STORAGE_KEY, JSON.stringify(data))
      return data
    },
    initialData,
  })

  // Optional: update localStorage if cache is updated elsewhere
  useEffect(() => {
    const unsub = queryClient.getQueryCache().subscribe((event) => {
      if (event.query.queryKey[0] === 'barangs' && event.type === 'updated') {
        const data = queryClient.getQueryData<Barang[]>(['barangs'])
        if (data) {
          localStorage.setItem(BARANGS_STORAGE_KEY, JSON.stringify(data))
        }
      }
    })

    return () => unsub()
  }, [queryClient])

  return query
}

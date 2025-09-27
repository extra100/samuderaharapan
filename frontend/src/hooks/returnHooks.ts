import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import apiClient from '../apiClient'
import { Return } from '../types/Return'
import dayjs from 'dayjs'

export const useAddReturnMutation = () => {
  const queryClient = useQueryClient()

  return useMutation(
    (regak: Return) => {
      const { sales_id, ...dataToSend } = regak
      console.log('Data to Send:', dataToSend)

      return apiClient.post<Return>(`/api/returns`, dataToSend)
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['returns'])
      },
    }
  )
}

export const useGetReturnssQuery = () =>
  useQuery({
    queryKey: ['returns'],
    queryFn: async () => (await apiClient.get<Return[]>(`/api/returns`)).data,
  })

export const useGetReturnByIdQuery = (memo: string) =>
  useQuery<Return[]>(
    ['returns', memo],
    async () => {
      try {
        const response = await apiClient.get<Return[]>(`/api/returns/${memo}`)
        return response.data
      } catch (error) {
        throw new Error('Failed to fetch return data')
      }
    },
    {
      enabled: !!memo,
    }
  )

export const updateDenganIdUnikReturnDariKledo = () => {
  const queryClient = useQueryClient()
  return useMutation(
    ({ memo, id }: any) => {
      return apiClient.put(`/api/returns/by-id/${memo}`, {
        id,
      })
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['returns'])
      },
      onError: (error: any) => {
        console.error('Error updating ID and items:', error)
      },
    }
  )
}
export const useGetReturByWarehouseAndDate = (
  warehouseId: any,
  startDate: any,
  endDate: any
) => {
  return useQuery(
    ['returns', warehouseId, startDate, endDate],
    async () => {
      if (!warehouseId || !startDate || !endDate) {
        return []
      }

      const response = await apiClient.get('/api/returns/by-retur-date', {
        params: {
          warehouseId,
          startDate,
          endDate,
        },
      })

      return response.data
    },
    {
      enabled: !!warehouseId && !!startDate && !!endDate,
    }
  )
}

export const useGetTransaksiRetursQuerymuKU = (
  warehouseId: number | null,
  startDate: string | null,
  endDate: string | null
) => {
  return useQuery({
    queryKey: ['returns', warehouseId, startDate, endDate],
    queryFn: async () => {
      try {
        if (!startDate || !endDate) {
          console.log('Tanggal tidak valid, menggunakan hari ini')
          startDate = dayjs().format('YYYY-MM-DD')
          endDate = dayjs().format('YYYY-MM-DD')
        }

        console.log(
          'Fetching returns for warehouseId:',
          warehouseId ?? 'Semua',
          'from startDate:',
          startDate,
          'to endDate:',
          endDate
        )

        const response = await apiClient.get<Return[]>(
          `/api/returns?${
            warehouseId ? `warehouseId=${warehouseId}&` : ''
          }startDate=${startDate}&endDate=${endDate}`
        )

        console.log('Data from API:', response.data)
        return response.data
      } catch (error) {
        console.error('Error fetching returns:', error)
        return []
      }
    },
    enabled: !!startDate && !!endDate,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  })
}

export const useGetTransaksiRetursByMemoOnlyQuery = (
  warehouseId: number | null,
  memoList: string[]
) => {
  return useQuery({
    queryKey: ['returns-by-memo-post', warehouseId, memoList],
    queryFn: async () => {
      if (!warehouseId || memoList.length === 0) return []

      const response = await apiClient.post<Return[]>(`/api/returns/by-memo`, {
        warehouseId,
        memo: memoList,
      })

      return response.data
    },
    enabled: !!warehouseId && memoList.length > 0,
    staleTime: 1000 * 60 * 5,
  })
}
export const useUpdateReturnMutation = () => {
  const queryClient = useQueryClient()

  return useMutation(
    (updateData: {
      ref_transaksi: any
      witholding_percent?: number
      include_tax?: number
      [key: string]: any
    }) => {
      return apiClient
        .put(`/api/returns/full-update/${updateData.ref_transaksi}`, updateData)
        .then((response) => response.data)
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['returns'])
      },
      onError: (error: any) => {
        console.error('Error updating returns:', error)
      },
    }
  )
}

// Total due by contact_id
type ContactDue = {
  _id: number
  totalDue: number
  countTransactions: number
}
export const useGetTotalDueAllContactsHutangQuery = () => {
  return useQuery({
    queryKey: ['totalDueAllContacts'],
    queryFn: async () => {
      const res = await apiClient.get<ContactDue[]>(
        '/api/returns/due/by-contact'
      )
      return res.data
    },
  })
}

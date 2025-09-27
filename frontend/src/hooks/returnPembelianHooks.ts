import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import apiClient from '../apiClient'
import dayjs from 'dayjs'
import { ReturnPembelian } from '../types/ReturnPembelian'

export const useAddReturnPembelianMutation = () => {
  const queryClient = useQueryClient()

  return useMutation(
    (regak: ReturnPembelian) => {
      const { sales_id, ...dataToSend } = regak

      return apiClient.post<ReturnPembelian>(
        `/api/returnpembelians`,
        dataToSend
      )
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['returnpembelians'])
      },
    }
  )
}
//
export const useGetReturnPembeliansQuery = () =>
  useQuery({
    queryKey: ['returnpembelians'],
    queryFn: async () =>
      (await apiClient.get<ReturnPembelian[]>(`/api/returnpembelians`)).data,
  })

export const useGetReturnPembelianByIdQuery = (memo: string) =>
  useQuery<ReturnPembelian[]>(
    ['returnpembelians', memo],
    async () => {
      try {
        const response = await apiClient.get<ReturnPembelian[]>(
          `/api/returnpembelians/${memo}`
        )
        return response.data
      } catch (error) {
        throw new Error('Failed to fetch return data')
      }
    },
    {
      enabled: !!memo,
    }
  )

export const updateDenganIdUnikReturnPembelianDariKledo = () => {
  const queryClient = useQueryClient()
  return useMutation(
    ({ memo, id }: any) => {
      return apiClient.put(`/api/returnpembelians/by-id/${memo}`, {
        id,
      })
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['returnpembelians'])
      },
      onError: (error: any) => {
        console.error('Error updating ID and items:', error)
      },
    }
  )
}
export const useGetReturPembelianByWarehouseAndDate = (
  warehouseId: any,
  startDate: any,
  endDate: any
) => {
  return useQuery(
    ['returnpembelians', warehouseId, startDate, endDate],
    async () => {
      if (!warehouseId || !startDate || !endDate) {
        return []
      }

      const response = await apiClient.get(
        '/api/returnpembelians/by-retur-date',
        {
          params: {
            warehouseId,
            startDate,
            endDate,
          },
        }
      )

      return response.data
    },
    {
      enabled: !!warehouseId && !!startDate && !!endDate,
    }
  )
}

export const useGetTransaksiReturPembeliansQuerymuKU = (
  warehouseId: number | null,
  startDate: string | null,
  endDate: string | null
) => {
  return useQuery({
    queryKey: ['returnpembelians', warehouseId, startDate, endDate],
    queryFn: async () => {
      try {
        if (!startDate || !endDate) {
          startDate = dayjs().format('YYYY-MM-DD')
          endDate = dayjs().format('YYYY-MM-DD')
        }

        const response = await apiClient.get<ReturnPembelian[]>(
          `/api/returnpembelians?${
            warehouseId ? `warehouseId=${warehouseId}&` : ''
          }startDate=${startDate}&endDate=${endDate}`
        )

        console.log('Data from API:', response.data)
        return response.data
      } catch (error) {
        console.error('Error fetching returnpembelians:', error)
        return []
      }
    },
    enabled: !!startDate && !!endDate, // Biarkan warehouseId null untuk mengambil semua data
    staleTime: 1000 * 60 * 5, // Cache data selama 5 menit untuk performa lebih baik
    retry: 1, // Hanya coba 1x jika gagal
  })
}
export const useUpdateReturnPembelianMutation = () => {
  const queryClient = useQueryClient()

  return useMutation(
    (updateData: {
      ref_transaksi: any
      witholding_percent?: number
      include_tax?: number
      [key: string]: any
    }) => {
      return apiClient
        .put(
          `/api/returnpembelians/full-update/${updateData.ref_transaksi}`,
          updateData
        )
        .then((response) => response.data)
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['returnpembelians'])
      },
      onError: (error: any) => {
        console.error('Error updating returnpembelians:', error)
      },
    }
  )
}

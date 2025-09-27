import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import apiClient from '../apiClient'
import { WarehouseTransferSupplier } from '../types/WarehouseTransferSupplier'
import dayjs from 'dayjs'

export const useAddWarehouseTransferSupplierMutation = () => {
  const queryClient = useQueryClient()
  return useMutation(
    (transfer: WarehouseTransferSupplier) =>
      apiClient.post<WarehouseTransferSupplier>(
        `/api/pindahsuppliers`,
        transfer
      ),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['pindahsuppliers'])
      },
    }
  )
}

export const useGetWarehouseTransferSuppliersQuery = () => {
  return useQuery<WarehouseTransferSupplier[], Error>(
    ['pindahsuppliers'],
    async () => {
      const response = await apiClient.get<WarehouseTransferSupplier[]>(
        `/api/pindahsuppliers`
      )
      return response.data
    }
  )
}
type UpdatePpIdInput = {
  ref_number: string
  id: number
}
interface UseTransactionsParams {
  transDateFrom?: string | null
  transDateTo?: string | null
  selectedWarehouse?: string | null
}

export const useGetFilteredMutasiSuppliersisQuery = ({
  transDateFrom,
  transDateTo,
  selectedWarehouse,
}: UseTransactionsParams) =>
  useQuery({
    queryKey: [
      'pindahsuppliers',
      { selectedWarehouse, transDateFrom, transDateTo },
    ],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (selectedWarehouse) params.append('warehouse_id', selectedWarehouse)

      if (transDateFrom) params.append('date_from', transDateFrom)
      if (transDateTo) params.append('date_to', transDateTo)

      const response = await apiClient.get<WarehouseTransferSupplier[]>(
        `/api/pindahsuppliers?${params.toString()}`
      )

      const filteredData = response.data.filter(
        (transaction) => transaction.code === 1
      )

      return filteredData
    },
    enabled: Boolean(transDateFrom && transDateTo),
  })

export const updateDenganIdUnikMutasiSupplierDariKledo = () => {
  const queryClient = useQueryClient()

  return useMutation(
    ({ ref_number, id }: UpdatePpIdInput) => {
      return apiClient.put(`/api/pindahsuppliers/by-id/${ref_number}`, {
        id,
      })
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['pindahsuppliers'])
      },
      onError: (error: any) => {
        console.error('Error updating ID and items:', error)
      },
    }
  )
}
export const useGetWarehouseTransferSupplierByRefQuery = (
  ref_number: string
) => {
  return useQuery<WarehouseTransferSupplier, Error>(
    ['pindahsuppliers', ref_number],
    async () => {
      const response = await apiClient.get<WarehouseTransferSupplier>(
        `/api/pindahsuppliers/${ref_number}`
      )
      console.log('API Response:', response.data)

      return response.data
    }
  )
}
export const useGetWarehouseTransferSupplierByWarehouseId = (
  idGudang?: number
) =>
  useQuery({
    queryKey: ['pindahsuppliers', idGudang],
    queryFn: async () => {
      if (idGudang === undefined) {
        return []
      }
      return (
        await apiClient.get<WarehouseTransferSupplier[]>(
          `/api/pindahsuppliers/by-idGudang/${idGudang}`
        )
      ).data
    },
    enabled: idGudang !== undefined, // Fetch data only if contact_id is provided
  })
export const useGetPindahBywWarehouseSupplierAndDate = (
  warehouseId: any | null,
  startDate: any | null,
  endDate: any | null
) =>
  useQuery({
    queryKey: ['pindahsuppliers', warehouseId, startDate, endDate],
    queryFn: async () => {
      // Mengecek apakah parameter yang diperlukan ada
      if (!warehouseId || !startDate || !endDate) {
        return []
      }

      // Melakukan fetch data dengan params yang sesuai
      try {
        const response = await apiClient.get(
          '/api/pindahsuppliers/by-warehouseanddate',
          {
            params: {
              warehouseId: warehouseId,
              startDate: startDate,
              endDate: endDate,
            },
          }
        )

        return response.data
      } catch (error) {
        console.error('Error fetching data:', error)
        return []
      }
    },
    enabled: !!warehouseId && !!startDate && !!endDate, // Hanya aktifkan jika parameter ada
  })

export const useGetPindahSupplierByWarehouseAndDate = (
  warehouseId: any,
  startDate: any,
  endDate: any
) => {
  return useQuery(
    ['pindahsuppliers', warehouseId, startDate, endDate], // Query key, dengan warehouseId, startDate, dan endDate
    async () => {
      if (!warehouseId || !startDate || !endDate) {
        return [] // Tidak melanjutkan query jika parameter tidak lengkap
      }

      // Melakukan request API dengan query parameters
      const response = await apiClient.get(
        '/api/pindahsuppliers/by-warehouseanddate',
        {
          params: {
            warehouseId: warehouseId,
            startDate: startDate,
            endDate: endDate,
          },
        }
      )

      return response.data
    },
    {
      enabled: !!warehouseId && !!startDate && !!endDate, // Pastikan query hanya diaktifkan jika parameter valid
    }
  )
}
export const useUpdateWarehouseTransferSupplierMutation = () => {
  const queryClient = useQueryClient()

  return useMutation<
    WarehouseTransferSupplier,
    Error,
    { ref_number: string; updatedData: Partial<WarehouseTransferSupplier> }
  >(
    async ({ ref_number, updatedData }) => {
      console.log('Sending updatedData:', updatedData) // Tambahkan log di sini

      const response = await apiClient.put<WarehouseTransferSupplier>(
        `/api/pindahsuppliers/${ref_number}`,
        updatedData
      )
      return response.data
    },
    {
      onSuccess: (data, { ref_number }) => {
        queryClient.invalidateQueries(['pindahsuppliers', ref_number])
      },
    }
  )
}
export const useDeleteMutasiSupplierMutation = () => {
  const queryClient = useQueryClient()

  return useMutation(
    (refNumber: string) =>
      apiClient.delete(`/api/pindahsuppliers/${refNumber}`),
    {
      onSuccess: () => {
        // After deletion, invalidate the query to refetch updated data
        queryClient.invalidateQueries(['pindahsuppliers'])
      },
      onError: (error: AxiosError) => {
        // Handling error more specifically
        console.error('Error response:', error.response?.data) // Log for debugging
      },
    }
  )
}

export const useDeleteOutletMutation = () => {
  const queryClient = useQueryClient()

  return useMutation(
    async ({ ref_number }: { ref_number: string }) => {
      return apiClient.delete(`/api/pindahsuppliers/${ref_number}/`)
    },
    {
      onSuccess: (_, { ref_number }) => {
        queryClient.invalidateQueries(['pindahsuppliers', ref_number])
      },
    }
  )
}

export type UpdateEksekusiPayload = {
  _id: string
  eksekusi: string
}

export const useUpdateEkesekusiUntukToggle = () => {
  const queryClient = useQueryClient()

  return useMutation(
    (payload: UpdateEksekusiPayload) =>
      apiClient.put<WarehouseTransferSupplier>(
        `/api/pindahsuppliers/${payload._id}`,
        payload
      ),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['pindahsuppliers'])
      },
    }
  )
}

interface Params {
  selectedWarehouse: string | number
}

export const useGetFilteredMutasiSuppliersisQueryDuaHari = ({
  selectedWarehouse,
}: Params) => {
  const endDate = dayjs().format('YYYY-MM-DD')
  const startDate = dayjs().subtract(1, 'day').format('YYYY-MM-DD')

  return useQuery({
    queryKey: ['pindahsuppliers', { selectedWarehouse, startDate, endDate }],
    queryFn: async () => {
      const params = new URLSearchParams()
      // Ensure selectedWarehouse is converted to a string if it's a number
      params.append('warehouseId', String(selectedWarehouse))
      params.append('startDate', startDate)
      params.append('endDate', endDate)

      const { data } = await apiClient.get<WarehouseTransferSupplier[]>(
        `/api/pindahsuppliers/warehouse-transfer-filtered?${params.toString()}`
      )

      // Filter data if needed, for example, if you only want items with code === 1
      return data.filter((item) => item.code === 1)
    },
    enabled: Boolean(selectedWarehouse),
  })
}

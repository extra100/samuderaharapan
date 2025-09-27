import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import apiClient from '../apiClient'
import { Biaya } from '../types/Biaya'
export const useGetAkunBankLengkapsQueryDb = () =>
  useQuery({
    queryKey: ['biayas'],
    queryFn: async () => (await apiClient.get<Biaya[]>(`/api/biayas`)).data,
  })

export const useGetAkunBankLengkapByIdQuery = (id?: number) =>
  useQuery({
    queryKey: ['akun-bank-lengkap', id],
    queryFn: async () => {
      if (!id) throw new Error('ID tidak valid')
      const { data } = await apiClient.get(
        `/api/akunbanklengkaps/by-bank/${id}`
      )
      return data
    },
    enabled: !!id,
  })
// export const useGetTransactionsByContactQuery = (contact_id?: number) =>
//   useQuery({
//     queryKey: ['transactions', contact_id],
//     queryFn: async () => {
//       if (contact_id === undefined) {
//         return []
//       }
//       return (
//         await apiClient.get<Transaction[]>(
//           `/api/transactions/by-contact/${contact_id}`
//         )
//       ).data
//     },
//     enabled: contact_id !== undefined,
//   })

export const useGetBiayaCategory14Query = () =>
  useQuery({
    queryKey: ['biayas', 14],
    queryFn: async () =>
      (await apiClient.get<Biaya[]>(`/api/biayas/finance-category/14`)).data,
  })
export const useGetBiayaCategory1Query = () =>
  useQuery({
    queryKey: ['biayas', 1],
    queryFn: async () =>
      (await apiClient.get<Biaya[]>(`/api/biayas/finance-category/1`)).data,
  })
export const useGetuseGetLengkapBiayasQuerysQuery = () =>
  useQuery({
    queryKey: ['biayas'],
    queryFn: async () => {
      try {
        const response = await apiClient.get<{
          data: { id: number; name: string }[]
          meta: { total: number }
        }>('/api/biayas/biayas')

        return response.data.data
      } catch (error) {
        console.error('Error fetching biayas:', error)
        throw error
      }
    },
  })

export const useGetThenAddAkunBanksQuery = (
  batchSize: number,
  offset: number
) =>
  useQuery({
    queryKey: ['biayas', batchSize, offset],
    queryFn: async () => {
      try {
        const response = await apiClient.get<{
          data: { id: number; name: string }[]
          meta: { total: number }
        }>(`/api/biayas/biayas?limit=${batchSize}&offset=${offset}`)

        return response.data.data
      } catch (error) {
        console.error('Error fetching biayas:', error)
        throw error
      }
    },
  })

export const useAddAkunBank = () => {
  const queryClient = useQueryClient()
  return useMutation(
    (warehouse: Biaya) => {
      return apiClient.post<Biaya>(`/api/biayas`, warehouse)
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['biayas'])
      },
    }
  )
}

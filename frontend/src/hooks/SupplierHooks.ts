import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import apiClient from '../apiClient'
import { QueryCache } from '@tanstack/react-query'
import { Supplier } from '../types/SupplierType'



export const useAddSupplier = () => {
  const queryClient = useQueryClient()
  return useMutation(
    (warehouse: Supplier) => {
      return apiClient.post<Supplier>(`/api/suppliers`, warehouse)
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['suppliers'])
      },
    }
  )
}


export const useGetSupplier = () =>
  useQuery({
    queryKey: ['suppliers'],
    queryFn: async () =>
      (await apiClient.get<Supplier[]>(`/api/suppliers`)).data,
  })


  export const useGetSuppliersQuery = () =>
    useQuery({
      queryKey: ['suppliers'],
      queryFn: async () => (await apiClient.get<Supplier[]>(`/api/suppliers`)).data,
    })
    export const useGetFilteredSuppliersByOutletQuery = (outletName?: any) =>
      useQuery({
        queryKey: ['suppliers', outletName],
        queryFn: async () =>
          (await apiClient.get<Supplier[]>(`/api/suppliers/filter-by-outlet`, {
            params: { outlet_name: outletName }, 
          })).data,
      });


      export const useGetSuppliersQuerysa = (contactId: any | null) =>
        useQuery({
          queryKey: ['suppliers', contactId], 
          queryFn: async () => {
            if (!contactId) {
              return []
            }
            const response = await apiClient.get<Supplier[]>(
              `/api/suppliers?contactId=${Number(contactId)}`
            )
            return response.data
          },
          enabled: !!contactId, 
        })
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import apiClient from '../apiClient'
import { Contact } from '../types/Contact'
import { QueryCache } from '@tanstack/react-query'
export const useGetContactsByType1Query = (warehouseId?: number) =>
  useQuery({
    queryKey: ['contacts', 'type1', warehouseId],
    queryFn: async () => {
      const { data } = await apiClient.get<Contact[]>(
        `/api/contacts/type1${warehouseId ? `?warehouseId=${warehouseId}` : ''}`
      )
      return data
    },
  })

export const useGetContactsByType2Query = (warehouseId?: number) =>
  useQuery({
    queryKey: ['contacts', 'type2', warehouseId],
    queryFn: async () => {
      const { data } = await apiClient.get<Contact[]>(
        `/api/contacts/type2${warehouseId ? `?warehouseId=${warehouseId}` : ''}`
      )
      return data
    },
  })

export const useGetContactsByType3Query = (warehouseId?: number) =>
  useQuery({
    queryKey: ['contacts', 'type3', warehouseId],
    queryFn: async () => {
      const { data } = await apiClient.get<Contact[]>(
        `/api/contacts/type3${warehouseId ? `?warehouseId=${warehouseId}` : ''}`
      )
      return data
    },
  })

export const useGetContactsQuerysa = (contactId: any | null) =>
  useQuery({
    queryKey: ['contacts', contactId],
    queryFn: async () => {
      if (!contactId) {
        console.log('No contactId or date provided')
        return []
      }
      const response = await apiClient.get<Contact[]>(
        `/api/contacts?contactId=${Number(contactId)}`
      )
      return response.data
    },
    enabled: !!contactId,
  })

export const useGetContactsQuery = () =>
  useQuery({
    queryKey: ['contacts'],
    queryFn: async () =>
      (await apiClient.get<Contact[]>(`/api/contacts/all`)).data,
  })

export const useGetFilteredContactsByOutletQuery = (outletName?: string) =>
  useQuery({
    queryKey: ['contacts', outletName],
    queryFn: async () =>
      (
        await apiClient.get<Contact[]>(`/api/contacts/filter-by-outlet`, {
          params: { outlet_name: outletName },
        })
      ).data,
  })

export const useGetPelangganByIdQuery = (name: any) =>
  useQuery<Contact[]>(
    ['contacts', name],
    async () => (await apiClient.get<Contact[]>(`/api/contacts/${name}`)).data
  )

export const useGetThenAddContactsQuery = (batchSize: number, offset: number) =>
  useQuery({
    queryKey: ['contacts', batchSize, offset],
    queryFn: async () => {
      try {
        const response = await apiClient.get<{
          data: {
            id: string
            name: string
            group_id: string
            receivable: string
          }[]
        }>(`/api/contacts/contacts?limit=${batchSize}&offset=${offset}`)

        return response.data.data
      } catch (error) {
        console.error('Error fetching contacts:', error)
        throw error
      }
    },
  })

export const useAddContactKeDatabseSendiri = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (contact: Contact) => {
      return apiClient.post<Contact>(`/api/contacts`, contact)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] })
    },
  })
}

export const useUpdateContactMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (contact: Partial<Contact> & { id: number }) =>
      apiClient.put<Contact>(`/api/contacts/${contact.id}`, contact),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] })
    },
  })
}

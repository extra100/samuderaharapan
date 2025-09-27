import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import apiClient from '../apiClient'
export const useGetControlQuery = () =>
  useQuery({
    queryKey: ['controls'],
    queryFn: async () => (await apiClient.get<Control[]>(`/api/controls`)).data,
  })

export type Control = {
  _id: string
  name: string
  wow: string
}
export const useUpdateControlMutation = () => {
  const queryClient = useQueryClient()

 return useMutation(
  (murah: Partial<Control> & { _id: string }) => // ⬅️ boleh kirim sebagian field
    apiClient.put<Control>(`/api/controls/${murah._id}`, murah),
  {
    onSuccess: () => {
      queryClient.invalidateQueries(['controls'])
    },
    }
  )
}

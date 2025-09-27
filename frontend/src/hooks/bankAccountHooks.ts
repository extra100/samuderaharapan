import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import apiClient from '../apiClient'
import { QueryCache } from '@tanstack/react-query'
import { BankAccountSuggestion } from '../types/AccountCategory'



export const useAddBankAccount = () => {
  const queryClient = useQueryClient()
  return useMutation(
    (warehouse: BankAccountSuggestion) => {
      return apiClient.post<BankAccountSuggestion>(`/api/bankaccountsuggestion`, warehouse)
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['bankaccountsuggestion'])
      },
    }
  )
}


export const useGetBankAccount = () =>
  useQuery({
    queryKey: ['bankaccountsuggestion'],
    queryFn: async () =>
      (await apiClient.get<BankAccountSuggestion[]>(`/api/bankaccountsuggestion`)).data,
  })


  export const useGetAkunBankPembeliansQueryDb = () =>
    useQuery({
      queryKey: ['akunbanks'],
      queryFn: async () =>
        (await apiClient.get<BankAccountSuggestion[]>(`/api/bankaccountsuggestion`)).data,
    })
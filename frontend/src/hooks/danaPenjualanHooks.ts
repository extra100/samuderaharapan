import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import apiClient from '../apiClient'
import { DanaPenjualan } from '../types/DanaPenjualan'
import dayjs from 'dayjs'

interface UseDanaPenjualansParams {
  transDateFrom?: string | null
  transDateTo?: string | null
  selectedWarehouse?: string | null
}

export const useGetFilteredDanaPenjualansQuery = ({
  transDateFrom,
  transDateTo,
  selectedWarehouse,
}: UseDanaPenjualansParams) =>
  useQuery({
    queryKey: [
      'danapenjualans',
      { transDateFrom, transDateTo, selectedWarehouse },
    ],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (transDateFrom) params.append('trans_date', transDateFrom)
      if (transDateTo) params.append('trans_date', transDateTo)
      if (selectedWarehouse) params.append('warehouse_id', selectedWarehouse)

      const response = await apiClient.get<DanaPenjualan[]>(
        `/api/danapenjualans?${params.toString()}`
      )

      const filteredData = response.data.filter(
        (transaction) => transaction.reason_id === 'unvoid'
      )

      return filteredData
    },
    enabled: Boolean(transDateFrom && transDateTo),
  })

type DiscountSummary = {
  warehouse_id: number
  discount_percent: number
  total_discount_amount: number
  invoice_count: number // ✅ Tambahkan jumlah nota
}

export const useGetDiscountSummaryQuery = (
  start_date: string,
  end_date: string
) =>
  useQuery({
    queryKey: ['discountSummary', start_date, end_date], // Cache key
    queryFn: async () => {
      const { data } = await apiClient.get<DiscountSummary[]>(
        `/api/danapenjualans/discount-summary?start_date=${start_date}&end_date=${end_date}`
      )
      return data.map((item) => ({
        ...item,
        discount_percent: Math.round(item.discount_percent), // ✅ Bulatkan diskon
        total_discount_amount: Math.floor(item.total_discount_amount), // ✅ Pastikan tanpa koma
      }))
    },
    enabled: !!start_date && !!end_date, // Hanya jalan kalau ada tanggal
  })

export const useGetQtySummaryQueryDanaPenjualan = (
  start_date: string,
  end_date: string
) =>
  useQuery({
    queryKey: ['qtySummary', start_date, end_date], // Cache key
    queryFn: async () => {
      const { data } = await apiClient.get<
        { name: string; total_qty: number }[]
      >(
        `/api/danapenjualans/qty-summary?start_date=${start_date}&end_date=${end_date}`
      )
      return data.map((item) => ({
        ...item,
        total_qty: Math.floor(item.total_qty), // Pastikan nilai integer
      }))
    },
    enabled: !!start_date && !!end_date, // Hanya jalan kalau ada tanggal
  })

export const useUpdateWitholdingMutationDanaPenjualan = () => {
  return useMutation(
    async ({
      ref_number,
      witholdingId,
      trans_date,
      down_payment,
      via,
    }: {
      ref_number: string
      witholdingId: string
      trans_date: string
      down_payment: number
      via: string
    }) =>
      apiClient.put(
        `/api/danapenjualans/${ref_number}/witholdings/${witholdingId}`,

        { trans_date, down_payment, via }
      )
  )
}
export const useUpdateDanaPenjualanMutationsss = () => {
  return useMutation(
    async (updateData: {
      ref_number: string
      trans_date: string
      down_payment: number
    }) => {
      const response = await apiClient.put(
        `/api/danapenjualans/${updateData.ref_number}`,
        updateData
      )
      return response.data
    }
  )
}
export const useGetDanaPenjualansByContactQuery = (contact_id?: number) =>
  useQuery({
    queryKey: ['danapenjualans', contact_id],
    queryFn: async () => {
      if (contact_id === undefined) {
        return []
      }
      return (
        await apiClient.get<DanaPenjualan[]>(
          `/api/danapenjualans/by-contact/${contact_id}`
        )
      ).data
    },
    enabled: contact_id !== undefined, // Fetch data only if contact_id is provided
  })

export const useGetDanaPenjualansByIdBarangQuery = (name?: string) =>
  useQuery({
    queryKey: ['danapenjualans', name],
    queryFn: async () => {
      if (name === undefined) {
        return []
      }
      const response = await apiClient.get<DanaPenjualan[]>(
        `/api/danapenjualans/by-name/${name}`
      )
      console.log('API response:', response) // Log the raw response
      return response.data
    },
    enabled: name !== undefined, // Fetch data only if name is provided
  })

export const useGetDanaPenjualansQuery = () =>
  useQuery({
    queryKey: ['danapenjualans'],
    queryFn: async () =>
      (await apiClient.get<DanaPenjualan[]>(`/api/danapenjualans`)).data,
  })

export const useGetFilteredDanaPenjualansQueryForPrice = (filters: {
  trans_date?: string
  warehouse_id?: number
  contact_id?: number
}) =>
  useQuery({
    queryKey: ['danapenjualans', filters],
    queryFn: async () => {
      const { trans_date, warehouse_id, contact_id } = filters
      const queryParams = new URLSearchParams()
      if (trans_date) queryParams.append('trans_date', trans_date)
      if (warehouse_id) queryParams.append('warehouse_id', String(warehouse_id))
      if (contact_id) queryParams.append('contact_id', String(contact_id))
      return (
        await apiClient.get(
          `/api/danapenjualans/filter?${queryParams.toString()}`
        )
      ).data
    },
  })
export const useGetDanaPenjualansQuerymu = (
  warehouseId: number | null,
  startDate: string | null,
  endDate: string | null
) => {
  return useQuery({
    queryKey: ['danapenjualans', warehouseId, startDate, endDate, 'normal'],
    queryFn: async () => {
      const finalStart = startDate ?? dayjs().format('YYYY-MM-DD')
      const finalEnd = endDate ?? dayjs().format('YYYY-MM-DD')

      if (finalStart > finalEnd) {
        throw new Error('Invalid date range')
      }

      const queryParams = new URLSearchParams()
      queryParams.append('startDate', finalStart)
      queryParams.append('endDate', finalEnd)
      if (warehouseId !== null) {
        queryParams.append('warehouseId', String(warehouseId))
      }

      const url = `/api/danapenjualans?${queryParams.toString()}`
      const response = await apiClient.get<DanaPenjualan[]>(url)
      return response.data
    },
    enabled: !!startDate && !!endDate,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  })
}
export const useGetDanaPenjualanWithholdingsByDateTo = (
  toBankAccountId: number | null,
  startDate: string | null,
  endDate: string | null
) => {
  return useQuery({
    queryKey: ['danapenjualans', toBankAccountId, startDate, endDate],
    queryFn: async () => {
      const finalStart = startDate ?? dayjs().format('YYYY-MM-DD')
      const finalEnd = endDate ?? dayjs().format('YYYY-MM-DD')

      if (finalStart > finalEnd) {
        throw new Error('Invalid date range')
      }

      const queryParams = new URLSearchParams()
      queryParams.append('startDate', finalStart)
      queryParams.append('endDate', finalEnd)
      if (toBankAccountId !== null) {
        queryParams.append('to_bank_account_id', String(toBankAccountId))
      }

      const url = `/api/danapenjualans?${queryParams.toString()}`
      const response = await apiClient.get<DanaPenjualan[]>(url)

      // Filter hanya yang status_id === 3
      return response.data.filter((item) => item.status_id === 3)
    },
    enabled: !!startDate && !!endDate,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  })
}

export const useGetDanaPenjualanWithholdingsByDateFrom = (
  fromBankAccountId: number | null,
  startDate: string | null,
  endDate: string | null
) => {
  return useQuery({
    queryKey: [
      'danapenjualans',
      fromBankAccountId,
      startDate,
      endDate,
      'witholdings',
    ],
    queryFn: async () => {
      const finalStart = startDate ?? dayjs().format('YYYY-MM-DD')
      const finalEnd = endDate ?? dayjs().format('YYYY-MM-DD')

      if (finalStart > finalEnd) {
        throw new Error('Invalid date range')
      }

      const queryParams = new URLSearchParams()
      queryParams.append('startDate', finalStart)
      queryParams.append('endDate', finalEnd)
      if (fromBankAccountId !== null) {
        queryParams.append('from_bank_account_id', String(fromBankAccountId))
      }
      queryParams.append('filterBy', 'witholdings')

      const url = `/api/danapenjualans?${queryParams.toString()}`
      const response = await apiClient.get<DanaPenjualan[]>(url)

      // Filter hanya yang status_id === 3
      return response.data.filter((item) => item.status_id === 3)
    },
    enabled: !!startDate && !!endDate,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  })
}

export const useGetDanaPenjualansQuerymuWithwarehouseIdstartDateendDatecontactId =
  (
    warehouseId: number | null,
    startDate: string | null,
    endDate: string | null,
    contactId: string | null
  ) => {
    return useQuery({
      queryKey: ['danapenjualans', warehouseId, startDate, endDate, contactId],
      queryFn: async () => {
        try {
          // Default tanggal ke hari ini jika tidak ada input
          const finalStartDate = startDate ?? dayjs().format('YYYY-MM-DD')
          const finalEndDate = endDate ?? dayjs().format('YYYY-MM-DD')
          const finalWarehouseId = warehouseId ?? 2 // Default warehouseId 2 (semua)
          const finalContactId = contactId ?? 'null'

          const url = `/api/danapenjualans/${finalWarehouseId}/${finalStartDate}/${finalEndDate}/${finalContactId}`

          const response = await apiClient.get<DanaPenjualan[]>(url)

          console.log('Fetched data:', response.data)
          return response.data
        } catch (error) {
          console.error('Error fetching danapenjualans:', error)
          return []
        }
      },
      enabled: !!startDate && !!endDate,
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    })
  }

export const useGetVoidDanaPenjualansQuery = (
  warehouseId: number | null,
  startDate: string | null,
  endDate: string | null
) => {
  return useQuery({
    queryKey: ['void-danapenjualans', warehouseId, startDate, endDate],
    queryFn: async () => {
      try {
        if (!startDate || !endDate) {
          const today = dayjs().format('YYYY-MM-DD')
          startDate = today
          endDate = today
        }

        const response = await apiClient.get<DanaPenjualan[]>(
          `/api/danapenjualans/void-danapenjualans?${
            warehouseId ? `warehouseId=${warehouseId}&` : ''
          }startDate=${startDate}&endDate=${endDate}`
        )

        return response.data
      } catch (error) {
        console.error('Error fetching void danapenjualans:', error)
        return []
      }
    },
    enabled: !!startDate && !!endDate,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  })
}

export const useGetDanaPenjualanByIdQuery = (ref_number: string) =>
  useQuery<DanaPenjualan[]>(
    ['danapenjualans', ref_number],
    async () =>
      (
        await apiClient.get<DanaPenjualan[]>(
          `/api/danapenjualans/${ref_number}`
        )
      ).data
  )
export const useGetPesoDetailQuery = (ref_number: string) => {
  return useQuery({
    queryKey: ['danapenjualans', ref_number],
    queryFn: async () =>
      (
        await apiClient.get<DanaPenjualan[]>(
          `/api/danapenjualans/${ref_number}`
        )
      ).data,
  })
}

export const useGetDanaPenjualanDetailQuery = (ref_number: string) => {
  return useQuery({
    queryKey: ['getDanaPenjualanDetail', ref_number],
    queryFn: async () =>
      (
        await apiClient.get<DanaPenjualan[]>(
          `/api/danapenjualans/${ref_number}`
        )
      ).data,
  })
}

export const useAddDanaPenjualanMutation = () => {
  const queryClient = useQueryClient()
  return useMutation(
    (regak: DanaPenjualan) => {
      return apiClient.post<DanaPenjualan>(`/api/danapenjualans`, regak)
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['danapenjualans'])
      },
    }
  )
}

type UpdatePpIdInput = {
  ref_number: string
  id: number
  items?: {
    id: number // id item yang ingin diperbarui
    finance_account_id: number // id item yang ingin diperbarui
  }[]
}

export const updateDenganIdUnikDariKledo = () => {
  const queryClient = useQueryClient()

  return useMutation(
    ({ ref_number, id, items }: any) => {
      return apiClient.put(`/api/danapenjualans/by-id/${ref_number}`, {
        id,
        items,
      })
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['danapenjualans'])
      },
      onError: (error: any) => {
        console.error('Error updating ID and items:', error)
      },
    }
  )
}

export const updateDenganMemoDariKledoDanaPenjualan = () => {
  const queryClient = useQueryClient()

  return useMutation(
    ({ memo, id }: { memo: string; id: number }) => {
      return apiClient.put(`/api/danapenjualans/by-memo/${memo}`, {
        id,
      })
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['danapenjualans']) // Refresh data setelah berhasil
      },
      onError: (error: any) => {
        console.error('Error updating data by memo:', error)
      },
    }
  )
}

export const useUpdateDanaPenjualanMutation = () => {
  const queryClient = useQueryClient()

  return useMutation(
    (murahnye: DanaPenjualan) => {
      return apiClient
        .put<DanaPenjualan>(
          `/api/danapenjualans/full-update/${murahnye.ref_number}`,
          murahnye
        )

        .then((response) => {
          return response.data
        })
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['danapenjualans'])
      },
      onError: (error: any) => {
        console.error('Error updating transaction:', error)
      },
    }
  )
}
type UpdateContactPayload = {
  ref_number: string
  contact_id: number
  warehouse_id: number
  term_id: number
  id: number
  trans_date?: string // Trans_date from getPosDetail
  due_date?: string // Due_date from getPosDetail
  contacts?: { id: number }[]
  tages?: { id: number }[]
}

export const useUpdateContactMutation = () => {
  const queryClient = useQueryClient()

  return useMutation(
    async ({
      ref_number,
      contact_id,
      warehouse_id,
      term_id,
      id,
      trans_date,
      due_date,
      contacts,
      tages,
    }: UpdateContactPayload) => {
      const response = await apiClient.put(
        `/api/danapenjualans/by-contact_id/${ref_number}`,
        {
          contact_id,
          warehouse_id,
          term_id,
          id,
          trans_date,
          due_date,
          contacts,
          tages,
        }
      )
      return response.data
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['danapenjualans'])
      },
      onError: (error: any) => {
        console.error('Error updating contact_id:', error)
      },
    }
  )
}

export const useDeleteWitholdingMutation = () => {
  const queryClient = useQueryClient()

  return useMutation(
    async ({
      ref_number,
      witholdingId,
    }: {
      ref_number: string
      witholdingId: string
    }) => {
      return apiClient.delete(
        `/api/danapenjualans/${ref_number}/witholdings/${witholdingId}`
      )
    },
    {
      onSuccess: (_, { ref_number }) => {
        queryClient.invalidateQueries(['danapenjualans', ref_number])
      },
    }
  )
}

export const useUpdateWitholdingPercentMutation = () => {
  const queryClient = useQueryClient()
  return useMutation(
    async ({
      ref_number,
      witholdingId,
      newPercent,
    }: {
      ref_number: string
      witholdingId: string
      newPercent: number
    }) => {
      await apiClient.patch(
        `/api/danapenjualans/${ref_number}/witholding/${witholdingId}`,
        {
          status: newPercent,
        }
      )
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['danapenjualans'])
      },
    }
  )
}

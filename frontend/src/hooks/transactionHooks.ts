import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import apiClient from '../apiClient'
import dayjs from 'dayjs'
import { Transaction } from '../types/Transaction'
export type LaporanKategoriItem = {
  _id: number
  total_nominal: number
}

const LOCAL_KEY_TOKO = 'laporanToko'
const LOCAL_KEY_RETAIL = 'laporanRetail'

const makeLocalKey = (
  base: string,
  start: string,
  end: string,
  outletId?: number
) => `${base}_${start}_${end}_${outletId ?? 'all'}`

// ---------------- TOKO ----------------
export const useGetLaporanTokoQuery = (
  start: string,
  end: string,
  outletId?: number
) => {
  return useQuery({
    queryKey: ['laporanToko', start, end, outletId],
    queryFn: async () => {
      const { data } = await apiClient.get<LaporanKategoriItem[]>(
        '/api/transactions/toko',
        {
          params: { start, end, outletId },
        }
      )
      const key = makeLocalKey('laporanToko', start, end, outletId)
      localStorage.setItem(key, JSON.stringify(data))
      return data
    },
    initialData: () => {
      const key = makeLocalKey('laporanToko', start, end, outletId)
      const saved = localStorage.getItem(key)
      return saved ? (JSON.parse(saved) as LaporanKategoriItem[]) : undefined
    },
  })
}
export const useGetNextRefNumberQuery = (warehouseId: any) => {
  return useQuery({
    queryKey: ['transactions', 'next-ref-number', warehouseId],
    queryFn: async () =>
      (
        await apiClient.get<{ ref_number: string }>(
          `/api/transactions/next-ref-number/${warehouseId}`
        )
      ).data,
    enabled: !!warehouseId,
  })
}

export const useGetLaporanRetailQuery = (
  start: string,
  end: string,
  outletId?: number
) => {
  return useQuery({
    queryKey: ['laporanRetail', start, end, outletId],
    queryFn: async () => {
      const { data } = await apiClient.get<LaporanKategoriItem[]>(
        '/api/transactions/retail',
        {
          params: { start, end, outletId },
        }
      )
      const key = makeLocalKey('laporanRetail', start, end, outletId)
      localStorage.setItem(key, JSON.stringify(data))
      return data
    },
    initialData: () => {
      const key = makeLocalKey('laporanRetail', start, end, outletId)
      const saved = localStorage.getItem(key)
      return saved ? (JSON.parse(saved) as LaporanKategoriItem[]) : undefined
    },
  })
}
const LOCAL_KEY_DETAIL_TOKO = 'laporanDetailToko'

export type LaporanDetailTokoItem = {
  _id: number
  total_nominal: number
  details: {
    contact_id: number
    contact_name: string
    ref_number: string
    trans_date: string
    item_id: number
    item_name: string
    qty: number
    price: number
    amount: number
    discount_percent: number
    discount_amount: number
  }[]
}

export const useGetDetailNotaTokoQuery = (
  start: string,
  end: string,
  outletId?: number
) => {
  return useQuery({
    queryKey: ['laporanDetailToko', start, end, outletId],
    queryFn: async () => {
      const { data } = await apiClient.get<LaporanDetailTokoItem[]>(
        '/api/transactions/detailnotatoko',
        {
          params: { start, end, outletId },
        }
      )
      const key = makeLocalKey('laporanDetailToko', start, end, outletId)
      localStorage.setItem(key, JSON.stringify(data))
      return data
    },
    initialData: () => {
      const key = makeLocalKey('laporanDetailToko', start, end, outletId)
      const saved = localStorage.getItem(key)
      return saved ? (JSON.parse(saved) as LaporanDetailTokoItem[]) : undefined
    },
  })
}

export const useGetDetailNotaRetailQuery = (
  start: string,
  end: string,
  outletId?: number
) => {
  return useQuery({
    queryKey: ['laporanDetailRetail', start, end, outletId],
    queryFn: async () => {
      const { data } = await apiClient.get<LaporanDetailTokoItem[]>(
        '/api/transactions/detailnotaretail',
        {
          params: { start, end, outletId },
        }
      )
      const key = makeLocalKey('laporanDetailRetail', start, end, outletId)
      localStorage.setItem(key, JSON.stringify(data))
      return data
    },
    initialData: () => {
      const key = makeLocalKey('laporanDetailRetail', start, end, outletId)
      const saved = localStorage.getItem(key)
      return saved ? (JSON.parse(saved) as LaporanDetailTokoItem[]) : undefined
    },
  })
}

interface UseTransactionsParams {
  transDateFrom?: string | null
  transDateTo?: string | null
  selectedWarehouse?: string | null
}

export const useGetFilteredTransaksisQuery = ({
  transDateFrom,
  transDateTo,
  selectedWarehouse,
}: UseTransactionsParams) =>
  useQuery({
    queryKey: [
      'transactions',
      { transDateFrom, transDateTo, selectedWarehouse },
    ],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (transDateFrom) params.append('trans_date', transDateFrom)
      if (transDateTo) params.append('trans_date', transDateTo)
      if (selectedWarehouse) params.append('warehouseId', selectedWarehouse)

      const response = await apiClient.get<Transaction[]>(
        `/api/transactions?${params.toString()}`
      )

      const filteredData = response.data.filter(
        (transaction) => transaction.reason_id === 'unvoid'
      )

      return filteredData
    },
    enabled: Boolean(transDateFrom && transDateTo),
  })

export const useGetFilteredTransaksisQuerysss = ({
  startDate,
  endDate,
  selectedWarehouse,
}: {
  startDate: string
  endDate: string
  selectedWarehouse: string
}) => {
  return useQuery({
    queryKey: ['transactions', { startDate, endDate, selectedWarehouse }],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (startDate) params.append('startDate', startDate)
      if (endDate) params.append('endDate', endDate)
      if (selectedWarehouse) params.append('warehouseId', selectedWarehouse)

      params.append('filterBy', 'witholdings')

      const response = await apiClient.get<Transaction[]>(
        `/api/transactions?${params.toString()}`
      )

      return response.data.filter(
        (transaction) => transaction.reason_id === 'unvoid'
      )
    },
    enabled: Boolean(startDate && endDate),
  })
}

type DiscountSummary = {
  warehouse_id: number
  discount_percent: number
  total_discount_amount: number
  invoice_count: number
}

export const useGetDiscountSummaryQuery = (
  start_date: string,
  end_date: string
) =>
  useQuery({
    queryKey: ['discountSummary', start_date, end_date],
    queryFn: async () => {
      const { data } = await apiClient.get<DiscountSummary[]>(
        `/api/transactions/discount-summary?start_date=${start_date}&end_date=${end_date}`
      )
      return data.map((item) => ({
        ...item,
        discount_percent: Math.round(item.discount_percent),
        total_discount_amount: Math.floor(item.total_discount_amount),
      }))
    },
    enabled: !!start_date && !!end_date,
  })

export const useGetQtySummaryQuery = (start_date: string, end_date: string) =>
  useQuery({
    queryKey: ['qtySummary', start_date, end_date],
    queryFn: async () => {
      const { data } = await apiClient.get<
        { name: string; total_qty: number }[]
      >(
        `/api/transactions/qty-summary?start_date=${start_date}&end_date=${end_date}`
      )
      return data.map((item) => ({
        ...item,
        total_qty: Math.floor(item.total_qty),
      }))
    },
    enabled: !!start_date && !!end_date,
  })

export const useUpdateWitholdingMutation = () => {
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
        `/api/transactions/${ref_number}/witholdings/${witholdingId}`,

        { trans_date, down_payment, via }
      )
  )
}
export const useUpdateTransactionMutationsss = () => {
  return useMutation(
    async (updateData: {
      ref_number: string
      trans_date: string
      down_payment: number
    }) => {
      const response = await apiClient.put(
        `/api/transactions/${updateData.ref_number}`,
        updateData
      )
      return response.data
    }
  )
}
export const useGetTransactionsByContactQuery = (contact_id?: number) =>
  useQuery({
    queryKey: ['transactions', contact_id],
    queryFn: async () => {
      if (contact_id === undefined) {
        return []
      }
      return (
        await apiClient.get<Transaction[]>(
          `/api/transactions/by-contact/${contact_id}`
        )
      ).data
    },
    enabled: contact_id !== undefined,
  })

export const useGetTransactionsByIdBarangQuery = (name?: string) =>
  useQuery({
    queryKey: ['transactions', name],
    queryFn: async () => {
      if (name === undefined) {
        return []
      }
      const response = await apiClient.get<Transaction[]>(
        `/api/transactions/by-name/${name}`
      )
      console.log('API response:', response)
      return response.data
    },
    enabled: name !== undefined,
  })
// hooks/useLastTransactionId.ts

export const useLastTransactionId = () => {
  return useQuery(['lastTransactionId'], async () => {
    const { data } = await apiClient.get<{ lastId: number }>(
      '/api/transactions/last'
    )
    return data.lastId
  })
}

export const useGetTransaksisQuery = () =>
  useQuery({
    queryKey: ['transactions'],
    queryFn: async () =>
      (await apiClient.get<Transaction[]>(`/api/transactions`)).data,
  })

export const useGetFilteredTransaksisQueryForPrice = (filters: {
  trans_date?: string
  warehouse_id?: number
  contact_id?: number
}) =>
  useQuery({
    queryKey: ['transactions', filters],
    queryFn: async () => {
      const { trans_date, warehouse_id, contact_id } = filters
      const queryParams = new URLSearchParams()
      if (trans_date) queryParams.append('trans_date', trans_date)
      if (warehouse_id) queryParams.append('warehouse_id', String(warehouse_id))
      if (contact_id) queryParams.append('contact_id', String(contact_id))
      return (
        await apiClient.get(
          `/api/transactions/filter?${queryParams.toString()}`
        )
      ).data
    },
  })
export const useGetTransaksisQuerymu = (
  warehouseId: number | null,
  startDate: string | null,
  endDate: string | null
) => {
  return useQuery({
    queryKey: ['transactions', warehouseId, startDate, endDate, 'normal'],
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
      const url = `/api/transactions?${queryParams.toString()}`
      const response = await apiClient.get<Transaction[]>(url)
      return response.data
    },
    enabled: !!startDate && !!endDate,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  })
}

export const useGetTransaksiWithholdingsByDate = (
  warehouseId: number | null,
  startDate: string | null,
  endDate: string | null
) => {
  return useQuery({
    queryKey: ['transactions', warehouseId, startDate, endDate, 'witholdings'],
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
      queryParams.append('filterBy', 'witholdings') // tambahan

      const url = `/api/transactions?${queryParams.toString()}`
      const response = await apiClient.get<Transaction[]>(url)
      return response.data
    },
    enabled: !!startDate && !!endDate,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  })
}

export const useGetTransaksisQuerymuWithwarehouseIdstartDateendDatecontactId = (
  warehouseId: number | null,
  startDate: string | null,
  endDate: string | null,
  contactId: string | null
) => {
  return useQuery({
    queryKey: ['transactions', warehouseId, startDate, endDate, contactId],
    queryFn: async () => {
      try {
        // Default tanggal ke hari ini jika tidak ada input
        const finalStartDate = startDate ?? dayjs().format('YYYY-MM-DD')
        const finalEndDate = endDate ?? dayjs().format('YYYY-MM-DD')
        const finalWarehouseId = warehouseId ?? 2 // Default warehouseId 2 (semua)
        const finalContactId = contactId ?? 'null'

        const url = `/api/transactions/${finalWarehouseId}/${finalStartDate}/${finalEndDate}/${finalContactId}`

        const response = await apiClient.get<Transaction[]>(url)

        console.log('Fetched data:', response.data)
        return response.data
      } catch (error) {
        console.error('Error fetching transactions:', error)
        return []
      }
    },
    enabled: !!startDate && !!endDate,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
  })
}

export const useGetTransactionsByWarehouseQuery = (warehouse_id?: number) =>
  useQuery({
    queryKey: ['transactions', 'warehouse', warehouse_id],
    queryFn: async () => {
      if (!warehouse_id) return [] // jika warehouse_id tidak ada, return array kosong
      const response = await apiClient.get<Transaction[]>(
        `/api/transactions/by-warehouse/${warehouse_id}`
      )
      return response.data
    },
    enabled: !!warehouse_id, // hanya jalan jika warehouse_id ada
  })

export const useGetVoidTransactionsQuery = (
  warehouseId: number | null,
  startDate: string | null,
  endDate: string | null
) => {
  return useQuery({
    queryKey: ['void-transactions', warehouseId, startDate, endDate],
    queryFn: async () => {
      try {
        if (!startDate || !endDate) {
          const today = dayjs().format('YYYY-MM-DD')
          startDate = today
          endDate = today
        }

        const response = await apiClient.get<Transaction[]>(
          `/api/transactions/void-transactions?${
            warehouseId ? `warehouseId=${warehouseId}&` : ''
          }startDate=${startDate}&endDate=${endDate}`
        )

        return response.data
      } catch (error) {
        console.error('Error fetching void transactions:', error)
        return []
      }
    },
    enabled: !!startDate && !!endDate,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  })
}

export const useGetTransactionByIdQuery = (ref_number: string) =>
  useQuery<Transaction[]>(
    ['transactions', ref_number],
    async () =>
      (
        await apiClient.get<Transaction[]>(
          `/api/transactions/${encodeURIComponent(ref_number)}`
        )
      ).data
  )

export const useGetPesoDetailQuery = (ref_number: string) => {
  return useQuery({
    queryKey: ['transactions', ref_number],
    queryFn: async () =>
      (await apiClient.get<Transaction[]>(`/api/transactions/${ref_number}`))
        .data,
  })
}

export const useGetTransactionDetailQuery = (ref_number: string) => {
  return useQuery({
    queryKey: ['getTransactionDetail', ref_number],
    queryFn: async () =>
      (await apiClient.get<Transaction[]>(`/api/transactions/${ref_number}`))
        .data,
  })
}

export const useAddTransactionMutation = () => {
  const queryClient = useQueryClient()
  return useMutation(
    (regak: Transaction) => {
      return apiClient.post<Transaction>(`/api/transactions`, regak)
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['transactions'])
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
      return apiClient.put(`/api/transactions/by-id/${ref_number}`, {
        id,
        items,
      })
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['transactions'])
      },
      onError: (error: any) => {
        console.error('Error updating ID and items:', error)
      },
    }
  )
}

export const updateDenganMemoDariKledo = () => {
  const queryClient = useQueryClient()

  return useMutation(
    ({
      memo,
      id,
      items,
      witholdings,
      amount, // Baru
      due, // Baru
    }: {
      memo: string
      id: string
      items: any[]
      witholdings: any[]
      amount: any // Baru
      due: any // Baru
    }) => {
      return apiClient.put(`/api/transactions/by-memo/${memo}`, {
        id,
        items,
        witholdings,
        amount, // Baru
        due, // Baru
      })
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['transactions']) // Refresh data setelah berhasil
      },
      onError: (error: any) => {
        console.error('Error updating data by memo:', error)
      },
    }
  )
}

export const useUpdateTransactionMutation = () => {
  const queryClient = useQueryClient()

  return useMutation(
    (murahnye: Transaction) => {
      const encodedRef = encodeURIComponent(murahnye.ref_number)

      return apiClient
        .put<Transaction>(
          `/api/transactions/full-update/${encodedRef}`,
          murahnye
        )
        .then((response) => response.data)
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['transactions'])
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
        `/api/transactions/by-contact_id/${ref_number}`,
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
        queryClient.invalidateQueries(['transactions'])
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
        `/api/transactions/${ref_number}/witholdings/${witholdingId}`
      )
    },
    {
      onSuccess: (_, { ref_number }) => {
        queryClient.invalidateQueries(['transactions', ref_number])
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
        `/api/transactions/${ref_number}/witholding/${witholdingId}`,
        {
          status: newPercent,
        }
      )
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['transactions'])
      },
    }
  )
}
export const useAddStokHarianMutation = () => {
  const queryClient = useQueryClient()
  return useMutation(
    (stok: any) => {
      return apiClient.post(`/api/stokharian`, stok)
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['stokharian'])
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

export const useGetTotalDueAllContactsQuery = () => {
  return useQuery({
    queryKey: ['totalDueAllContacts'],
    queryFn: async () => {
      const res = await apiClient.get<ContactDue[]>(
        '/api/transactions/due/by-contact'
      )
      return res.data
    },
  })
}
export const useGetListPaymentsByWarehouseAndContactQuery = (
  warehouse_id?: number,
  contact_id?: number,
  start_date?: string,
  end_date?: string
) => {
  return useQuery({
    queryKey: [
      'payments',
      'warehouse',
      warehouse_id,
      'contact',
      contact_id,
      start_date,
      end_date,
    ],
    queryFn: async () => {
      if (!warehouse_id || !contact_id) return []
      const { data } = await apiClient.get(
        `/api/transactions/listpembayaran-by-warehouse-contact/${warehouse_id}/${contact_id}`,
        {
          params: { start_date, end_date },
        }
      )
      return data
    },
  })
}

export const useGetPaymentsByWarehouseAndContactQuery = (
  warehouse_id?: number,
  contact_id?: number,
  start_date?: string,
  end_date?: string
) =>
  useQuery({
    queryKey: [
      'total-payments',
      warehouse_id,
      contact_id,
      start_date,
      end_date,
    ],
    queryFn: async () => {
      if (!warehouse_id || !contact_id) return 0
      const params = new URLSearchParams()
      if (start_date) params.append('start_date', start_date)
      if (end_date) params.append('end_date', end_date)

      const res = await apiClient.get<{ totalPembayaran: number }>(
        `/api/transactions/payments-by-warehouse-contact/${warehouse_id}/${contact_id}?${params.toString()}`
      )
      return res.data.totalPembayaran
    },
    enabled: !!warehouse_id && !!contact_id,
    initialData: 0,
  })

export const useGetTransactionsByWarehouseAndContactQuery = (
  warehouse_id?: number,
  contact_id?: number,
  start_date?: string,
  end_date?: string
) =>
  useQuery({
    queryKey: [
      'transactions',
      'warehouse',
      warehouse_id,
      'contact',
      contact_id,
      'start_date',
      start_date,
      'end_date',
      end_date,
    ],
    queryFn: async () => {
      if (!warehouse_id || !contact_id) return []
      const params = new URLSearchParams()
      if (start_date) params.append('start_date', start_date)
      if (end_date) params.append('end_date', end_date)

      const response = await apiClient.get<Transaction[]>(
        `/api/transactions/by-warehouse-contact/${warehouse_id}/${contact_id}?${params.toString()}`
      )
      return response.data
    },
    enabled: !!warehouse_id && !!contact_id,
  })

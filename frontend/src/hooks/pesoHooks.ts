import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import apiClient from '../apiClient'
import dayjs from 'dayjs'
import { Peso } from '../types/Peso'

interface UsepesosParams {
  transDateFrom?: string | null
  transDateTo?: string | null
  selectedWarehouse?: string | null
}

export const useGetFilteredPesosQuery = ({
  transDateFrom,
  transDateTo,
  selectedWarehouse,
}: UsepesosParams) =>
  useQuery({
    queryKey: [
      'pesos',
      { transDateFrom, transDateTo, selectedWarehouse },
    ],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (transDateFrom) params.append('trans_date', transDateFrom)
      if (transDateTo) params.append('trans_date', transDateTo)
      if (selectedWarehouse) params.append('warehouse_id', selectedWarehouse)

      const response = await apiClient.get<Peso[]>(
        `/api/pesos?${params.toString()}`
      )

      const filteredData = response.data.filter(
        (Peso) => Peso.reason_id === 'unvoid'
      )

      return filteredData
    },
    enabled: Boolean(transDateFrom && transDateTo),
  })



  type DiscountSummary = {
    warehouse_id: number;
    discount_percent: number;
    total_discount_amount: number;
    invoice_count: number; // ✅ Tambahkan jumlah nota
  };
  
  export const useGetDiscountPesoSummaryQuery = (start_date: string, end_date: string) =>
    useQuery({
      queryKey: ['discountSummary', start_date, end_date], // Cache key
      queryFn: async () => {
        const { data } = await apiClient.get<DiscountSummary[]>(
          `/api/pesos/discount-summary?start_date=${start_date}&end_date=${end_date}`
        );
        return data.map((item) => ({
          ...item,
          discount_percent: Math.round(item.discount_percent), // ✅ Bulatkan diskon
          total_discount_amount: Math.floor(item.total_discount_amount), // ✅ Pastikan tanpa koma
        }));
      },
      enabled: !!start_date && !!end_date, // Hanya jalan kalau ada tanggal
    });

    export const useGetQtySummaryQuery = (start_date: string, end_date: string) =>
      useQuery({
        queryKey: ['qtySummary', start_date, end_date], // Cache key
        queryFn: async () => {
          const { data } = await apiClient.get<{ name: string; total_qty: number }[]>(
            `/api/pesos/qty-summary?start_date=${start_date}&end_date=${end_date}`
          );
          return data.map((item) => ({
            ...item,
            total_qty: Math.floor(item.total_qty), 
          }));
        },
        enabled: !!start_date && !!end_date, 
      });
    
  
export const useUpdateWitholdingPesoMutation = () => {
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
        `/api/pesos/${ref_number}/witholdings/${witholdingId}`,

        { trans_date, down_payment, via }
      )
  )
}
export const useUpdatePesoMutationsss = () => {
  return useMutation(
    async (updateData: {
      ref_number: string
      trans_date: string
      down_payment: number
    }) => {
      const response = await apiClient.put(
        `/api/pesos/${updateData.ref_number}`,
        updateData
      )
      return response.data
    }
  )
}
  export const useGetpesosByContactQuery = (contact_id?: number) =>
    useQuery({
      queryKey: ['pesos', contact_id],
      queryFn: async () => {
        if (contact_id === undefined) {
          return [];
        }
        return (
          await apiClient.get<Peso[]>(`/api/pesos/by-contact/${contact_id}`)
        ).data;
      },
      enabled: contact_id !== undefined, // Fetch data only if contact_id is provided
    });

    export const useGetpesosByIdBarangQuery = (name?: string) =>
      useQuery({
        queryKey: ['pesos', name],
        queryFn: async () => {
          if (name === undefined) {
            return [];
          }
          const response = await apiClient.get<Peso[]>(`/api/pesos/by-name/${name}`);
          console.log('API response:', response); // Log the raw response
          return response.data;
        },
        enabled: name !== undefined, // Fetch data only if name is provided
      });
    

export const useGetPesosQuery = () =>
  useQuery({
    queryKey: ['pesos'],
    queryFn: async () =>
      (await apiClient.get<Peso[]>(`/api/pesos`)).data,
  })
  
  
  export const useGetFilteredPesosQueryForPrice = (filters: { trans_date?: string; warehouse_id?: number; contact_id?: number }) =>
    useQuery({
      queryKey: ['pesos', filters],
      queryFn: async () => {
        const { trans_date, warehouse_id, contact_id } = filters;
        const queryParams = new URLSearchParams();
        if (trans_date) queryParams.append('trans_date', trans_date);
        if (warehouse_id) queryParams.append('warehouse_id', String(warehouse_id));
        if (contact_id) queryParams.append('contact_id', String(contact_id));
        return (await apiClient.get(`/api/pesos/filter?${queryParams.toString()}`)).data;
      },
    });
    export const useGetPesosQuerymu = (
      warehouseId: number | null,
      startDate: string | null,
      endDate: string | null
    ) => {
      return useQuery({
        queryKey: ['pesos', warehouseId, startDate, endDate, 'normal'],
        queryFn: async () => {
          const finalStart = startDate ?? dayjs().format('YYYY-MM-DD');
          const finalEnd = endDate ?? dayjs().format('YYYY-MM-DD');
    
          if (finalStart > finalEnd) {
            throw new Error('Invalid date range');
          }
    
          const queryParams = new URLSearchParams();
          queryParams.append('startDate', finalStart);
          queryParams.append('endDate', finalEnd);
          if (warehouseId !== null) {
            queryParams.append('warehouseId', String(warehouseId));
          }
          // Tidak pakai filterBy, default filter by trans_date
    
          const url = `/api/pesos?${queryParams.toString()}`;
          const response = await apiClient.get<Peso[]>(url);
          return response.data;
        },
        enabled: !!startDate && !!endDate,
        staleTime: 1000 * 60 * 5,
        retry: 1,
      });
    };
    
    export const useGetPesoWithholdingsByDate = (
      warehouseId: number | null,
      startDate: string | null,
      endDate: string | null
    ) => {
      return useQuery({
        queryKey: ['pesos', warehouseId, startDate, endDate, 'witholdings'],
        queryFn: async () => {
          const finalStart = startDate ?? dayjs().format('YYYY-MM-DD');
          const finalEnd = endDate ?? dayjs().format('YYYY-MM-DD');
    
          if (finalStart > finalEnd) {
            throw new Error('Invalid date range');
          }
    
          const queryParams = new URLSearchParams();
          queryParams.append('startDate', finalStart);
          queryParams.append('endDate', finalEnd);
          if (warehouseId !== null) {
            queryParams.append('warehouseId', String(warehouseId));
          }
          queryParams.append('filterBy', 'witholdings'); // tambahan
    
          const url = `/api/pesos?${queryParams.toString()}`;
          const response = await apiClient.get<Peso[]>(url);
          return response.data;
        },
        enabled: !!startDate && !!endDate,
        staleTime: 1000 * 60 * 5,
        retry: 1,
      });
    };
    

export const useGetPesosQuerymuWithwarehouseIdstartDateendDatecontactId = (
  warehouseId: number | null,
  startDate: string | null,
  endDate: string | null,
  contactId: string | null
) => {
  return useQuery({
    queryKey: ['pesos', warehouseId, startDate, endDate, contactId],
    queryFn: async () => {
      try {
        // Default tanggal ke hari ini jika tidak ada input
        const finalStartDate = startDate ?? dayjs().format('YYYY-MM-DD')
        const finalEndDate = endDate ?? dayjs().format('YYYY-MM-DD')
        const finalWarehouseId = warehouseId ?? 2 // Default warehouseId 2 (semua)
        const finalContactId = contactId ?? 'null'


        const url = `/api/pesos/${finalWarehouseId}/${finalStartDate}/${finalEndDate}/${finalContactId}`

        const response = await apiClient.get<Peso[]>(url)

        console.log('Fetched data:', response.data)
        return response.data
      } catch (error) {
        console.error('Error fetching pesos:', error)
        return []
      }
    },
    enabled: !!startDate && !!endDate,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
  })
}

export const useGetVoidpesosQuery = (
  warehouseId: number | null,
  startDate: string | null,
  endDate: string | null
) => {
  return useQuery({
    queryKey: ['void-pesos', warehouseId, startDate, endDate],
    queryFn: async () => {
      try {
        if (!startDate || !endDate) {
          const today = dayjs().format('YYYY-MM-DD')
          startDate = today
          endDate = today
        }

        const response = await apiClient.get<Peso[]>(
          `/api/pesos/void-pesos?${warehouseId ? `warehouseId=${warehouseId}&` : ''}startDate=${startDate}&endDate=${endDate}`
        )

        return response.data
      } catch (error) {
        console.error('Error fetching void pesos:', error)
        return []
      }
    },
    enabled: !!startDate && !!endDate,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  })
}

export const useGetPesoByIdQuery = (ref_number: string) =>
  useQuery<Peso[]>(
    ['pesos', ref_number],
    async () =>
      (await apiClient.get<Peso[]>(`/api/pesos/${ref_number}`))
        .data
  )
export const useGetPesoDetailQuery = (ref_number: string) => {
  return useQuery({
    queryKey: ['pesos', ref_number],
    queryFn: async () =>
      (await apiClient.get<Peso[]>(`/api/pesos/${ref_number}`))
        .data,
  })
}

export const useGetTransactionDetailQuery = (ref_number: string) => {
  return useQuery({
    queryKey: ['getTransactionDetail', ref_number],
    queryFn: async () =>
      (await apiClient.get<Peso[]>(`/api/pesos/${ref_number}`))
        .data,
  })
}

export const useAddPesoMutation = () => {
  const queryClient = useQueryClient()
  return useMutation(
    (regak: Peso) => {
      return apiClient.post<Peso>(`/api/pesos`, regak)
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['pesos'])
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

export const updateDenganIdUnikDariKledoPeso = () => {
  const queryClient = useQueryClient()

  return useMutation(
    ({ ref_number, id, items }: any) => {
      return apiClient.put(`/api/pesos/by-id/${ref_number}`, {
        id,
        items,
      })
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['pesos'])
      },
      onError: (error: any) => {
        console.error('Error updating ID and items:', error)
      },
    }
  )
}

export const updateDenganMemoDariKledoPeso = () => {
  const queryClient = useQueryClient();

  return useMutation(
    ({
      memo,
      id,
      items,
      witholdings,
      amount, // Baru
      due, // Baru
    }: {
      memo: string;
      id: string;
      items: any[];
      witholdings: any[];
      amount: any; // Baru
      due: any; // Baru
    }) => {
      return apiClient.put(`/api/pesos/by-memo/${memo}`, {
        id,
        items,
        witholdings,
        amount, // Baru
        due, // Baru
      });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['pesos']); // Refresh data setelah berhasil
      },
      onError: (error: any) => {
        console.error('Error updating data by memo:', error);
      },
    }
  );
};

export const useUpdatePesoMutation = () => {
  const queryClient = useQueryClient()

  return useMutation(
    (murahnye: Peso) => {
      // Pastikan endpoint URL sesuai dengan backend route yang sudah Anda definisikan
      return apiClient
        .put<Peso>(
          `/api/pesos/full-update/${murahnye.ref_number}`,
          murahnye
        )

        .then((response) => {
          return response.data
        })
    },
    {
      onSuccess: () => {
        // Invalidate cache agar data diperbarui otomatis
        queryClient.invalidateQueries(['pesos'])
      },
      onError: (error: any) => {
        console.error('Error updating Peso:', error)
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

export const useUpdateContactPesoMutation = () => {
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
        `/api/pesos/by-contact_id/${ref_number}`,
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
        queryClient.invalidateQueries(['pesos'])
      },
      onError: (error: any) => {
        console.error('Error updating contact_id:', error)
      },
    }
  )
}

export const useDeleteWitholdingPesoMutation = () => {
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
        `/api/pesos/${ref_number}/witholdings/${witholdingId}`
      )
    },
    {
      onSuccess: (_, { ref_number }) => {
        queryClient.invalidateQueries(['pesos', ref_number])
      },
    }
  )
}

export const useUpdateWitholdingPesoPercentMutation = () => {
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
        `/api/pesos/${ref_number}/witholding/${witholdingId}`,
        {
          status: newPercent,
        }
      )
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['pesos'])
      },
    }
  )
}

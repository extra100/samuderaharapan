import {
  QueryCache,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import apiClient from '../apiClient'
import { WakandaBarangType } from '../types/WakandaBarangType'
//TANPA PARAM
export const useGetWakandaBarangsQuery = () =>
  useQuery({
    queryKey: ['wakandabarangs'],
    queryFn: async () => (await apiClient.get<WakandaBarangType[]>(`/api/wakandabarangs`)).data,
  })

  //PARAM ID OUTLET
  export const useGetWakandaBarangsByOutletQuery = (id_outlet: number) =>
    useQuery({
      queryKey: ['wakandabarangs', id_outlet],
      queryFn: async () =>
        (await apiClient.get<WakandaBarangType[]>(`/api/wakandabarangs/outlet/${id_outlet}`)).data,
      enabled: !!id_outlet,
    })

    //PARAM ID OUTLET DENGAN QTY YANG LEBIH BESAR DARI 0
    export const useGetAvailableQtyWakandaBarangsByOutletQuery = (id_outlet: number) =>
      useQuery({
        queryKey: ['wakandabarangs', id_outlet],
        queryFn: async () =>
          (await apiClient.get<WakandaBarangType[]>(`/api/wakandabarangs/outlet/${id_outlet}/qty`)).data,
        enabled: !!id_outlet, // hanya jalan kalau id_outlet ada (bukan null/0)
      })


      // Hook untuk mendapatkan qty dari id_outlet dan id BARANG tertentu
      export const useGetAvailableQtyWakandaBarangsByOutletAndBarangQuery = (
        id_outlet: number,
        ids: string
      ) =>
        useQuery({
          queryKey: ['wakandabarangs', id_outlet, ids],
          queryFn: async () =>
            (
              await apiClient.get<WakandaBarangType[]>(
                `/api/wakandabarangs/outlet/${id_outlet}/qty/${ids}`
              )
            ).data,
          enabled: !!id_outlet && !!ids,
        })
      

    
export const useGetWakandaBarangByIdQuery = (name: any) =>
  useQuery<WakandaBarangType[]>(
    ['contacts', name],
    async () => (await apiClient.get<WakandaBarangType[]>(`/api/contacts/${name}`)).data
  )
export const useAddWakandaBarangMutation = () => {
  const queryClient = useQueryClient()
  return useMutation(
    (regak: WakandaBarangType) => {
      return apiClient.post<WakandaBarangType>(`/api/wakandabarangs`, regak)
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['wakandabarangs'])
      },
    }
  )
}
// export const useUpdateWakandaBarangMutation = () => {
//   const queryClient = useQueryClient()

//   return useMutation(
//     (murah: WakandaBarangType) =>
//       apiClient.put<WakandaBarangType>(`/api/wakandabarangs/${murah._id}`, murah), // gunakan _id
//     {
//       onSuccess: () => {
//         queryClient.invalidateQueries(['wakandabarangs'])
//       },
//     }
//   )
// }
export const useUpdateWakandaBarangByIdMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      _id,
      data,
    }: {
      _id: string
      data: Partial<WakandaBarangType>
    }) => {
      const response = await apiClient.put<WakandaBarangType>(
        `/api/wakandabarangs/${_id}`,
        data
      )
      return response.data
    },
    onSuccess: (_data, _variables) => {
      queryClient.invalidateQueries({ queryKey: ['wakandabarangs'] })
    },
  })
}

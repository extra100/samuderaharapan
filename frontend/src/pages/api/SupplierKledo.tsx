import { useEffect, useState } from 'react'
import { HOST } from '../../config'
import TOKEN from '../../token'

export interface Group {
  id: number
  code: string | null
  name: string
  is_active: boolean
  local_id: string
}

export interface Supplier {
  id: number
  name: string
  company: string
  phone: string | null
  email: string | null
  receivable: string
  payable: string
  shipping_address: string | null
  address: string
  ref_number: string | null
  local_id: string
  receivable_account_id: number
  payable_account_id: number
  is_archive: number
  type_id: number
  type_ids: number[]
  group_id: number
  group?: Group
  district_id: number | null
  village_id: number | null
  finance_term_id: number | null
  edit_address: string | null
  finance_contact_emails: any[]
  country: any
  province: any
  city: any
}

export function useSupplierByTypeId(typeId: number = 1) {
  const [masihLoading, setLoading] = useState(true)
  const [SupplierList, setSupplierList] = useState<Supplier[]>([])

  useEffect(() => {
    const fetchContacts = async () => {
      try {
        let page = 1
        const perPage = 100
        let allData: any[] = []
        let hasNext = true

        while (hasNext) {
          const url = new URL(`${HOST}/finance/contacts`)
          url.searchParams.append('type_id', String(typeId))
          url.searchParams.append('page', String(page))
          url.searchParams.append('per_page', String(perPage))

          const res = await fetch(url.toString(), {
            headers: {
              Authorization: `Bearer ${TOKEN}`,
            },
          })

          if (!res.ok) throw new Error('Gagal fetch data')

          const json = await res.json()
          const currentData = json.data.data
          allData = [...allData, ...currentData]

          hasNext = json.data.current_page < json.data.last_page
          page++
        }

        const formatted: Supplier[] = allData.map((item: any) => ({
          id: item.id,
          name: item.name,
          company: item.company,
          phone: item.phone,
          email: item.email,
          receivable: item.receivable,
          payable: item.payable,
          shipping_address: item.shipping_address,
          address: item.address,
          ref_number: item.ref_number,
          local_id: item.local_id,
          receivable_account_id: item.receivable_account_id,
          payable_account_id: item.payable_account_id,
          is_archive: item.is_archive,
          type_id: item.type_id,
          type_ids: item.type_ids,
          group_id: item.group_id,
          group: item.group
            ? {
                id: item.group.id,
                code: item.group.code,
                name: item.group.name,
                is_active: item.group.is_active,
                local_id: item.group.local_id,
              }
            : undefined,
          district_id: item.district_id,
          village_id: item.village_id,
          finance_term_id: item.finance_term_id,
          edit_address: item.edit_address,
          finance_contact_emails: item.finance_contact_emails,
          country: item.country,
          province: item.province,
          city: item.city,
        }))

        setSupplierList(formatted)
        setLoading(false)
      } catch (error) {
        console.error('Fetch error:', error)
        setLoading(false)
      }
    }

    fetchContacts()
  }, [typeId])

  return { masihLoading, SupplierList }
}

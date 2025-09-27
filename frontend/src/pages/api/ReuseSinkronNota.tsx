import React, { useContext, useEffect, useState } from 'react'
import { Table, Modal, Button } from 'antd'
import { TakeInvoicesFromKledoBasedOnDate } from '../takeInvoiceFromKledoBasedOnDate'
import { formatDate } from './FormatDate'
import {
  updateDenganMemoDariKledo,
  useGetFilteredTransaksisQuery,
} from '../../hooks/transactionHooks'
import { useGetTransactionByIdQuery } from '../../hooks/transactionHooks'
import { useNavigate, useParams } from 'react-router-dom'
import dayjs from 'dayjs'
import UserContext from '../../contexts/UserContext'
import { useGetWarehousesQuery } from '../../hooks/warehouseHooks'
import { useGetBarangsQuery } from '../../hooks/barangHooks'
import { TakePembayaranBankTrans } from '../TakePembayaranBankTrans'
export const useKledoSync = () => {
  const { refNumber } = useParams<{ refNumber: string }>()
  const userContext = useContext(UserContext)
  const { user } = userContext || {}
  const idOutletLoggedIn = user?.id_outlet || ''

  const [transDateFrom, setTransDateFrom] = useState(
    dayjs().format('YYYY-MM-DD')
  )
  const [transDateTo, setTransDateTo] = useState(dayjs().format('YYYY-MM-DD'))
  const [search, setSearch] = useState<any | null>(refNumber)
  const [selectedWarehouse, setSelectedWarehouse] = useState<any | null>(
    idOutletLoggedIn
  )
  const [selectedData, setSelectedData] = useState<any | null>(null)

  const { data: gudangdb } = useGetWarehousesQuery()
  const { data: barangs } = useGetBarangsQuery()
  const { data: allTransactions } = useGetTransactionByIdQuery(
    refNumber as string
  )
  const updateHanyaId = updateDenganMemoDariKledo()

  const { loading, getInvFromKledoBasedDate } =
    TakeInvoicesFromKledoBasedOnDate(
      transDateFrom,
      transDateTo,
      selectedWarehouse,
      search as any
    )

  const { getBankTrans } = TakePembayaranBankTrans(search as string) || {
    getBankTrans: [],
  }
  const { data: filteredTransaksis, isLoading: loadingOwnDb } =
    useGetFilteredTransaksisQuery({
      transDateFrom,
      transDateTo,
      selectedWarehouse,
    })

  useEffect(() => {
    const initialWarehouse = gudangdb?.find(
      (g: any) => g.id === idOutletLoggedIn
    )
    if (initialWarehouse) {
      setSelectedWarehouse(initialWarehouse.name)
    }
  }, [gudangdb, idOutletLoggedIn])

  const getPosDetailSyn = allTransactions?.find((t: any) => t.memo === search)
  const memo =
    selectedData?.memo ||
    allTransactions?.find((t: any) => t.id === selectedData?.id)?.memo

  const idBank = getPosDetailSyn?.witholdings?.[0]?.witholding_account_id
  const name = getPosDetailSyn?.witholdings?.[0]?.name
  const whPersen = getPosDetailSyn?.witholdings?.[0]?.witholding_percent
  const whAmount = getPosDetailSyn?.witholdings?.[0]?.witholding_amount
  const idMonggo = getPosDetailSyn?.witholdings?.[0]?.id
  const nilai = getPosDetailSyn?.memo

  const firstPayment =
    getBankTrans && getBankTrans.length > 0 ? getBankTrans[0] : null
  const amount = firstPayment?.amount || 0
  const tanggalBayar = firstPayment?.trans_date || 0
  const idUnique = firstPayment?.id || 0

  const updateInvoiceId = async () => {
    if (!selectedData) return console.error('Tidak ada data yang dipilih.')

    const invoiceId = selectedData.id
    const totalAmount = selectedData.amount
    const due = selectedData.due

    const idPadaItems =
      selectedData.items?.map((item: any, index: number) => ({
        id: item.id,
        finance_account_id: item.finance_account_id,
        price: getPosDetailSyn?.items?.[index]?.price || 0,
        amount: item.amount,
        discount_amount: item.discount_amount,
      })) || []

    const idPadaWitholdings =
      getPosDetailSyn?.witholdings?.map((item: any) => ({
        down_payment: amount,
        status: 0,
        id: idUnique,
        witholding_account_id: idBank,
        name,
        trans_date: tanggalBayar,
        witholding_amount: whAmount,
        witholding_percent: whPersen,
        _id: idMonggo,
      })) || []

    try {
      const response = await updateHanyaId.mutateAsync({
        memo,
        id: invoiceId,
        amount: totalAmount,
        due,
        items: idPadaItems,
        witholdings: idPadaWitholdings,
      })

      console.log('✅ Sinkron sukses:', response)
    } catch (error) {
      console.error('❌ Sinkron gagal:', error)
    }
  }

  return {
    loading,
    filteredTransaksis,
    getInvFromKledoBasedDate,
    setSelectedData,
    selectedData,
    barangs,
    getPosDetailSyn,
    updateInvoiceId,
  }
}

import React, { useState } from 'react'
import { Table } from 'antd'

import { useNavigate, useParams } from 'react-router-dom'
import {
  useGetAkunBankLengkapByIdQuery,
  useGetAkunBankLengkapsQueryDb,
  useGetBiayaCategory1Query,
} from '../../hooks/biayaHooks'
import {
  useGetDanaPenjualanWithholdingsByDateFrom,
  useGetDanaPenjualanWithholdingsByDateTo,
} from '../../hooks/danaPenjualanHooks'
import { useGetTransaksiWithholdingsByDate } from '../../hooks/transactionHooks'
import { useGetPembelianWithholdingsByDate } from '../../hooks/pembelianHooks'
import { useGetReturByWarehouseAndDate } from '../../hooks/returnHooks'
import { useGetContactsQuerysa } from '../../hooks/contactHooks'
import dayjs from 'dayjs'

const KasPenjualanPage = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: any }>()
  console.log('KasPenjualanPage id', id)
  const { data: akunBanks } = useGetBiayaCategory1Query()

  const idParam = parseInt(id ?? '', 10)
  const { data, isLoading, error } = useGetAkunBankLengkapByIdQuery(idParam)
  const { data: bankLengkapTanpaFilter } = useGetAkunBankLengkapsQueryDb()

  const idOutlet = data?.[0]?.id_outlet
  const [popoverOpen, setPopoverOpen] = useState(false)
  const today = dayjs().format('YYYY-MM-DD')

  const [transDateFrom, setTransDateFrom] = useState<string>('2025-08-12')
  const [transDateTo, setTransDateTo] = useState<string>('2025-08-12')

  const { data: kirimTransferFrom = [] } =
    useGetDanaPenjualanWithholdingsByDateFrom(id, transDateFrom, transDateTo)
  const { data: kirimTransferTo = [], isLoading: loadingOwnDb } =
    useGetDanaPenjualanWithholdingsByDateTo(id, transDateFrom, transDateTo)
  console.log('kirimTransferFrom', kirimTransferFrom)
  console.log('kirimTransferTo', kirimTransferTo)
  const isFromBankAccountId = kirimTransferFrom.some(
    (item) => item.from_bank_account_id === Number(id)
  )
  const isToBankAccountId = kirimTransferFrom.some(
    (item) => item.to_bank_account_id === Number(id)
  )
  const { data: rawPembayaranPenjualan } = useGetTransaksiWithholdingsByDate(
    2,
    transDateFrom,
    transDateTo
  )
  console.log('rawPembayaranPenjualan', rawPembayaranPenjualan)
  const { data: rawPembayaranPembelian } = useGetPembelianWithholdingsByDate(
    2,
    transDateFrom,
    transDateTo
  )

  const terimaPembayaranPenjualan = (rawPembayaranPenjualan ?? []).filter(
    (item: any) => item.reason_id === 'unvoid'
  )
  const formatTransferPenjualan = (terimaPembayaranPenjualan ?? []).flatMap(
    (penjualan: any) => {
      return (penjualan.witholdings ?? []).map((withholding: any) => {
        const trans_datetime = `${withholding.trans_date} ${withholding.trans_time}`
        return {
          tanggal: withholding.trans_date,
          deskripsi: `${withholding.deskripsi || '-'} (${
            penjualan.contacts?.[0]?.name || '-'
          }) ${penjualan.ref_number || '-'}`,
          ref_number: penjualan.ref_number,
          bank: withholding.name,
          terima: withholding.down_payment,
          kirim: '',
          saldo: '',
          trans_time: trans_datetime,
        }
      })
    }
  )
  const terimaPembayaranPembelian = (rawPembayaranPembelian ?? []).filter(
    (item: any) => item.reason_id === 'unvoid'
  )
  const formatTransferPembelian = (terimaPembayaranPembelian ?? []).flatMap(
    (Pembelian: any) => {
      return (Pembelian.witholdings ?? []).map((withholding: any) => {
        const trans_datetime = `${withholding.trans_date} ${withholding.trans_time}`
        return {
          tanggal: withholding.trans_date,
          deskripsi: `${withholding.deskripsi || '-'} (${
            withholding.name || '-'
          }) ${Pembelian.ref_number || '-'}`,
          ref_number: Pembelian.ref_number,
          bank: Pembelian.contacts?.[0]?.name,
          terima: '',
          kirim: withholding.down_payment,
          saldo: '',
          trans_time: trans_datetime,
        }
      })
    }
  )
  const { data: pembayaranHutangRetur } = useGetReturByWarehouseAndDate(
    2,
    transDateFrom,
    transDateTo
  )
  console.log('pembayaranHutangRetur', pembayaranHutangRetur)
  const formatKirimPembayaranHutang = pembayaranHutangRetur
    ? pembayaranHutangRetur.map((item: any) => ({
        tanggal: item.trans_date,
        deskripsi: `${item.jalur || '-'} ${item.contact_id || '-'} ${
          item.ref_transaksi || '-'
        }`,
        ref_number: item.ref_number,
        bank: item.witholding_account_id,
        terima: '',
        kirim: item.down_payment,
        saldo: '',
        trans_time: item.trans_time || '',
      }))
    : []
  // console.log('formatKirimPembayaranHutang', formatKirimPembayaranHutang)
  if (!data) return null

  const getBankNameByTo = (id: number | string) => {
    if (!bankLengkapTanpaFilter) return '-'
    return (
      bankLengkapTanpaFilter.find((bank: any) => bank.id === Number(id))
        ?.name || '-'
    )
  }

  const formatTransferKeluar =
    (isToBankAccountId
      ? kirimTransferTo
      : isFromBankAccountId
      ? kirimTransferFrom
      : []
    )?.map((transfer: any) => {
      const trans_datetime = `${transfer.trans_date} ${transfer.trans_time}`

      const labelAksi = isToBankAccountId ? 'Terima' : 'Kirim'
      const labelArah = isToBankAccountId ? 'Dari' : 'ke'
      const kolomTerima = isToBankAccountId ? transfer.amount : ''
      const kolomKirim = isFromBankAccountId ? transfer.amount : ''

      return {
        tanggal: transfer.trans_date,
        deskripsi: `${labelAksi} ${
          transfer.jalur || '-'
        } ${labelArah} ${getBankNameByTo(transfer.to_bank_account_id)} ${
          transfer.ref_number || '-'
        }`,
        ref_number: transfer.ref_number,
        bank: transfer.warehouses?.[0]?.name,
        terima: kolomTerima,
        kirim: kolomKirim,
        saldo: '',
        trans_time: trans_datetime,
      }
    }) ?? []

  let mergedData = [
    ...formatTransferPenjualan,
    ...formatTransferKeluar,
    ...formatTransferPembelian,
    ...formatKirimPembayaranHutang,
  ]

  const sortedDesc = mergedData.sort((a, b) => {
    return new Date(b.trans_time).getTime() - new Date(a.trans_time).getTime()
  })

  let runningSaldo = 0
  for (let i = sortedDesc.length - 1; i >= 0; i--) {
    const item = sortedDesc[i]
    const terima = Number(item.terima) || 0
    const kirim = Number(item.kirim) || 0
    runningSaldo += terima - kirim
    item.saldo = runningSaldo
  }

  const mergedDataFormatted = [...sortedDesc]

  const columns = [
    {
      title: 'No',
      key: 'no',
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: 'Waktu',
      dataIndex: 'trans_time',
      key: 'trans_time',
    },
    {
      title: 'Deskripsi',
      dataIndex: 'deskripsi',
      key: 'deskripsi',
      render: (_: any, record: any) => {
        const ref = record.ref_number || ''

        const handleClick = () => {
          if (ref.includes('TX')) {
            navigate(`/terimatransferdetail/${record.ref_number}`)
          } else if (ref.includes('UBI')) {
            navigate(`/detailkledo/${record.ref_number}`)
          } else if (ref.includes('BUY')) {
            navigate(`/detailpembelian/${record.ref_number}`)
          }
        }

        return <a onClick={handleClick}>{record.deskripsi}</a>
      },
    },

    {
      title: 'Outlet',
      dataIndex: 'bank',
      key: 'bank',
      render: (text: string) => <span style={{ fontSize: 12 }}>{text}</span>,
    },
    {
      title: 'Terima',
      dataIndex: 'terima',
      key: 'terima',
      align: 'right',
      render: (val: number) => val?.toLocaleString('id-ID'),
    },
    {
      title: 'Kirim',
      dataIndex: 'kirim',
      key: 'kirim',
      align: 'right',
      render: (val: number) => val?.toLocaleString('id-ID'),
    },
    {
      title: 'Saldo',
      dataIndex: 'saldo',
      key: 'saldo',
      align: 'right',
      render: (val: number) => val?.toLocaleString('id-ID'),
    },
  ]

  return (
    <div style={{ padding: 24 }}>
      <div
        style={{
          background: '#fff',
          padding: '16px 24px',
          borderRadius: 8,
          marginBottom: 24,
        }}
      ></div>

      <Table
        dataSource={mergedDataFormatted}
        columns={columns as any}
        pagination={true as any}
        rowSelection={{}}
        rowKey={(record) => `${record.amount}-${record.ref_number}`}
      />
    </div>
  )
}

export default KasPenjualanPage

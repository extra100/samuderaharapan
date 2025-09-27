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
import { useGetContactsQuerysa } from '../../hooks/contactHooks'
import dayjs from 'dayjs'

const KasPenjualanPageTo = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: any }>()
  const { data: akunBanks } = useGetBiayaCategory1Query()

  const idParam = parseInt(id ?? '', 10)
  const { data, isLoading, error } = useGetAkunBankLengkapByIdQuery(idParam)
  const { data: bankLengkapTanpaFilter } = useGetAkunBankLengkapsQueryDb()

  const idOutlet = data?.[0]?.id_outlet
  const [popoverOpen, setPopoverOpen] = useState(false)
  const today = dayjs().format('YYYY-MM-DD')

  const [transDateFrom, setTransDateFrom] = useState<string>('2025-07-27')
  const [transDateTo, setTransDateTo] = useState<string>('2025-07-28')

  const { data: kirimTransferTo = [], isLoading: loadingOwnDb } =
    useGetDanaPenjualanWithholdingsByDateTo(id, transDateFrom, transDateTo)

  if (!data) return null

  const getBankNameByTo = (id: number | string) => {
    if (!bankLengkapTanpaFilter) return '-'
    return (
      bankLengkapTanpaFilter.find((bank: any) => bank.id === Number(id))
        ?.name || '-'
    )
  }

  const formatTransferKeluar = (kirimTransferTo ?? []).map((transfer: any) => {
    const trans_datetime = `${transfer.trans_date} ${transfer.trans_time}`
    return {
      tanggal: transfer.trans_date,
      deskripsi: `Terima ${transfer.jalur || '-'} Dari ${getBankNameByTo(
        transfer.to_bank_account_id
      )} ${transfer.ref_number || '-'}`,
      ref_number: transfer.ref_number,
      bank: transfer.warehouses?.[0]?.name,
      terima: '',
      kirim: transfer.amount,
      saldo: '',
      trans_time: trans_datetime,
    }
  })

  let mergedData = [...formatTransferKeluar]

  const sortedForSaldo = mergedData.sort((a, b) => {
    return new Date(a.trans_time).getTime() - new Date(b.trans_time).getTime()
  })

  let runningSaldo = 0
  sortedForSaldo.forEach((item) => {
    const terima = Number(item.terima) || 0
    const kirim = Number(item.kirim) || 0
    runningSaldo += terima - kirim
    // item.saldo = runningSaldo
  })

  const mergedDataFormatted = [...sortedForSaldo].sort((a, b) => {
    return new Date(b.trans_time).getTime() - new Date(a.trans_time).getTime()
  })

  const columns = [
    {
      title: 'Waktu',
      dataIndex: 'trans_time',
      key: 'trans_time',
    },
    {
      title: 'Deskripsi',
      dataIndex: 'deskripsi',
      key: 'deskripsi',
      render: (text: string) => <a>{text}</a>,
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
        rowKey={(record) => `$${record.ref_number}`}
      />
    </div>
  )
}

export default KasPenjualanPageTo

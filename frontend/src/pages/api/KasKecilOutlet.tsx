import React, { useState } from 'react'
import { Table } from 'antd'

import { useNavigate, useParams } from 'react-router-dom'
import {
  useGetAkunBankLengkapByIdQuery,
  useGetAkunBankLengkapsQueryDb,
  useGetBiayaCategory1Query,
} from '../../hooks/biayaHooks'
import {
  useGetPembiayaanWithholdingsByDate,
  useGetVoidPembiayaansQuery,
} from '../../hooks/pembiayaanHooks'
import { useGetTransaksiWithholdingsByDate } from '../../hooks/transactionHooks'
import { useGetPembelianWithholdingsByDate } from '../../hooks/pembelianHooks'
import { useGetReturByWarehouseAndDate } from '../../hooks/returnHooks'
import { useGetContactsQuerysa } from '../../hooks/contactHooks'
import {
  useGetDanaPenjualanWithholdingsByDateFrom,
  useGetDanaPenjualanWithholdingsByDateTo,
} from '../../hooks/danaPenjualanHooks'
import dayjs from 'dayjs'

const KasKecilOutlet = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: any }>()
  const { data: akunBanks } = useGetBiayaCategory1Query()

  const idParam = parseInt(id ?? '', 10)
  const { data, isLoading, error } = useGetAkunBankLengkapByIdQuery(idParam)
  const { data: bankLengkapTanpaFilter } = useGetAkunBankLengkapsQueryDb()

  const idOutlet = data?.[0]?.id_outlet
  const [popoverOpen, setPopoverOpen] = useState(false)
  const today = dayjs().format('YYYY-MM-DD')

  const [transDateFrom, setTransDateFrom] = useState<string>('2025-08-01')
  const [transDateTo, setTransDateTo] = useState<string>('2025-08-01')

  const { data: kasKecilKeluar = [] } = useGetDanaPenjualanWithholdingsByDateTo(
    id,
    transDateFrom,
    transDateTo
  )
  const { data: kasKecilMasuk = [] } = useGetPembiayaanWithholdingsByDate(
    id,
    transDateFrom,
    transDateTo
  )
  console.log('kasKecilKeluar', kasKecilMasuk)
  const isFromBankAccountId = kasKecilKeluar.some(
    (item) => item.from_bank_account_id === Number(id)
  )
  const isToBankAccountId = kasKecilKeluar.some(
    (item) => item.from_bank_account_id === Number(id)
  )

  const formatKasKecilKeluar = kasKecilKeluar
    ? kasKecilKeluar.map((item: any) => ({
        tanggal: item.trans_date,
        deskripsi: `Terima ${item.jalur || '-'} dari ${
          item.from_bank_account_id || '-'
        } ${item.ref_number || '-'}`,
        ref_number: item.ref_number,
        bank: item.to_bank_account_id,
        terima: item.amount,
        kirim: '',
        saldo: '',
        trans_time: `${item.trans_date} ${item.trans_time || ''}`, // ← sesuai maumu
      }))
    : []
  const formatKasKecilMasuk = (kasKecilMasuk ?? []).flatMap(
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

  if (!data) return null

  const getBankNameByTo = (id: number | string) => {
    if (!bankLengkapTanpaFilter) return '-'
    return (
      bankLengkapTanpaFilter.find((bank: any) => bank.id === Number(id))
        ?.name || '-'
    )
  }

  let mergedData = [...formatKasKecilKeluar, ...formatKasKecilMasuk]

  // ✅ 1. Urutkan ASCENDING dulu (lama → baru)
  const sortedAsc = mergedData.sort((a, b) => {
    return new Date(a.trans_time).getTime() - new Date(b.trans_time).getTime()
  })

  // ✅ 2. Hitung saldo dari atas ke bawah
  let runningSaldo = 0
  sortedAsc.forEach((item) => {
    const terima = Number(item.terima) || 0
    const kirim = Number(item.kirim) || 0
    runningSaldo += terima - kirim
    item.saldo = runningSaldo
  })

  // ✅ 3. Balik tampilannya: terbaru → lama
  const mergedDataFormatted = [...sortedAsc].sort((a, b) => {
    return new Date(b.trans_time).getTime() - new Date(a.trans_time).getTime()
  })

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
        const handleClick = () => {
          const ref = record.ref_number || ''
          const deskripsi = record.deskripsi?.toLowerCase() || ''

          if (deskripsi.includes('kas kecil')) {
            navigate(`/detailpembiayaan/${record.ref_number}`)
          } else if (ref.includes('TX')) {
            navigate(`/terimatransferdetail/${record.ref_number}`)
          } else if (ref.includes('UBI')) {
            navigate(`/detailkledo/${record.ref_number}`)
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

export default KasKecilOutlet

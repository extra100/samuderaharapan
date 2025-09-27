import React, { useState, useContext, useEffect } from 'react'
import { Row, Col, DatePicker, Table, Card, Spin } from 'antd'
import dayjs from 'dayjs'
import type { ColumnsType } from 'antd/es/table'
import UserContext from '../../contexts/UserContext'
import { useGetTransaksiWithholdingsByDate } from '../../hooks/transactionHooks'

const formatDateForBackend = (dateString: string) => {
  const [day, month, year] = dateString.split('-')
  return `${year}-${month}-${day}`
}

const PendapatanPenjualan: React.FC = () => {
  const userContext = useContext(UserContext)
  const { user } = userContext || {}

  const [selectedWarehouseId, setSelectedWarehouseId] = useState<any | null>(null)
  useEffect(() => {
    if (user) {
      setSelectedWarehouseId(Number(user.id_outlet))
    }
  }, [user])

  const [startDate, setStartDate] = useState<string | null>(null)
  const [endDate, setEndDate] = useState<string | null>(null)
console.log({startDate})
console.log({endDate})
  const handleDateChange = (date: any, dateString: string) => {
    const formattedDate = formatDateForBackend(dateString)
    setStartDate(formattedDate)
    setEndDate(formattedDate)
  }

  const handleDateChangeSampai = (date: any, dateString: string) => {
    const formattedDate = formatDateForBackend(dateString)
    setEndDate(formattedDate)
  }

  const { data: transaksi, isLoading } = useGetTransaksiWithholdingsByDate(
    selectedWarehouseId,
    startDate,
    endDate
  )
  const finalData: any[] = []
  console.log({finalData})

  ;(Array.isArray(transaksi) ? transaksi : []).forEach((tx: any) => {
    const contactName = tx.contacts?.[0]?.name || '-'
    const memo = tx.memo || '-'
    const tanggalNota = tx.trans_date || '-'
  
    tx.witholdings?.forEach((item: any) => {
      if (
        (!startDate || item.trans_date >= startDate) &&
        (!endDate || item.trans_date <= endDate)
      ) {
        finalData.push({
          trans_date: item.trans_date,
          name: item.name,
          contact_name: contactName,
          memo: memo,
          trangalNota: tanggalNota,
          cash: item.via === 'CASH' ? item.down_payment : null,
          transfer: item.via === 'TRANSFER' ? item.down_payment : null,
        })
      }
    })
  })
  console.log({finalData})
  
  
  const columns: ColumnsType<any> = [
    {
      title: 'Tanggal Nota',
      dataIndex: 'trangalNota',
      key: 'trangalNota',
    },
 
    {
      title: 'Nama Kontak',
      dataIndex: 'contact_name',
      key: 'contact_name',
    },
    {
      title: 'Memo',
      dataIndex: 'memo',
      key: 'memo',
    },
    {
        title: 'Tanggal Bayar',
        dataIndex: 'trans_date',
        key: 'trans_date',
      },
    {
      title: 'CASH',
      dataIndex: 'cash',
      key: 'cash',
      render: (value) => (value != null ? value.toLocaleString() : '-'),
    },
    {
      title: 'TRANSFER',
      dataIndex: 'transfer',
      key: 'transfer',
      render: (value) => (value != null ? value.toLocaleString() : '-'),
    },
  ]

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col>
          <DatePicker
            placeholder="Dari Tanggal"
            defaultValue={dayjs()}
            format="DD-MM-YYYY"
            onChange={(date, dateString) => handleDateChange(date, dateString as any)}
          />
        </Col>
        <Col>
          <DatePicker
            placeholder="Sampai Tanggal"
            format="DD-MM-YYYY"
            onChange={(date, dateString) => handleDateChangeSampai(date, dateString as any)}
          />
        </Col>
      </Row>

      {isLoading ? (
        <Spin />
      ) : (
        <Card title="KAS PENJUALAN">
 <Table
  dataSource={finalData}
  columns={columns}
  rowKey={(_, index) => `${index}`}
  pagination={false}
  scroll={{ y: 1200 }} 
  sticky 
//   rowClassName={(record) => {
//     return record.trangalNota !== record.trans_date ? 'green-row' : ''
//   }}
  summary={() => {
    const nonPiutangCash = finalData
      .filter((item) => item.trangalNota === item.trans_date && item.cash)
      .reduce((sum, item) => sum + (item.cash || 0), 0)
  
    const nonPiutangTransfer = finalData
      .filter((item) => item.trangalNota === item.trans_date && item.transfer)
      .reduce((sum, item) => sum + (item.transfer || 0), 0)
  
    const piutangCash = finalData
      .filter((item) => item.trangalNota !== item.trans_date && item.cash)
      .reduce((sum, item) => sum + (item.cash || 0), 0)
  
    const piutangTransfer = finalData
      .filter((item) => item.trangalNota !== item.trans_date && item.transfer)
      .reduce((sum, item) => sum + (item.transfer || 0), 0)
  
    const totalNonPiutang = nonPiutangCash + nonPiutangTransfer
    const totalPiutang = piutangCash + piutangTransfer
    const grandTotal = totalNonPiutang + totalPiutang
  
    return (
      <>
        <Table.Summary.Row>
          <Table.Summary.Cell index={0} colSpan={4}>
            <strong>PEMBAYARAN NON PIUTANG</strong>
          </Table.Summary.Cell>
          <Table.Summary.Cell index={4}>
            <div style={{ textAlign: 'right' }}>
              <strong>{nonPiutangCash.toLocaleString()}</strong>
            </div>
          </Table.Summary.Cell>
          <Table.Summary.Cell index={5}>
            <div style={{ textAlign: 'right' }}>
              <strong>{nonPiutangTransfer.toLocaleString()}</strong>
            </div>
          </Table.Summary.Cell>
        </Table.Summary.Row>
  
        <Table.Summary.Row>
          <Table.Summary.Cell index={0} colSpan={4}>
            <strong>PEMBAYARAN  PIUTANG</strong>
          </Table.Summary.Cell>
          <Table.Summary.Cell index={4}>
            <div style={{ textAlign: 'right' }}>
              <strong>{piutangCash.toLocaleString()}</strong>
            </div>
          </Table.Summary.Cell>
          <Table.Summary.Cell index={5}>
            <div style={{ textAlign: 'right' }}>
              <strong>{piutangTransfer.toLocaleString()}</strong>
            </div>
          </Table.Summary.Cell>
        </Table.Summary.Row>
  
        <Table.Summary.Row>
          <Table.Summary.Cell index={0} colSpan={4}>
            <strong style={{ color: 'green' }}>PEMBAYARAN  TOTAL NON PIUTANG</strong>
          </Table.Summary.Cell>
          <Table.Summary.Cell index={4} colSpan={2}>
            <div style={{ textAlign: 'right' }}>
              <strong style={{ color: 'green' }}>{totalNonPiutang.toLocaleString()}</strong>
            </div>
          </Table.Summary.Cell>
        </Table.Summary.Row>
  
        <Table.Summary.Row>
          <Table.Summary.Cell index={0} colSpan={4}>
            <strong style={{ color: 'orange' }}>PEMBAYARAN  TOTAL PIUTANG</strong>
          </Table.Summary.Cell>
          <Table.Summary.Cell index={4} colSpan={2}>
            <div style={{ textAlign: 'right' }}>
              <strong style={{ color: 'orange' }}>{totalPiutang.toLocaleString()}</strong>
            </div>
          </Table.Summary.Cell>
        </Table.Summary.Row>
  
        <Table.Summary.Row>
          <Table.Summary.Cell index={0} colSpan={4}>
            <strong style={{ color: 'black' }}>TOTAL SEMUA PEMBAYARAN</strong>
          </Table.Summary.Cell>
          <Table.Summary.Cell index={4} colSpan={2}>
            <div style={{ textAlign: 'right' }}>
              <strong style={{ color: 'black' }}>{grandTotal.toLocaleString()}</strong>
            </div>
          </Table.Summary.Cell>
        </Table.Summary.Row>
      </>
    )
  }}
  
/>



        </Card>
      )}
    </div>
  )
}

export default PendapatanPenjualan

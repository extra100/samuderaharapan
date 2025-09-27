import React, { useMemo, useRef, useState } from 'react'
import { Table, Input, Typography, Button } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { useGetTransaksisQuerymu } from '../../hooks/transactionHooks'
import { useGetTransaksiRetursQuerymuKU } from '../../hooks/returnHooks'


const { Title } = Typography

const TransaksiPerBarang: React.FC = () => {
  const selectedWarehouseId = 11
  const today = dayjs().format('YYYY-MM-DD')
  const selectedWarehouseIdB = 11
  const todayB = dayjs().format('YYYY-MM-DD')
  const printRef = useRef<HTMLDivElement>(null)
  
  const { data: transaksi, isLoading } = useGetTransaksisQuerymu(
    selectedWarehouseId,
    today,
    today
  )
  const { data: retur } = useGetTransaksiRetursQuerymuKU(
    selectedWarehouseIdB,
    todayB,
    todayB
  )

console.log({retur})
console.log({transaksi})
  const [searchNamaBarang, setSearchNamaBarang] = useState('')

  const flattenedData = useMemo(() => {
    if (!transaksi) return []

    return transaksi.flatMap((invoice: any) =>
      invoice.items.map((item: any) => ({
        ...item,
        ref_number: invoice.ref_number,
        tanggal: invoice.trans_date,
        customer: invoice.customer_name,
        kontak: invoice.contacts?.[0]?.name || '-',
      }))
    )
  }, [transaksi])

  const filteredData = useMemo(() => {
    if (!searchNamaBarang) return flattenedData
    return flattenedData.filter((item: any) =>
      item.name.toLowerCase().includes(searchNamaBarang.toLowerCase())
    )
  }, [flattenedData, searchNamaBarang])

  const columns: ColumnsType<any> = [
    {
      title: 'No',
      dataIndex: 'no',
      key: 'no',
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: 'No. Invoice',
      dataIndex: 'ref_number',
      key: 'ref_number',
      render: (text: string) => (
        <a href={`/detailkledo/${text}`} target="_blank" rel="noopener noreferrer">
          {text}
        </a>
      ),
    },
    
    {
      title: 'Nama Barang',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: 'Qty Terjual',
      dataIndex: 'qty',
      key: 'qty',
    },
   
    {
      title: 'Kontak',
      dataIndex: 'kontak',
      key: 'kontak',
    },
  ]

  const handlePrint = () => {
    const printContents = printRef.current?.innerHTML
    const win = window.open('', '', 'width=800,height=900')
    if (win && printContents) {
      win.document.write(`
        <html>
          <head>
            <title>Print</title>
            <style>
              @page {
                size: A4;
                margin: 20mm;
              }
              body {
                font-family: Arial, sans-serif;
                padding: 20px;
              }
              table {
                width: 100%;
                border-collapse: collapse;
              }
              th, td {
                border: 1px solid #ddd;
                padding: 8px;
                text-align: left;
              }
              th {
                background-color: #f5f5f5;
              }
            </style>
          </head>
          <body>
            <h2>Daftar Transaksi per Barang (Hari Ini)</h2>
            ${printContents}
          </body>
        </html>
      `)
      win.document.close()
      win.focus()
      win.print()
      win.close()
    }
  }

  return (
    <div>
      <Title level={4}>Daftar Transaksi per Barang (Hari Ini)</Title>

      <Input.Search
        placeholder="Cari Nama Barang"
        value={searchNamaBarang}
        onChange={(e) => setSearchNamaBarang(e.target.value)}
        style={{ width: 300, marginBottom: 16 }}
        allowClear
      />

      <Button type="primary" onClick={handlePrint} style={{ marginBottom: 16 }}>
        Print Tabel
      </Button>

      <div ref={printRef}>
        <Table
          columns={columns}
          dataSource={filteredData}
          loading={isLoading}
          rowKey={(record) => `${record.ref_number}-${record._id}`}
          pagination={false}
        />
      </div>
    </div>
  )
}

export default TransaksiPerBarang

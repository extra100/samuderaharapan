// import React, { useState } from 'react'
// import \* as XLSX from 'xlsx'
// import { Button, Space, Table, DatePicker } from 'antd'
// import { DownloadOutlined } from '@ant-design/icons'
// import { Transaction } from '../../types/Transaction'
// import { useGetTransaksisQuerymu } from '../../hooks/transactionHooks'
// import dayjs, { Dayjs } from 'dayjs'

// const { RangePicker } = DatePicker

// const TransactionTableWithExport = () => {
// const [dateRange, setDateRange] = useState<[any, any]>([
// dayjs().subtract(1, 'day'),
// dayjs(),
// ])

// const startDate = dateRange[0].format('YYYY-MM-DD')
// const endDate = dateRange[1].format('YYYY-MM-DD')
// const {
// data: transaksi,
// isLoading,
// error,
// } = useGetTransaksisQuerymu(2, startDate, endDate)
// console.log({ transaksi })

// const handleExportExcel = () => {
// if (!transaksi) return

// const rows: any[] = []

// transaksi.forEach((trx) => {
// const gudang = trx.warehouses?.[0]?.name ?? ''
// const { items, witholdings, contacts, warehouses, tages, ...trxProps } =
// trx

// const allItems = items ?? []
// const allWitholdings = witholdings ?? []
// if (allWitholdings.length === 0) {
// allItems.forEach((item) => {
// rows.push({
// ...trxProps,
// Tanggal: trx.trans_date,
// Gudang: gudang,
// Kontak: contacts?.[0]?.name ?? '',
// Item: item.name,
// Qty: item.qty,
// Harga: item.price,
// NamaWitholding: '',
// AmountWitholding: '',
// TypeWitholding: '',
// PercentageWitholding: '',
// })
// })
// } else {
// allItems.forEach((item) => {
// allWitholdings.forEach((witholding) => {
// rows.push({
// ...trxProps,
// Tanggal: trx.trans_date,
// Gudang: gudang,
// Kontak: contacts?.[0]?.name ?? '',
// Item: item.name,
// Qty: item.qty,
// Harga: item.price,
// NamaWitholding: witholding.name ?? '',
// AmountWitholding: witholding.down_payment ?? '',
// TypeWitholding: witholding.trans_date ?? '',
// })
// })
// })
// }
// })

// const worksheet = XLSX.utils.json_to_sheet(rows)
// const workbook = XLSX.utils.book_new()
// XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions')
// XLSX.writeFile(workbook, 'transactions.xlsx')
// }

// const columns = [
// {
// title: 'Tanggal',
// dataIndex: 'trans*date',
// key: 'trans_date',
// },
// {
// title: 'Jumlah',
// dataIndex: 'amount',
// key: 'amount',
// },
// {
// title: 'Ref Number',
// dataIndex: 'ref_number',
// key: 'ref_number',
// },
// {
// title: 'Julah bayar',
// dataIndex: 'jumlahBayar',
// key: 'jumlahBayar',
// },
// {
// title: 'Kontak',
// key: 'contact',
// render: (*: any, record: Transaction) =>
// record.contacts?.[0]?.name ?? '-',
// },
// {
// title: 'Gudang',
// key: 'warehouse',
// render: (\_: any, record: Transaction) =>
// record.warehouses?.[0]?.name ?? '-',
// },
// ]

// if (isLoading) return <p>Loading...</p>
// if (error) return <p>Error loading data</p>

// return (
// <div>
// <Space style={{ marginBottom: 16 }}>
// <RangePicker
// value={dateRange}
// onChange={(dates) => {
// if (dates && dates.length === 2) {
// setDateRange([dates[0], dates[1]])
// }
// }}
// allowClear={false}
// />
// <Button
// type="primary"
// icon={<DownloadOutlined />}
// onClick={handleExportExcel}
// disabled={!transaksi || transaksi.length === 0}
// >
// Simpan Excel
// </Button>
// </Space>
// <Table
// rowKey={(record) => record.\_id}
// columns={columns}
// dataSource={transaksi}
// pagination={{ pageSize: 10 }}
// scroll={{ x: 'max-content' }}
// />
// </div>
// )
// }

// export default TransactionTableWithExport

import { useState } from 'react'
import { DatePicker, Select, Spin, Table, Typography } from 'antd'
import dayjs from 'dayjs'
import { useProductTransactions } from './WarehouseTransacrion'
import { useCachedBarangsQuery } from '../../hooks/barangLocalStorageHooks'
import { useGetBarangsQuery } from '../../hooks/barangHooks'
import { useGetTagsQueryDb } from '../../hooks/tagHooks'

const { RangePicker } = DatePicker
const { Option } = Select
const { Title } = Typography





export default function WarehouseTransactionViewer() {
  const [dateRange, setDateRange] = useState<[any, any] | null>([
    dayjs().startOf('month'),
    dayjs(),
  ])

  const { data: barangs } = useGetBarangsQuery()
    const { data: tagDb } = useGetTagsQueryDb()
  

  const [productId, setProductId] = useState<any | undefined>()
  const handleProductChange = (value: number) => {
    setProductId(value)
  }
  
  const [tagId, setTagId] = useState<any | undefined>()

const handleTagChange = (value: number) => {
    setTagId(value)
}

  const dateFrom = dateRange?.[0]?.format('YYYY-MM-DD') || ''
  const dateTo = dateRange?.[1]?.format('YYYY-MM-DD') || ''

  const { transactions, loading } = useProductTransactions(
    productId,
    dateFrom,
    dateTo,
    10 as any
  )

  const columns = [
    {
      title: 'No',
      key: 'index',
      render: (_: any, __: any, index: number) => index + 1,
    },
     {
            title: 'Tanggal Transaksi',
            dataIndex: 'trans_date',
            key: 'trans_date',
            render: (text: string) => {
              const date = dayjs(text)  // Use dayjs to parse the date
              return date.format('DD-MM-YYYY')
            },
            sorter: (a: any, b: any) => {
              return dayjs(b.trans_date).isBefore(dayjs(a.trans_date)) ? -1 : 1
            },
          },
 
          {
            title: 'Qty Trans',
            dataIndex: 'qty',
            key: 'qty',
            render: (text: string) => {
              return parseFloat(text).toFixed(0)
            },
          },

          {
            title: 'Deskripsi',
            dataIndex: 'desc',
            key: 'desc',
            filters: [
              { text: 'Transfer Gudang', value: 'Transfer Gudang' },
              { text: 'Tagihan Penjualan', value: 'Tagihan Penjualan' },
              { text: 'Return Barang', value: 'Return Barang' },
              { text: 'Penyesuaian Stok', value: 'Penyesuaian Stok' },
            ],
            onFilter: (value: string, record: any) => {
              return record.desc.includes(value)
            },
          },
  ]

  return (
    <div style={{ padding: 24 }}>
      <Title level={4}>Laporan Transaksi Produk</Title>

      <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
         <Select
                  showSearch
                  placeholder="Barang"
                  style={{ width: '420px' }}
                  optionFilterProp="children"
                  filterOption={(input: any, option: any) => {
                    const children = option?.children?.toString()
                    return children ? children.toLowerCase().includes(input.toLowerCase()) : false
                  }}
                  onChange={handleProductChange} // Update productId when selected
                >
                  {barangs?.map((barang: any) => (
                    <Select.Option key={barang.id} value={barang.id}>
                      {barang.name}
                    </Select.Option>
                  ))}
                </Select>
        

                <Select
                  showSearch
                  placeholder="Barang"
                  style={{ width: '420px' }}
                  optionFilterProp="children"
                  filterOption={(input: any, option: any) => {
                    const children = option?.children?.toString()
                    return children ? children.toLowerCase().includes(input.toLowerCase()) : false
                  }}
                  onChange={handleProductChange} // Update productId when selected
                >
                  {tagDb?.map((barang: any) => (
                    <Select.Option key={barang.id} value={barang.id}>
                      {barang.name}
                    </Select.Option>
                  ))}
                </Select>
        

        <RangePicker
          value={dateRange}
          onChange={(dates) => setDateRange(dates)}
          format="YYYY-MM-DD"
        />
      </div>

      {loading ? (
        <Spin />
      ) : (
        <Table
          dataSource={transactions}
          columns={columns as any}
          rowKey="id"
          pagination={{ pageSize: 100 }}
        />
      )}
    </div>
  )
}

import React, { useEffect, useState } from 'react'
import { Table, Input, Switch, Button } from 'antd'
import { SearchOutlined, FilterOutlined } from '@ant-design/icons'
import { useStockBarangSemuaOutlet } from './useStockBarangSemuaOutlet'

const StokPages = () => {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(100)

  const { data, loading, total, fetchStokByPage } = useStockBarangSemuaOutlet()

  useEffect(() => {
    fetchStokByPage(page, pageSize)
  }, [page, pageSize])

  const dataSource = data.map((item: any, index: number) => ({
    key: item.id || index,
    foto: item.name?.[0]?.toUpperCase() || 'W',
    nama: item.name,
    sku: item.code || '-',
    kategori: item.category?.name || '-',
    harga_beli: item.purchase_price || 0,
    harga_jual: item.price || 0,
    qty: item.qty || 0,
    hpp: item.avg_base_price || 0,
  }))

  const columns = [
    {
      title: 'Nama',
      dataIndex: 'nama',
      key: 'nama',
      render: (text: string) => (
        <a style={{ color: '#1890ff', fontWeight: 500 }}>{text}</a>
      ),
    },
    {
      title: 'Kode/SKU',
      dataIndex: 'sku',
      key: 'sku',
    },
    {
      title: 'Kategori',
      dataIndex: 'kategori',
      key: 'kategori',
    },
    {
      title: 'Harga Beli',
      dataIndex: 'harga_beli',
      key: 'harga_beli',
      render: (val: number) => val.toLocaleString('id-ID'),
    },
    {
      title: 'Harga Jual',
      dataIndex: 'harga_jual',
      key: 'harga_jual',
      render: (val: number) => val.toLocaleString('id-ID'),
    },
    {
      title: 'Qty',
      dataIndex: 'qty',
      key: 'qty',
      render: (val: number) => val.toLocaleString('id-ID'),
    },
    {
      title: 'HPP',
      dataIndex: 'hpp',
      key: 'hpp',
      render: (val: number) => val.toLocaleString('id-ID'),
    },
  ]

  return (
    <div style={{ padding: 24 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 16,
        }}
      >
        <div></div>
        <Input
          prefix={<SearchOutlined />}
          placeholder="wakanda roof classic coklat"
          style={{ width: 300 }}
        />
      </div>

      <Table
        columns={columns}
        dataSource={dataSource}
        loading={loading}
        pagination={{
          current: page,
          pageSize: pageSize,
          total: total,
          onChange: (newPage, newPageSize) => {
            setPage(newPage)
            setPageSize(newPageSize)
          },
          showTotal: (total) => `Total ${total} data`,
          position: ['bottomRight'],
        }}
      />
    </div>
  )
}

export default StokPages

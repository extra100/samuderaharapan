import React from 'react'
import { Table, Button } from 'antd'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import { useAddBarang } from '../../hooks/barangTetukHooks'
import { useIdNamaddBarang } from './namaBarangTetukApi'

const BarangTetuk = () => {
  const { idDataddBarang } = useIdNamaddBarang()
  const { mutate: addBarang } = useAddBarang()

  const handleSave = () => {
    console.log('Save clicked')

    const dataToSave = idDataddBarang.map((barang: any) => ({
      ...barang,
      price: barang.price || 0,
    }))

    addBarang(dataToSave as any)
  }

  const handleExportToExcel = () => {
    const dataToExport = idDataddBarang.map((barang: any, index: number) => ({
      No: index + 1,
      ID: barang.id,
      'Nama Produk': barang.name,
      Harga: barang.price || 0,
      avg_base_price: barang.avg_base_price || 0,
      'Kode SKU': barang.code,
      'Id Satuan': barang.unit?.id,
      'Nama Satuan': barang.unit?.name,
      'Kategori Barang': barang.pos_product_category_id,
    }))

    const worksheet = XLSX.utils.json_to_sheet(dataToExport)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Barang')

    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
    })

    const data = new Blob([excelBuffer], { type: 'application/octet-stream' })
    saveAs(data, 'BarangTetuk.xlsx')
  }

  const columns = [
    {
      title: 'No',
      dataIndex: 'no',
      key: 'no',
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: 'Nama Product',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Harga',
      dataIndex: 'price',
      key: 'price',
    },
    {
      title: 'avg_base_price',
      dataIndex: 'avg_base_price',
      key: 'avg_base_price',
    },
    {
      title: 'Kode SKU',
      dataIndex: 'code',
      key: 'code',
    },
    {
      title: 'Id Satuan',
      dataIndex: ['unit', 'id'],
      key: 'unit.id',
    },
    {
      title: 'Nama Satuan',
      dataIndex: ['unit', 'name'],
      key: 'unit.name',
    },
    {
      title: 'Kategori Barang',
      dataIndex: 'pos_product_category_id',
      key: 'pos_product_category_id',
    },
  ]

  return (
    <div>
      <Table
        dataSource={idDataddBarang}
        columns={columns}
        rowKey="id"
      />
      <div style={{ marginTop: 16 }}>
        <Button type="primary" onClick={handleSave}>
          Save
        </Button>
        <Button
          style={{ marginLeft: 8 }}
          onClick={handleExportToExcel}
        >
          Export to Excel
        </Button>
      </div>
    </div>
  )
}

export default BarangTetuk

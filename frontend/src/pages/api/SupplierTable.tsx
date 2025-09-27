import React from 'react'
import { Table, Button, message, Space } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  Supplier,
  useSupplierByTypeId,
} from './SupplierKledo'
import { useAddSupplier } from '../../hooks/SupplierHooks'

const SupplierTable: React.FC = () => {
  const { masihLoading, SupplierList } = useSupplierByTypeId(1)
  const { mutate: addSupplier, isLoading: isSaving } = useAddSupplier()

  const handleSaveAll = () => {
    if (!SupplierList || SupplierList.length === 0) {
      message.warning('Tidak ada data untuk disimpan.')
      return
    }

    SupplierList.forEach((supplier) => {
      addSupplier(supplier as any, {
        onSuccess: () => {
          message.success(`Berhasil simpan ${supplier.name}`)
        },
        onError: () => {
          message.error(`Gagal simpan ${supplier.name}`)
        },
      })
    })
  }

  const columns: ColumnsType<Supplier> = [
    {
      title: 'Nama',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Perusahaan',
      dataIndex: 'company',
      key: 'company',
    },
  ]

  return (
    <Space direction="vertical" style={{ width: '100%' }}>
      <Button
        type="primary"
        onClick={handleSaveAll}
        loading={isSaving}
        disabled={masihLoading || SupplierList.length === 0}
      >
        Simpan Semua Supplier
      </Button>

      <Table
        loading={masihLoading}
        dataSource={SupplierList}
        columns={columns}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />
    </Space>
  )
}

export default SupplierTable

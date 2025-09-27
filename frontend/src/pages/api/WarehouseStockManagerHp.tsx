// WarehouseStockManager.tsx

import React, { useState } from 'react'
import { Table, Select, Button, Spin, DatePicker } from 'antd'
import { useGetBarangsQuery } from '../../hooks/barangHooks'
import { useStokWarehouse } from './SemuaStokOutlet'
import { useGetWarehousesQuery } from '../../hooks/warehouseHooks'
import dayjs from 'dayjs'
import { useNavigate } from 'react-router-dom'
import '../../WarehouseStockManager.css'
import ShadowDOM from 'react-shadow'

const { Option } = Select

const WarehouseStockManager: React.FC = () => {
  const { data: barangs, isLoading: loadingBarangs } = useGetBarangsQuery()
  const { data: gudangdb } = useGetWarehousesQuery()

  const [selectedBarangIds, setSelectedBarangIds] = useState<any[]>([])
  const [selectedDate, setSelectedDate] = useState<any>(dayjs().format('YYYY-MM-DD'))
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<any | null>(null)
  const [markedProductIds, setMarkedProductIds] = useState<any[]>([])

  const { stokWarehouse, loading: loadingStok } = useStokWarehouse(
    selectedBarangIds.join(','),
    selectedDate
  )

  const toggleWarehouseSelection = (id: any) => {
    setSelectedWarehouseId((prev: any) => (prev === id ? null : id))
  }

  const toggleMarkProduct = (productId: string) => {
    setMarkedProductIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    )
  }

  const formatTableData = () => {
    if (!stokWarehouse || stokWarehouse.length === 0) return []

    return stokWarehouse.reduce((acc: any[], item: any) => {
      const productName = barangs?.find((barang) => String(barang.id) === item.id)?.name || item.id
      const existingProduct = acc.find((row) => row.productId === item.id)

      if (existingProduct) {
        existingProduct[item.warehouse_id] = item.qty
      } else {
        acc.push({
          product: productName,
          productId: item.id,
          [item.warehouse_id]: item.qty,
        })
      }
      return acc
    }, [])
  }

  const generateColumns = () => {
    const warehouseIds = [...new Set(stokWarehouse?.map((item) => item.warehouse_id))]

    const columns = [
      {
        title: 'Produk',
        dataIndex: 'product',
        key: 'product',
        render: (_: any, record: any) => {
          const isMarked = markedProductIds.includes(record.productId)
          return (
            <div
              style={{
                backgroundColor: isMarked ? '#FFD700' : 'transparent',
                padding: '4px 8px',
              }}
            >
              {record.product}
            </div>
          )
        },
      },

      ...warehouseIds.map((id) => {
        const warehouse = gudangdb?.find((gudang: any) => String(gudang.id) === String(id))
        const title = warehouse?.singkatan || id
        const isSelected = selectedWarehouseId === id

        return {
          title: (
            <div
              onClick={() => toggleWarehouseSelection(id)}
              style={{
                cursor: 'pointer',
                backgroundColor: isSelected ? '#000' : undefined,
                color: isSelected ? '#fff' : undefined,
                padding: '4px',
                textAlign: 'center',
              }}
            >
              {title}
            </div>
          ),
          dataIndex: id,
          key: id,
          render: (value: any) => {
            const numericValue = Number(value)
            const isMarkedColumn = selectedWarehouseId === id
            return (
              <div
                style={{
                  backgroundColor: isMarkedColumn ? '#000' : 'transparent',
                  color: isMarkedColumn ? '#fff' : 'inherit',
                  textAlign: 'center',
                  padding: '4px',
                }}
              >
                {isNaN(numericValue) ? 0 : numericValue}
              </div>
            )
          },
        }
      }),
    ]

    return columns
  }

  const navigate = useNavigate()

  return (
       <ShadowDOM.div className="warehouse-page-container">

      <div>
        <Select
          mode="multiple"
          showSearch
          placeholder="Pilih barang"
          loading={loadingBarangs}
          style={{ width: 300 }}
          value={selectedBarangIds}
          onChange={(value) => setSelectedBarangIds(value)}
          filterOption={(input, option) =>
            (option?.children as any)?.toLowerCase().includes(input.toLowerCase())
          }
        >
          {barangs?.map((barang: { id: any; name: string }) => (
            <Option key={barang.id} value={barang.id}>
              {barang.name}
            </Option>
          ))}
        </Select>
        <Button
          onClick={() => setSelectedBarangIds([])}
          disabled={selectedBarangIds.length === 0}
          style={{ marginLeft: 8 }}
        >
          Kosongkan Semua
        </Button>
      </div>

      <div>
        <DatePicker
          defaultValue={dayjs()}
          onChange={(date) => setSelectedDate(date?.format('YYYY-MM-DD') || '')}
          style={{ width: 300 }}
        />
      </div>

      <Spin spinning={loadingStok}>
        <div className="warehouse-table-wrapper">
          <Table
            columns={generateColumns()}
            dataSource={formatTableData()}
            rowKey={(record) => record.productId}
            pagination={false}
            onRow={(record) => ({
              onClick: () => toggleMarkProduct(record.productId),
              style: { cursor: 'pointer' },
            })}
          />
        </div>
      </Spin>

      <Button
        type="primary"
        style={{ width: '250px' }}
        disabled={!selectedWarehouseId || markedProductIds.length === 0}
        onClick={() =>
          navigate('/tmg', {
            state: {
              selectedBarangIds,
              selectedDate,
              selectedWarehouseId,
              markedProductIds,
            },
          })
        }
      >
        Kirim Data
      </Button>
       </ShadowDOM.div>

  )
}

export default WarehouseStockManager

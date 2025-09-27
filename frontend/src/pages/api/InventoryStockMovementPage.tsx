import React, { useState, useEffect } from 'react'
import {
  Table,
  DatePicker,
  Select,
  Button,
  Space,
  Typography,
  Spin,
  message,
} from 'antd'
import { useGetWarehousesQuery } from '../../hooks/warehouseHooks'
import { useCachedBarangsQuery } from '../../hooks/barangLocalStorageHooks'
import dayjs from 'dayjs'
import { useProductTransactions } from './WarehouseTransacrion'
import { useTransferGudangPo } from './useTransferGudangPo'
import { useInventoryStockMovements } from './UseInventoryStockMovements'
import { Tooltip } from 'react-bootstrap'

const { RangePicker } = DatePicker
const { Title } = Typography

const InventoryStockMovementPage: React.FC = () => {
  const [productId, setProductId] = useState<any | undefined>()
  const [warehouseId, setWarehouseId] = useState<any | undefined>()
  const [dateRange, setDateRange] = useState<
    [dayjs.Dayjs | null, dayjs.Dayjs | null]
  >([null, null])
  const [triggerSearch, setTriggerSearch] = useState(false)
  const dateFrom = dateRange[0]?.format('YYYY-MM-DD')
  const dateTo = dateRange[1]?.format('YYYY-MM-DD')
  const { data: gudangdb } = useGetWarehousesQuery()
  const { data: barangs } = useCachedBarangsQuery()

  const { data, loading } = useInventoryStockMovements(
    productId!,
    warehouseId!,
    dateFrom,
    dateTo
  )
  const handleProductChange = (value: number) => {
    setProductId(value)
  }
  const handleDateRangeChange = (
    dates: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null,
    dateStrings: [string, string]
  ) => {
    if (dates) {
      setDateRange(dates)
    }
  }
  const handleSearch = () => {
    if (!productId || !warehouseId || !dateRange[0] || !dateRange[1]) {
      message.warning('Lengkapi semua filter terlebih dahulu')
      return
    }
    setTriggerSearch((prev) => !prev)
  }
  useEffect(() => {
    if (!dateRange[0] || !dateRange[1]) {
      const today = dayjs() // Use dayjs to get today's date
      setDateRange([today, today]) // Default date range is today
    }
  }, [dateRange])

  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 100 // atau sesuai setting kamu

  const [selectedRefNumber, setSelectedRefNumber] = useState<string | null>(
    null
  )
  const handleRefNumberClick = (ref_number: string) => {
    setSelectedRefNumber(ref_number)
  }
  const columns = [
    {
      title: 'No.',
      dataIndex: 'index',
      key: 'index',
      render: (_: any, __: any, index: number) => {
        return (currentPage - 1) * pageSize + index + 1
      },
    },
    {
      title: 'Tanggal Transaksi',
      dataIndex: 'trans_date',
      key: 'trans_date',
      render: (text: string) => {
        const date = dayjs(text)
        return date.format('DD-MM-YYYY')
      },
      sorter: (a: any, b: any) => {
        return dayjs(b.trans_date).isBefore(dayjs(a.trans_date)) ? -1 : 1
      },
    },
    {
      title: 'Perusahaan',
      dataIndex: 'company',
      key: 'company',
    },
    {
      title: 'No. Invoice',
      dataIndex: 'desc',
      key: 'desc',
      render: (text: any, record: any) => (
        <a
          href={`/sudah-validasi/${record.desc}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            e.stopPropagation()
            handleRefNumberClick(record.desc)
          }}
        >
          {text}
        </a>
      ),
    },

    {
      title: 'Qty Trans',
      dataIndex: 'qty_movement',
      key: 'qty_movement',
      render: (text: string) => {
        return parseFloat(text).toFixed(0)
      },
    },
    {
      title: 'Qty',
      dataIndex: 'qty',
      key: 'qty',
      render: (text: string) => {
        return parseFloat(text).toFixed(0)
      },
    },

    {
      title: 'Memo',
      dataIndex: 'memo',
      key: 'memo',
    },
  ]

  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>HISTORY STOK OUTLET</Title>
      <Space size="large" style={{ marginBottom: 24 }}>
        <Select
          showSearch
          placeholder="Barang"
          style={{ width: '420px' }}
          optionFilterProp="children"
          filterOption={(input: any, option: any) => {
            const children = option?.children?.toString()
            return children
              ? children.toLowerCase().includes(input.toLowerCase())
              : false
          }}
          onChange={handleProductChange}
        >
          {barangs?.map((barang: any) => (
            <Select.Option key={barang.id} value={barang.id}>
              {barang.name}
            </Select.Option>
          ))}
        </Select>
        <Select
          style={{ width: 200 }}
          placeholder="Pilih Warehouse ID"
          onChange={(value) => setWarehouseId(value)}
          value={warehouseId}
        >
          {gudangdb?.map((warehouse: any) => (
            <Select.Option key={warehouse.id} value={warehouse.id}>
              {warehouse.name}
            </Select.Option>
          ))}
        </Select>
        <RangePicker
          format="YYYY-MM-DD"
          onChange={handleDateRangeChange}
          value={dateRange}
        />
        <Button type="primary" onClick={handleSearch}>
          Cari
        </Button>
      </Space>
      {loading ? (
        <Spin tip="Memuat data..." />
      ) : (
        <Table
          columns={columns as any}
          dataSource={data}
          rowKey="id"
          pagination={{
            pageSize,
            onChange: (page) => setCurrentPage(page),
          }}
        />
      )}
    </div>
  )
}

export default InventoryStockMovementPage

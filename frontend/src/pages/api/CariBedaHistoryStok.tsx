import React, { useState, useEffect, useMemo } from 'react'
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
import { useReturTransaksi } from './UseReturTransaksi'
import { useStockAdjustments } from './StockAdjustmentResponse'

const { RangePicker } = DatePicker
const { Title } = Typography

const CariBedaHistoryStok: React.FC = () => {
 
  const [warehouseId, setWarehouseId] = useState<any | undefined>()
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null]>([null, null])
  const [triggerSearch, setTriggerSearch] = useState(false)

  const dateFrom = dateRange[0]?.format('YYYY-MM-DD')
  const dateTo = dateRange[1]?.format('YYYY-MM-DD')
  const [productId, setProductId] = useState<any | undefined>()

  const [selectedProductName, setSelectedProductName] = useState<string>('');
  console.log({selectedProductName})

    const { data: gudangdb } = useGetWarehousesQuery()
    const { data: barangs } = useCachedBarangsQuery()
    


    const handleProductChange = (value: string) => {
        const selected = barangs?.find((barang: any) => barang.id === value);
        if (selected) {
          setSelectedProductName(selected.name);
          setProductId(selected.id);
        }
      };
      
    const handleDateRangeChange = (dates: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null, dateStrings: [string, string]) => {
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
        const today = dayjs()
        setDateRange([today, today])
      }
    }, [dateRange])

    const [currentPage, setCurrentPage] = useState(1)
    const pageSize = 100 // atau sesuai setting kamu
    
    const { transactions, loading } = useProductTransactions(
      productId,
      warehouseId,
      dateFrom,
      dateTo
    )
   

      const { transferPO } = useTransferGudangPo(
        productId,
        dateFrom,
        dateTo
      )    
      const filteredTransferPO = warehouseId
      ? transferPO.filter(
          (item) =>
            item.to_warehouse_id === warehouseId || item.from_warehouse_id === warehouseId 
        )
      : []

      const { datareturn } = useReturTransaksi(
        warehouseId,
        dateFrom,
        dateTo
      ) 

    const filterReturIdbarang = selectedProductName
  ? datareturn
      .filter((item) =>
        item.products.some((product) => product.name === selectedProductName)
      )
      .map((item) => {
        const matchedProduct = item.products.find(
          (product) => product.name === selectedProductName
        )

        return {
          ...item,
          qty: matchedProduct?.qty ?? 0,
        }
      })
  : []
  const { adjustments } = useStockAdjustments(
    warehouseId,
    dateFrom,
    dateTo
  )
  const filterAdjustmentIdbarang = selectedProductName
  ? datareturn
      .filter((item) =>
        item.products.some((product) => product.name === selectedProductName)
      )
      .map((item) => {
        const matchedProduct = item.products.find(
          (product) => product.name === selectedProductName
        )

        return {
          ...item,
          qty: matchedProduct?.qty ?? 0,
        }
      })
  : []
console.log({adjustments})

      const mergedData = [...transactions, ...filteredTransferPO, ...filterReturIdbarang, ...adjustments]
      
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
        
       },
       
    {
      title: 'Deskripsi (Memo)',
      dataIndex: 'ref_number',
      key: 'ref_number',
    },
    {
        title: 'qty',
        dataIndex: 'qty',
        key: 'qty',
      },
 
   
  ]

  return (
    <div>
      <Title level={3}>Perbandingan Stok Movement & Transaksi</Title>
          <Space size="large" style={{ marginBottom: 24 }}>
             <Select
               showSearch
               placeholder="Barang"
               style={{ width: '420px' }}
               optionFilterProp="children"
               filterOption={(input: any, option: any) => {
                 const children = option?.children?.toString()
                 return children ? children.toLowerCase().includes(input.toLowerCase()) : false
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
        <Spin />
      ) : (
<Table
//   rowKey={(record, index) => record.memo + '-' + index}
  columns={columns}
  dataSource={mergedData}
  pagination={{
    pageSize,
    onChange: (page) => setCurrentPage(page),
  }}
/>



      )}
    </div>
  )
}

export default CariBedaHistoryStok

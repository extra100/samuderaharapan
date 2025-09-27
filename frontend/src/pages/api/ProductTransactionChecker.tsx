import React, { useState, useMemo } from 'react'
import { Table, Select, DatePicker, Button, Row, Col, Spin } from 'antd'
import dayjs, { Dayjs } from 'dayjs'
import { useGetWarehousesQuery } from '../../hooks/warehouseHooks'
import { useCachedBarangsQuery } from '../../hooks/barangLocalStorageHooks'
import { useProductTransactions } from './WarehouseTransacrion'
import { useInventoryStockMovements } from './UseInventoryStockMovements'
import { useTransferGudangPo } from './useTransferGudangPo'
import { useReturTransaksi } from './UseReturTransaksi'
import { useStockAdjustments } from './StockAdjustmentResponse'

const { RangePicker } = DatePicker

const ProductTransactionChecker = () => {
  const [productId, setProductId] = useState<any | undefined>()
  const [warehouseId, setWarehouseId] = useState<any | undefined>()
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>([
    null,
    null,
  ])
  const [triggerSearch, setTriggerSearch] = useState(false)
  const [selectedProductName, setSelectedProductName] = useState<string>('')

  const dateFrom = dateRange[0]?.format('YYYY-MM-DD')
  const dateTo = dateRange[1]?.format('YYYY-MM-DD')

  const { data: gudangdb } = useGetWarehousesQuery()
  const { data: barangs } = useCachedBarangsQuery()

  const { transactions, loading } = useProductTransactions(
    productId,
    warehouseId,
    dateFrom,
    dateTo
  )

  const { transferPO } = useTransferGudangPo(productId, dateFrom, dateTo)
  const filteredTransferPO = warehouseId
    ? transferPO.filter(
        (item) =>
          item.to_warehouse_id === warehouseId ||
          item.from_warehouse_id === warehouseId
      )
    : []

  const { datareturn } = useReturTransaksi(warehouseId, dateFrom, dateTo)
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

  const { adjustments } = useStockAdjustments(warehouseId, dateFrom, dateTo)

  // const mergedData = [...transactions, ...filteredTransferPO, ...filterReturIdbarang, ...adjustments]
  const mergedData = [
    ...transactions,
    ...filteredTransferPO,
    ...filterReturIdbarang,
    ...adjustments,
  ].filter((trx: any) => {
    const trxMemo = trx.ref_number?.toLowerCase?.().trim?.()
    const isSaEx = trxMemo?.startsWith('sa/')
    const isReversal = trxMemo?.startsWith('sa/reversal/')
    return !isSaEx && !isReversal
  })

  console.log({ mergedData })

  const { data: rawStockMovements, loading: loadingStock } =
    useInventoryStockMovements(productId!, warehouseId!, dateFrom, dateTo)

  const stockMovements = useMemo(() => {
    if (!rawStockMovements) return []

    return rawStockMovements.filter((s: any) => {
      const desc = s.desc?.toLowerCase?.().trim?.()
      const isSaEx = desc?.startsWith('sa/')
      const isReversal = desc?.startsWith('sa/reversal/')
      return !isSaEx && !isReversal
    })
  }, [rawStockMovements])
  console.log({ stockMovements })

  //   const filteredTransactions = useMemo(() => {
  //     if (!mergedData || !stockMovements) return []

  //     const stockDescs = new Set(
  //       stockMovements.map((s: any) => s.desc?.toLowerCase?.().trim?.())
  //     )

  //     return mergedData.filter((trx: any) => {
  //       const trxMemo = trx.ref_number?.toLowerCase?.().trim?.()
  //       return trxMemo && !stockDescs.has(trxMemo)
  //     })
  //   }, [mergedData, stockMovements])
  const filteredTransactions = useMemo(() => {
    if (!mergedData || !stockMovements) return []

    const stockDescs = new Set(
      stockMovements.map((s: any) => s.desc?.toLowerCase?.().trim?.())
    )

    return mergedData.filter((trx: any) => {
      const trxMemo = trx.ref_number?.toLowerCase?.().trim?.()
      return trxMemo && !stockDescs.has(trxMemo)
    })
  }, [mergedData, stockMovements])

  console.log({ filteredTransactions })

  const handleSearch = () => {
    setTriggerSearch(!triggerSearch)
  }

  const columns = [
    {
      title: 'ID Transaksi',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: 'Memo',
      dataIndex: 'memo',
      key: 'memo',
    },
    {
      title: 'ref',
      dataIndex: 'ref_number',
      key: 'ref_number',
    },
    {
      title: 'Nama Barang',
      dataIndex: 'nama',
      key: 'nama',
    },

    {
      title: 'Tanggal',
      dataIndex: 'trans_date',
      key: 'trans_date',
    },
  ]

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Select
            showSearch
            style={{ width: '100%' }}
            placeholder="Pilih Produk"
            value={selectedProductName}
            onChange={(value, option) => {
              setSelectedProductName(value)
              // setProductId(option?.data?.id) // simpan id asli juganpm r
            }}
            options={barangs?.map((barang: any) => ({
              value: barang.name, // untuk user
              label: barang.name,
              data: { id: barang.id }, // simpan id di dalam data
            }))}
            filterOption={(input, option) =>
              (option?.label as string)
                .toLowerCase()
                .includes(input.toLowerCase())
            }
          />
        </Col>
        <Col span={6}>
          <Select
            showSearch
            style={{ width: '100%' }}
            placeholder="Pilih Gudang"
            value={warehouseId}
            onChange={setWarehouseId}
            options={gudangdb?.map((gudang: any) => ({
              value: gudang.id,
              label: gudang.name,
            }))}
            filterOption={(input, option) =>
              (option?.label as string)
                .toLowerCase()
                .includes(input.toLowerCase())
            }
          />
        </Col>
        <Col span={8}>
          <RangePicker
            style={{ width: '100%' }}
            value={dateRange}
            onChange={(dates) => setDateRange(dates as [Dayjs, Dayjs])}
          />
        </Col>
        <Col span={4}>
          <Button type="primary" onClick={handleSearch} block>
            Cari
          </Button>
        </Col>
      </Row>

      {loadingStock ? (
        <Spin tip="Loading..." />
      ) : (
        <Table
          rowKey="_id"
          columns={columns}
          dataSource={filteredTransactions}
          pagination={{ pageSize: 100 }}
        />
      )}
    </div>
  )
}

export default ProductTransactionChecker

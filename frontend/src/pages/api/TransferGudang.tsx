import React, { useContext, useEffect, useMemo, useState } from 'react'
import {
  Button,
  Card,
  DatePicker,
  Form,
  Input,
  Select,
  Table,
  message,
  Tooltip,
} from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useIdNamaBarang } from './NamaBarang'
import { useIdWarehouse } from './namaWarehouse'
import { useProductStocks } from './Po'
import UserContext from '../../contexts/UserContext'
import { useAddWarehouseTransferMutation } from '../../hooks/pindahHooks'
import { v4 as uuidv4 } from 'uuid'
import moment from 'moment'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useIdProduct } from './SingleProduct'
import { useGetProductsQuery } from '../../hooks/productHooks'
import { saveMutation } from './apiMutasi'
import SingleDate from '../SingleDate'
import { useGetoutletsQuery } from '../../hooks/outletHooks'
import type { Dayjs } from 'dayjs'

const { Option } = Select

const ProductStocksPage: React.FC = () => {
  const [productIdInput, setProductIdInput] = useState<string>('')
  const { error, success, saveInvoiceMutasi } = saveMutation()
  const { state } = useLocation()
  const {
    selectedBarangIds,
    selectedDate,
    selectedWarehouseId,
    markedProductIds,
  } = state || {}

  const { idProduct } = useIdProduct(productIdInput)
  const navigate = useNavigate()

  const userContext = useContext(UserContext)
  const { user } = userContext || {}

  const generateShortInvoiceId = (idOutlet: string): string => {
    const uuid = uuidv4()
    const timestamp = Date.now()
    const last4OfUUID = uuid.substr(uuid.length - 4)
    const shortNumber = parseInt(last4OfUUID, 16) % 10000

    return `IPO-${idOutlet}-${timestamp}-${String(shortNumber).padStart(
      5,
      '0'
    )}`
  }
  const [refNumber, setRefNumber] = useState<string>('')

  useEffect(() => {
    if (user) {
      setWarehouseDariId(user.id_outlet)

      const newRefNumber = generateShortInvoiceId(user.id_outlet)
      setRefNumber(newRefNumber)
    }
  }, [user])
  const { data: gudangs } = useGetoutletsQuery()

  const [warehouseDariId, setWarehouseDariId] = useState<string>('')

  // const [warehouseTujuanId, setWarehouseTujuanId] = useState<any>('')
  const [warehouseTujuanId, setWarehouseTujuanId] = useState<any>(
    selectedWarehouseId || ''
  )

  const [dataSource, setDataSource] = useState<any[]>([])
  const { idWarehouse } = useIdWarehouse()

  const [warehouseName, setWarehouseName] = useState<string>('')

  useEffect(() => {
    if (gudangs && warehouseTujuanId) {
      const warehouse = gudangs.find(
        (transfer: any) => transfer.id_outlet === String(warehouseTujuanId)
      )
      setWarehouseName(warehouse?.nama_outlet || '')
    }
  }, [gudangs, warehouseTujuanId])
  const getWarehouseNameById = (id: any) => {
    const warehouse = idWarehouse.find((w) => w.id === id)
    return warehouse ? warehouse.name : 'Unknown Warehouse'
  }

  const { data: idaDataBarang } = useGetProductsQuery()

  const markedSkus = useMemo(() => {
    if (!idaDataBarang) return []
    return markedProductIds
      .map((id: any) => {
        const found = idaDataBarang.find(
          (product: any) => String(product.id) === String(id)
        )
        return found?.code || null
      })
      .filter((code: any) => code !== null)
  }, [idaDataBarang, markedProductIds])
  console.log({ markedSkus })

  const combinedWarehouseIds = `${warehouseDariId},${warehouseTujuanId}`

  const productIds = useMemo(
    () =>
      dataSource
        .map((row) => row.id)
        .filter(Boolean)
        .join(','),
    [dataSource]
  )

  const warehouseIds = useMemo(
    () => combinedWarehouseIds,
    [combinedWarehouseIds]
  )

  const { stocks, loading } = useProductStocks(productIds, warehouseIds)

  const { mutate: addWarehouseTransfer } = useAddWarehouseTransferMutation()

  useEffect(() => {
    if (user) {
      setWarehouseDariId(user.id_outlet)
    }
  }, [user])

  //UNIT
  const [unitName, setUnitName] = useState<string>('')
  const [sku, setSku] = useState<string>('')

  const handleWarehouseDariChange = (value: any) => {
    setWarehouseDariId(value)
  }

  const handleWarehouseTujuanChange = (value: any) => {
    setWarehouseTujuanId(value)
  }
  const [isSaveDisabled, setIsSaveDisabled] = useState<boolean>(false)

  const handleTransferQtyChange = (value: number, key: number) => {
    setDataSource((prevDataSource) =>
      prevDataSource.map((row) =>
        row.key === key ? { ...row, transferQty: value } : row
      )
    )
  }
  useEffect(() => {
    if (markedProductIds?.length > 0 && idaDataBarang!.length > 0) {
      const rowsFromMarked = markedProductIds.map((id: any, index: any) => {
        const product = idaDataBarang?.find((p) => String(p.id) === String(id))
        return {
          key: `marked-${index}`,
          id: product?.id || '',
          name: product?.name || '',
          code: product?.code || '',
          transferQty: 0,
        }
      })

      setDataSource(rowsFromMarked)
    }
  }, [markedProductIds, idaDataBarang])

  const handleProductChange = (id: any, key: any) => {
    const selectedProduct = idaDataBarang?.find((product) => product.id === id)
    if (selectedProduct) {
      const productName = selectedProduct.name
      const unitName = selectedProduct.unit?.name || 'N/A'
      const productSku = selectedProduct.code || 'N/A'
      setUnitName(unitName)
      setSku(productSku)

      setDataSource((prevDataSource) =>
        prevDataSource.map((row) =>
          row.key === key
            ? {
                ...row,
                id: id || '',
                name: productName,
                unit: unitName,
                sku: productSku,
              }
            : row
        )
      )
    }
  }
  const addRow = () => {
    setDataSource([
      ...dataSource,
      {
        key: dataSource.length,
        id: '',
        stok_terkini: '',
        transferQty: 0,
      },
    ])
  }

  const removeRow = (key: number) => {
    setDataSource(dataSource.filter((row) => row.key !== key))
  }
  const [qtyDari, setQtyDari] = useState<number | null>(null)

  const [qtyTujuan, setQtyTujuan] = useState<number | null>(null)
  const [title, setTitle] = useState('PENGAJUAN PO . . . ')

  useEffect(() => {
    if (String(warehouseTujuanId) === '2') {
      setTitle(`PENGAJUAN PO GUDANG KE ${warehouseName}`)
    } else {
      setTitle(`PENGAJUAN PO OUTLET KE ${warehouseName}`)
    }
  }, [warehouseTujuanId, warehouseName])

  const isSaveDisabledED = dataSource.some((row) => !row.id || row.id === '')

  const columns = [
    {
      title: 'Barang',
      dataIndex: 'id',
      key: 'id',
      render: (id: any, record: any) => (
        <Select
          showSearch
          placeholder="Barang"
          style={{ width: '320px' }}
          optionFilterProp="children"
          filterOption={(input, option) =>
            option?.children?.toString()
              ? option.children
                  .toString()
                  .toLowerCase()
                  .includes(input.toLowerCase())
              : false
          }
          onChange={(value) => {
            const isDuplicate = dataSource.some((row) => row.id === value)

            if (isDuplicate) {
              message.warning('BARANG INI SUDAH DIPILIH!')
              return // Jangan lanjutkan jika ID sama
            }

            handleProductChange(value, record.key)
          }}
          value={id}
        >
          {idaDataBarang?.map((product) => (
            <Option key={product.id} value={product.id}>
              {product.name} - {product.code}
            </Option>
          ))}
        </Select>
      ),
    },

    {
      title: 'Name Outlet',
      dataIndex: 'stok_terkini',
      key: 'stok_terkini',
      render: (_: any, record: any) => {
        return (
          <>
            <div>
              <span>{user?.name}</span>
            </div>
            <div>
              <span>{getWarehouseNameById(warehouseTujuanId)}</span>
            </div>
          </>
        )
      },
    },
    //    {
    //   title: 'Stok Awal',
    //   dataIndex: 'stok_terkini',
    //   key: 'stok_terkini',
    //   render: (_: any, record: any) => {
    //     const productStock = stocks.find(
    //       (stock: any) => String(stock.id) === String(record.id)
    //     )

    //     const qtyDariValue = productStock?.stocks?.[warehouseDariId]?.qty || 0
    //     const qtyTujuanValue = productStock?.stocks?.[warehouseTujuanId]?.qty || 0
    //     console.log({qtyDariValue})
    //     console.log({qtyTujuanValue})

    //     return (
    //       <div>
    //         <div><strong>Dari:</strong> {qtyDariValue}</div>
    //         <div><strong>Tujuan:</strong> {qtyTujuanValue}</div>
    //       </div>
    //     )
    //   }
    // },
    {
      title: 'Stok Awal',
      dataIndex: 'stok_terkini',
      key: 'stok_terkini',
      render: (_: any, record: any) => {
        if (loading) return 'Memuat...'

        const productStock = stocks.find(
          (stock: any) => String(stock.id) === String(record.id)
        )

        const qtyDariValue = productStock?.stocks?.[warehouseDariId]?.qty || 0
        const qtyTujuanValue =
          productStock?.stocks?.[warehouseTujuanId]?.qty || 0

        return (
          <div>
            <div>
              <strong>Dari:</strong> {qtyDariValue}
            </div>
            <div>
              <strong>Tujuan:</strong> {qtyTujuanValue}
            </div>
          </div>
        )
      },
    },

    {
      title: 'Qty',
      dataIndex: 'transferQty',
      key: 'transferQty',
      render: (_: any, record: any) => (
        <Input
          type="number"
          value={record.transferQty}
          onChange={(e) =>
            handleTransferQtyChange(Number(e.target.value), record.key)
          }
        />
      ),
    },
    {
      title: 'Stok Terkini',
      dataIndex: 'qtySetelahnya',
      key: 'qtySetelahnya',
      render: (_: any, record: any) => {
        const productStock = stocks.find(
          (stock) => String(stock.id) === String(record.id)
        )
        const qtyDaris = productStock?.stocks?.[warehouseDariId]?.qty || 0
        const qtyTujuans = productStock?.stocks?.[warehouseTujuanId]?.qty || 0

        const qtyDariAfter = qtyDaris + (record.transferQty || 0)
        const qtyTujuanAfter = qtyTujuans - (record.transferQty || 0)

        return (
          <>
            <div>
              <span>{qtyDariAfter >= 0 ? qtyDariAfter : 0}</span>
            </div>
            <div>
              <span>{qtyTujuanAfter}</span>
            </div>
          </>
        )
      },
    },
    {
      title: '',
      key: 'action',
      render: (_: any, record: any) => (
        <Button danger onClick={() => removeRow(record.key)}>
          &times;
        </Button>
      ),
    },
  ]

  const onFinish = async (values: any) => {
    const transferData = {
      from_warehouse_id: warehouseDariId,
      to_warehouse_id: warehouseTujuanId,
      eksekusi: '1',
      trans_date: selectedDates,
      id: 111,
      ref_number: refNumber,
      code: 1,
      memo: null,
      items: dataSource.map((row, index) => ({
        product_id: row.id || '',
        finance_account_id: row.id || '',
        product_name: row.name,
        qty: 0,
        qty_minta: row.transferQty,
        before_qty_dari: qtyDari,
        before_qty_tujuan: qtyTujuan,
        unit_name: row.unit, // Ambil dari row.unit
        code: 1,
        id: 222,
        sku:
          row.sku ||
          markedSkus.find(
            (sku: any, i: any) => String(markedProductIds[i]) === String(row.id)
          ) ||
          '',
      })),
    }

    try {
      await addWarehouseTransfer(transferData as any)
      message.success('Data transfer berhasil disimpan!')
      navigate(`/transfer-detail/${refNumber}`)
    } catch (error) {
      message.error('Terjadi kesalahan saat menyimpan data transfer')
      console.error('Error:', error)
    }
  }

  const [selectedDates, setSelectedDates] = useState<string>()

  const handleDateChange = (date: Dayjs | null) => {
    if (date) {
      setSelectedDates(date.format('YYYY-MM-DD'))
    }
  }

  return (
    <div style={{ maxWidth: '100%', margin: '20px auto' }}>
      <Card
        title={
          <span style={{ color: '#AF8700', fontSize: '20px' }}> {title}</span>
        }
        style={{ boxShadow: '0px 0px 10px rgba(4, 49, 343, 324.1)' }}
      >
        <Form layout="vertical" onFinish={onFinish}>
          <div className="row">
            <div className="col-md-6">
              <Form.Item
                label="Dari"
                rules={[{ required: true }]}
                initialValue={user?.id_outlet}
              >
                <Select
                  placeholder="Pilih Outlet"
                  onChange={handleWarehouseDariChange}
                  value={warehouseDariId}
                  disabled={!user?.isAdmin}
                  showSearch
                  filterOption={(input, option) =>
                    option?.children?.toString()
                      ? option.children
                          .toString()
                          .toLowerCase()
                          .includes(input.toLowerCase())
                      : false
                  }
                >
                  {idWarehouse?.map((warehouse) => (
                    <Option key={warehouse.id} value={warehouse.id}>
                      {warehouse.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </div>

            <div className="col-md-6">
              <label className="ant-form-item-label">TUJUAN</label>
              <Select
                placeholder="Pilih Outlet"
                onChange={handleWarehouseTujuanChange}
                value={warehouseTujuanId}
                showSearch
                style={{ width: '100%' }}
                filterOption={(input, option) =>
                  option?.children?.toString()
                    ? option.children
                        .toString()
                        .toLowerCase()
                        .includes(input.toLowerCase())
                    : false
                }
              >
                {idWarehouse?.map((warehouse) => (
                  <Option key={warehouse.id} value={warehouse.id}>
                    {warehouse.name}
                  </Option>
                ))}
              </Select>
            </div>
          </div>
          <div className="row">
            <div className="col-md-6">
              <Form>
                <Form.Item>
                  <SingleDate
                    onChange={(dates) => {
                      setSelectedDates(dates as any)
                    }}
                    onSave={handleDateChange}
                  />
                </Form.Item>
              </Form>
            </div>
            <div className="col-md-6">
              <Form.Item label="Nomor">
                <Input value={refNumber} readOnly />
              </Form.Item>
            </div>
          </div>
          <Form.Item name="referensi" label="Pesan" hidden>
            <Input placeholder="Pesan" />
          </Form.Item>
          <Table
            columns={columns}
            dataSource={dataSource}
            pagination={false}
            footer={() => (
              <Button
                style={{
                  marginBottom: '3px',
                  backgroundColor: '#ffffff',
                  borderColor: '#AF8700',
                  color: '#AF8700',
                  width: '300px',
                }}
                type="dashed"
                onClick={addRow}
                icon={<PlusOutlined />}
              >
                Tambah Baris
              </Button>
            )}
          />
          <br />

          <Form.Item>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Form.Item>
                <Tooltip
                  title={isSaveDisabledED ? 'MOHON BARANG DIPERIKSA' : ''}
                  overlayInnerStyle={{
                    color: 'red',
                    backgroundColor: 'transparent',
                    border: 'none',
                    boxShadow: 'none',
                  }}
                >
                  <Button
                    type="dashed"
                    htmlType="submit"
                    style={{
                      marginBottom: '16px',
                      backgroundColor: '#ffffff',
                      borderColor: '#AF8700',
                      color: '#AF8700',
                      width: '300px',
                    }}
                    disabled={isSaveDisabledED}
                  >
                    SIMPAN PENGAJUAN PEMESANAN
                  </Button>
                </Tooltip>
              </Form.Item>
            </div>
          </Form.Item>
          <div
            style={{
              marginBottom: 24,
              padding: 16,
              background: '#f0f2f5',
              borderRadius: 8,
            }}
          >
            <h3>📦 Hasil useProductStocks</h3>

            <div>
              <strong>Loading Status:</strong>{' '}
              {loading ? 'Sedang Memuat...' : 'Selesai'}
            </div>
            <div>
              <strong>Product IDs:</strong> {productIds}
            </div>
            <div>
              <strong>Warehouse IDs:</strong> {warehouseIds}
            </div>

            {!loading && (
              <div style={{ marginTop: 16 }}>
                {stocks.length === 0 ? (
                  <div>Tidak ada data stok.</div>
                ) : (
                  stocks.map((stock) => {
                    const dariQty = stock.stocks?.[warehouseDariId]?.qty ?? '–'
                    const tujuanQty =
                      stock.stocks?.[warehouseTujuanId]?.qty ?? '–'
                    // const productName = stock.nama_barang || 'Tanpa Nama Produk'

                    return (
                      <div
                        key={stock.id}
                        style={{
                          marginBottom: 12,
                          padding: 12,
                          border: '1px solid #ddd',
                          borderRadius: 4,
                          background: '#fff',
                        }}
                      >
                        <div>
                          <strong>Produk ID:</strong> {stock.id}
                        </div>
                        {/* <div><strong>Nama Produk:</strong> {productName}</div> */}
                        <div>
                          <strong>Dari ({warehouseDariId}):</strong> {dariQty}
                        </div>
                        <div>
                          <strong>Tujuan ({warehouseTujuanId}):</strong>{' '}
                          {tujuanQty}
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            )}
          </div>
        </Form>
      </Card>
    </div>
  )
}

export default ProductStocksPage

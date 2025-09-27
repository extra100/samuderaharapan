import React, { useContext, useState, useMemo } from 'react'
import { Button, Input, Table, Tooltip, Space, Col, Select } from 'antd'
import { useGetWarehouseTransferSupplierByWarehouseId } from '../../hooks/pindahSuppliersHooks'
import { useIdWarehouse } from './namaWarehouse'
import { useNavigate } from 'react-router-dom'
import UserContext from '../../contexts/UserContext'
import { useGetSupplier } from '../../hooks/SupplierHooks'

const ListSudahDivalidasiMarketing: React.FC = () => {
  const userContext = useContext(UserContext)
  const { user } = userContext || {}
  let idOutletLoggedIn = 0
  if (user) {
    idOutletLoggedIn = Number(user.id_outlet)
  }
  const { data: dataSupplier } = useGetSupplier()
  console.log({ dataSupplier })
  const { data: transfers } =
    useGetWarehouseTransferSupplierByWarehouseId(idOutletLoggedIn)
  console.log({ transfers })
  const { idWarehouse } = useIdWarehouse()
  const navigate = useNavigate()

  const warehouseMap = React.useMemo(() => {
    const map: Record<number, string> = {}
    idWarehouse.forEach((warehouse) => {
      map[warehouse.id] = warehouse.name
    })
    return map
  }, [idWarehouse])

  const warehouseMapSupplier = React.useMemo(() => {
    const map: Record<number, string> = {}
    dataSupplier?.forEach((warehouse) => {
      map[warehouse.id] = warehouse.name
    })
    return map
  }, [dataSupplier])

  const [searchTerm, setSearchTerm] = useState('')

  const [searchRef, setSearchRef] = useState('')
  // const [searchSupplier, setSearchSupplier] = useState<any | undefined>()
  // console.log({ searchSupplier })
  const [searchSupplier, setSearchSupplier] = useState<number[] | undefined>()

  const [searchNamaBarang, setSearchNamaBarang] = useState<any | undefined>()
  const handleSelectChange = (value: string) => {
    setSearchNamaBarang(value)
  }
  const itemNames = useMemo(() => {
    if (!transfers || transfers.length === 0) {
      return []
    }
    const allNames = transfers.flatMap((transaction) =>
      transaction.items.map((item) => item.product_name)
    )
    return [...new Set(allNames)]
  }, [transfers])

  const supplierId = useMemo(() => {
    if (!transfers || transfers.length === 0) {
      return []
    }
    const allSupplier = transfers.flatMap((transaction) =>
      dataSupplier?.map((item) => item.id)
    )
    return [...new Set(allSupplier)]
  }, [transfers])
  console.log({ supplierId })
  const filteredData = transfers

    ?.filter((transaction) => {
      if (searchRef) {
        const lowerSearchRef = searchRef.toLowerCase()
        return transaction.ref_number?.toLowerCase().includes(lowerSearchRef)
      }
      return true
    })
    ?.filter((supplier) => {
      if (searchSupplier && searchSupplier.length > 0) {
        return searchSupplier.includes(supplier.to_warehouse_id)
      }
      return true
    })

    ?.filter((transaction) => {
      if (searchNamaBarang) {
        const lowerSearchRef = searchNamaBarang.toLowerCase()
        return transaction.items.some((item) =>
          item.product_name?.toLowerCase().includes(lowerSearchRef)
        )
      }
      return true
    })

  const [activeButton, setActiveButton] = useState('')
  const handleButtonClick = (value: any) => {
    setActiveButton(value)

    if (value === '1') {
      navigate('/listsiapvalidasi')
    } else if (value === '2') {
      navigate('/listsudahdivalidasikeluarbymarketing')
    } else if (value === '3') {
    }
  }

  const handleRowClick = (record: any) => {
    navigate(`/navigatepokesupplierkepembelian`, {
      state: { transfer: record },
    })
  }
  const columns = [
    {
      title: 'No',
      key: 'no',
      render: (_: any, record: any, index: number) => (
        <Tooltip
          title={
            <table
              style={{
                width: '350px',
                borderCollapse: 'collapse',
                backgroundColor: '#f8f9fa',
              }}
            >
              <thead>
                <tr
                  style={{
                    backgroundColor: '#f1f1f1',
                    borderBottom: '1px solid #e0e0e0',
                  }}
                >
                  <th
                    style={{
                      textAlign: 'left',
                      padding: '8px',
                      fontWeight: 'bold',
                      color: '#595959',
                    }}
                  >
                    Items
                  </th>
                  <th
                    style={{
                      textAlign: 'left',
                      padding: '8px',
                      fontWeight: 'bold',
                      color: '#595959',
                    }}
                  >
                    Qty
                  </th>
                </tr>
              </thead>
              <tbody>
                {record.items.map((item: any) => (
                  <tr key={item._id}>
                    <td style={{ padding: '8px', color: '#595959' }}>
                      {item.product_name}
                    </td>
                    <td style={{ padding: '8px', color: '#595959' }}>
                      {item.qty} {item.unit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          }
        >
          <span>{index + 1}</span>
        </Tooltip>
      ),
      width: 50,
    },

    {
      title: 'Dari',
      dataIndex: 'from_warehouse_id',
      key: 'from_warehouse_id',
      render: (id: number) => warehouseMap[id] || id,
    },
    {
      title: 'Tujuan',
      dataIndex: 'to_warehouse_id',
      key: 'to_warehouse_id',
      render: (id: number) => warehouseMapSupplier[id] || id,
    },
    {
      title: 'INV',
      dataIndex: 'ref_number',
      key: 'ref_number',
    },
    {
      title: 'Ket',
      dataIndex: 'memo',
      key: 'memo',
    },
    {
      title: 'Tanggal',
      dataIndex: 'trans_date',
      key: 'trans_date',
    },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, record: any) => (
        <Space>
          <Button
            type="primary"
            onClick={() =>
              navigate(`/transfersupplier-detail/${record.ref_number}`)
            }
          >
            Detail
          </Button>
          <Button
            type="primary"
            onClick={() =>
              navigate(`/navigatepokesupplierkepembelian`, {
                state: { transfer: record },
              })
            }
          >
            BA
          </Button>
        </Space>
      ),
    },
    // {
    //   title: 'Action',
    //   key: 'action',
    //   render: (_: any, record: any) => (
    //     <Space>
    //       <Button
    //         type="primary"
    //         onClick={() =>
    //           window.open(
    //             `/transfersupplier-detail/${record.ref_number}`,
    //             '_blank'
    //           )
    //         }
    //       >
    //         Detail
    //       </Button>
    //       <Button
    //         onClick={() =>
    //           window.open(
    //             `/navigatepokesupplierkepembelian?state=${encodeURIComponent(
    //               JSON.stringify(record)
    //             )}`,
    //             '_blank'
    //           )
    //         }
    //       >
    //         BA
    //       </Button>
    //     </Space>
    //   ),
    // },
  ]

  return (
    <>
      <div style={{ width: '800px' }}>
        <div style={{ marginBottom: '16px' }}>
          <Input
            placeholder="Pencarian No"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '300px' }}
          />
        </div>
        <Col>
          <Select
            showSearch
            placeholder="Pilih Nama Barang"
            style={{ width: 300 }}
            allowClear
            onChange={handleSelectChange} // Handler untuk menangani perubahan nilai
            filterOption={(input, option) =>
              (option?.children as any)
                .toLowerCase()
                .includes(input.toLowerCase())
            }
          >
            {itemNames.map((name) => (
              <Select.Option key={name} value={name}>
                {name}
              </Select.Option>
            ))}
          </Select>
        </Col>
        <Col>
          <Select
            mode="multiple" // 👈 penting
            placeholder="Pilih Nama Kontak"
            value={searchSupplier}
            onChange={(value) => setSearchSupplier(value)}
            style={{ width: 300 }}
            allowClear
            showSearch
            optionFilterProp="children"
            filterOption={(input, option) =>
              (option?.children as any)
                .toLowerCase()
                .includes(input.toLowerCase())
            }
          >
            {supplierId?.map((id) => {
              const supplier = dataSupplier?.find(
                (supplier) => supplier.id === id
              )
              return (
                <Select.Option key={id} value={id}>
                  {supplier?.name || 'Nama Tidak Ditemukan'}
                </Select.Option>
              )
            })}
          </Select>
        </Col>
        {/* <Button
          id="btn-filter-1"
          value="1"
          type="default"
          className={activeButton === '1' ? 'btn-default-selected' : ''}
          style={{ borderRadius: '0px' }}
          onClick={() => handleButtonClick('1')}
        >
          <span>Validasi Permintaan</span>
        </Button>
        <Button
          id="btn-filter-2"
          value="2"
          type="default"
          className={activeButton === '2' ? 'btn-default-selected' : ''}
          style={{ borderRadius: '0px' }}
          onClick={() => handleButtonClick('2')}
        >
          <span>Sudah Divalidasi Keluar</span>
        </Button>
        <Button
          id="btn-filter-1"
          value="1"
          type="default"
          className={activeButton === '3' ? 'btn-default-selected' : ''}
          style={{ borderRadius: '0px' }}
          onClick={() => handleButtonClick('3')}
        >
          <span>Sudah Divalidasi Masuk</span>
        </Button>
        <Button
          id="btn-filter-4"
          value="4"
          type="default"
          className={activeButton === '4' ? 'btn-default-selected' : ''}
          style={{ borderRadius: '0px' }}
          onClick={() => handleButtonClick('4')}
        >
          <span>List Permintaan</span>
        </Button>
        {user?.isAdmin && (
          <Button
            id="btn-filter-5"
            value="5"
            type="default"
            className={activeButton === '5' ? 'btn-default-selected' : ''}
            style={{ borderRadius: '0px' }}
            onClick={() => handleButtonClick('5')}
          >
            <span>Khusus Extra</span>
          </Button>
        )} */}

        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey="ref_number"
          pagination={{ pageSize: 10 }}
          // onRow={(record) => ({
          //   onClick: () => handleRowClick(record),
          // })}
        />
      </div>
    </>
  )
}

export default ListSudahDivalidasiMarketing

import React, { useContext, useEffect, useState } from 'react'
import {
  Table,
  DatePicker,
  Row,
  Col,
  Typography,
  Select,
  Modal,
  Button,
} from 'antd'
import moment from 'moment'
import { formatDate } from './FormatDate'

import { useNavigate, useParams } from 'react-router-dom'
const { Title } = Typography
const { Option } = Select
import dayjs from 'dayjs'
import UserContext from '../../contexts/UserContext'
import { useGetWarehousesQuery } from '../../hooks/warehouseHooks'
import { useGetBarangsQuery } from '../../hooks/barangHooks'
import { TakePembayaranBankTrans } from '../TakePembayaranBankTrans'
import {
  updateDenganMemoDariKledoDanaPenjualan,
  useGetFilteredDanaPenjualansQuery,
  useGetDanaPenjualanByIdQuery,
} from '../../hooks/danaPenjualanHooks'
import { TakeTransferDanasFromKledoBasedOnDate } from './TakeTransferDanasFromKledoBasedOnDate'

const SuitExApiTransferDanaWithOwnDbBasedDate: React.FC = () => {
  const navigate = useNavigate()
  const { refNumber } = useParams<{ refNumber: string }>()
  const userContext = useContext(UserContext)
  const { user } = userContext || {}
  let idOutletLoggedIn = ''
  if (user) {
    idOutletLoggedIn = user.id_outlet
  }

  const [transDateFrom, setTransDateFrom] = useState<string | null>(
    dayjs().format('YYYY-MM-DD')
  )
  const [transDateTo, setTransDateTo] = useState<string | null>(
    dayjs().format('YYYY-MM-DD')
  )
  const handleDateFromChange = (date: dayjs.Dayjs | null) => {
    setTransDateFrom(date ? date.format('YYYY-MM-DD') : null)
  }

  const handleDateToChange = (date: dayjs.Dayjs | null) => {
    setTransDateTo(date ? date.format('YYYY-MM-DD') : null)
  }

  const { data: gudangdb } = useGetWarehousesQuery()
  const { data: barangs } = useGetBarangsQuery()
  const [selectedWarehouse, setSelectedWarehouse] = useState<any | null>(
    idOutletLoggedIn
  )
  const handleWarehouseChange = (value: string) => {
    setSelectedWarehouse(value)
  }
  useEffect(() => {
    const initialWarehouse = gudangdb?.find(
      (gudang: any) => gudang.id === idOutletLoggedIn
    )
    if (initialWarehouse) {
      setSelectedWarehouse(initialWarehouse.name)
    }
  }, [gudangdb, idOutletLoggedIn])

  const [isModalVisible, setIsModalVisible] = useState(false)
  const [selectedData, setSelectedData] = useState<any | null>(null)
  const { data: allPesos } = useGetDanaPenjualanByIdQuery(refNumber as string)
  // const idUnique = selectedData?.id || 0
  const [search, setSearch] = useState<any | null>(refNumber)
  console.log({ search })

  const getPosDetail = allPesos?.find(
    (transaction: any) => transaction.ref_number === search
  )
  console.log({ getPosDetail })

  // const idBank = getPosDetail?.witholdings?.[0]?.witholding_account_id

  const nilai = getPosDetail?.ref_number
  console.log({ nilai })

  const transDateTos = getPosDetail?.trans_date
  const transDateFroms = getPosDetail?.trans_date
  const idGudangDinota = getPosDetail?.from_bank_account_id
  const { getInvFromDataTrasnferKledoBasedDate } =
    TakeTransferDanasFromKledoBasedOnDate(
      transDateFroms as any,
      transDateTos as any,
      idGudangDinota as any,
      search as any
    )
  console.log({ getInvFromDataTrasnferKledoBasedDate })
  const [transferId, setTransferId] = useState<number>(0)

  console.log({ transferId })
  useEffect(() => {
    if (
      getInvFromDataTrasnferKledoBasedDate &&
      getInvFromDataTrasnferKledoBasedDate.length > 0
    ) {
      const firstId = getInvFromDataTrasnferKledoBasedDate[0].id
      setTransferId(firstId) // langsung number, nggak perlu toString()
    }
  }, [getInvFromDataTrasnferKledoBasedDate])

  const { data: filterPembiayaan, isLoading: loadingOwnDb } =
    useGetFilteredDanaPenjualansQuery({
      transDateFrom,
      transDateTo,
      selectedWarehouse,
    })

  const handleRowClick = (record: any) => {
    const selectedPeso = getInvFromDataTrasnferKledoBasedDate?.find(
      (transaksi: any) => transaksi.id === record.id
    )

    if (!selectedPeso) {
      console.error('Peso tidak ditemukan!')
      return
    }

    setSelectedData(selectedPeso)
    setIsModalVisible(true)
  }
  //
  // const idUnikKledo = getInvFromDataTrasnferKledoBasedDate?.id

  const updateHanyaId = updateDenganMemoDariKledoDanaPenjualan()

  const memo =
    selectedData?.memo ||
    allPesos?.find((transaction: any) => transaction.id === selectedData?.id)
      ?.memo

  //
  const updateInvoiceId = async () => {
    if (!selectedData) {
      console.error('Tidak ada data yang dipilih untuk diperbarui.')
      return
    }

    try {
      const response = await updateHanyaId.mutateAsync({
        memo,
        id: transferId,
      })

      console.log('Invoice ID dan items berhasil diperbarui:', response)
    } catch (error) {
      console.error('Gagal memperbarui Invoice ID dan items:', error)
    }
  }

  const closeModal = () => {
    setIsModalVisible(false)
    setSelectedData(null)
  }

  const columns = [
    {
      title: 'No',
      key: 'no',
      render: (_: any, __: any, index: number) => index + 1,
    },

    {
      title: 'Inv',
      dataIndex: 'ref_number',
      key: 'ref_number',
      ellipsis: true,
    },
    {
      title: 'Tanggal',
      dataIndex: 'trans_date',
      key: 'trans_date',
      render: (text: string) => formatDate(text),
    },
  ]

  const itemsColumns = [
    {
      title: 'Product',
      dataIndex: 'finance_account_id',
      key: 'product_name',
      ellipsis: true,
      render: (finance_account_id: string) => {
        const barang = barangs?.find(
          (gudang: { id: any; name: any }) => gudang.id === finance_account_id
        )
        return barang ? barang.name : 'Unknown'
      },
    },

    {
      title: 'Qty',
      dataIndex: 'qty',
      key: 'qty',
    },
  ]

  const checkIfRowIsRed = (rowId: string) => {
    const matchingRow = filterPembiayaan?.find(
      (transaksi: any) => transaksi.id === rowId
    )
    return matchingRow ? false : true
  }

  return (
    <div style={{ width: '1400px', margin: '0 auto', padding: '20px' }}>
      <Row gutter={[16, 16]} justify="center">
        <Col span={24}>
          <Title level={4}></Title>
        </Col>
        <Col span={6}>
          <DatePicker
            format="YYYY-MM-DD"
            onChange={handleDateFromChange as any}
            placeholder="Dari Tanggal"
            style={{ width: '100%' }}
            defaultValue={dayjs(transDateFrom, 'YYYY-MM-DD')}
          />
        </Col>
        <Col span={6}>
          <DatePicker
            format="YYYY-MM-DD"
            onChange={handleDateToChange as any}
            placeholder="Sampai Tanggal"
            style={{ width: '100%' }}
            defaultValue={dayjs(transDateTo, 'YYYY-MM-DD')}
          />
        </Col>
        <Col span={6}>
          <Select
            placeholder="Pilih Gudang"
            onChange={handleWarehouseChange}
            value={selectedWarehouse}
            style={{ width: '100%' }}
            showSearch
            optionFilterProp="children"
            filterOption={(input, option) =>
              (option?.children as any)
                .toLowerCase()
                .includes(input.toLowerCase())
            }
            disabled={!user?.isAdmin} // Nonaktifkan Select jika user bukan admin
          >
            {gudangdb &&
              gudangdb.map((gudang: { id: any; name: any }) => (
                <Select.Option key={gudang.id} value={gudang.id}>
                  {gudang.name}
                </Select.Option>
              ))}
          </Select>
        </Col>
      </Row>
      <Table
        dataSource={getInvFromDataTrasnferKledoBasedDate}
        columns={columns}
        rowKey="id"
        // loading={loadingOwnDb}
        pagination={{ pageSize: 100 }}
        style={{ marginTop: '20px' }}
        // rowClassName={(record) => (record.isRed ? 'red-row' : '')}
        onRow={(record) => ({
          onClick: () => handleRowClick(record),
        })}
      />
      <Modal
        title="Detail Data"
        visible={isModalVisible}
        onCancel={closeModal}
        footer={
          <Button
            onClick={() => {
              updateInvoiceId()
              navigate(`/terimatransferdetail/${refNumber}`)
            }}
          >
            Sinkronkan
          </Button>
        }
        width={700}
      >
        {selectedData && (
          <div>
            <p>
              <strong>ID UNIK:</strong> {selectedData.id}
            </p>

            <p>
              <strong>No INV:</strong> {selectedData.ref_number}
            </p>

            {/* <p>
              <text>Warehouse Name:</text>{' '}
              {gudangdb?.find(
                (gudang: { id: any; name: string }) =>
                  gudang.id === selectedData.warehouse_id
              )?.name || 'Unknown'}
            </p> */}

            {/* <p>
              <strong>Pelanggan:</strong> {selectedData.name}
            </p> */}

            <p>
              <strong>Tgl Trans:</strong> {formatDate(selectedData.trans_date)}
            </p>
            <Table
              dataSource={selectedData.items}
              columns={itemsColumns}
              rowKey="id"
              pagination={false}
            />
          </div>
        )}
      </Modal>
    </div>
  )
}

export default SuitExApiTransferDanaWithOwnDbBasedDate

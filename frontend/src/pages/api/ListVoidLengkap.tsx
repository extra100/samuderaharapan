import React, { useState, useEffect, useContext, useMemo } from 'react'
import {
  Button,
  Col,
  DatePicker,
  Input,
  Row,
  Select,
  Table,
  Tag,
  Tooltip,
} from 'antd'

import {
  useGetTransaksisQuery,
  useGetTransactionsByContactQuery,
  useGetVoidTransactionsQuery,
} from '../../hooks/transactionHooks'
import { useGetTransaksisQuerymu } from '../../hooks/transactionHooks'
import { useIdInvoice } from './takeSingleInvoice'
import UserContext from '../../contexts/UserContext'
import { useGetContactsQuery } from '../../hooks/contactHooks'
import { useLocation, useNavigate } from 'react-router-dom'
import { useGetoutletsQuery } from '../../hooks/outletHooks'
import dayjs from 'dayjs'
import { useGetFilteredContactsByOutletQuery } from '../../hooks/contactHooks'
import { useGetTransaksiRetursQuerymuKU } from '../../hooks/returnHooks'

const ListVoidLengkap: React.FC = () => {
  const { data } = useGetTransaksisQuery()
  const location = useLocation()

  const userContext = useContext(UserContext)
  const { user } = userContext || {}
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<any | null>(
    null
  )
  // console.log({selectedWarehouseId})
  const [startDate, setStartDate] = useState<string | null>(null)
  const [endDate, setEndDate] = useState<string | null>(null)
  // console.log({startDate})
  // console.log({endDate})
  //   const {
  //     data: transaksiVoid,
  //     isLoading,
  //     error,
  //   } = useGetTransaksisQuerymu(selectedWarehouseId, startDate, endDate)
  const { data: transaksiVoid } = useGetVoidTransactionsQuery(
    selectedWarehouseId,
    startDate,
    endDate
  )

  const contactIds = transaksiVoid?.map((item) => item.contact_id)
  const itemNames = useMemo(() => {
    if (!transaksiVoid || transaksiVoid.length === 0) {
      return []
    }

    // Flatten all `items` arrays from each transaction and extract `name`
    const allNames = transaksiVoid.flatMap((transaction) =>
      transaction.items.map((item) => item.name)
    )

    // Return unique names
    return [...new Set(allNames)]
  }, [transaksiVoid])
  const pelengganId = useMemo(() => {
    if (!transaksiVoid || transaksiVoid.length === 0) {
      return []
    }
    const allNames = transaksiVoid.flatMap((transaction) =>
      transaction.contacts.map((item) => item.id)
    )
    return [...new Set(allNames)]
  }, [transaksiVoid])
  const { data: contacts } = useGetContactsQuery()
  const { data: gudangs } = useGetoutletsQuery()

  useEffect(() => {
    if (user) {
      setSelectedWarehouseId(Number(user.id_outlet))
    }
  }, [user])
  const [selectedRefNumber, setSelectedRefNumber] = useState<string | null>(
    null
  )
  const { getIdAtInvoice } = useIdInvoice(selectedRefNumber || '')

  const handleRefNumberClick = (ref_number: string) => {
    setSelectedRefNumber(ref_number)
  }

  const [searchText, setSearchText] = useState<string>('')
  const selectedGudangName = selectedWarehouseId
    ? gudangs?.find(
        (contact) => Number(contact.id_outlet) === selectedWarehouseId
      )?.nama_outlet
    : null
  const { data: pelanggan } = useGetFilteredContactsByOutletQuery(
    selectedGudangName as any
  )
  const selectedPelangganName = selectedWarehouseId
    ? contacts?.find((contact) => Number(contact.id) === selectedWarehouseId)
        ?.name
    : null

  const getContactName = (contactId: string): string => {
    const contact = contacts?.find((contact: any) => contact.id === contactId)
    return contact?.name || 'Unknown'
  }
  const getWarehouseName = (warehouse_id: string | number) => {
    const warehouse = gudangs?.find(
      (gudang) => String(gudang.id_outlet) === String(warehouse_id)
    )
    return warehouse ? warehouse.nama_outlet : 'waiting...'
  }

  const { data: dataReturn } = useGetTransaksiRetursQuerymuKU(
    selectedWarehouseId,
    startDate,
    endDate
  )
  console.log({ dataReturn })
  const nilaiRetur = dataReturn?.map((item) => item.amount)
  console.log({ nilaiRetur })

  const [totalReturnItemAmount, setTotalReturnItemAmount] = useState(0)

  useEffect(() => {
    if (dataReturn && Array.isArray(dataReturn)) {
      const total = dataReturn.reduce((sum: number, retur: any) => {
        const itemTotal = retur.items?.reduce((itemSum: number, item: any) => {
          return itemSum + (item.amount || 0)
        }, 0)
        return sum + itemTotal
      }, 0)

      setTotalReturnItemAmount(total)
    }
  }, [dataReturn])

  const formatDateForBackend = (dateString: string) => {
    const [day, month, year] = dateString.split('-')
    return `${year}-${month}-${day}`
  }
  const handleDateChange = (date: any, dateString: string) => {
    const formattedDate = formatDateForBackend(dateString) // Format tanggal
    setStartDate(formattedDate) // Set tanggal yang sudah diformat
    setEndDate(formattedDate) // Set tanggal yang sudah diformat
  }
  const handleDateChangeSampai = (date: any, dateString: string) => {
    const formattedDate = formatDateForBackend(dateString) // Format tanggal

    setEndDate(formattedDate) // Set tanggal yang sudah diformat
  }
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null)
  useEffect(() => {
    setStartDate(dayjs().format('YYYY-MM-DD'))
  }, [])
  useEffect(() => {
    setEndDate(dayjs().format('YYYY-MM-DD'))
  }, [])

  const getStatus = (transaction: any) => {
    const totalDownPayment = transaction.witholdings.reduce(
      (sum: number, witholding: any) => sum + (witholding.down_payment || 0),
      0
    )

    const due = transaction.amount - totalDownPayment

    if (due === 0 || due <= 0) {
      return 'Lunas'
    } else if (totalDownPayment > 0 && due > 0) {
      return 'Dibayar Sebagian'
    } else {
      return 'Belum Dibayar'
    }
  }

  const [searchContact, setSearchContact] = useState<string | undefined>()
  const [searchNamaBarang, setSearchNamaBarang] = useState<any | undefined>()
  const [searchNamaOutlet, setSearchNamaOutlet] = useState<any | undefined>()
  console.log({ searchContact })
  const [searchWarehouse, setSearchWarehouse] = useState<number | undefined>()
  const [searchStatus, setSearchStatus] = useState<string | undefined>()
  const [searchRef, setSearchRef] = useState('')
  const [searchPesan, setSearchPesan] = useState('')
  const { data: transactionsIdContact } = useGetTransactionsByContactQuery(
    searchContact as any
  )
  const handleSelectChange = (value: string) => {
    setSearchNamaBarang(value)
  }

  const [searchJatuhTempo, setSearchJatuhTempo] = useState<string | null>(null)

  const filteredData = transaksiVoid
    ?.filter((transaction) => {
      if (searchStatus) {
        const statusText = getStatus(transaction)
        return statusText.toLowerCase() === searchStatus.toLowerCase()
      }
      return true
    })
    ?.filter((transaction) => {
      return transaction.jalur === 'penjualan'
    })
    ?.filter((transaction) => {
      if (searchRef) {
        const lowerSearchRef = searchRef.toLowerCase()
        return (
          transaction.message?.toLowerCase().includes(lowerSearchRef) ||
          transaction.ref_number?.toLowerCase().includes(lowerSearchRef)
        )
      }
      return true
    })
    ?.filter((contact) => {
      if (searchContact) {
        return contact.contact_id === Number(searchContact)
      }
      return true
    })
    ?.filter((transaction) => {
      if (searchNamaBarang) {
        const lowerSearchRef = searchNamaBarang.toLowerCase()
        return transaction.items.some((item) =>
          item.name?.toLowerCase().includes(lowerSearchRef)
        )
      }
      return true
    })
    .filter((transaction) => {
      if (searchNamaOutlet) {
        return transaction.warehouse_id === Number(searchNamaOutlet)
      }
      return true
    })

    ?.filter((transaction) => {
      if (searchJatuhTempo) {
        const selisihHari = dayjs(transaction.due_date).diff(
          dayjs(transaction.trans_date),
          'day'
        )

        const totalDownPayment = transaction.witholdings.reduce(
          (sum: number, witholding: any) =>
            sum + (witholding.down_payment || 0),
          0
        )

        const due = transaction.amount - totalDownPayment
        const status =
          due === 0 || due <= 0
            ? 'Lunas'
            : due > 0 && totalDownPayment > 0
            ? 'Dibayar Sebagian'
            : 'Belum Dibayar'

        if (status === 'Lunas') {
          return false
        }
        return searchJatuhTempo === '15_hari'
          ? selisihHari === 15
          : selisihHari === 30
      }
      return true
    })

  // ?.sort((a, b) => {
  //   return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  // });

  const [activeButton, setActiveButton] = useState('')
  const navigate = useNavigate()
  const handleButtonClick = (value: any) => {
    setActiveButton(value)

    if (value === '1') {
      navigate('/listvoidlengkap')
    } else if (value === '2') {
      navigate('/listvoid')
    } else if (value === '3') {
      navigate('/listreturn')
    }
  }
  console.log({ filteredData })
  const roundUpIndonesianNumber = (value: number | null): string => {
    if (value === null) return ''
    return new Intl.NumberFormat('id-ID', {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }
  const formatDate = (dateString: any) => {
    const [day, month, year] = dateString.split('-')
    return `${year}-${month}-${day}`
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
                      {item.name}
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
      title: 'No. Invoice',
      dataIndex: 'ref_number',
      key: 'ref_number',
      render: (text: any, record: any) => (
        <a
          href={`/detailkledo/${record.ref_number}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            e.stopPropagation()
            handleRefNumberClick(record.ref_number)
          }}
        >
          {text}
        </a>
      ),
    },

    {
      title: 'Pelanggan',
      dataIndex: 'contact_id',
      key: 'contact_name',
      render: (contactId: string) => getContactName(contactId),
    },

    {
      title: 'Outlet',
      dataIndex: 'warehouse_id',
      key: 'warehouse_name',
      render: (warehouseId: number) => getWarehouseName(warehouseId),
    },

    {
      title: 'Ket',
      dataIndex: 'message',
      key: 'message',
    },
    {
      title: 'Tgl. Trans',
      dataIndex: 'trans_date',
      key: 'trans_date',
      render: (text: any) => formatDate(text),
    },

    {
      title: 'Jatuh Tempo',
      dataIndex: 'due_date',
      key: 'due_date',
      render: (text: any) => formatDate(text),
    },
    {
      title: 'Status',
      key: 'status',
      render: (record: any) => {
        const totalDownPayment = record.witholdings.reduce(
          (sum: number, witholding: any) =>
            sum + (witholding.down_payment || 0),
          0
        )

        const due = record.amount - totalDownPayment
        let color = ''
        let text = ''

        if (due === 0 || due <= 0) {
          color = 'green'
          text = 'Lunas'
        } else if (totalDownPayment > 0 && due > 0) {
          color = 'orange'
          text = 'Dibayar Sebagian'
        } else {
          color = 'red'
          text = 'Belum Dibayar'
        }

        return <Tag color={color}>{text}</Tag>
      },
    },

    {
      title: 'Total',
      dataIndex: 'amount',
      key: 'amount',
      align: 'center',
      render: (amount: number) => (
        <div style={{ textAlign: 'right' }}>
          {amount !== undefined ? roundUpIndonesianNumber(amount) : 'Rp 0'}
        </div>
      ),
    },
    {
      title: 'Terbayar',
      dataIndex: 'witholdings',
      key: 'witholdings',
      align: 'center',
      render: (witholdings: any[]) => {
        const totalDownPayment = witholdings
          .filter((witholding) => witholding.status === 0)
          .reduce((sum, witholding) => sum + (witholding.down_payment || 0), 0)
        const nilaiAkhir = totalDownPayment + totalReturnItemAmount
        return (
          <div style={{ textAlign: 'right' }}>
            {totalDownPayment !== undefined
              ? roundUpIndonesianNumber(totalDownPayment)
              : 'Rp 0'}
          </div>
        )
      },
    },
    {
      title: 'Sisa Tagihan',
      key: 'due',
      align: 'center',
      render: (record: any) => {
        const totalDownPayment = record.witholdings
          .filter((witholding: any) => witholding.status === 0)
          .reduce(
            (sum: number, witholding: any) =>
              sum + (witholding.down_payment || 0),
            0
          )

        const due = record.amount - totalDownPayment

        return (
          <div style={{ textAlign: 'right' }}>
            {roundUpIndonesianNumber(due < 0 ? 0 : due)}
          </div>
        )
      },
    },
  ]

  return (
    <>
      <h1>LIST VOID</h1>

      <Row gutter={16} style={{ marginBottom: 16, marginTop: 16 }}>
        <Col>
          <DatePicker
            placeholder="Dari Tanggal"
            defaultValue={dayjs()} // Tanggal default adalah hari ini
            format="DD-MM-YYYY"
            onChange={(date, dateString) =>
              handleDateChange(date, dateString as any)
            } // Panggil fungsi handleDateChange
          />
        </Col>
        <Col>
          <DatePicker
            placeholder="Sampai Tanggal"
            format="DD-MM-YYYY"
            onChange={(date, dateString) =>
              handleDateChangeSampai(date, dateString as any)
            } // Panggil fungsi handleDateChange
          />
        </Col>
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col>
            <Input
              placeholder="Cari Detail"
              value={searchRef}
              onChange={(e) => setSearchRef(e.target.value)}
              style={{ width: 200 }}
            />
          </Col>
          <Select
            placeholder="Pilih Nama Outlet"
            value={searchNamaOutlet}
            onChange={(value) => setSearchNamaOutlet(value)}
            style={{ width: 200 }}
            allowClear
            showSearch
            disabled={String(user?.id_outlet) !== '2'} // disable kalau bukan outlet 2
            optionFilterProp="children"
            filterOption={(input, option) =>
              (option?.children as any)
                .toLowerCase()
                .includes(input.toLowerCase())
            }
          >
            {gudangs?.map((outlet: any) => (
              <Select.Option key={outlet.id_outlet} value={outlet.id_outlet}>
                {outlet.nama_outlet || 'Nama Tidak Ditemukan'}
              </Select.Option>
            ))}
          </Select>

          <Col>
            <Select
              placeholder="Pilih Nama Kontak"
              value={searchContact}
              onChange={(value) => setSearchContact(value)}
              style={{ width: 200 }}
              allowClear
              showSearch
              optionFilterProp="children"
              filterOption={(input, option) =>
                (option?.children as any)
                  .toLowerCase()
                  .includes(input.toLowerCase())
              }
            >
              {pelengganId?.map((id) => {
                const contact = contacts?.find((contact) => contact.id === id)
                return (
                  <Select.Option key={id} value={id}>
                    {contact?.name || 'Nama Tidak Ditemukan'}
                  </Select.Option>
                )
              })}
            </Select>
          </Col>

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
              placeholder="Pilih Status"
              value={searchStatus}
              onChange={(value) => setSearchStatus(value)}
              style={{ width: 200 }}
              allowClear
            >
              <Select.Option value="Lunas">Lunas</Select.Option>
              <Select.Option value="Dibayar Sebagian">
                Dibayar Sebagian
              </Select.Option>
              <Select.Option value="Belum Dibayar">Belum Dibayar</Select.Option>
            </Select>
          </Col>
        </Row>
        <Col>
          <Select
            placeholder="Filter Jatuh Tempo"
            value={searchJatuhTempo}
            onChange={(value) => setSearchJatuhTempo(value)}
            style={{ width: 200 }}
            allowClear
          >
            {/* <Select.Option value="15_hari">15 Hari</Select.Option> */}
            <Select.Option value="30_hari">30 Hari</Select.Option>
          </Select>
        </Col>
      </Row>

      <Table
        dataSource={filteredData}
        columns={columns as any}
        rowKey="id"
        pagination={{ pageSize: 100 }}
        summary={(pageData) => {
          let totalAmount = 0
          let totalTerbayar = 0
          let totalSisaTagihan = 0

          pageData.forEach(({ amount, witholdings }) => {
            totalAmount += amount
            const totalDownPayment = witholdings
              .filter((witholding: any) => witholding.status === 0)
              .reduce(
                (sum: number, witholding: any) =>
                  sum + (witholding.down_payment || 0),
                0
              )
            totalTerbayar += totalDownPayment
            totalSisaTagihan += amount - totalDownPayment
          })

          return (
            <Table.Summary.Row>
              <Table.Summary.Cell index={7} colSpan={7}>
                <strong>Total</strong>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={6} align="right">
                <strong>{`Rp ${roundUpIndonesianNumber(totalAmount)}`}</strong>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={2} align="right">
                <strong>{`Rp ${roundUpIndonesianNumber(
                  totalTerbayar
                )}`}</strong>
              </Table.Summary.Cell>
              <Table.Summary.Cell index={17} align="right">
                <strong>{`Rp ${roundUpIndonesianNumber(
                  totalSisaTagihan
                )}`}</strong>
              </Table.Summary.Cell>
            </Table.Summary.Row>
          )
        }}
      />
    </>
  )
}

export default ListVoidLengkap

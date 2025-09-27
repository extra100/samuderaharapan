import React, { useState, useEffect, useContext, useMemo } from 'react'
import {
  Badge,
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
} from '../../hooks/transactionHooks'
import { useGetPembiayaansQuerymu } from '../../hooks/pembiayaanHooks'
import { useIdInvoice } from './takeSingleInvoice'
import UserContext from '../../contexts/UserContext'
import { useGetContactsQuery } from '../../hooks/contactHooks'
import { useLocation, useNavigate } from 'react-router-dom'
import { useGetoutletsQuery } from '../../hooks/outletHooks'
import dayjs from 'dayjs'
import { useGetFilteredContactsByOutletQuery } from '../../hooks/contactHooks'
const ListKasBank: React.FC = () => {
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
  const {
    data: transaksi,
    isLoading,
    error,
  } = useGetPembiayaansQuerymu(selectedWarehouseId, startDate, endDate)

  console.log({ transaksi })

  const [totalReturnItemAmount, setTotalReturnItemAmount] = useState(0)

  const itemNames = useMemo(() => {
    if (!transaksi || transaksi.length === 0) {
      return []
    }
    const allNames = transaksi.flatMap((transaction) =>
      transaction.items.map((item) => item.name)
    )

    return [...new Set(allNames)]
  }, [transaksi])
  const pelengganId = useMemo(() => {
    if (!transaksi || transaksi.length === 0) {
      return []
    }
    const allNames = transaksi.flatMap((transaction) =>
      transaction.contacts.map((item) => item.id)
    )
    return [...new Set(allNames)]
  }, [transaksi])
  const { data: contacts } = useGetContactsQuery()
  console.log({ contacts })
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
  //sudah sudah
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
  //   console.log({searchContact})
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

  //   ?.filter((transaction) => {
  //     if (searchStatus) {
  //       const statusText = getStatus(transaction);
  //       return statusText.toLowerCase() === searchStatus.toLowerCase();
  //     }
  //     return true;
  //   })
  //   ?.filter((transaction) => {
  //     return transaction.jalur === 'penjualan' && transaction.reason_id !== 'void';
  //   })
  //   ?.filter((transaction) => {
  //     if (searchRef) {
  //       const lowerSearchRef = searchRef.toLowerCase();
  //       return (
  //         transaction.message?.toLowerCase().includes(lowerSearchRef) ||
  //         transaction.ref_number?.toLowerCase().includes(lowerSearchRef)
  //       );
  //     }
  //     return true;
  //   })
  //   ?.filter((contact) => {
  //     if (searchContact) {
  //       return contact.contact_id === Number(searchContact);
  //     }
  //     return true;
  //   })
  //   ?.filter((transaction) => {
  //     if (searchNamaBarang) {
  //       const lowerSearchRef = searchNamaBarang.toLowerCase();
  //       return transaction.items.some(item =>
  //         item.name?.toLowerCase().includes(lowerSearchRef)
  //       );
  //     }
  //     return true;
  //   })

  //   ?.sort((a, b) => {
  //     return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  //   });
  const [searchJatuhTempo, setSearchJatuhTempo] = useState<string | null>(null)

  //     if (searchStatus) {
  //       const statusText = getStatus(transaction);
  //       return statusText.toLowerCase() === searchStatus.toLowerCase();
  //     }
  //     return true;
  //   })
  //   ?.filter((transaction) => {
  //     return transaction.jalur === 'penjualan' && transaction.reason_id !== 'void';
  //   })
  //   ?.filter((transaction) => {
  //     if (searchRef) {
  //       const lowerSearchRef = searchRef.toLowerCase();
  //       return (
  //         transaction.message?.toLowerCase().includes(lowerSearchRef) ||
  //         transaction.ref_number?.toLowerCase().includes(lowerSearchRef)
  //       );
  //     }
  //     return true;
  //   })
  //   ?.filter((contact) => {
  //     if (searchContact) {
  //       return contact.contact_id === Number(searchContact);
  //     }
  //     return true;
  //   })
  //   ?.filter((transaction) => {
  //     if (searchNamaBarang) {
  //       const lowerSearchRef = searchNamaBarang.toLowerCase();
  //       return transaction.items.some(item =>
  //         item.name?.toLowerCase().includes(lowerSearchRef)
  //       );
  //     }
  //     return true;
  //   })
  //   // ?.filter((transaction) => {
  //   //   if (searchJatuhTempo) {
  //   //     const selisihHari = dayjs(transaction.due_date).diff(dayjs(transaction.trans_date), 'day');
  //   //     return searchJatuhTempo === '15_hari' ? selisihHari === 15 : selisihHari === 30;
  //   //   }
  //   //   return true;
  //   // })

  //   ?.filter((transaction) => {
  //     if (searchJatuhTempo) {
  //       const selisihHari = dayjs(transaction.due_date).diff(dayjs(transaction.trans_date), 'day');

  //       // Hitung jumlah pembayaran yang sudah dilakukan
  //       const totalDownPayment = transaction.witholdings.reduce(
  //         (sum: number, witholding: any) => sum + (witholding.down_payment || 0),
  //         0
  //       );

  //       const due = transaction.amount - totalDownPayment;
  //       const status = due === 0 || due <= 0 ? 'Lunas' : due > 0 && totalDownPayment > 0 ? 'Dibayar Sebagian' : 'Belum Dibayar';

  //       // Jika transaksi lunas, maka tidak ditampilkan
  //       if (status === 'Lunas') {
  //         return false;
  //       }

  //       // Filter berdasarkan jatuh tempo
  //       return searchJatuhTempo === '15_hari' ? selisihHari === 15 : selisihHari === 30;
  //     }
  //     return true;
  //   })

  //   ?.sort((a, b) => {
  //     return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  //   });
  const filteredData = transaksi
    ?.filter((transaction) => {
      if (searchStatus) {
        const statusText = getStatus(transaction)
        return statusText.toLowerCase() === searchStatus.toLowerCase()
      }
      return true
    })
    ?.filter((transaction) => {
      return transaction.jalur === 'biaya' && transaction.reason_id !== 'void'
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

    ?.filter((transaction) => {
      if (searchNamaBarang) {
        const lowerSearchRef = searchNamaBarang.toLowerCase()
        return transaction.items.some((item) =>
          item.name?.toLowerCase().includes(lowerSearchRef)
        )
      }
      return true
    })
    ?.sort(
      (a, b) =>
        new Date(a.trans_date).getTime() - new Date(b.trans_date).getTime()
    ) // dari tanggal terlama ke terbaru

  // const memoTransaksi = useMemo(() => {
  //   return filteredData ?? [];
  // }, [filteredData]);
  const memoTransaksi = useMemo(() => {
    return filteredData?.map((item) => item.memo) ?? []
  }, [filteredData])

  // console.log({totalAmountPerMemo})

  const [activeButton, setActiveButton] = useState('')
  const navigate = useNavigate()
  const handleButtonClick = (value: any) => {
    setActiveButton(value)

    if (value === '1') {
      navigate('/listvoidlengkap')
    } else if (value === '2') {
      navigate('/listvoidlengkap')
    } else if (value === '3') {
      navigate('/listreturn')
    }
  }
  // console.log({filteredData})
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

  const [transactions, setTransactions] = useState<any[]>([])

  useEffect(() => {
    const savedTransactions = localStorage.getItem('transactions')
    if (savedTransactions) {
      setTransactions(JSON.parse(savedTransactions))
    }
  }, [])

  const columns = [
    {
      title: 'No',
      key: 'no',
      render: (_: any, record: any, index: number) => {
        const filteredItems = searchNamaBarang
          ? record.items.filter((item: any) => item.name === searchNamaBarang)
          : record.items

        return (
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
                  {filteredItems.map((item: any) => (
                    <tr key={item._id}>
                      <td style={{ padding: '8px', color: '#595959' }}>
                        {item.name}
                      </td>
                      <td style={{ padding: '8px', color: '#595959' }}>
                        {item.qty_update} {item.unit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            }
          >
            <span>{index + 1}</span>
          </Tooltip>
        )
      },
      width: 50,
    },
    {
      title: 'No. Invoice',
      dataIndex: 'ref_number',
      key: 'ref_number',
      render: (text: any, record: any) => (
        <a
          href={`/detailpembiayaan/${record.ref_number}`}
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
      title: 'Penerima',
      dataIndex: 'contacts',
      key: 'penerima',
      render: (contacts: any[]) => contacts?.[0]?.name || '-',
    },

    {
      title: 'Outlet',
      dataIndex: 'warehouse_id',
      key: 'warehouse_name',
      render: (warehouseId: number) => getWarehouseName(warehouseId),
    },
    {
      title: 'Tgl. Trans',
      dataIndex: 'trans_date',
      key: 'trans_date',
      render: (text: any) => formatDate(text),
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
      <h1>DAFTAR BIAYA</h1>

      <div id="btn-filter-status-container" style={{ display: 'inline-flex' }}>
        <Button
          id="btn-filter-1"
          value="1"
          type="default"
          className={activeButton === '1' ? 'btn-default-selected' : ''}
          style={{ borderRadius: '0px' }}
          onClick={() => handleButtonClick('1')}
        >
          <span>Semua</span>
        </Button>
      </div>
      <Button
        id="btn-filter-2"
        value="2"
        type="default"
        className={activeButton === '2' ? 'btn-default-selected' : ''}
        style={{ borderRadius: '0px' }}
        onClick={() => handleButtonClick('2')}
      >
        <span>Void</span>
      </Button>

      <Row gutter={16} style={{ marginBottom: 16, marginTop: 16 }}>
        <Col>
          <DatePicker
            placeholder="Dari Tanggal"
            defaultValue={dayjs()}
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
                const contact = contacts?.find(
                  (contact) => (contact.id as any) === id
                )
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
              placeholder="Pilih Nama Akun"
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
              <Table.Summary.Cell index={4} colSpan={4}>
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

export default ListKasBank

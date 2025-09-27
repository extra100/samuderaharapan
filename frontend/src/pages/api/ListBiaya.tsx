import React, { useState, useEffect, useContext, useMemo } from 'react'
import {
  Badge,
  Button,
  Card,
  Col,
  DatePicker,
  Input,
  Row,
  Select,
  Space,
  Table,
  Tabs,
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
import dayjs, { Dayjs } from 'dayjs'
import { useGetFilteredContactsByOutletQuery } from '../../hooks/contactHooks'
import { Link } from 'react-router-dom' // Import Link dari react-router-dom
import Title from 'antd/es/typography/Title'
import {
  FileTextOutlined,
  FilterOutlined,
  ImportOutlined,
  PlusOutlined,
  PrinterOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons'
// import { useGetReturByWarehouseAndDate, useGetReturnByIdQuery, useGetTransaksiRetursByMemoOnlyQuery, useGetTransaksiRetursQuerymuKU } from '../../hooks/returnHooks'
const { RangePicker } = DatePicker

const ListBiaya: React.FC = () => {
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
  // const navigate = useNavigate()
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
      title: 'Referensi',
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
  const circle = (bg: string) => ({
    width: 44,
    height: 44,
    borderRadius: 999,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    fontWeight: 700 as const,
    background: bg,
  })

  const StatCard = ({
    color,
    count,
    amount,
    label,
  }: {
    color: string
    count: number
    amount: number
    label: string
  }) => (
    <Card style={{ borderRadius: 12 }} bodyStyle={{ padding: 16 }}>
      <Row gutter={12} align="middle">
        <Col>
          <div style={circle(color)}>{count}</div>
        </Col>
        <Col flex="auto">
          <div style={{ fontSize: 18, fontWeight: 700 }}>
            {new Intl.NumberFormat('id-ID').format(amount)}
          </div>
          <div style={{ color: '#8c8c8c', marginTop: 4 }}>{label}</div>
        </Col>
      </Row>
    </Card>
  )
  const parseDDMMYYYY = (s: string) =>
    dayjs(s, ['DD-MM-YYYY', 'D-M-YYYY', 'YYYY-MM-DD'], true)

  const biayaData = useMemo(
    () =>
      (transaksi || [])
        .filter(
          (t: any) =>
            t.jalur?.toLowerCase() === 'biaya' && t.reason_id !== 'void'
        )
        .map((t: any) => {
          const paid = (t.witholdings || [])
            .filter((w: any) => w.status === 0)
            .reduce((s: number, w: any) => s + (w.down_payment || 0), 0)
          const due = (t.amount || 0) - paid
          return {
            ...t,
            _paid: paid,
            _due: due < 0 ? 0 : due,
            _date: parseDDMMYYYY(String(t.trans_date)),
          }
        }),
    [transaksi]
  )
  const sumAmount = (arr: any[], key: '_due' | 'amount') =>
    arr.reduce((s: number, x: any) => s + (x?.[key] || 0), 0)

  const now = dayjs()
  const start30 = now.subtract(30, 'day')

  const bulanIni = biayaData.filter((t: any) => t._date?.isSame(now, 'month'))
  const tigaPuluhHari = biayaData.filter(
    (t: any) =>
      t._date?.isAfter(start30) && t._date?.isBefore(now.add(1, 'day'))
  )
  const belumDibayar = biayaData.filter((t: any) => (t._due || 0) > 0)
  const jatuhTempo = biayaData.filter(
    (t: any) => (t._due || 0) > 0 && t._date?.isBefore(now, 'day')
  )

  const handleRangeChange = (
    dates: (Dayjs | null)[],
    dateStrings: string[]
  ) => {
    if (!dates || dates.length !== 2) {
      setStartDate(null)
      setEndDate(null)
      return
    }
    const [start, end] = dates
    setStartDate(start ? start.format('YYYY-MM-DD') : null)
    setEndDate(end ? end.format('YYYY-MM-DD') : null)
  }

  // mapping tab → status
  const tabToStatus: Record<string, string | undefined> = {
    semua: undefined,
    belum: 'Belum Dibayar',
    sebagian: 'Dibayar Sebagian',
    lunas: 'Lunas',
    lainnya: undefined,
  }
  const statusToTab: Record<string, string> = {
    'Belum Dibayar': 'belum',
    'Dibayar Sebagian': 'sebagian',
    Lunas: 'lunas',
  } as any

  const activeTab = searchStatus ? statusToTab[searchStatus] : 'semua'
  const navigate = useNavigate()
  return (
    <div style={{ padding: 24 }}>
      {/* HEADER */}
      <Row justify="space-between" align="middle">
        <Title level={2} style={{ margin: 0 }}>
          Biaya
        </Title>
        <Space>
          <Button icon={<FileTextOutlined />}>Laporan</Button>
          <Button icon={<QuestionCircleOutlined />}>Panduan</Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate('/penambahanbiaya')}
          >
            Tambah
          </Button>
          <Button icon={<ImportOutlined />}>Import</Button>
          <Button icon={<PrinterOutlined />}>Print</Button>
        </Space>
      </Row>

      {/* SUMMARY CARDS */}
      <Row gutter={16} style={{ marginTop: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <StatCard
            color="#F2C94C"
            count={bulanIni.length}
            amount={sumAmount(bulanIni, 'amount')}
            label="Bulan Ini"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatCard
            color="#EB5757"
            count={tigaPuluhHari.length}
            amount={sumAmount(tigaPuluhHari, 'amount')}
            label="30 Hari Lalu"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatCard
            color="#F2994A"
            count={belumDibayar.length}
            amount={sumAmount(belumDibayar, '_due')}
            label="Belum Dibayar"
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatCard
            color="#27AE60"
            count={jatuhTempo.length}
            amount={sumAmount(jatuhTempo, '_due')}
            label="Jatuh Tempo"
          />
        </Col>
      </Row>

      {/* FILTER BAR */}
      <Row justify="space-between" align="middle" style={{ marginTop: 24 }}>
        <Space size={12} wrap>
          <Button icon={<FilterOutlined />}>Filter</Button>
          <Tabs
            activeKey={activeTab}
            onChange={(k) => setSearchStatus(tabToStatus[k])}
            items={[
              { key: 'semua', label: 'Semua' },
              { key: 'belum', label: 'Belum Dibayar' },
              { key: 'sebagian', label: 'Dibayar Sebagian' },
              { key: 'lunas', label: 'Lunas' },
              { key: 'lainnya', label: 'Lainnya' },
            ]}
          />
        </Space>
        <Space size={12} wrap>
          <Input.Search
            placeholder="Cari"
            value={searchRef}
            onChange={(e) => setSearchRef(e.target.value)}
            style={{ width: 260 }}
          />
          <RangePicker
            placeholder={['06/09/2024', '06/09/2025']}
            onChange={handleRangeChange as any}
          />
        </Space>
      </Row>

      {/* FILTER LANJUTAN (tetap pakai sumber data/opsi kamu) */}
      <Row gutter={12} style={{ marginTop: 16, marginBottom: 8 }}>
        <Col>
          <Select
            placeholder="Pilih Nama Kontak"
            value={searchContact}
            onChange={(value) => setSearchContact(value)}
            style={{ width: 220 }}
            allowClear
            showSearch
            optionFilterProp="children"
            filterOption={(input, option) =>
              String((option?.children as any) || '')
                .toLowerCase()
                .includes(input.toLowerCase())
            }
          >
            {pelengganId?.map((id: any) => {
              const contact = contacts?.find(
                (c: any) => String(c.id) === String(id)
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
            style={{ width: 260 }}
            allowClear
            onChange={handleSelectChange}
            filterOption={(input, option) =>
              String((option?.children as any) || '')
                .toLowerCase()
                .includes(input.toLowerCase())
            }
          >
            {itemNames.map((name: any) => (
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

      {/* TABLE */}
      <Table
        dataSource={filteredData}
        columns={columns as any}
        rowKey="id"
        pagination={{ pageSize: 100 }}
        loading={isLoading}
      />
    </div>
  )
}

export default ListBiaya

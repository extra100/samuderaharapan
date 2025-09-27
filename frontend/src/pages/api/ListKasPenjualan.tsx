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
import { useGetDanaPenjualansQuerymu } from '../../hooks/danaPenjualanHooks'
import UserContext from '../../contexts/UserContext'
import { useLocation, useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import { useGetBiayaCategory1Query } from '../../hooks/biayaHooks'

const ListKasPenjualan: React.FC = () => {
  const userContext = useContext(UserContext)
  const { user } = userContext || {}
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<any | null>(
    null
  )
  const [startDate, setStartDate] = useState<string | null>(null)
  const [endDate, setEndDate] = useState<string | null>(null)

  const { data: akunBanks } = useGetBiayaCategory1Query()
  const namaAkunList = Array.isArray(akunBanks)
    ? akunBanks.map((akun) => akun.name)
    : []
  const {
    data: transaksi,
    isLoading,
    error,
  } = useGetDanaPenjualansQuerymu(selectedWarehouseId, startDate, endDate)

  useEffect(() => {
    if (user) {
      setSelectedWarehouseId(Number(user.id_outlet))
    }
  }, [user])
  const [selectedRefNumber, setSelectedRefNumber] = useState<string | null>(
    null
  )

  const handleRefNumberClick = (ref_number: string) => {
    setSelectedRefNumber(ref_number)
  }

  const getContactName = (contactId: string): string => {
    const contact = akunBanks?.find((contact: any) => contact.id === contactId)
    return contact?.name || 'Unknown'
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
  useEffect(() => {
    setStartDate(dayjs().format('YYYY-MM-DD'))
  }, [])
  useEffect(() => {
    setEndDate(dayjs().format('YYYY-MM-DD'))
  }, [])

  const getStatus = (transaction: any) => {
    if (transaction.status_id === 1) return 'pending'
    if (transaction.status_id === 2) return 'rejected'
    if (transaction.status_id === 3) return 'approved'
    return 'unknown'
  }

  const [searchDariAkun, setsearchDariAkun] = useState<any | undefined>()
  const [searchToAkun, setsearchToAkun] = useState<any | undefined>()
  const [searchStatus, setSearchStatus] = useState<any | undefined>()
  const [searchRef, setSearchRef] = useState('')

  const filteredData = (transaksi || [])
    .filter((transaction) => {
      if (searchStatus) {
        return getStatus(transaction) === searchStatus
      }
      return true
    })
    .filter((transaction) => {
      return (
        transaction.jalur === 'TRANSFER' && transaction.reason_id !== 'void'
      )
    })
    .filter((transaction) => {
      if (searchRef) {
        const lowerSearchRef = searchRef.toLowerCase()
        return transaction.ref_number?.toLowerCase().includes(lowerSearchRef)
      }
      return true
    })
    .filter((transaction) => {
      if (searchDariAkun) {
        const akun = akunBanks?.find(
          (a) => a.id === transaction.from_bank_account_id
        )
        return akun?.name?.toLowerCase() === searchDariAkun.toLowerCase()
      }
      return true
    })
    .filter((transaction) => {
      if (searchToAkun) {
        const akun = akunBanks?.find(
          (a) => a.id === transaction.to_bank_account_id
        )
        return akun?.name?.toLowerCase() === searchToAkun.toLowerCase()
      }
      return true
    })
    .sort(
      (a, b) =>
        new Date(a.trans_date).getTime() - new Date(b.trans_date).getTime()
    )

  const navigate = useNavigate()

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
      title: 'Status',
      dataIndex: 'status_id',
      key: 'status_id',
      render: (status_id: number) => {
        let color = 'default'
        let text = ''

        if (status_id === 1) {
          color = 'gold'
          text = 'Pending'
        } else if (status_id === 2) {
          color = 'red'
          text = 'Rejected'
        } else if (status_id === 3) {
          color = 'green'
          text = 'Approved'
        }

        return <Tag color={color}>{text}</Tag>
      },
    },
    {
      title: 'No. Invoice',
      dataIndex: 'ref_number',
      key: 'ref_number',
      render: (text: any, record: any) => {
        const isRejected = record.status_id === 2
        const href = isRejected
          ? `/editrejectedtransferdana/${record.ref_number}`
          : `/terimatransferdetail/${record.ref_number}`

        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.stopPropagation()
              handleRefNumberClick(record.ref_number)
            }}
          >
            {text}
          </a>
        )
      },
    },

    {
      title: 'Dari',
      dataIndex: 'from_bank_account_id',
      key: 'from_bank_account_id',
      render: (fromId: any) => getContactName(fromId),
    },

    {
      title: 'Ke',
      dataIndex: 'to_bank_account_id',
      key: 'to_bank_account_id',
      render: (toId: any) => getContactName(toId),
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
  ]

  return (
    <>
      <h1>DAFTAR BIAYA</h1>

      <div
        id="btn-filter-status-container"
        style={{ display: 'inline-flex' }}
      ></div>

      <Row gutter={16} style={{ marginBottom: 16, marginTop: 16 }}>
        <Col>
          <DatePicker
            placeholder="Dari Tanggal"
            defaultValue={dayjs()}
            format="DD-MM-YYYY"
            onChange={(date, dateString) =>
              handleDateChange(date, dateString as any)
            }
          />
        </Col>
        <br />
        <br />
        <Col>
          <DatePicker
            placeholder="Sampai Tanggal"
            format="DD-MM-YYYY"
            onChange={(date, dateString) =>
              handleDateChangeSampai(date, dateString as any)
            }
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
              showSearch
              placeholder="Pilih Dari Akun"
              style={{ width: 300 }}
              allowClear
              onChange={(value) => setsearchDariAkun(value)}
              filterOption={(input, option) =>
                (option?.children as any)
                  .toLowerCase()
                  .includes(input.toLowerCase())
              }
            >
              {namaAkunList?.map((name: any) => (
                <Select.Option key={name} value={name}>
                  {name}
                </Select.Option>
              ))}
            </Select>
          </Col>

          <Col>
            <Select
              showSearch
              placeholder="Pilih Tujuan Akun"
              style={{ width: 300 }}
              allowClear
              onChange={(value) => setsearchToAkun(value)}
              filterOption={(input, option) =>
                (option?.children as any)
                  .toLowerCase()
                  .includes(input.toLowerCase())
              }
            >
              {namaAkunList?.map((name: any) => (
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
              <Select.Option value="pending">Pending</Select.Option>
              <Select.Option value="rejected">Rejected</Select.Option>
              <Select.Option value="approved">Approved</Select.Option>
            </Select>
          </Col>
        </Row>
      </Row>

      <Table
        dataSource={filteredData}
        columns={columns as any}
        rowKey="id"
        pagination={{ pageSize: 100 }}
      />
    </>
  )
}

export default ListKasPenjualan

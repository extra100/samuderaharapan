import React, { useState, useEffect, useContext } from 'react'
import { Button, Col, DatePicker, Table, Tag } from 'antd'

import { useGetVoidTransactionsQuery } from '../hooks/transactionHooks'
import UserContext from '../contexts/UserContext'
import { useGetContactsQuery } from '../hooks/contactHooks'
import { useNavigate } from 'react-router-dom'

const ListVoid: React.FC = () => {
  const userContext = useContext(UserContext)
  const { user } = userContext || {}
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<any | null>(
    null
  )
  const { data: contacts } = useGetContactsQuery()

  useEffect(() => {
    if (user) {
      setSelectedWarehouseId(user.id_outlet)
    }
  }, [user])
  const [selectedRefNumber, setSelectedRefNumber] = useState<string | null>(
    null
  )

  const handleRefNumberClick = (ref_number: string) => {
    setSelectedRefNumber(ref_number)
  }

  const getContactName = (contactId: string) => {
    const contact = contacts?.find((c: any) => c.id === contactId)
    return contact ? contact.name : 'Unknown Contact'
  }

  const [startDate, setStartDate] = useState<string | null>(null)
  const [endDate, setEndDate] = useState<string | null>(null)
  const { data: transaksiVoid } = useGetVoidTransactionsQuery(
    selectedWarehouseId,
    startDate,
    endDate
  )

  const filteredData = transaksiVoid?.filter(
    (transaction) => transaction.warehouse_id === Number(user?.id_outlet)
  )
  // ?.sort(
  //   (a, b) =>
  //     new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  // )

  console.log({ transaksiVoid })
  console.log({ filteredData })

  const formatDateForBackend = (dateString: string) => {
    const [day, month, year] = dateString.split('-')
    return `${year}-${month}-${day}`
  }
  const handleDateChange = (date: any, dateString: string) => {
    const formattedDate = formatDateForBackend(dateString)
    setStartDate(formattedDate)
    setEndDate(formattedDate)
  }
  const handleDateChangeSampai = (date: any, dateString: string) => {
    const formattedDate = formatDateForBackend(dateString)

    setEndDate(formattedDate)
  }
  const [activeButton, setActiveButton] = useState('')
  const navigate = useNavigate()

  const columns = [
    {
      title: 'Nomor',
      dataIndex: 'ref_number',
      key: 'ref_number',
      render: (text: any, record: any) => (
        <a
          href={`/detailkledo/${record.ref_number}`}
          onClick={() => handleRefNumberClick(record.ref_number)}
        >
          {text}
        </a>
      ),
    },
    {
      title: 'Tanggal',
      dataIndex: 'trans_date',
      key: 'trans_date',
    },

    {
      title: 'Pelanggan',
      dataIndex: ['contacts', 0, 'id'],
      key: 'contact_name',
      render: (contactId: string) => getContactName(contactId),
    },
    {
      title: 'Status',
      dataIndex: 'status_id',
      key: 'status_id',
      render: (status_id: number) => {
        let color = ''
        let text = ''

        switch (status_id) {
          case 1:
            color = 'red'
            text = 'Belum Dibayar'
            break
          case 2:
            color = 'orange'
            text = 'Dibayar Sebagian'
            break
          case 3:
            color = 'green'
            text = 'Lunas'
            break
          default:
            color = 'gray'
            text = 'Unknown Status'
        }

        return <Tag color={color}>{text}</Tag>
      },
    },
    {
      title: 'Terbayar',
      dataIndex: 'down_payment',
      key: 'down_payment',
    },
    {
      title: 'Sisa Tagihan',
      dataIndex: 'due',
      key: 'due',
    },
    {
      title: 'Total',
      dataIndex: 'amount',
      key: 'amount',
    },
  ]

  return (
    <>
      <h1>DAFTAR VOID</h1>

      <div id="btn-filter-status-container" style={{ display: 'inline-flex' }}>
        <Col>
          <DatePicker
            placeholder="Dari Tanggal"
            format="DD-MM-YYYY"
            onChange={(date, dateString) =>
              handleDateChange(date, dateString as any)
            }
          />
        </Col>
        <Col>
          <DatePicker
            placeholder="Sampai Tanggal"
            format="DD-MM-YYYY"
            onChange={(date, dateString) =>
              handleDateChangeSampai(date, dateString as any)
            }
          />
        </Col>
      </div>

      <Table
        dataSource={transaksiVoid}
        columns={columns}
        rowKey="_id"
        pagination={false}
      />
    </>
  )
}

export default ListVoid

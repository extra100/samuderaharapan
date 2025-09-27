import React, { useState } from 'react'
import {
  Row,
  Col,
  Card,
  Button,
  Table,
  Tag,
  Space,
  Typography,
  DatePicker,
  Input,
  Dropdown,
  Divider,
} from 'antd'
import {
  FilterOutlined,
  PrinterOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import {
  useGetListPaymentsByWarehouseAndContactQuery,
  useGetPaymentsByWarehouseAndContactQuery,
  useGetTransactionsByWarehouseAndContactQuery,
} from '../../hooks/transactionHooks'
import dayjs from 'dayjs'
import { useSearchParams } from 'react-router-dom'
import { useGetContactsByType3Query } from '../../hooks/contactHooks'

const { Title, Text } = Typography
const { RangePicker } = DatePicker

const CustomerDetail: React.FC = () => {
  const [dates, setDates] = useState<[any, any] | null>(null)
  const startDate = dates?.[0]
    ? dayjs(dates[0]).format('YYYY-MM-DD')
    : undefined
  const endDate = dates?.[1] ? dayjs(dates[1]).format('YYYY-MM-DD') : undefined
  const filterContent = (
    <div style={{ padding: 8 }}>
      <span style={{ marginRight: 8 }}>Tanggal:</span>
      <RangePicker
        value={dates as any}
        onChange={(values) => setDates(values)}
        format="YYYY-MM-DD"
      />
    </div>
  )
  const [searchParams] = useSearchParams()
  const contactId = searchParams.get('contactId')
  // Ambil semua kontak
  const { data: contacts = [] } = useGetContactsByType3Query()

  // Cari kontak berdasarkan contactId
  const contact = contacts.find((c: any) => String(c.id) === String(contactId))

  const { data: transactions = [], isLoading } =
    useGetTransactionsByWarehouseAndContactQuery(
      2,
      contactId as any,
      startDate,
      endDate
    )
  const { data: totalPembayaran = 0 } =
    useGetPaymentsByWarehouseAndContactQuery(
      2,
      Number(contactId),
      startDate,
      endDate
    )
  console.log({ totalPembayaran })
  // Ringkasan otomatis dari data transaksi
  const summaryData = [
    {
      key: 2,
      label: 'Anda Hutang',
      value: transactions.reduce(
        (sum, t: any) => sum + (t.piutang < 0 ? Math.abs(t.piutang) : 0),
        0
      ),
      color: 'magenta',
    },
    {
      key: 1,
      label: 'Mereka Hutang',
      value: transactions.reduce(
        (sum: any, t: any) => sum + (t.piutang > 0 ? t.piutang : 0),
        0
      ),
      color: 'orange',
    },

    {
      key: 3,
      label: 'Pembayaran diterima',
      value: totalPembayaran,
      color: 'green',
    },
    {
      key: 4,
      label: 'Net Hutang Anda',
      value: transactions.reduce((sum, t: any) => sum + t.piutang, 0),
      color: 'volcano',
    },
  ]
  const [selectedRefNumber, setSelectedRefNumber] = useState<string | null>(
    null
  )

  const handleRefNumberClick = (ref_number: string) => {
    setSelectedRefNumber(ref_number)
  }

  const { data: payments = [] } = useGetListPaymentsByWarehouseAndContactQuery(
    2,
    Number(contactId),
    startDate,
    endDate
  )
  const columns = [
    {
      title: 'Tanggal',
      dataIndex: 'trans_date',
      key: 'trans_date',
      sorter: (a: any, b: any) =>
        new Date(a.trans_date).getTime() - new Date(b.trans_date).getTime(),
      render: (text: string) => <Text>{text}</Text>,
    },
    {
      title: 'Nomor',
      dataIndex: 'ref_number',
      key: 'ref_number',
      render: (text: string, record: any) => {
        const parts = text.split('-')
        const formatted = `${parts[0]}-${parts[1]}-${parts[parts.length - 1]}`

        return (
          <a
            href={`/detailkledo/${record.ref_number}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: 'none', color: 'blue' }} // hilangkan underline & pakai warna teks normal
            onClick={(e) => {
              e.stopPropagation()
              handleRefNumberClick(record.ref_number)
            }}
          >
            {formatted}
          </a>
        )
      },
    },
    {
      title: 'Keterangan',
      dataIndex: 'jalur',
      key: 'jalur',
    },
    {
      title: 'Total Piutang',
      dataIndex: 'piutang',
      key: 'piutang',
      render: (value: number) => <Text>{value.toLocaleString()}</Text>,
      sorter: (a: any, b: any) => a.piutang - b.piutang,
      defaultSortOrder: 'descend',
    },
  ]

  return (
    <div style={{ padding: 24 }}>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={3}>{contact?.name || 'Unknown Contact'}</Title>
        </Col>
        <Col>
          <Button
            type="default"
            style={{ backgroundColor: '#FA8C16', color: '#fff' }}
          >
            ← Kembali
          </Button>
        </Col>
      </Row>
      <Divider />

      <Row gutter={16} style={{ marginBottom: 24 }}>
        {summaryData.map((item) => (
          <Col key={item.key} xs={12} sm={12} md={6}>
            <Card
              style={{
                borderRadius: 8,
                height: 70,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                textAlign: 'center',
              }}
            >
              <Tag
                color={item.color}
                style={{
                  fontSize: 12,
                  position: 'absolute',
                  top: 8,
                  left: 8,
                }}
              >
                {item.key}
              </Tag>

              <div>
                <Title level={4} style={{ margin: 0 }}>
                  {isLoading ? '...' : Number(item.value).toLocaleString()}
                </Title>
                <Text>{item.label}</Text>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Divider />

      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={5} style={{ margin: 0 }}>
            Piutang menunggu pembayaran
          </Title>
          <br />
          <Col>
            <Space>
              <Dropdown
                overlay={filterContent}
                trigger={['click']}
                placement="bottomLeft"
              >
                <Button icon={<FilterOutlined />}>Filter</Button>
              </Dropdown>

              <Button icon={<PrinterOutlined />}>Print</Button>

              <Input
                placeholder="Cari"
                prefix={<SearchOutlined />}
                style={{ width: 200 }}
              />
            </Space>
          </Col>
        </Col>
      </Row>
      <Divider />
      <Table
        columns={columns as any}
        dataSource={transactions}
        loading={isLoading}
        pagination={false}
        rowKey="_id"
        style={{ marginBottom: 24 }}
      />
    </div>
  )
}

export default CustomerDetail

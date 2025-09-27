import { useState } from 'react'
import { Table, Select, DatePicker, Spin } from 'antd'
import dayjs from 'dayjs'
import { useContactTransactions } from './UseContactTransactions'

const { RangePicker } = DatePicker

// Dummy data untuk contact list (gantilah dengan API jika ada)
const contactOptions = [
  { label: 'Customer A', value: 3617 },
  { label: 'Customer B', value: 4502 },
  { label: 'Customer C', value: 7890 },
]

export default function ContactTransactionsPage() {
  const [selectedContact, setSelectedContact] = useState<number | null>(3617)
  const [dateRange, setDateRange] = useState<[string, string]>([
    dayjs().startOf('month').format('YYYY-MM-DD'),
    dayjs().endOf('month').format('YYYY-MM-DD'),
  ])

  const { loading, contactTransactions } = useContactTransactions(
    selectedContact as number,
    dateRange[0],
    dateRange[1]
  )
  console.log({ selectedContact })
  console.log({ contactTransactions })
  const columns = [
    {
      title: 'Ref Number',
      dataIndex: 'ref_number',
      key: 'ref_number',
    },
    {
      title: 'Type',
      dataIndex: 'trans_type',
      key: 'trans_type',
    },
    {
      title: 'Date',
      dataIndex: 'trans_date',
      key: 'trans_date',
    },
    {
      title: 'Amount',
      dataIndex: 'amount_after_tax',
      key: 'amount_after_tax',
      render: (value: number) => `Rp ${value.toLocaleString()}`,
    },
    {
      title: 'Due',
      dataIndex: 'due',
      key: 'due',
      render: (value: number) => `Rp ${value.toLocaleString()}`,
    },
    {
      title: 'Memo',
      dataIndex: 'memo',
      key: 'memo',
    },
  ]

  return (
    <div style={{ padding: 20 }}>
      <h2>Contact Transactions</h2>

      <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
        {/* Select Contact */}
        <Select
          placeholder="Select Contact"
          style={{ width: 200 }}
          options={contactOptions}
          value={selectedContact}
          onChange={(value) => setSelectedContact(value)}
        />

        {/* Date Range Picker */}
        <RangePicker
          format="YYYY-MM-DD"
          value={[dayjs(dateRange[0]), dayjs(dateRange[1])]}
          onChange={(dates) => {
            if (dates && dates[0] && dates[1]) {
              setDateRange([
                dates[0].format('YYYY-MM-DD'),
                dates[1].format('YYYY-MM-DD'),
              ])
            }
          }}
        />
      </div>

      {/* Table */}
      {loading ? (
        <Spin size="large" />
      ) : (
        <Table columns={columns} dataSource={contactTransactions} rowKey="id" />
      )}
    </div>
  )
}

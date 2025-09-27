import React, { useState } from 'react';
import { Table, Tag, Spin, DatePicker, Select, Button, Form } from 'antd';
import { useBankTransactions } from './UseBankTransactions';

const { RangePicker } = DatePicker;
const { Option } = Select;

const BankTransactionsTable: React.FC = () => {
  const [bankAccountId, setBankAccountId] = useState<number | null>(null);
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);
  const { loading, bankTransactions } = useBankTransactions(bankAccountId as any, dateRange?.[0] || '', dateRange?.[1] || '');

  const handleSearch = () => {
    if (!bankAccountId || !dateRange) return;
  };

  const columns = [
    {
      title: 'Tanggal',
      dataIndex: 'trans_date',
      key: 'trans_date',
    },
    {
      title: 'Deskripsi',
      dataIndex: 'desc',
      key: 'desc',
    },
    {
      title: 'Memo',
      dataIndex: 'memo',
      key: 'memo',
    },
    {
      title: 'Tags',
      dataIndex: 'tags',
      key: 'tags',
      render: (tags: { id: number; name: string; color: string }[]) => (
        tags.map(tag => (
          <Tag color={tag.color} key={tag.id}>{tag.name}</Tag>
        ))
      ),
    },
    {
      title: 'Terima Pembayaran Tagihan',
      dataIndex: 'received',
      key: 'received_bill',
      render: (amount: number, record: any) => 
        record.desc.includes('pembayaran tagihan') && amount > 0 ? `Rp ${amount.toLocaleString()}` : '',
    },
    {
      title: 'Terima Pembayaran Piutang',
      dataIndex: 'received',
      key: 'received_debt',
      render: (amount: number, record: any) => 
        record.desc.includes('pembayaran piutang') && amount > 0 ? `Rp ${amount.toLocaleString()}` : '',
    },
    {
      title: 'Dikeluarkan',
      dataIndex: 'received',
      key: 'spent',
      render: (amount: number) => amount < 0 ? `Rp ${Math.abs(amount).toLocaleString()}` : '',
    },
    {
      title: 'Saldo',
      dataIndex: 'balance',
      key: 'balance',
      render: (amount: number) => `Rp ${amount.toLocaleString()}`,
    },
  ];

  return (
    <div>
      <Form layout="inline" onFinish={handleSearch}>
        <Form.Item label="Pilih Bank">
          <Select style={{ width: 200 }} onChange={(value) => setBankAccountId(value)}>
            <Option value={1483}>Bank A</Option>
            <Option value={2}>Bank B</Option>
          </Select>
        </Form.Item>
        <Form.Item label="Pilih Tanggal">
          <RangePicker onChange={(dates, dateStrings) => setDateRange(dateStrings as [string, string])} />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit">Cari</Button>
        </Form.Item>
      </Form>
      <Spin spinning={loading} tip="Loading...">
        <Table columns={columns} dataSource={bankTransactions} rowKey="id" pagination={{ pageSize: 100 }} />
      </Spin>
    </div>
  );
};

export default BankTransactionsTable;

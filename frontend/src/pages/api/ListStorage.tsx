import React, { useEffect, useState } from 'react';
import { Table, Button } from 'antd';
import { Link } from 'react-router-dom'; // Import Link dari react-router-dom

const ListStorage = () => {
  const [transactions, setTransactions] = useState<any[]>([]);

  useEffect(() => {
    const savedTransactions = localStorage.getItem('transactions');
    if (savedTransactions) {
      setTransactions(JSON.parse(savedTransactions));
    }
  }, []);

  const columns = [
    { title: 'Nama Pelanggan', dataIndex: 'customerName', key: 'customerName' },
    { title: 'Tanggal', dataIndex: 'invoiceDate', key: 'invoiceDate' },
    { title: 'No. Invoice', dataIndex: 'invoiceNumber', key: 'invoiceNumber' },
    {
      title: 'Item',
      key: 'items',
      render: (text: any, record: any) => (
        <ul>
          {record.items.map((item: any) => (
            <li key={item.key}>
              {item.item} - Qty: {item.qty} - Harga: {item.price} - Total: {item.qty * item.price}
            </li>
          ))}
        </ul>
      ),
    },
    {
      title: 'Aksi',
      key: 'action',
      render: (text: any, record: any) => (
        <Link to={`/invoice/${record.invoiceNumber}`}>
          <Button>Detail</Button>
        </Link>
      ),
    },
  ];

  return (
    <div style={{ padding: '20px' }}>
      <h2>Daftar Transaksi</h2>
      <Table
        dataSource={transactions}
        columns={columns}
        pagination={false}
        rowKey="invoiceNumber"
      />
    </div>
  );
};

export default ListStorage;

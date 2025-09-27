import React, { useState, useEffect } from 'react';
import { Table, Input, Button, Row, Col, Form } from 'antd';
import { v4 as uuidv4 } from 'uuid'; // Untuk ID yang unik

const TestLocalStorage = () => {
  // State untuk input nama pelanggan, tanggal dan no inv
  const [customerName, setCustomerName] = useState<string>('');
  const [invoiceDate, setInvoiceDate] = useState<string>('');
  const [invoiceNumber, setInvoiceNumber] = useState<string>('');

  // Ambil data transaksi sebelumnya dari localStorage
  const getTransactionsFromLocalStorage = () => {
    const savedData = localStorage.getItem('transactions');
    return savedData ? JSON.parse(savedData) : [];
  };

  // State untuk data transaksi
  const [dataSource, setDataSource] = useState<any[]>(getTransactionsFromLocalStorage());

  // Kolom untuk tabel
  const columns = [
    { title: 'Nama Barang', dataIndex: 'item', key: 'item' },
    { title: 'Qty', dataIndex: 'qty', key: 'qty' },
    { title: 'Harga', dataIndex: 'price', key: 'price' },
    { title: 'Total', key: 'total', render: (text: any, record: any) => record.qty * record.price },
  ];

  // Fungsi untuk mengubah nama pelanggan
  const handleCustomerNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCustomerName(e.target.value);
  };

  // Fungsi untuk mengubah tanggal
  const handleInvoiceDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInvoiceDate(e.target.value);
  };

  // Fungsi untuk mengubah nomor invoice
  const handleInvoiceNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInvoiceNumber(e.target.value);
  };

  // Fungsi untuk menyimpan transaksi ke localStorage
  const saveTransactionToLocalStorage = () => {
    const newTransaction = {
      customerName,
      invoiceDate,
      invoiceNumber,
      items: dataSource,
    };

    // Ambil transaksi sebelumnya dari localStorage
    const existingTransactions = getTransactionsFromLocalStorage();
    
    // Simpan transaksi baru
    existingTransactions.push(newTransaction);
    
    // Simpan kembali ke localStorage
    localStorage.setItem('transactions', JSON.stringify(existingTransactions));

    // Reset form dan data
    setCustomerName('');
    setInvoiceDate('');
    setInvoiceNumber('');
    setDataSource([]); // Reset data barang
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>Invoice Pembelian</h2>

      {/* Form untuk Nama Pelanggan, Tanggal, dan Nomor Invoice */}
      <Row gutter={16} style={{ marginBottom: '20px' }}>
        <Col span={8}>
          <Form.Item label="Nama Pelanggan">
            <Input value={customerName} onChange={handleCustomerNameChange} />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item label="Tanggal">
            <Input value={invoiceDate} onChange={handleInvoiceDateChange} />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item label="No. Invoice">
            <Input value={invoiceNumber} onChange={handleInvoiceNumberChange} />
          </Form.Item>
        </Col>
      </Row>

      {/* Tabel untuk menampilkan data barang */}
      <Table
        dataSource={dataSource}
        columns={columns}
        pagination={false}
        rowKey="key"
        summary={(pageData) => {
          let totalQty = 0;
          let totalPrice = 0;
          pageData.forEach(({ qty, price }) => {
            totalQty += qty;
            totalPrice += qty * price;
          });
          return (
            <Table.Summary.Row>
              <Table.Summary.Cell index={0}>Total</Table.Summary.Cell>
              <Table.Summary.Cell index={1}>{totalQty}</Table.Summary.Cell>
              <Table.Summary.Cell index={2}></Table.Summary.Cell>
              <Table.Summary.Cell index={3}>{totalPrice}</Table.Summary.Cell>
            </Table.Summary.Row>
          );
        }}
      />

      {/* Button untuk menyimpan transaksi */}
      <Button 
        type="primary" 
        style={{ marginTop: '20px' }} 
        onClick={saveTransactionToLocalStorage}
      >
        Simpan Invoice
      </Button>
    </div>
  );
};

export default TestLocalStorage;

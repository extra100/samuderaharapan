import React, { useState, useEffect, useContext, useMemo } from 'react'

import {
  Button,
  Card,
  Col,
  Divider,
  Input,
  Row,
  Space,
  Table,
  Tabs,
  Tag,
} from 'antd'
import { DownOutlined } from '@ant-design/icons'
import { useGetFilteredContactsByOutletQuery } from '../../hooks/contactHooks'
import { useGetoutletsQuery } from '../../hooks/outletHooks'
import { useGetTotalDueAllContactsQuery } from '../../hooks/transactionHooks'
import { useGetTotalDueAllContactsHutangQuery } from '../../hooks/returnHooks'
import UserContext from '../../contexts/UserContext'

const { Search } = Input

const KontakPage: React.FC = () => {
  const { data: gudangs } = useGetoutletsQuery()
  const userContext = useContext(UserContext)
  const { user } = userContext || {}

  const [selectedWarehouseId, setSelectedWarehouseId] = useState<any | null>(
    null
  )
  useEffect(() => {
    if (user) {
      setSelectedWarehouseId(Number(user.id_outlet))
    }
  }, [user])
  const selectedGudangName = selectedWarehouseId
    ? gudangs?.find(
        (contact) => Number(contact.id_outlet) === selectedWarehouseId
      )?.nama_outlet
    : null
  const { data: pelanggan } = useGetFilteredContactsByOutletQuery(
    selectedGudangName as any
  )
  const { data: totalDueDataPiutang } = useGetTotalDueAllContactsQuery()
  const { data: totalDueDataPiutangHutang } =
    useGetTotalDueAllContactsHutangQuery()
  console.log({ totalDueDataPiutang })
  console.log({ totalDueDataPiutangHutang })
  const pelangganWithDue = useMemo(() => {
    if (!pelanggan) return []
    return pelanggan.map((p: any) => {
      const matchPiutang = totalDueDataPiutang?.find((d) => d._id === p.id)
      const matchHutang = totalDueDataPiutangHutang?.find((d) => d._id === p.id)

      return {
        ...p,
        merekaHutang: matchPiutang ? matchPiutang.totalDue : 0,
        andaHutang: matchHutang ? matchHutang.totalDue : 0,
      }
    })
  }, [pelanggan, totalDueDataPiutang, totalDueDataPiutangHutang])

  const columns = [
    {
      title: 'Id Kontak',
      dataIndex: 'id',
      key: 'id',
      render: (t: string) => <a>{t}</a>,
    },
    {
      title: 'Nama',
      dataIndex: 'name',
      key: 'name',
      render: (t: string) => <a>{t}</a>,
    },
    {
      title: 'Tipe Kontak',
      dataIndex: 'tipe',
      key: 'tipe',
      render: (t: string) => <Tag color="blue">{t}</Tag>,
    },
    { title: 'Alamat', dataIndex: 'address', key: 'address' },
    { title: 'Telepon', dataIndex: 'phone', key: 'phone' },
    {
      title: 'Anda Hutang',
      dataIndex: 'andaHutang',
      key: 'andaHutang',
      render: (val: number) => <span>{val.toLocaleString('id-ID')}</span>,
    },
    {
      title: 'Mereka Hutang',
      dataIndex: 'merekaHutang',
      key: 'merekaHutang',
      render: (val: number) => <span>{val.toLocaleString('id-ID')}</span>,
    },

    {
      title: 'Grup',
      dataIndex: ['group', 'name'],
      key: 'group',
      render: (_: any, record: any) => record.group?.name || '-',
    },
  ]

  const stats = [
    {
      color: '#facc15', // gold
      number: 'loading',
      tag: '759',
      label: 'Anda Hutang',
    },
    {
      color: '#ef4444', // red
      number: 'loading',

      tag: '1.701',
      label: 'Mereka Hutang',
    },
    {
      color: '#f97316', // orange
      number: 'loading',

      tag: '132.186',
      label: 'Pembayaran diterima',
    },
    {
      color: '#3b82f6', // blue
      number: 'loading',

      tag: '488',
      label: 'Hutang Anda jatuh tempo',
    },
    {
      color: '#d946ef', // magenta/pink
      number: 'loading',

      tag: '1.195',
      label: 'Hutang mereka jatuh tempo',
    },
    {
      color: '#22c55e', // green
      number: 'loading',

      tag: '22.811',
      label: 'Pembayaran dikirim',
    },
  ]

  return (
    <div style={{ padding: 24, background: '#f5f6fa', minHeight: '100vh' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <h1 style={{ fontSize: 28, margin: 0 }}>Kontak</h1>
        <Space>
          <Button>Laporan</Button>
          <Button>Panduan</Button>
          <Button>+ Grup</Button>
          <Button type="primary">+ Tambah</Button>
          <Button>Import</Button>
          <Button>Print</Button>
        </Space>
      </div>

      <Divider style={{ margin: '12px 0' }} />

      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        {stats.map((s, idx) => (
          <Col key={idx} xs={24} sm={12} md={8} lg={8} xl={4}>
            <Card
              bordered
              style={{
                borderRadius: 7,
                height: '35%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: 10,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'left',
                  marginBottom: 4,
                }}
              >
                <div
                  style={{
                    backgroundColor: s.color,
                    color: '#fff',
                    fontWeight: 600,
                    fontSize: 8,
                    padding: '2px 10px',
                    borderRadius: 9999,
                    marginRight: 10,
                    minWidth: 40,
                    textAlign: 'left',
                  }}
                >
                  {s.tag}
                </div>
                <div style={{ fontSize: 12, fontWeight: 700 }}>{s.number}</div>
              </div>
              <div style={{ fontSize: 9, color: '#555', paddingLeft: 10 }}>
                {s.label}
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Card style={{ borderRadius: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Space>
            <Button>Filter</Button>
            <Button>☰</Button>
            <Tabs
              defaultActiveKey="semua"
              items={[
                { key: 'semua', label: 'Semua' },
                { key: 'supplier', label: 'Supplier' },
                { key: 'pegawai', label: 'Pegawai' },
                { key: 'pelanggan', label: 'Pelanggan' },
                { key: 'investor', label: 'Investor' },
                { key: 'lainnya', label: 'Lainnya' },
              ]}
            />
          </Space>
          <Search placeholder="Cari" style={{ width: 300 }} />
        </div>

        <Table
          style={{ marginTop: 16 }}
          bordered
          dataSource={pelangganWithDue}
          columns={columns}
          pagination={true as any}
        />
      </Card>
    </div>
  )
}

export default KontakPage

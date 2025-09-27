import React, { useState, useMemo } from 'react'
import { Row, Table, Tag, Button, Input, Space, Tabs, DatePicker } from 'antd'
import {
  PlusOutlined,
  ImportOutlined,
  PrinterOutlined,
  FileTextOutlined,
  QuestionCircleOutlined,
  AppstoreAddOutlined,
  FilterOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter'
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore'
import { Link, useNavigate } from 'react-router-dom'
import {
  useGetContactsByType1Query,
  useGetContactsByType3Query,
} from '../../hooks/contactHooks'
import { useGetTransactionsByWarehouseQuery } from '../../hooks/transactionHooks'
import { useGetPembeliansByWarehouseQuery } from '../../../../../gotruss/frontend/src/hooks/pembelianHooks'

dayjs.extend(isSameOrAfter)
dayjs.extend(isSameOrBefore)

const { RangePicker } = DatePicker
const { TabPane } = Tabs

const KontakDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('1')
  const [fetchWarehouseId, setFetchWarehouseId] = useState<number | undefined>(
    undefined
  )
  const [dateRange, setDateRange] = useState<[any, any] | null>(null)
  const [searchText, setSearchText] = useState('')

  const navigate = useNavigate()

  // Fetch data
  const { data: transactions = [], isLoading: loadingTransactions } =
    useGetTransactionsByWarehouseQuery(
      activeTab === '3' || activeTab === '1' ? fetchWarehouseId : undefined
    )

  const { data: pembelians = [], isLoading: loadingPembelian } =
    useGetPembeliansByWarehouseQuery(
      activeTab === '2' || activeTab === '1' ? fetchWarehouseId : undefined
    )

  const { data: kontakPelanggan = [] } =
    useGetContactsByType3Query(fetchWarehouseId)
  const { data: kontakSupplier = [] } =
    useGetContactsByType1Query(fetchWarehouseId)

  const isInDateRange = (dateStr: string) => {
    if (!dateRange || !dateRange[0] || !dateRange[1]) return true
    const date = dayjs(dateStr)
    return (
      date.isSameOrAfter(dayjs(dateRange[0]), 'day') &&
      date.isSameOrBefore(dayjs(dateRange[1]), 'day')
    )
  }

  const contactsData = useMemo(() => {
    const grouped: Record<
      string,
      {
        contactId: number
        nama: string
        andaHutang: number
        merekaHutang: number
      }
    > = {}

    // Masukkan kontak sesuai tab
    if (activeTab === '1') {
      // Semua kontak
      kontakPelanggan.forEach((k) => {
        grouped[k.id] = {
          contactId: k.id,
          nama: k.name,
          andaHutang: 0,
          merekaHutang: 0,
        }
      })
      kontakSupplier.forEach((k) => {
        if (!grouped[k.id])
          grouped[k.id] = {
            contactId: k.id,
            nama: k.name,
            andaHutang: 0,
            merekaHutang: 0,
          }
      })
    } else if (activeTab === '2') {
      // Supplier
      kontakSupplier.forEach((k) => {
        grouped[k.id] = {
          contactId: k.id,
          nama: k.name,
          andaHutang: 0,
          merekaHutang: 0,
        }
      })
    } else if (activeTab === '3') {
      // Pelanggan
      kontakPelanggan.forEach((k) => {
        grouped[k.id] = {
          contactId: k.id,
          nama: k.name,
          andaHutang: 0,
          merekaHutang: 0,
        }
      })
    }

    // Tambahkan hutang/piutang dari transaksi
    const addTransaction = (t: any) => {
      if (!isInDateRange(t.trans_date)) return
      const contactId = t.contact_id
      if (!grouped[contactId]) return
      const totalPaid =
        t.witholdings?.reduce(
          (sum: number, w: any) => sum + (w.down_payment || 0),
          0
        ) || 0
      const piutang = t.amount - totalPaid
      grouped[contactId].merekaHutang += piutang > 0 ? piutang : 0
    }

    // Tambahkan hutang/piutang dari pembelian
    const addPembelian = (p: any) => {
      if (!isInDateRange(p.trans_date)) return
      const contactId = p.contact_id
      if (!grouped[contactId]) return
      const totalPaid =
        p.witholdings?.reduce(
          (sum: number, w: any) => sum + (w.down_payment || 0),
          0
        ) || 0
      const hutang = p.amount - totalPaid
      grouped[contactId].andaHutang += hutang > 0 ? hutang : 0
    }

    if (activeTab === '1' || activeTab === '3')
      transactions.forEach(addTransaction)
    if (activeTab === '1' || activeTab === '2') pembelians.forEach(addPembelian)

    return Object.values(grouped)
      .map((g) => ({
        key: g.contactId.toString(),
        contactId: g.contactId,
        nama: g.nama,
        tipe:
          activeTab === '3'
            ? 'Pelanggan'
            : activeTab === '2'
            ? 'Supplier'
            : 'Semua',
        andaHutang: g.andaHutang,
        merekaHutang: g.merekaHutang,
      }))
      .filter((c) => c.nama.toLowerCase().includes(searchText.toLowerCase()))
  }, [
    transactions,
    pembelians,
    kontakPelanggan,
    kontakSupplier,
    activeTab,
    dateRange,
    searchText,
  ])

  const columns = [
    {
      title: 'Nama',
      dataIndex: 'nama',
      key: 'nama',
      render: (_: any, record: any) => (
        <Link to={`/customerdetail?contactId=${record.contactId}`}>
          {record.nama}
        </Link>
      ),
    },
    {
      title: 'Tipe Kontak',
      dataIndex: 'tipe',
      key: 'tipe',
      render: (text: string) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: 'Anda Hutang',
      dataIndex: 'andaHutang',
      key: 'andaHutang',
      sorter: (a: any, b: any) => a.andaHutang - b.andaHutang,
      defaultSortOrder: 'descend', // opsional, default descending
    },
    {
      title: 'Mereka Hutang',
      dataIndex: 'merekaHutang',
      key: 'merekaHutang',
      sorter: (a: any, b: any) => a.merekaHutang - b.merekaHutang,
    },
  ]

  const handleTabChange = (key: string) => {
    setActiveTab(key)
    setFetchWarehouseId(2) // sesuaikan warehouse
  }

  const loading =
    (activeTab === '2' ? loadingPembelian : loadingTransactions) ||
    (activeTab === '1' && (loadingTransactions || loadingPembelian))

  return (
    <div style={{ padding: 24, background: '#f5f5f5' }}>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <h2>Kontak</h2>
        <Space>
          <Button icon={<FileTextOutlined />}>Laporan</Button>
          <Button icon={<QuestionCircleOutlined />}>Panduan</Button>
          <Button icon={<AppstoreAddOutlined />}>Grup</Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate('/formtambahkontak')}
          >
            Tambah
          </Button>
          <Button icon={<ImportOutlined />}>Import</Button>
          <Button icon={<PrinterOutlined />}>Print</Button>
        </Space>
      </Row>

      <Tabs
        activeKey={activeTab}
        onChange={handleTabChange}
        style={{ marginBottom: 16 }}
      >
        <TabPane tab="Semua" key="1" />
        <TabPane tab="Supplier" key="2" />
        <TabPane tab="Pelanggan" key="3" />
      </Tabs>

      <Row justify="space-between" style={{ marginBottom: 8 }}>
        <Space>
          <RangePicker
            value={dateRange as any}
            onChange={(dates) => setDateRange(dates)}
            format="YYYY-MM-DD"
          />
          <Button icon={<FilterOutlined />}>Filter</Button>
        </Space>
        <Input.Search
          placeholder="Cari"
          style={{ width: 200 }}
          onChange={(e) => setSearchText(e.target.value)}
        />
      </Row>

      <Table
        loading={loading}
        columns={columns as any}
        dataSource={contactsData}
        pagination={{ pageSize: 30 }}
      />
    </div>
  )
}

export default KontakDashboard

import React, { useEffect, useState } from 'react'
import { Table, Input, Select, Modal, Form, Button } from 'antd'
import { useNavigate } from 'react-router-dom'
import {
  useGetBarangsQuery,
  useUpdateBarangMutation,
} from '../../hooks/barangHooks'

const { Option } = Select

const UpdateMultipleBarang: React.FC = () => {
  const { data: barangs, refetch } = useGetBarangsQuery()
  const updateBarang = useUpdateBarangMutation()
  const navigate = useNavigate()

  const [form] = Form.useForm()
  const [filterById, setFilterById] = useState<string | null>(null)
  const [editingBarang, setEditingBarang] = useState<any | null>(null)
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [massUpdateValue, setMassUpdateValue] = useState<number | null>(null)
  const [massUpdatePercent, setMassUpdatePercent] = useState<number | null>(null)
  const [massUpdateKeyword, setMassUpdateKeyword] = useState<string>('')
  const [isMassUpdating, setIsMassUpdating] = useState(false)
  const [displayedBarangs, setDisplayedBarangs] = useState<any[]>([])

  useEffect(() => {
    if (barangs) {
      const withDiscount = barangs.map((item) => ({
        ...item,
        percent_discount: item.percent_discount ?? null,
      }))
      setDisplayedBarangs(withDiscount)
    }
  }, [barangs])

  const handleMassPercentChange = (value: number) => {
    setMassUpdatePercent(value)
    setDisplayedBarangs((prev) =>
      prev.map((item) => ({
        ...item,
        percent_discount: value,
      }))
    )
  }

  const handleFilterById = (value: number) => {
    setFilterById(value as any)
  }

  const handleEditClick = (record: any) => {
    setEditingBarang(record)
    form.setFieldsValue(record)
    setIsModalVisible(true)
  }

  const handleSaveChanges = async () => {
    try {
      const values = await form.validateFields()
      await updateBarang.mutateAsync({ ...editingBarang, ...values })
      setIsModalVisible(false)
      setEditingBarang(null)
      refetch()
    } catch (error) {
      console.error('Failed to save changes:', error)
    }
  }

//   const handleMassUpdate = async () => {
//     if ((!massUpdateValue && !massUpdatePercent) || !massUpdateKeyword) return
//     setIsMassUpdating(true)

//     const matched = (barangs || []).filter((barang) =>
//       barang.name.toLowerCase().includes(massUpdateKeyword.toLowerCase())
//     )

//     for (const barang of matched) {
//       await updateBarang.mutateAsync({
//         ...barang,
//         ...(massUpdateValue !== null && { min_qty_sold: massUpdateValue }),
//         ...(massUpdatePercent !== null && { percent_discount: massUpdatePercent }),
//       })
//     }

//     Modal.success({
//       title: 'Berhasil',
//       content: `${matched.length} barang berhasil diupdate.`,
//     })

//     setMassUpdateValue(null)
//     setMassUpdatePercent(null)
//     setMassUpdateKeyword('')
//     setIsMassUpdating(false)
//     refetch()
//   }
const handleMassUpdate = async () => {
  if ((!massUpdateValue && !massUpdatePercent) || !massUpdateKeyword) return
  setIsMassUpdating(true)

  const matched = (barangs || []).filter((barang) =>
    barang.name.toLowerCase().includes(massUpdateKeyword.toLowerCase())
  )

  for (const barang of matched) {
    const percent = massUpdatePercent ?? barang.percent_discount ?? 0
    const hpp = Number(barang.hpp) || 0
    const hppWow = hpp * (1 - percent / 100)

    await updateBarang.mutateAsync({
      ...barang,
      ...(massUpdateValue !== null && { min_qty_sold: massUpdateValue }),
      ...(massUpdatePercent !== null && { percent_discount: percent }),
      hpp_wow: Math.round(hppWow), // ← INI DIA yang kamu mau simpan
    })
  }

  Modal.success({
    title: 'Berhasil',
    content: `${matched.length} barang berhasil diupdate.`,
  })

  setMassUpdateValue(null)
  setMassUpdatePercent(null)
  setMassUpdateKeyword('')
  setIsMassUpdating(false)
  refetch()
}

  const filteredBarangs = displayedBarangs.filter((barang) => {
    const matchesName = barang.name
      .toLowerCase()
      .includes(massUpdateKeyword.toLowerCase())
    const matchesId = filterById ? barang.id.toString() === filterById : true
    return matchesName && matchesId
  })

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id' },
  { title: 'Nama Barang', dataIndex: 'name', key: 'name' },

  {
    title: 'Meter',
    key: 'meter',
    render: (_: any, record: any) => {
      const match = record?.name?.match(/(\d+(?:[.,]\d+)?)\s*m/i)
      return match ? `${match[1]} m` : '-'
    },
  },

  { title: 'Kode Barang', dataIndex: 'code', key: 'code' },

  {
    title: 'Harga',
    dataIndex: 'price',
    key: 'price',
    render: (price: number | undefined) =>
      `Rp ${(price ?? 0).toLocaleString('id-ID')}`,
  },

  {
    title: 'Diskon HPP (%)',
    key: 'percent_discount',
    dataIndex: 'percent_discount',
    render: (value: number | undefined) => `${value ?? 0}%`,
  },

  {
    title: 'HPP/Lbr A',
    dataIndex: 'hpp',
    key: 'hpp',
    render: (price: number | undefined) =>
      `Rp ${(price ?? 0).toLocaleString('id-ID')}`,
  },

  {
    title: 'HPP wow',
    key: 'hpp_wow',
    render: (_: any, record: any) => {
      const hpp = Number(record?.hpp ?? 0)
      const percent = Number(record?.percent_discount ?? 0)
      const hppB = hpp * (1 - percent / 100)
      return `Rp ${hppB.toLocaleString('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      })}`
    },
  },

  {
    title: 'HPP/M B',
    key: 'hpp_per_meter_b',
    render: (_: any, record: any) => {
      const match = record?.name?.match(/(\d+(?:[.,]\d+)?)\s*m/i)
      if (!match) return '-'
      const meter = parseFloat(match[1].replace(',', '.'))
      if (!meter || meter <= 0) return '-'

      const hpp = Number(record?.hpp ?? 0)
      const percent = Number(record?.percent_discount ?? 0)
      const hppPerMeter = hpp / meter
      const hppPerMeterB = hppPerMeter * (1 - percent / 100)

      return `Rp ${hppPerMeterB.toLocaleString('id-ID', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      })}`
    },
  },

  { title: 'MIN QTY', dataIndex: 'min_qty_sold', key: 'min_qty_sold' },
  {
    title: 'Unit',
    dataIndex: ['unit', 'name'],
    key: 'unit',
  },
  {
    title: 'Kategori',
    dataIndex: 'pos_product_category_id',
    key: 'pos_product_category_id',
  },
]

  return (
    <div style={{ padding: 20 }}>
      <h2>Daftar Barang</h2>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <Input
          placeholder="Keyword nama barang (juga menyaring tabel)"
          style={{ width: 300 }}
          value={massUpdateKeyword}
          onChange={(e) => setMassUpdateKeyword(e.target.value)}
        />
        <Input
          placeholder="Nilai MIN QTY baru"
          type="number"
          style={{ width: 200 }}
          value={massUpdateValue ?? undefined}
          onChange={(e) => setMassUpdateValue(Number(e.target.value))}
        />
        <Input
          placeholder="Diskon % untuk HPP (contoh: 3.9)"
          type="number"
          style={{ width: 220 }}
          value={massUpdatePercent ?? undefined}
          onChange={(e) => handleMassPercentChange(Number(e.target.value))}
        />
        <Button
          type="primary"
          loading={isMassUpdating}
          disabled={!massUpdateKeyword}
          onClick={handleMassUpdate}
        >
          Update Barang Sesuai Keyword
        </Button>
      </div>

      <div style={{ marginBottom: 16, display: 'flex', gap: 16 }}>
        <Select
          allowClear
          showSearch
          placeholder="Pilih ID barang"
          style={{ width: '70%' }}
          optionFilterProp="label"
          filterOption={(input: any, option: any) =>
            option?.label?.toString().toLowerCase().includes(input.toLowerCase())
          }
          onChange={handleFilterById}
        >
          {barangs &&
            barangs.map((barang: any) => (
              <Option
                key={barang.id}
                value={barang.id.toString()}
                label={`${barang.id} - ${barang.name}`}
              >
                {barang.id} - {barang.name} - {barang.price} - {barang.code}
              </Option>
            ))}
        </Select>
        <Button type="primary" onClick={() => navigate('/tambahbarang')}>
          TAMBAH BARANG
        </Button>
      </div>

      <Table
        dataSource={filteredBarangs}
        columns={columns}
        rowKey={(record) => record.id}
        // pagination={{
        //   pageSize: 10,
        //   showSizeChanger: true,
        //   pageSizeOptions: ['10', '20', '50'],
        // }}
        pagination={false}
        onRow={(record) => ({
          onClick: () => handleEditClick(record),
        })}
      />

      <Modal
        title="Edit Barang"
        visible={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsModalVisible(false)}>Batal</Button>,
          <Button key="save" type="primary" onClick={handleSaveChanges}>Simpan</Button>,
        ]}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="Nama Barang" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="code" label="Kode Barang" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="price" label="Harga" rules={[{ required: true }]}>
            <Input type="number" />
          </Form.Item>
          <Form.Item name="hpp" label="HPP" rules={[{ required: true }]}>
            <Input type="number" />
          </Form.Item>
          <Form.Item name="min_qty_sold" label="MIN QTY" rules={[{ required: true }]}>
            <Input type="number" />
          </Form.Item>
          <Form.Item name="percent_discount" label="Persentase Diskon HPP">
            <Input type="number" placeholder="contoh: 3.9" />
          </Form.Item>
          <Form.Item name="pos_product_category_id" label="Kategori" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default UpdateMultipleBarang

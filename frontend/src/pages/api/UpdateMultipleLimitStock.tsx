import React, { useEffect, useState } from 'react'
import { Table, Input, Select, Modal, Form, Button } from 'antd'
import { useNavigate } from 'react-router-dom'
import {
  useGetBarangsQuery,
  useUpdateBarangMutation,
} from '../../hooks/barangHooks'
import { useGetoutletsQuery } from '../../hooks/outletHooks'

const { Option } = Select

const UpdateMultipleLimitStock: React.FC = () => {
  const { data: barangs, refetch } = useGetBarangsQuery()
  const updateBarang = useUpdateBarangMutation()
  const navigate = useNavigate()
  const { data: gudangs } = useGetoutletsQuery()
  console.log('Gudangs:', gudangs)
  const [form] = Form.useForm()
  const [filterCategory, setFilterCategory] = useState<any | null>(null)

  const [filterById, setFilterById] = useState<string | null>(null)
  const [editingBarang, setEditingBarang] = useState<any | null>(null)
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [massUpdateLimitStok, setmassUpdateLimitStok] = useState<number | null>(
    null
  )
  const [massUpdateIdOutlet, setmassUpdateIdOutlet] = useState<number[]>([])

  const [massUpdateKeyword, setMassUpdateKeyword] = useState<string>('')
  const [isMassUpdatingLimitStok, setisMassUpdatingLimitStok] = useState(false)
  const [isMassUpdatingIdOutlet, setisMassUpdatingIdOutlet] = useState(false)
  const [displayedBarangs, setDisplayedBarangs] = useState<any[]>([])
  const categoryOptions = React.useMemo(() => {
    const allCategories = (barangs || []).map((b) => b.pos_product_category_id)
    return Array.from(new Set(allCategories)).filter(Boolean)
  }, [barangs])

  useEffect(() => {
    if (barangs) {
      const withDiscount = barangs.map((item) => ({
        ...item,
        percent_discount: item.percent_discount ?? null,
      }))
      setDisplayedBarangs(withDiscount)
    }
  }, [barangs])

  const handleEditClick = (record: any) => {
    setEditingBarang(record)
    form.setFieldsValue(record)
    setIsModalVisible(true)
  }

  const handleUpdateLimitStock = async () => {
    if (massUpdateLimitStok === null || (!massUpdateKeyword && !filterCategory))
      return

    setisMassUpdatingLimitStok(true)

    const matched = (barangs || []).filter((barang) => {
      const nameMatch = massUpdateKeyword
        ? barang.name.toLowerCase().includes(massUpdateKeyword.toLowerCase())
        : true

      const categoryMatch = filterCategory
        ? barang.pos_product_category_id === filterCategory
        : true

      return nameMatch && categoryMatch
    })

    for (const barang of matched) {
      await updateBarang.mutateAsync({
        ...barang,
        ...(massUpdateLimitStok !== null && {
          limit_stok: massUpdateLimitStok,
        }),
      })
    }

    Modal.success({
      title: 'Berhasil',
      content: `${matched.length} barang berhasil diupdate.`,
    })

    setmassUpdateLimitStok(null)
    setMassUpdateKeyword('')
    setisMassUpdatingLimitStok(false)
    refetch()
  }

  const handleUpdateOutlet = async () => {
    if (
      (massUpdateIdOutlet === null && massUpdateIdOutlet === null) ||
      (!massUpdateKeyword && !filterCategory)
    )
      return

    setisMassUpdatingIdOutlet(true)

    const matched = (barangs || []).filter((barang) => {
      const nameMatch = massUpdateKeyword
        ? barang.name.toLowerCase().includes(massUpdateKeyword.toLowerCase())
        : true

      const categoryMatch = filterCategory
        ? barang.pos_product_category_id === filterCategory
        : true

      return nameMatch && categoryMatch
    })

    for (const barang of matched) {
      await updateBarang.mutateAsync({
        ...barang,
        ...(massUpdateIdOutlet.length > 0 && {
          id_outlet: massUpdateIdOutlet,
        }),
      })
    }

    Modal.success({
      title: 'Berhasil',
      content: `${matched.length} barang berhasil diupdate.`,
    })

    setmassUpdateIdOutlet([])
    setMassUpdateKeyword('')
    setisMassUpdatingIdOutlet(false)
    refetch()
  }

  const filteredBarangs = displayedBarangs.filter((barang) => {
    const matchesName = barang.name
      .toLowerCase()
      .includes(massUpdateKeyword.toLowerCase())
    const matchesId = filterById ? barang.id.toString() === filterById : true
    const matchesCategory = filterCategory
      ? barang.pos_product_category_id === filterCategory
      : true
    return matchesName && matchesId && matchesCategory
  })
  const categories = [
    { id: 5, name: 'ATAP' },
    { id: 8, name: 'BAUT' },
    { id: 12, name: 'TRIPLEK' },
    { id: 16, name: 'ASET TETAP KENDARAAN' },
    { id: 6, name: 'BESI BETON' },
    { id: 7, name: 'BAJA' },
    { id: 10, name: 'BESI KOTAK' },
    { id: 13, name: 'CET' },
    { id: 15, name: 'ASET TETAP BANGUNAN' },
    { id: 20, name: 'TANAH' },
    { id: 1, name: 'Other' },
    { id: 3, name: 'ASESORIS' },
    { id: 4, name: 'BESI' },
    { id: 9, name: 'GENTENG PASIR' },
    { id: 19, name: 'SPANDEK PASIR' },
    { id: 11, name: 'PIPA AIR' },
    { id: 17, name: 'MATERIAL PRODUKSI' },
    { id: 18, name: 'ASET TETAP PERALATAN' },
    { id: 21, name: 'KERAMIK' },
    { id: 2, name: 'PLAFON' },
    { id: 13, name: 'CET' },
    { id: 21, name: 'KERAMIK' },
    { id: 22, name: 'BAHAN BANGUNAN' },
  ]
  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: 'Nama Barang', dataIndex: 'name', key: 'name' },

    { title: 'Kode Barang', dataIndex: 'code', key: 'code' },

    { title: 'Limit Stok', dataIndex: 'limit_stok', key: 'limit_stok' },
    {
      title: 'Outlet',
      dataIndex: 'id_outlet',
      key: 'id_outlet',
      render: (id_outlet: any[]) => {
        const outletNames = id_outlet
          .map(
            (id) =>
              gudangs?.find((g) => g.id_outlet === String(id))?.nama_outlet
          )
          .filter(Boolean)
        return outletNames.join(', ') || '-'
      },
    },

    {
      title: 'Unit',
      dataIndex: ['unit', 'name'],
      key: 'unit',
    },
    {
      title: 'Kategori',
      dataIndex: 'pos_product_category_id',
      key: 'pos_product_category_id',
      render: (value: any) => categoryMap[value] || value,
    },
  ]
  const categoryMap = React.useMemo(() => {
    return categories.reduce((acc, cur) => {
      acc[cur.id] = cur.name
      return acc
    }, {} as Record<number, string>)
  }, [])

  return (
    <div style={{ padding: 20 }}>
      <h2>Daftar Barang</h2>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: 16,
        }}
      >
        <Select
          style={{ width: 400 }}
          mode="multiple"
          showSearch
          placeholder="Pilih outlet"
          optionFilterProp="label"
          value={massUpdateIdOutlet}
          onChange={(val) => setmassUpdateIdOutlet(val)}
          filterOption={(input, option) =>
            (option?.label as string)
              ?.toLowerCase()
              .includes(input.toLowerCase())
          }
          options={Array.from(
            new Map(
              (gudangs || []).map((outlet: any) => [
                outlet.id_outlet,
                {
                  label: outlet.nama_outlet,
                  value: outlet.id_outlet,
                },
              ])
            ).values()
          )}
        />
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: 16,
        }}
      >
        <Select
          placeholder="Kategori"
          style={{ width: 200 }}
          allowClear
          value={filterCategory ?? undefined}
          onChange={(value) => setFilterCategory(value || null)}
        >
          {categoryOptions.map((catId) => (
            <Option key={catId} value={catId}>
              {categoryMap[catId] || catId}
            </Option>
          ))}
        </Select>

        <Input
          placeholder="Filter Barang"
          style={{ width: 300 }}
          value={massUpdateKeyword}
          onChange={(e) => setMassUpdateKeyword(e.target.value)}
        />
        <Input
          placeholder="Set Limit Stok"
          type="number"
          style={{ width: 300 }}
          value={massUpdateLimitStok ?? undefined}
          onChange={(e) => setmassUpdateLimitStok(Number(e.target.value))}
        />

        <Button
          type="primary"
          loading={isMassUpdatingLimitStok}
          disabled={
            (massUpdateLimitStok === null && massUpdateIdOutlet === null) ||
            (!massUpdateKeyword && !filterCategory)
          }
          onClick={handleUpdateLimitStock}
        >
          Update Limit Qty
        </Button>
        <Button
          type="primary"
          loading={isMassUpdatingIdOutlet}
          disabled={
            (massUpdateIdOutlet === null && massUpdateIdOutlet === null) ||
            (!massUpdateKeyword && !filterCategory)
          }
          onClick={handleUpdateOutlet}
        >
          Update Id Outlet
        </Button>
      </div>

      <Table
        dataSource={filteredBarangs}
        columns={columns}
        rowKey={(record) => record.id}
        pagination={true as any}
        onRow={(record) => ({
          onClick: () => handleEditClick(record),
        })}
      />
    </div>
  )
}

export default UpdateMultipleLimitStock

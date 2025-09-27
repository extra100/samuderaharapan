import React, { useState, useEffect, useContext, useRef } from 'react'
import {
  Table,
  DatePicker,
  Button,
  Select,
  message,
  Spin,
  Modal,
  Card,
  Row,
  Col,
} from 'antd'
import dayjs from 'dayjs'
import { useWarehouseStock } from './fetchSemuaStok'
import UserContext from '../../contexts/UserContext'
import { useGetBarangsQuery } from '../../hooks/barangHooks'
import jsPDF from 'jspdf'
import 'jspdf-autotable'
const { RangePicker } = DatePicker
const { Option } = Select
import autoTable from 'jspdf-autotable'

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
]

const categoryMap = Object.fromEntries(
  categories.map((cat) => [cat.id, cat.name])
)

const WarehouseStockTable: React.FC = () => {
  const { data: barangs } = useGetBarangsQuery()
  const userContext = useContext(UserContext)
  const user = userContext?.user
  const printRef = useRef<HTMLDivElement>(null)

  const [selectedWarehouseId, setSelectedWarehouseId] = useState<number | null>(
    null
  )
  const [selectedDates, setSelectedDates] = useState<[string, string]>([
    dayjs().format('DD-MM-YYYY'),
    dayjs().format('DD-MM-YYYY'),
  ])
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null)
  const [categorySummaries, setCategorySummaries] = useState<
    { categoryName: string; totalValue: number }[]
  >([])
  const [loading, setLoading] = useState(true)
  const [isModalVisible, setIsModalVisible] = useState(true)

  const formattedDate = dayjs(selectedDates[0], 'DD-MM-YYYY').format(
    'YYYY-MM-DD'
  )

  useEffect(() => {
    if (user?.id_outlet) {
      setSelectedWarehouseId(Number(user.id_outlet))
    }
  }, [user])

  const handleDateChange = (dates: any, dateStrings: [string, string]) => {
    setSelectedDates(dateStrings)
  }

  const handleCategoryChange = (value: number) => {
    setSelectedCategory(value)
  }

  const { warehouseStock } = useWarehouseStock(
    formattedDate,
    selectedWarehouseId ?? 0
  )

  const filteredBarangs = selectedCategory
    ? barangs?.filter(
        (barang) => barang.pos_product_category_id === selectedCategory
      )
    : barangs

  const finalFilteredBarangs = filteredBarangs
    ?.map((barang) => {
      const stockData = warehouseStock?.find((stock) => stock.id === barang.id)
      return {
        ...barang,
        stock: stockData?.stock ?? 0,
        HPP: barang.price || '-', // fallback jika tidak ada
      }
    })
    .sort((a, b) => {
      const categoryA = categoryMap[a.pos_product_category_id] || ''
      const categoryB = categoryMap[b.pos_product_category_id] || ''
      return categoryA.localeCompare(categoryB)
    })
    .filter((barang) => barang.stock > 0)

  useEffect(() => {
    if (!finalFilteredBarangs) return

    const summaries: { [key: string]: number } = {}

    finalFilteredBarangs.forEach((item) => {
      const categoryName =
        categoryMap[item.pos_product_category_id] || 'Unknown'
      const hpp =
        typeof item.HPP === 'number' ? item.HPP : parseFloat(item.HPP || '0')
      const stock = typeof item.stock === 'number' ? item.stock : 0
      const totalValue = stock * hpp

      if (summaries[categoryName]) {
        summaries[categoryName] += totalValue
      } else {
        summaries[categoryName] = totalValue
      }
    })

    const formattedSummaries = Object.entries(summaries).map(
      ([categoryName, totalValue]) => ({
        categoryName,
        totalValue,
      })
    )

    setCategorySummaries(formattedSummaries)
  }, [finalFilteredBarangs])

  useEffect(() => {
    if (warehouseStock !== undefined && warehouseStock.length > 0) {
      setLoading(false)
    }
  }, [warehouseStock])

  const handlePrint = () => {
    if (printRef.current) {
      const printContent = printRef.current.innerHTML
      const newWindow = window.open('', '', 'width=900,height=500')
      newWindow?.document.write(`
        <html>
          <head>
            <title>Cetak Stok Gudang - ${user?.name}</title>
            <style>
              body { font-family: Arial, sans-serif; }
              table { width: 100%; border-collapse: collapse; margin-top: 10px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
            </style>
          </head>
          <body>
            <h2>Stok Gudang (${selectedDates[0]} - ${selectedDates[1]})</h2>
            <h3>Outlet: ${user?.name}</h3>
            ${printContent}
          </body>
        </html>
      `)
      newWindow?.document.close()
      newWindow?.print()
    }
  }

  const handleSavePDF = () => {
    const doc = new jsPDF()
    doc.text(`Stok Gudang (${selectedDates[0]} - ${selectedDates[1]})`, 14, 10)

    autoTable(doc, {
      head: [['No', 'Kode', 'Nama Barang', 'Kategori', 'Stok']],
      body:
        finalFilteredBarangs?.map((item, index) => [
          index + 1,
          item.code,
          item.name,
          categoryMap[item.pos_product_category_id] || 'Unknown',
          item.stock,
        ]) || [],
    })

    doc.save('stok_gudang.pdf')
    message.success('PDF berhasil disimpan!')
  }

  const columns = [
    {
      title: 'No',
      key: 'no',
      render: (_: any, __: any, index: number) => index + 1,
    },
    { title: 'Kode', dataIndex: 'code', key: 'code' },
    { title: 'Nama Barang', dataIndex: 'name', key: 'name' },
    {
      title: 'Kategori',
      dataIndex: 'pos_product_category_id',
      key: 'category',
      render: (id: number) => categoryMap[id] || 'Unknown',
    },
    { title: 'Stok', dataIndex: 'stock', key: 'stock' },
    { title: 'Fisik Stok', dataIndex: '', key: '' },
    { title: 'Selisih Stok', dataIndex: '', key: '' },
    { title: 'HPP', dataIndex: 'HPP', key: 'hpp' },
  ]

  return (
    <div>
      <Modal
        title="Penting!"
        visible={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={[]}
      >
        <p>
          Mohon untuk mengklik tombol <strong>Simpan PDF</strong> terlebih
          dahulu sebelum ada transaksi apapun. Ini sangat penting guna
          mengarsipkan stok per hari ini. <br />
          <br />
          <strong>WAJIB...... </strong>
        </p>
      </Modal>

      <RangePicker
        format="DD-MM-YYYY"
        onChange={handleDateChange}
        style={{ marginBottom: 16, marginRight: 16 }}
        defaultValue={[dayjs(), dayjs()]}
      />

      <Select
        placeholder="Pilih Kategori Produk"
        onChange={handleCategoryChange}
        allowClear
        style={{ width: 200, marginBottom: 16, marginRight: 16 }}
      >
        {categories.map((category) => (
          <Option key={category.id} value={category.id}>
            {category.name}
          </Option>
        ))}
      </Select>

      <Button
        type="primary"
        onClick={handlePrint}
        style={{ marginBottom: 16, marginRight: 16 }}
      >
        Print
      </Button>
      <Button
        type="primary"
        onClick={handleSavePDF}
        style={{ marginBottom: 16 }}
      >
        Simpan PDF
      </Button>

      {categorySummaries.length > 0 && (
        <div
          style={{ overflowX: 'auto', whiteSpace: 'nowrap', marginBottom: 24 }}
        >
          {categorySummaries.map((summary) => (
            <div
              key={summary.categoryName}
              style={{
                display: 'inline-block',
                marginRight: 16,
                verticalAlign: 'top',
                minWidth: 100,
              }}
            >
              <Card style={{ background: '#f7f7f7' }}>
                <div style={{ fontWeight: 'bold', fontSize: 14 }}>
                  {summary.categoryName}
                </div>
                <div style={{ fontSize: 14, color: '#333' }}>
                  {summary.totalValue.toLocaleString('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                  })}
                </div>
              </Card>
            </div>
          ))}

          <Card
            style={{
              background: '#e6f7ff',
              display: 'inline-block',
              minWidth: 150,
            }}
          >
            <div style={{ fontWeight: 'bold', fontSize: 16, color: '#1890ff' }}>
              Total Semua Aset
            </div>
            <div style={{ fontSize: 18, color: '#000' }}>
              {categorySummaries
                .reduce((total, item) => total + item.totalValue, 0)
                .toLocaleString('id-ID', {
                  style: 'currency',
                  currency: 'IDR',
                })}
            </div>
          </Card>
        </div>
      )}

      <div ref={printRef}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <Spin size="large" />
          </div>
        ) : (
          <Table
            dataSource={finalFilteredBarangs}
            columns={columns}
            rowKey="id"
            pagination={false}
          />
        )}
      </div>
    </div>
  )
}

export default WarehouseStockTable

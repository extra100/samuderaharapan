import React, { useState, useEffect, useContext, useRef } from 'react';
import {
  Table,
  DatePicker,
  Select,
  Spin,
  Card,
} from 'antd';
import dayjs from 'dayjs';
import { useWarehouseStock } from './fetchSemuaStok';
import UserContext from '../../contexts/UserContext';
import { useGetBarangsQuery } from '../../hooks/barangHooks';
const { RangePicker } = DatePicker;
const { Option } = Select;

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
];

const categoryMap = Object.fromEntries(categories.map((cat) => [cat.id, cat.name]));

const NilaiMaterialPerOutlet: React.FC = () => {
  const { data: barangs } = useGetBarangsQuery();
  const userContext = useContext(UserContext);
  const user = userContext?.user;
  const printRef = useRef<HTMLDivElement>(null);

  const [selectedWarehouseId, setSelectedWarehouseId] = useState<number | null>(null);
  const [selectedDates, setSelectedDates] = useState<[string, string]>([
    dayjs().format('DD-MM-YYYY'),
    dayjs().format('DD-MM-YYYY'),
  ]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [categorySummaries, setCategorySummaries] = useState<
    { categoryName: string; totalValue: number; itemCount: number }[]
  >([]);
  const [loading, setLoading] = useState(true);

  const formattedDate = dayjs(selectedDates[0], 'DD-MM-YYYY').format('YYYY-MM-DD');

  useEffect(() => {
    if (user?.id_outlet) {
      setSelectedWarehouseId(Number(user.id_outlet));
    }
  }, [user]);

  const handleDateChange = (_: any, dateStrings: [string, string]) => {
    setSelectedDates(dateStrings);
  };

  const handleCategoryChange = (value: number) => {
    setSelectedCategory(value);
  };

  const { warehouseStock } = useWarehouseStock(formattedDate, selectedWarehouseId ?? 0);

  const filteredBarangs = selectedCategory
    ? barangs?.filter((barang) => barang.pos_product_category_id === selectedCategory)
    : barangs;

    const finalFilteredBarangs = filteredBarangs
    ?.map((barang) => {
      const stockData = warehouseStock?.find((stock) => stock.id === barang.id);
      const hargaAsli = Number(barang.price);
      const hargaHPP = hargaAsli - 20.5;
  
      return {
        ...barang,
        stock: stockData?.stock ?? 0,
        HPP: barang.price
          ? hargaHPP.toLocaleString('id-ID', {
              minimumFractionDigits: 0,
              maximumFractionDigits: 0,
            })
          : '-',
      };
    })
    .sort((a, b) => {
      const categoryA = categoryMap[a.pos_product_category_id] || '';
      const categoryB = categoryMap[b.pos_product_category_id] || '';
      return categoryA.localeCompare(categoryB);
    })
    .filter((barang) => barang.stock > 0);
  

  useEffect(() => {
    if (!finalFilteredBarangs) return;

    const summaries: {
      [categoryName: string]: { totalValue: number; itemCount: number };
    } = {};

    finalFilteredBarangs.forEach((item) => {
      const categoryName = categoryMap[item.pos_product_category_id] || 'Unknown';
      const hpp = typeof item.HPP === 'number' ? item.HPP : parseFloat(item.HPP || '0');
      const stock = typeof item.stock === 'number' ? item.stock : 0;
      const totalValue = stock * hpp;

      if (summaries[categoryName]) {
        summaries[categoryName].totalValue += totalValue;
        summaries[categoryName].itemCount += 1;
      } else {
        summaries[categoryName] = {
          totalValue,
          itemCount: 1,
        };
      }
    });

    const formattedSummaries = Object.entries(summaries).map(
      ([categoryName, { totalValue, itemCount }]) => ({
        categoryName,
        totalValue,
        itemCount,
      })
    );

    setCategorySummaries(formattedSummaries);
  }, [finalFilteredBarangs]);

  useEffect(() => {
    if (warehouseStock !== undefined && warehouseStock.length > 0) {
      setLoading(false);
    }
  }, [warehouseStock]);
  
  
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
    { title: 'Harga', dataIndex: 'HPP', key: 'hpp' },
  ];


  return (
    <div>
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

      {categorySummaries.length > 0 && (
  <div style={{ overflowX: 'auto', whiteSpace: 'nowrap', marginBottom: 24 }}>
    {categorySummaries.map((summary) => {
      const getColorFromString = (str: string) => {
        const colors = [
          '#1890ff', '#52c41a', '#faad14', '#eb2f96',
          '#13c2c2', '#722ed1', '#f5222d', '#2f54eb',
          '#a0d911', '#fa541c',
        ];
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
          hash = str.charCodeAt(i) + ((hash << 5) - hash);
        }
        const index = Math.abs(hash) % colors.length;
        return colors[index];
      };

      const badgeColor = getColorFromString(summary.categoryName);

      return (
        <div
          key={summary.categoryName}
          style={{
            display: 'inline-block',
            marginRight: 16,
            verticalAlign: 'top',
            minWidth: 120,
          }}
        >
          <Card style={{ background: '#f7f7f7' }}>
            <div style={{ fontWeight: 'bold', fontSize: 14 }}>
              {summary.categoryName}{' '}
              <span
                style={{
                  backgroundColor: badgeColor,
                  color: 'white',
                  borderRadius: 12,
                  padding: '2px 8px',
                  fontSize: 12,
                  marginLeft: 8,
                }}
              >
                {summary.itemCount}
              </span>
            </div>
            <div style={{ fontSize: 14, color: '#333' }}>
              {summary.totalValue.toLocaleString('id-ID', {
                style: 'currency',
                currency: 'IDR',
              })}
            </div>
          </Card>
        </div>
      );
    })}

    <Card style={{ background: '#e6f7ff', display: 'inline-block', minWidth: 120 }}>
      <div style={{ fontWeight: 'bold', fontSize: 16, color: '#1890ff' }}>
        Total Semua Aset
      </div>
      <div style={{ fontSize: 14, color: '#000' }}>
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
          components={{
            body: {
              row: (props: any) => <tr {...props} style={{ fontSize: 20 }} />,
              cell: (props: any) => <td {...props} style={{ fontSize: 20 }} />,
            },
          }}
        />
        
        )}
      </div>
    </div>
  );
};

export default NilaiMaterialPerOutlet;

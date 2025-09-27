import React, { useState, useEffect, useContext, useMemo } from 'react'
import { Button, Col, DatePicker, Input, Row, Select, Table, Tag, Tooltip } from 'antd'

import { useGetTransaksisQuery, useGetTransactionsByContactQuery } from '../../hooks/transactionHooks'
import { useGetTransaksisQuerymu } from '../../hooks/transactionHooks'
import { useIdInvoice } from './takeSingleInvoice'
import UserContext from '../../contexts/UserContext'
import { useGetContactsQuery } from '../../hooks/contactHooks'
import { useLocation, useNavigate } from 'react-router-dom'
import { useGetoutletsQuery } from '../../hooks/outletHooks'
import dayjs from 'dayjs';
import { useGetFilteredContactsByOutletQuery } from '../../hooks/contactHooks'
import { useGetReturnByIdQuery } from '../../hooks/returnHooks'
import { useGetPindahByWarehouseAndDate, useGetPindahBywWarehouseAndDate } from '../../hooks/pindahHooks'
import { useGetReturByWarehouseAndDate } from '../../hooks/returnHooks'

const AuditQty: React.FC = () => {
  const { data } = useGetTransaksisQuery()
  const location = useLocation()

  const userContext = useContext(UserContext)
  const { user } = userContext || {}
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<any | null>(
    null
  )

  const [startDate, setStartDate] = useState<string | null>(null)
  const [endDate, setEndDate] = useState<string | null>(null)


  const {
    data: transaksi,
    isLoading,
    error,
  } = useGetTransaksisQuerymu(selectedWarehouseId, startDate, endDate)

  
  const { data: dataPindah } = useGetPindahByWarehouseAndDate(
    selectedWarehouseId,
    startDate,
    endDate
  );
  
  const { data: dataReturns } = useGetReturByWarehouseAndDate(
    selectedWarehouseId,
    startDate,
    endDate
  );
  
  // console.log({dataPindah})
  const contactIds = transaksi?.map((item) => item.contact_id);


  const itemNames = useMemo(() => {
    if ((!transaksi || transaksi.length === 0) && (!dataPindah || dataPindah.length === 0)) {
      return [];
    }
  
    const transaksiNames = transaksi
      ? transaksi.flatMap((transaction) =>
          transaction.items.map((item) => item.name)
        )
      : [];
  
    const pindahNames = dataPindah
      ? dataPindah.flatMap((pindah: any) =>
          pindah.items.map((item: any) => item.product_name)
        )
      : [];
      const returnNames = dataReturns
      ? dataPindah.flatMap((pindah: any) =>
          pindah.items.map((item: any) => item.name)
        )
      : [];
  
    const allNames = [...transaksiNames, ...pindahNames, ...returnNames];
  
    return [...new Set(allNames)]; // Hilangkan duplikat
  }, [transaksi, dataPindah, dataReturns]);
  
  

  const pelengganId = useMemo(() => {
    if (!transaksi || transaksi.length === 0) {
      return [];
    }
    const allNames = transaksi.flatMap((transaction) =>
      transaction.contacts.map((item) => item.id)
    );
    return [...new Set(allNames)];
  }, [transaksi]);
  const { data: contacts } = useGetContactsQuery()
  const { data: gudangs } = useGetoutletsQuery()

  useEffect(() => {
    if (user) {
      setSelectedWarehouseId(Number(user.id_outlet))
    }
  }, [user])
  const [selectedRefNumber, setSelectedRefNumber] = useState<string | null>(
    null
  )
  const { getIdAtInvoice } = useIdInvoice(selectedRefNumber || '')

  const handleRefNumberClick = (ref_number: string) => {
    setSelectedRefNumber(ref_number)
  }

  const [searchText, setSearchText] = useState<string>('')
  const selectedGudangName = selectedWarehouseId 
  ? gudangs?.find(contact => Number(contact.id_outlet) === selectedWarehouseId)?.nama_outlet 
  : null;
    const { data: pelanggan } = useGetFilteredContactsByOutletQuery(selectedGudangName as any)
    const selectedPelangganName = selectedWarehouseId 
    ? contacts?.find(contact => Number(contact.id) === selectedWarehouseId)?.name 
    : null;

  const getContactName = (contactId: string): string => {
    const contact = contacts?.find((contact: any) => contact.id === contactId);
    return contact?.name || 'Unknown';
  };
  const getWarehouseName = (warehouse_id: string | number) => {
    const warehouse = gudangs?.find(
      (gudang) => String(gudang.id_outlet) === String(warehouse_id)
    )
    return warehouse ? warehouse.nama_outlet : 'waiting...'
  }

  const formatDateForBackend = (dateString: string) => {
    const [day, month, year] = dateString.split('-')
    return `${year}-${month}-${day}`
  }
  const handleDateChange = (date: any, dateString: string) => {
    const formattedDate = formatDateForBackend(dateString) // Format tanggal
    setStartDate(formattedDate) // Set tanggal yang sudah diformat
    setEndDate(formattedDate) // Set tanggal yang sudah diformat
  }
  const handleDateChangeSampai = (date: any, dateString: string) => {
    const formattedDate = formatDateForBackend(dateString) // Format tanggal

    setEndDate(formattedDate) // Set tanggal yang sudah diformat
  }
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null)
  useEffect(() => {
    setStartDate(dayjs().format('YYYY-MM-DD'));
  }, []);
  useEffect(() => {
    setEndDate(dayjs().format('YYYY-MM-DD'));
  }, []);
  
  const getStatus = (transaction: any) => {
    const totalDownPayment = transaction.witholdings.reduce(
      (sum: number, witholding: any) => sum + (witholding.down_payment || 0),
      0
    )

    const due = transaction.amount - totalDownPayment

    if (due === 0 || due <= 0) {
      return 'Lunas'
    } else if (totalDownPayment > 0 && due > 0) {
      return 'Dibayar Sebagian'
    } else {
      return 'Belum Dibayar'
    }
  }
 
  const [searchContact, setSearchContact] = useState<string | undefined>()
  const [searchNamaBarang, setSearchNamaBarang] = useState<any | undefined>()
  const [searchQty, setSearchQty] = useState<any | undefined>()

  // console.log({searchQty})
  const [searchWarehouse, setSearchWarehouse] = useState<number | undefined>()
  const [searchStatus, setSearchStatus] = useState<string | undefined>()
  const [searchRef, setSearchRef] = useState('')
  const [searchPesan, setSearchPesan] = useState('')
  const { data: transactionsIdContact} = useGetTransactionsByContactQuery(searchContact as any);
  const handleSelectChange = (value: string) => {
    setSearchNamaBarang(value);
  };


  const qtyItems = useMemo(() => {
    if ((!transaksi || transaksi.length === 0) && (!dataPindah || dataPindah.length === 0) || !searchNamaBarang) {
      return [];
    }
  
    // Pastikan filter qty hanya dari barang yang benar-benar dipilih
    const transaksiQty = transaksi
      ?.flatMap((transaction) =>
        transaction.items
          .filter((item) => item.name?.toLowerCase() === searchNamaBarang.toLowerCase()) // Filter barang yang sama persis
          .map((item) => item.qty)
      ) ?? [];
  
    const pindahQty = dataPindah
      ?.flatMap((pindah: any) =>
        pindah.items
          .filter((item: any) => item.product_name?.toLowerCase() === searchNamaBarang.toLowerCase()) // Sama persis dengan barang yang dipilih
          .map((item: any) => item.qty)
      ) ?? [];
        const returQty = dataReturns
        ?.flatMap((retur: any) =>
          retur.items
            .filter((item: any) => item.name?.toLowerCase() === searchNamaBarang.toLowerCase()) // Sama persis dengan barang yang dipilih
            .map((item: any) => item.qty)
        ) ?? [];
    // Gabungkan hasil tanpa duplikat
    return [...new Set([...transaksiQty, ...pindahQty, returQty])];
  }, [transaksi, dataPindah, dataReturns, searchNamaBarang]);
  
  const [allData, setAllData] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]); // Awalnya array kosong


  // Pastikan filteredData tetap array biar gak error
  const safeFilteredData = Array.isArray(filteredData) ? filteredData : [];
  console.log({safeFilteredData})

  function normalizeData(data: any[] = [], type: "transaksi" | "pindah" | "retur") {
    return data.map((item) => ({
      id: item.id ?? item._id,
      ref_number: item.ref_number ?? "",
      trans_date: item.trans_date,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      contact_id: item.contact_id ?? null,
      warehouse_id: item.warehouse_id ?? item.from_warehouse_id, // tetap pisahkan from_warehouse_id
      to_warehouse_id: item.to_warehouse_id ?? null, // Tambahkan ini!
      jalur: type === "transaksi" ? item.jalur : type,
      status_id: item.status_id ?? null,
      amount: item.amount ?? 0,
      memo: item.memo ?? "",
      items: item.items?.map((itm: any) => ({
        id: itm.id,
        name: itm.product_name ?? itm.name,
        qty: itm.qty_minta ?? itm.qty,
        sku: itm.sku ?? "",
      })) ?? [],
    }))
  }
  
  
  useEffect(() => {
    if (dataPindah && transaksi && dataReturns) {
  
      const normalizedPindah = normalizeData(dataPindah, "pindah");
      const normalizedTransaksi = normalizeData(transaksi, "transaksi");
      const normalizedRetur = normalizeData(dataReturns, "retur");
  
      const combinedData = [...normalizedTransaksi, ...normalizedPindah, ...normalizedRetur];
      setAllData(combinedData);
  
    }
  }, [dataPindah, transaksi, dataReturns]); // Running saat dataPindah atau transaksi berubah
  
  // **Gunakan useEffect untuk filter data ketika allData berubah**
  useEffect(() => {
    if (!Array.isArray(allData) || allData.length === 0) {
      console.warn("⚠️ allData kosong atau bukan array!");
      setFilteredData([]);
      return;
    }
  
    const parsedQty = Number(searchQty);
  
    const filtered = allData
    .filter((transaction) => {
      if (!transaction || typeof transaction !== "object") return false;
      if (!searchStatus) return true;
  
      const statusText = getStatus(transaction);
      return statusText?.toLowerCase() === searchStatus.toLowerCase();
    })
    .filter(
      (transaction) =>
        transaction?.jalur === "penjualan" ||
        transaction?.jalur === "pindah" ||
        transaction?.jalur === "retur"
    )
    .filter((transaction) => {
      if (!searchRef) return true;
      return (
        transaction.memo?.toLowerCase()?.includes(searchRef.toLowerCase()) ||
        transaction.ref_number?.toLowerCase()?.includes(searchRef.toLowerCase())
      );
    })
    .filter((contact) =>
      !searchContact ? true : contact.contact_id === Number(searchContact)
    )
    .filter((transaction) => {
      if (!searchNamaBarang && !searchQty) return true;
  
      // Filter items berdasarkan Nama Barang & Qty dalam satu proses
      const filteredItems = transaction.items?.filter((item: any) => {
        const matchNama = searchNamaBarang
          ? item.name?.toLowerCase().includes(searchNamaBarang.toLowerCase())
          : true;
        const matchQty = searchQty ? item.qty === parsedQty : true;
  
        return matchNama && matchQty;
      });
  
      if (!filteredItems || filteredItems.length === 0) return false; // Exclude transaksi jika tidak ada item yang cocok
  
      transaction.items = filteredItems; // Update items supaya hanya yang cocok tersisa
      return true;
    })
    .sort(
      (a, b) =>
        (new Date(b.createdAt).getTime() || 0) -
        (new Date(a.createdAt).getTime() || 0)
    );
  
  setFilteredData(filtered);
  }
  , [allData, searchContact, searchNamaBarang, searchQty, searchStatus, searchRef]); // Running saat allData berubah  
  
  const [activeButton, setActiveButton] = useState('')
  const navigate = useNavigate()

// console.log({filteredData})
  const roundUpIndonesianNumber = (value: number | null): string => {
    if (value === null) return ''
    return new Intl.NumberFormat('id-ID', {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  
  const columns = [
    {
      title: 'No',
      key: 'no',
      render: (_: any, record: any, index: number) => (
        <Tooltip
          title={
            <table style={{ width: '350px', borderCollapse: 'collapse', backgroundColor: '#f8f9fa'}}>
              <thead>
                <tr style={{ backgroundColor: '#f1f1f1', borderBottom: '1px solid #e0e0e0' }}>
                  <th style={{ textAlign: 'left', padding: '8px', fontWeight: 'bold', color: '#595959' }}>Items</th>
                  <th style={{ textAlign: 'left', padding: '8px', fontWeight: 'bold', color: '#595959' }}>Qty</th>
                </tr>
              </thead>
              <tbody>
                {record.items.map((item: any) => (
                  <tr key={item._id}>
                    <td style={{ padding: '8px', color: '#595959' }}>{item.name}</td>
                    <td style={{ padding: '8px', color: '#595959' }}>{item.qty} {item.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          }
        >
          <span>{index + 1}</span>
        </Tooltip>
      ),
      width: 50,
    },
    {
        title: 'void?',
        dataIndex: 'reason_id',
        key: 'reason_id',
        render: (reason_id: string) => {
            if (reason_id === 'unvoid') {
                return '-';
            } else if (reason_id === 'void') {
                return <span style={{ color: 'red' }}>void</span>;
            }
            return reason_id; 
        },
    },
    
    
    
    {
      title: 'No. Invoice',
      dataIndex: 'ref_number',
      key: 'ref_number',
      render: (text: any, record: any) => (
        <a
          href={`/detailkledo/${record.ref_number}`}
          onClick={() => handleRefNumberClick(record.ref_number)}
        >
          {text}
        </a>
      ),
    },

    // {
    //   title: 'Pelanggan',
    //   dataIndex: 'contact_id',
    //   key: 'contact_id',
    //   render: (contact_id: any) => {
    //     const contact = contacts?.find((c) => c.id === contact_id);
    //     return contact ? contact.name : 'Unknown';
    //   },
    // },
    {
      title: 'Pelanggan',
      key: 'pelanggan',
      render: (_: any, record: any) => {
        // console.log('Record:', record); // Cek apakah `to_warehouse_id` ada
    
        if (record.to_warehouse_id) {
          const warehousePelanggan = gudangs?.find((g) => g.id_outlet === String(record.to_warehouse_id));
          return warehousePelanggan ? warehousePelanggan.nama_outlet : 'Unknown';
        } else {
          const contactPelanggan = contacts?.find((c) => c.id === record.contact_id);
          return contactPelanggan ? contactPelanggan.name : 'Unknown';
        }
      },
    },
    
    
    {
      title: 'Tanggal',
      dataIndex: 'trans_date',
      key: 'trans_date',
    },

    
        
    {
      title: 'batal',
      dataIndex: 'reason_id',
      key: 'reason_id',
    },
    
    {
      title: 'Outlet',
      dataIndex: 'warehouse_id',
      key: 'warehouse_name',
      render: (warehouseId: number) => getWarehouseName(warehouseId),
    },

  

      {
        title: 'Detail',
        key: 'ket',
        render: (_: any, record: any) => {
          // Filter items based on searchNamaBarang
          const filteredItems = searchNamaBarang
            ? record.items.filter((item: any) =>
                item.name.toLowerCase().includes(searchNamaBarang.toLowerCase())
              )
            : record.items;
  
          return (
            <div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ border: '1px solid #ddd', padding: '8px' }}>Name</th>
                    <th style={{ border: '1px solid #ddd', padding: '8px' }}>Qty Terjual</th>
                    <th style={{ border: '1px solid #ddd', padding: '8px' }}>Stok Terkini</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((item: any) => (
                    <tr key={item.id}>
                      <td style={{ border: '1pnx solid #ddd', padding: '8px' }}>{item.name}</td>
                      <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>
                        {item.qty}
                      </td>
                      <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>
                        {item.qty_update}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        },
      },
 
  ]

  return (
    <>
      <h1>Daftar Transaksi</h1>

      <div id="btn-filter-status-container" style={{ display: 'inline-flex' }}>
       
      </div>
    

      <Row gutter={16} style={{ marginBottom: 16, marginTop: 16 }}>
        <Col>
          <DatePicker
            placeholder="Dari Tanggal"
            defaultValue={dayjs()} // Tanggal default adalah hari ini

            format="DD-MM-YYYY"
            onChange={(date, dateString) => handleDateChange(date, dateString as any)} // Panggil fungsi handleDateChange
          />
        </Col>
        <Col>
          <DatePicker
            placeholder="Sampai Tanggal"
            format="DD-MM-YYYY"
            onChange={(date, dateString) =>
              handleDateChangeSampai(date, dateString as any)
            } // Panggil fungsi handleDateChange
          />
        </Col>
        <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col>
          <Input
            placeholder="Cari Detail"
            value={searchRef}
            onChange={(e) => setSearchRef(e.target.value)}
            style={{ width: 200 }}
          />
        </Col>
        <Col>
          <Select
            placeholder="Pilih Nama Kontak"
            value={searchContact}
            onChange={(value) => setSearchContact(value)}
            style={{ width: 200 }}
            allowClear
            showSearch
            optionFilterProp="children"
            filterOption={(input, option) =>
              (option?.children as any).toLowerCase().includes(input.toLowerCase())
            }
          >
            {pelengganId?.map((id) => {
              const contact = contacts?.find((contact) => contact.id === id);
              return (
                <Select.Option key={id} value={id}>
                  {contact?.name || "Nama Tidak Ditemukan"}
                </Select.Option>
              );
            })}
          </Select>
        </Col>

        <Col>
          <Select
            showSearch
            placeholder="Pilih Nama Barang"
            style={{ width: 300 }}
            allowClear
            onChange={handleSelectChange} // Handler untuk menangani perubahan nilai
            filterOption={(input, option) =>
              (option?.children as any).toLowerCase().includes(input.toLowerCase())
            }
          >
            {itemNames.map((name: any) => (
              <Select.Option key={name} value={name}>
                {name}
              </Select.Option>
            ))}
          </Select>
        </Col>

        <Col>


 <Select
  placeholder="Pilih Jumlah Qty"
  value={searchQty}
  onChange={(value) => setSearchQty(value)}
  style={{ width: 200 }}
  allowClear
  showSearch
  optionFilterProp="children"
  filterOption={(input, option) =>
    String(option?.children).toLowerCase().includes(input.toLowerCase())
  }
>
  {qtyItems?.map((qty) => (
    <Select.Option key={qty} value={qty}>
      {qty}
    </Select.Option>
  ))}
</Select>


        </Col>


          <Col>
            <Select
              placeholder="Pilih Status"
              value={searchStatus}
              onChange={(value) => setSearchStatus(value)}
              style={{ width: 200 }}
              allowClear
            >
              <Select.Option value="Lunas">Lunas</Select.Option>
              <Select.Option value="Dibayar Sebagian">
                Dibayar Sebagian
              </Select.Option>
              <Select.Option value="Belum Dibayar">Belum Dibayar</Select.Option>
            </Select>
          </Col>
        </Row>
      </Row>
     
      <Table
  key={safeFilteredData.length} // Paksa re-render
  dataSource={safeFilteredData || []}
  columns={columns}
  rowKey="id"
  pagination={{ pageSize: 100 }}

       
      />
    </>
  )
}

export default AuditQty
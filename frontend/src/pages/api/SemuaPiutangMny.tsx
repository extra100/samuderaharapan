import React, { forwardRef, useRef } from 'react'
import { Button, Table, message } from 'antd'
import { formatDate } from './FormatDate'
import { useReactToPrint } from 'react-to-print'
import { TakePiutangToPerContactStatusIdAndMemoMnyTanpaContact } from './TakePiutangToPerContactStatusIdAndMemoMnyTanpaContact'

import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import { useGetWarehousesQuery } from '../../hooks/warehouseHooks'
import { useGetContactsQuery } from '../../hooks/contactHooks'

const SemuaPiutangMny = forwardRef<HTMLDivElement>((props, ref) => {
  const statusIds = '2,1'
  const { takedueanContactStatusIdandMemoMnyTanpaContact } =
    TakePiutangToPerContactStatusIdAndMemoMnyTanpaContact('MNY', statusIds)
  const { data: contacts } = useGetContactsQuery()

  const contactGroupMap = new Map<number, string>()

  contacts?.forEach((contact) => {
    if (contact.group?.name) {
      contactGroupMap.set(contact.id, contact.group.name)
    }
  })

  const columns = [
    {
      title: 'No',
      key: 'no',
      render: (_text: any, _record: any, index: any) => index + 1,
    },
    {
      title: 'Referensi',
      key: 'references',
      render: (_: any, record: any) => {
        let href = ''
        if (
          record.ref_number.startsWith('IBO') ||
          record.ref_number.startsWith('UBI')
        ) {
          href = `/detailkledo/${record.ref_number}`
        } else if (record.ref_number.startsWith('MNY')) {
          href = `https://app.kledo.com/#/debit-memo/detail/${record.id}`
        } else if (record.ref_number.startsWith('INV')) {
          href = `https://app.kledo.com/#/sales/invoices/detail/${record.id}`
        }
        return (
          <div style={{ textAlign: 'left', width: 180 }}>
            <a
              href={href}
              style={{ color: 'blue', textDecoration: 'none', fontSize: 10 }}
              target="_blank"
              rel="noopener noreferrer"
            >
              {record.ref_number}
            </a>
          </div>
        )
      },
      sorter: (a: any, b: any) => a.ref_number.localeCompare(b.ref_number),
    },
    {
      title: 'Pelanggan',
      dataIndex: 'name',
      key: 'name',
      render: (value: string) => value || '0',
      sorter: (a: any, b: any) => (a.name || '').localeCompare(b.name || ''),
    },
    {
      title: 'Group',
      dataIndex: 'contact_id',
      key: 'nama_group',
      render: (contact_id: number) => contactGroupMap.get(contact_id) || '-',
      sorter: (a: any, b: any) => {
        const groupA = contactGroupMap.get(a.contact_id) || ''
        const groupB = contactGroupMap.get(b.contact_id) || ''
        return groupA.localeCompare(groupB)
      },
    },
    {
      title: 'Tgl. Trans',
      dataIndex: 'trans_date',
      key: 'trans_date',
      align: 'left',
      ellipsis: true,
      render: (value: string) => formatDate(value),
      sorter: (a: any, b: any) => {
        // Asumsikan trans_date dalam format ISO atau parse-able date string
        return (
          new Date(a.trans_date).getTime() - new Date(b.trans_date).getTime()
        )
      },
    },
    {
      title: 'Progress',
      key: 'progress_pembayaran',
      render: (_: any, record: any) => {
        const progress = (record.amount_after_tax || 0) - (record.due || 0)
        return <span>{progress.toLocaleString()}</span>
      },
      sorter: (a: any, b: any) => {
        const progressA = (a.amount_after_tax || 0) - (a.due || 0)
        const progressB = (b.amount_after_tax || 0) - (b.due || 0)
        return progressA - progressB
      },
    },
    {
      title: 'Nilai Nota',
      dataIndex: 'amount_after_tax',
      key: 'amount_after_tax',
      render: (value: number) => value?.toLocaleString() || '0',
      sorter: (a: any, b: any) =>
        (a.amount_after_tax || 0) - (b.amount_after_tax || 0),
    },
    {
      title: 'Hutang',
      dataIndex: 'due',
      key: 'due',
      render: (value: number) => value?.toLocaleString() || '0',
      sorter: (a: any, b: any) => (a.due || 0) - (b.due || 0),
    },
  ]

  const componentRef = useRef<HTMLDivElement>(null)

  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
  })

  const handleSaveExcel = () => {
    const data = takedueanContactStatusIdandMemoMnyTanpaContact.map((item) => ({
      Referensi: item.ref_number,
      'Nama Pelanggan': item.name,
      'Tgl. Trans': formatDate(item.trans_date),
      'Progress Pembayaran': (item.amount_after_tax || 0) - (item.due || 0),
      'Nilai Nota': item.amount_after_tax,
      Hutang: item.due,
    }))
    const worksheet = XLSX.utils.json_to_sheet(data)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Piutang')

    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
    })
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' })

    saveAs(blob, 'semua-piutang-mny.xlsx')
    message.success('Excel berhasil disimpan!')
  }

  return (
    <div
      ref={componentRef}
      style={{
        width: '310mm',
        minHeight: '297mm',
        padding: '13mm',
        backgroundColor: '#fff',
        boxShadow: '0px 0px 10px rgba(0,0,0,0.1)',
      }}
    >
      <Table
        dataSource={takedueanContactStatusIdandMemoMnyTanpaContact}
        columns={columns as any}
        rowKey="ref_number"
        pagination={false}
        style={{ width: '100%', marginBottom: 30 }}
        summary={(pageData) => {
          let totalProgress = 0
          let totalAmount = 0
          let totalDue = 0

          pageData.forEach(({ amount_after_tax, due }) => {
            const afterTax = amount_after_tax || 0
            const dueValue = due || 0
            totalAmount += afterTax
            totalDue += dueValue
            totalProgress += afterTax - dueValue
          })

          return (
            <Table.Summary fixed="bottom">
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={5}>
                  <strong>Total</strong>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={5}>
                  <div style={{ textAlign: 'right' }}>
                    <strong>{totalProgress.toLocaleString('id-ID')}</strong>
                  </div>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={6}>
                  <div style={{ textAlign: 'right' }}>
                    <strong>{totalAmount.toLocaleString('id-ID')}</strong>
                  </div>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={7}>
                  <div style={{ textAlign: 'right' }}>
                    <strong>{totalDue.toLocaleString('id-ID')}</strong>
                  </div>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            </Table.Summary>
          )
        }}
      />

      <Button
        className="no-print"
        onClick={handlePrint}
        style={{ color: '#AF8700', borderColor: '#AF8700', marginRight: 10 }}
      >
        Print Surat Jalan
      </Button>
      <Button
        type="primary"
        onClick={handleSaveExcel}
        style={{ marginBottom: 16, marginRight: 8 }}
      >
        Simpan Excel
      </Button>
    </div>
  )
})

export default SemuaPiutangMny

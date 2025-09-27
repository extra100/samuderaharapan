import React from 'react'
import { Spin, Alert, Button } from 'antd'
import { useFetchInvoices } from './useInvoicesByWarehouse' // versi refactor

const InvoiceTable: React.FC = () => {
  const { loading, invoices, saveInvoice } = useFetchInvoices()

  return (
    <div style={{ padding: 20 }}>
      <h2>Sinkronisasi Invoice ke Internal DB</h2>

      {loading && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Spin tip="Sedang fetch invoice..." />
          <span>Harap tunggu, proses fetch sedang berjalan...</span>
        </div>
      )}

      {!loading && invoices.length === 0 && (
        <Alert
          message="Tidak ada invoice yang ditemukan"
          type="info"
          showIcon
        />
      )}

      {!loading && invoices.length > 0 && (
        <div>
          <Alert
            message={`Ditemukan ${invoices.length} invoice`}
            type="success"
            showIcon
            style={{ marginBottom: 16 }}
          />

          {/* Tombol bulk save */}
          <Button
            type="primary"
            onClick={() => {
              invoices.forEach((inv) => saveInvoice(inv))
            }}
            style={{ marginBottom: 16 }}
          >
            Simpan Semua Invoice ke DB
          </Button>

          {/* List invoice dengan tombol save individual */}
          {invoices.map((inv) => (
            <div key={inv.id} style={{ marginBottom: 10 }}>
              <span>
                {inv.id} - {inv.status_id}
              </span>
              <Button
                size="small"
                style={{ marginLeft: 8 }}
                onClick={() => saveInvoice(inv)}
              >
                Simpan
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default InvoiceTable

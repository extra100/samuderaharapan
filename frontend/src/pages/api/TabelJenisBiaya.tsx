import React from 'react'
import { Table, Spin, Button } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { FinanceAccountSuggestion, useFinanceAccountSuggestion } from './GetJenisBiayaKledo'

const TabelJenisBiaya: React.FC = () => {
  const { loading, loadingMore, financeAccounts } = useFinanceAccountSuggestion()

  const columns: ColumnsType<FinanceAccountSuggestion> = [
    { title: 'ID', dataIndex: 'id', key: 'id' },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Ref Code', dataIndex: 'ref_code', key: 'ref_code' },
    { title: 'Formatted', dataIndex: 'formatted', key: 'formatted' },
    { title: 'Category ID', dataIndex: 'finance_account_category_id', key: 'finance_account_category_id' },
    { title: 'Account Category', dataIndex: ['account_category', 'name'], key: 'account_category' },
  ]

  const handleSaveJSON = () => {
    const json = JSON.stringify(financeAccounts, null, 2) // rapi dengan indentasi
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'finance_accounts.json'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div style={{ padding: 24 }}>
      {loading && (
        <div style={{ textAlign: 'center', padding: '30px 0' }}>
          <Spin size="large" />
          <div>Loading data pertama...</div>
        </div>
      )}

      {!loading && (
        <>
          <div style={{ marginBottom: 16 }}>
            <Button type="primary" onClick={handleSaveJSON}>
              Simpan JSON
            </Button>
          </div>

          <Table
            columns={columns}
            dataSource={financeAccounts}
            rowKey="id"
            pagination={{ pageSize: 15 }}
          />

          {loadingMore && (
            <div style={{ textAlign: 'center', marginTop: 16 }}>
              <Spin />
              <div>Memuat data berikutnya...</div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default TabelJenisBiaya

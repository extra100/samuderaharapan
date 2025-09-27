import React from 'react'
import { Table, Button, message, Space } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { useBankAccountSuggestions } from './AccountCategory'
import { useAddBankAccount } from '../../hooks/bankAccountHooks'

const BankAccount: React.FC = () => {
  const { masihLoading, bankAccounts } = useBankAccountSuggestions(1)
  const { mutate: addBankAccount, isLoading: isSaving } = useAddBankAccount()

  const handleSaveAll = () => {
    if (!bankAccounts || bankAccounts.length === 0) {
      message.warning('Tidak ada data untuk disimpan.')
      return
    }

    bankAccounts.forEach((account) => {
      addBankAccount(account as any, {
        onSuccess: () => {
          message.success(`Berhasil simpan ${account.name}`)
        },
        onError: () => {
          message.error(`Gagal simpan ${account.name}`)
        },
      })
    })
  }

  const columns: ColumnsType<any> = [
    {
      title: 'Nama Akun',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Kategori',
      dataIndex: ['account_category', 'name'],
      key: 'account_category',
    },
    {
      title: 'Ref Code',
      dataIndex: 'ref_code',
      key: 'ref_code',
    },
  ]

  return (
    <Space direction="vertical" style={{ width: '100%' }}>
      <Button
        type="primary"
        onClick={handleSaveAll}
        loading={isSaving}
        disabled={masihLoading || bankAccounts.length === 0}
      >
        Simpan Semua Akun Bank
      </Button>

      <Table
        loading={masihLoading}
        dataSource={bankAccounts}
        columns={columns}
        rowKey="id"
        pagination={{ pageSize: 100 }}
      />
    </Space>
  )
}

export default BankAccount

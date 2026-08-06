<template>
  <div>
    <BasicTable @register="registerTable">
      <template #toolbar>
        <a-button type="primary" v-auth="'demo:demo_class:add'" preIcon="ant-design:plus-outlined" @click="handleCreate">新增</a-button>
        <a-button v-auth="'demo:demo_class:deleteBatch'" preIcon="ant-design:delete-outlined" @click="handleDeleteBatch">批量删除</a-button>
        <a-button color="error" v-auth="'demo:demo_class:importExcel'" preIcon="ant-design:import-outlined" @click="handleImportXls">导入</a-button>
        <a-button v-auth="'demo:demo_class:exportXls'" preIcon="ant-design:export-outlined" @click="handleExportXls">导出</a-button>
      </template>
      <template #action="{ record }">
        <TableAction :actions="getTableAction(record)" />
      </template>
    </BasicTable>
    <DemoClassModal @register="registerModal" @success="handleSuccess" />
  </div>
</template>

<script lang="ts" setup>
import { BasicTable, useTable, TableAction } from '/@/components/Table';
import { useListPage } from '/@/hooks/system/useListPage';
import { useModal } from '/@/components/Modal';
import DemoClassModal from './components/DemoClassModal.vue';
import { columns, searchFormSchema, superQuerySchema } from './DemoClass.data';
import { list, deleteOne, batchDelete, getExportUrl, getImportUrl } from './DemoClass.api';

const [registerModal, { openModal }] = useModal();
const [registerTable, { reload }] = useTable({
  title: '班级管理',
  api: list,
  columns,
  formConfig: { schemas: searchFormSchema },
  useSearchForm: true,
  showTableSetting: true,
  bordered: true,
  showIndexColumn: false,
  actionColumn: { title: '操作', dataIndex: 'action', width: 200, fixed: 'right', slots: { customRender: 'action' } },
});

useListPage({
  tableProps: { title: '班级管理', api: list, columns, useSearchForm: true, formConfig: { schemas: searchFormSchema } },
  exportConfig: { name: '班级管理', url: getExportUrl },
  importConfig: { url: getImportUrl },
});

function handleCreate() {
  openModal(true, { isUpdate: false, showFooter: true });
}

function handleEdit(record) {
  openModal(true, { record, isUpdate: true, showFooter: true });
}

function handleDelete(record) {
  deleteOne({ id: record.id }, handleSuccess);
}

function handleDeleteBatch() {
  batchDelete({}, handleSuccess);
}

function handleSuccess() {
  reload();
}

function getTableAction(record) {
  return [
    { label: '编辑', onClick: handleEdit.bind(null, record), auth: 'demo:demo_class:edit' },
    { label: '删除', onClick: handleDelete.bind(null, record), auth: 'demo:demo_class:delete', popConfirm: { title: '确认删除', confirm: handleDelete.bind(null, record) } },
  ];
}

function handleImportXls() {
  // Import handled by useListPage
}

function handleExportXls() {
  // Export handled by useListPage
}
</script>

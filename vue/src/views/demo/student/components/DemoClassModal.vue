<template>
  <BasicModal @register="registerModal" :title="title" destroyOnClose @ok="handleSubmit" :width="900">
    <BasicForm @register="registerForm" :disabled="formDisabled" />
    <a-tabs v-model:activeKey="activeKey">
      <a-tab-pane tab="学生列表" key="demoStudent" :forceRender="true">
        <JVxeTable
          ref="demoStudentTable"
          :loading="demoStudentTable.loading"
          :dataSource="demoStudentTable.dataSource"
          :columns="demoStudentTable.columns"
          :toolbar="true"
          :dragSort="true"
          :maxHeight="300"
          rowNumber
        />
      </a-tab-pane>
      <a-tab-pane tab="学生证" key="demoStudentCard">
        <DemoStudentCardForm ref="demoStudentCardForm" :disabled="formDisabled" />
      </a-tab-pane>
      <a-tab-pane tab="课程关联" key="demoStudentCourse">
        <JVxeTable
          ref="demoStudentCourseTable"
          :loading="demoStudentCourseTable.loading"
          :dataSource="demoStudentCourseTable.dataSource"
          :columns="demoStudentCourseTable.columns"
          :toolbar="true"
          :maxHeight="300"
          rowNumber
        />
      </a-tab-pane>
    </a-tabs>
  </BasicModal>
</template>

<script lang="ts">
import { defineComponent, ref, unref, reactive } from 'vue';
import { BasicModal, useModalInner } from '/@/components/Modal';
import { BasicForm, useForm } from '/@/components/Form';
import { JVxeTable } from '/@/components/jeecg/JVxeTable';
import DemoStudentCardForm from './DemoStudentCardForm.vue';
import { formSchema, demoStudentColumns, demoStudentCourseColumns } from '../DemoClass.data';
import {
  saveOrUpdate, queryById,
  queryDemoStudentByMainId, saveDemoStudent, editDemoStudent, deleteDemoStudent,
  queryDemoStudentCardByStudentId, saveDemoStudentCard, editDemoStudentCard,
  queryDemoStudentCourseByStudentId, saveDemoStudentCourse, editDemoStudentCourse,
} from '../DemoClass.api';
import { defHttp } from '/@/utils/http/axios';
import { useMessage } from '/@/hooks/web/useMessage';

const { createMessage } = useMessage();

export default defineComponent({
  name: 'DemoClassModal',
  components: { BasicModal, BasicForm, JVxeTable, DemoStudentCardForm },
  emits: ['success', 'register'],
  setup(_, { emit }) {
    const isUpdate = ref(false);
    const formDisabled = ref(false);
    const title = ref('');
    const activeKey = ref('demoStudent');

    const [registerForm, { setFieldsValue, resetFields, validate }] = useForm({
      labelWidth: 120,
      schemas: formSchema,
      showActionButtonGroup: false,
      baseColProps: { span: 24 },
    });

    const demoStudentTable = reactive({
      loading: false,
      dataSource: [],
      columns: demoStudentColumns,
    });

    const demoStudentCourseTable = reactive({
      loading: false,
      dataSource: [],
      columns: demoStudentCourseColumns,
    });

    const demoStudentCardForm = ref();
    const demoStudentTableRef = ref();
    const demoStudentCourseTableRef = ref();

    const [registerModal, { setModalProps, closeModal }] = useModalInner(async (data) => {
      await reset();
      setModalProps({ confirmLoading: false, showCancelBtn: data?.showFooter, showOkBtn: data?.showFooter });
      isUpdate.value = !!data?.isUpdate;
      formDisabled.value = !data?.showFooter;
      title.value = isUpdate.value ? '编辑班级' : '新增班级';
      if (unref(isUpdate)) {
        await setFieldsValue({ ...data.record });
      }
    });

    async function reset() {
      await resetFields();
      activeKey.value = 'demoStudent';
      demoStudentTable.dataSource = [];
      demoStudentCourseTable.dataSource = [];
      demoStudentCardForm.value?.resetFields();
    }

    async function handleSubmit() {
      try {
        const values = await validate();
        if (unref(isUpdate)) {
          await saveOrUpdate(values, true);
        } else {
          await saveOrUpdate(values, false);
        }
        createMessage.success('保存成功');
        emit('success');
        closeModal();
      } catch (e) {
        console.error(e);
      }
    }

    return {
      registerModal, registerForm,
      isUpdate, formDisabled, title, activeKey,
      demoStudentTable, demoStudentCourseTable,
      demoStudentCardForm, demoStudentTableRef, demoStudentCourseTableRef,
      handleSubmit, reset,
    };
  },
});
</script>

<template>
  <div style="padding: 16px 0">
    <BasicForm @register="registerForm" :disabled="disabled" />
  </div>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue';
import { BasicForm, useForm } from '/@/components/Form';
import { demoStudentCardFormSchema } from '../DemoClass.data';
import { defHttp } from '/@/utils/http/axios';

export default defineComponent({
  name: 'DemoStudentCardForm',
  components: { BasicForm },
  emits: ['register'],
  props: {
    disabled: { type: Boolean, default: false },
  },
  setup(props, { emit }) {
    const [registerForm, { setProps, resetFields, setFieldsValue, getFieldsValue, validate, scrollToField }] = useForm({
      labelWidth: 120,
      schemas: demoStudentCardFormSchema,
      showActionButtonGroup: false,
      baseColProps: { span: 24 },
    });

    function initFormData(url, id) {
      if (id) {
        defHttp.get({ url, params: { id } }, { isTransformResponse: false }).then((res) => {
          if (res.success && res.result && res.result.length > 0) {
            setFieldsValue({ ...res.result[0] });
          }
        });
      }
      setProps({ disabled: props.disabled });
    }

    function getFormData() {
      let formData = getFieldsValue();
      Object.keys(formData).map((k) => {
        if (formData[k] instanceof Array) {
          formData[k] = formData[k].join(',');
        }
      });
      return [formData];
    }

    function validateForm(index) {
      return new Promise((resolve, reject) => {
        validate()
          .then(() => resolve(undefined))
          .catch(({ errorFields }) => {
            return reject({ error: 'VALIDATE_FAILED', index, errorFields, scrollToField });
          });
      });
    }

    return { registerForm, resetFields, initFormData, getFormData, validateForm };
  },
});
</script>

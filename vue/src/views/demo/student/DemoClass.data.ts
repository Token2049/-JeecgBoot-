import { FormSchema } from '/@/components/Form';
import { BasicColumn } from '/@/components/Table';
import { JVxeTypes, JVxeColumn } from '/@/components/jeecg/JVxeTable/types';

// ========== 主表：班级 ==========

export const columns: BasicColumn[] = [
  { title: '班级名', align: 'center', dataIndex: 'className' },
  { title: '年级', align: 'center', dataIndex: 'grade' },
  { title: '创建时间', align: 'center', dataIndex: 'createTime' },
];

export const formSchema: FormSchema[] = [
  { label: '', field: 'id', component: 'Input', show: false },
  { label: '班级名', field: 'className', component: 'Input', componentProps: { placeholder: '请输入班级名' },
    dynamicRules: () => [{ required: true, message: '请输入班级名!' }] },
  { label: '年级', field: 'grade', component: 'Input', componentProps: { placeholder: '请输入年级' } },
];

export const searchFormSchema: FormSchema[] = [
  { label: '班级名', field: 'className', component: 'JInput', colProps: { span: 6 } },
  { label: '年级', field: 'grade', component: 'JInput', colProps: { span: 6 } },
];

export const superQuerySchema = {
  className: { title: '班级名', order: 0, view: 'text', type: 'string' },
  grade: { title: '年级', order: 1, view: 'text', type: 'string' },
};

// ========== 一对多子表：学生 JVxeColumns ==========

export const demoStudentColumns: JVxeColumn[] = [
  { title: '姓名', key: 'name', type: JVxeTypes.input, width: '150px', placeholder: '请输入${title}', defaultValue: '',
    validateRules: [{ required: true, message: '${title}不能为空' }] },
  { title: '年龄', key: 'age', type: JVxeTypes.inputNumber, width: '100px', defaultValue: '' },
  { title: '性别', key: 'gender', type: JVxeTypes.select, options: [], dictCode: 'sex', width: '120px', defaultValue: '' },
  { title: '电话', key: 'phone', type: JVxeTypes.input, width: '150px', defaultValue: '' },
];

// ========== 一对一子表：学生证 FormSchema ==========

export const demoStudentCardFormSchema: FormSchema[] = [
  { label: '', field: 'id', component: 'Input', show: false },
  { label: '', field: 'studentId', component: 'Input', show: false },
  { label: '证号', field: 'cardNo', component: 'Input', componentProps: { placeholder: '请输入证号' },
    dynamicRules: () => [{ required: true, message: '请输入证号!' }] },
  { label: '发放日期', field: 'issueDate', component: 'DatePicker',
    componentProps: { showTime: false, valueFormat: 'YYYY-MM-DD', placeholder: '请选择发放日期', style: 'width:100%' } },
];

// ========== 多对多子表：学生课程 JVxeColumns ==========

export const demoStudentCourseColumns: JVxeColumn[] = [
  { title: '课程', key: 'courseId', type: JVxeTypes.selectSearch,
    dictCode: 'demo_course,course_name,id', width: '200px', defaultValue: '',
    validateRules: [{ required: true, message: '${title}不能为空' }] },
  { title: '成绩', key: 'score', type: JVxeTypes.inputNumber, width: '120px', defaultValue: '' },
];

import { defHttp } from '/@/utils/http/axios';
import { useMessage } from '/@/hooks/web/useMessage';

const { createConfirm } = useMessage();

enum Api {
  list = '/demo/demoClass/list',
  save = '/demo/demoClass/add',
  edit = '/demo/demoClass/edit',
  deleteOne = '/demo/demoClass/delete',
  deleteBatch = '/demo/demoClass/deleteBatch',
  queryById = '/demo/demoClass/queryById',
  importExcel = '/demo/demoClass/importExcel',
  exportXls = '/demo/demoClass/exportXls',
  // 学生子表
  studentList = '/demo/demoClass/queryDemoStudentByMainId',
  saveStudent = '/demo/demoClass/addDemoStudent',
  editStudent = '/demo/demoClass/editDemoStudent',
  deleteStudent = '/demo/demoClass/deleteDemoStudent',
  // 学生证一对一
  cardList = '/demo/demoClass/queryDemoStudentCardByStudentId',
  saveCard = '/demo/demoClass/addDemoStudentCard',
  editCard = '/demo/demoClass/editDemoStudentCard',
  deleteCard = '/demo/demoClass/deleteDemoStudentCard',
  // 学生课程多对多
  courseList = '/demo/demoClass/queryDemoStudentCourseByStudentId',
  saveCourse = '/demo/demoClass/addDemoStudentCourse',
  editCourse = '/demo/demoClass/editDemoStudentCourse',
  deleteCourse = '/demo/demoClass/deleteDemoStudentCourse',
}

export const getExportUrl = Api.exportXls;
export const getImportUrl = Api.importExcel;

export const list = (params) => defHttp.get({ url: Api.list, params });

export const deleteOne = (params, handleSuccess) => {
  return defHttp.delete({ url: Api.deleteOne, params }, { joinParamsToUrl: true }).then(() => {
    handleSuccess();
  });
};

export const batchDelete = (params, handleSuccess) => {
  createConfirm({
    iconType: 'warning',
    title: '确认删除',
    content: '是否删除选中数据',
    okText: '确认',
    cancelText: '取消',
    onOk: () => {
      return defHttp.delete({ url: Api.deleteBatch, data: params }, { joinParamsToUrl: true }).then(() => {
        handleSuccess();
      });
    },
  });
};

export const saveOrUpdate = (params, isUpdate) => {
  let url = isUpdate ? Api.edit : Api.save;
  return defHttp.post({ url: url, params }, { successMessageMode: 'none' });
};

export const queryById = (id) => defHttp.get({ url: Api.queryById, params: { id } });

// 学生子表
export const queryDemoStudentByMainId = Api.studentList;
export const saveDemoStudent = (params) => defHttp.post({ url: Api.saveStudent, params });
export const editDemoStudent = (params) => defHttp.post({ url: Api.editStudent, params });
export const deleteDemoStudent = (params) => defHttp.delete({ url: Api.deleteStudent, params }, { joinParamsToUrl: true });

// 学生证一对一
export const queryDemoStudentCardByStudentId = Api.cardList;
export const saveDemoStudentCard = (params) => defHttp.post({ url: Api.saveCard, params });
export const editDemoStudentCard = (params) => defHttp.post({ url: Api.editCard, params });
export const deleteDemoStudentCard = (params) => defHttp.delete({ url: Api.deleteCard, params }, { joinParamsToUrl: true });

// 学生课程多对多
export const queryDemoStudentCourseByStudentId = Api.courseList;
export const saveDemoStudentCourse = (params) => defHttp.post({ url: Api.saveCourse, params });
export const editDemoStudentCourse = (params) => defHttp.post({ url: Api.editCourse, params });
export const deleteDemoStudentCourse = (params) => defHttp.delete({ url: Api.deleteCourse, params }, { joinParamsToUrl: true });

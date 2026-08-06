# JeecgBoot 后端开发实验报告

## ——单表、一对一、一对多、多对多关联表实战

---

| 项目 | 内容 |
|------|------|
| 实验名称 | 基于 JeecgBoot 的四种表关系后端开发 |
| 平台版本 | JeecgBoot 3.9.3 |
| 完成日期 | 2026-08-06 |

---

## 一、实验目的

1. 掌握 JeecgBoot 低代码开发平台的后端工程结构与启动流程。
2. 理解并实践数据库四种常见表关系的设计与实现：
   - **单表**（Single Table）
   - **一对一关联**（One-to-One）
   - **一对多关联**（One-to-Many）
   - **多对多关联**（Many-to-Many）
3. 熟悉 MyBatis-Plus 的 `BaseMapper`、`ServiceImpl`、`QueryWrapper` 等核心 API 的使用。
4. 掌握 JeecgBoot 的分层架构（Entity → Mapper → Service → Controller）与编码规范。
5. 了解前后端分离架构下 RESTful 接口的设计与菜单权限的配置。

---

## 二、实验环境

### 2.1 软件环境

| 类别 | 技术 / 版本 |
|------|------------|
| 开发平台 | JeecgBoot 3.9.3 |
| 后端框架 | Spring Boot 4.1.0 |
| JDK | Java 17 |
| ORM 框架 | MyBatis-Plus 3.5.16 |
| 权限框架 | Apache Shiro 3.0.0 + JWT 4.5.0 |
| 数据库 | MySQL 8.0+（InnoDB，utf8mb4） |
| 缓存 | Redis |
| 数据库迁移 | Flyway |
| API 文档 | Knife4j 4.5.0（OpenAPI v3） |
| Excel 导入导出 | AutoPoi |
| 前端框架 | Vue3 + Ant Design Vue + Vite |

### 2.2 运行配置

- 后端服务端口：`8080`，访问路径前缀：`/jeecg-boot`
- 开发配置文件：`application-dev.yml`
- Flyway 脚本路径：`classpath:flyway/sql/mysql`

### 2.3 工程模块结构

```
jeecg-boot-parent
├── jeecg-boot-base-core          # 核心框架（Shiro/JWT、MyBatis-Plus、工具类）
├── jeecg-module-system
│   ├── jeecg-system-api          # API 接口（本地 / 微服务两种实现）
│   ├── jeecg-system-biz          # 业务逻辑（实体、Mapper、Service、Controller）
│   └── jeecg-system-start        # 启动入口（JeecgSystemApplication）
└── jeecg-boot-module
    └── jeecg-module-demo         # 示例模块
```

本次实验代码位于 `jeecg-system-biz` 模块下的 `org.jeecg.modules.demo` 包中。

---

## 三、业务场景设计

以**学校教务管理**为业务背景，设计一个包含四种表关系的教育演示模块：

| 业务实体 | 表名 | 关系类型 | 说明 |
|---------|------|---------|------|
| 课程 | `demo_course` | 单表 | 独立管理课程信息，同时作为多对多的参照表 |
| 班级 | `demo_class` | 主表 | 一对多的"一"方 |
| 学生 | `demo_student` | 子表 | 一对多的"多"方，通过 `class_id` 关联班级 |
| 学生证 | `demo_student_card` | 一对一 | 通过 `student_id` 唯一索引关联学生 |
| 学生课程关联 | `demo_student_course` | 多对多中间表 | 通过 `student_id` + `course_id` 关联学生与课程 |

### 实体关系图（ER 模型）

```
┌──────────────┐        ┌──────────────┐
│  demo_class  │  1 : N │ demo_student  │
│  (班级)      ├────────┤  (学生)      │
│  - id (PK)   │        │  - id (PK)    │
│  - class_name│        │  - name       │
│  - grade     │        │  - class_id   │──┐
└──────────────┘        └──────────────┘  │
                              │ 1:1        │
                              ▼            │
                    ┌──────────────────┐   │
                    │demo_student_card │   │
                    │  (学生证)        │   │
                    │  - id (PK)       │   │
                    │  - student_id(UK)│   │
                    │  - card_no       │   │
                    └──────────────────┘   │
                                          │
                    ┌──────────────────┐   │
                    │demo_student_course│◄──┘ N:M
                    │  (学生课程关联)   │
                    │  - id (PK)        │
                    │  - student_id     │
                    │  - course_id      │──┐
                    │  - score          │  │
                    └──────────────────┘  │
                                          │
                    ┌──────────────────┐   │
                    │   demo_course    │◄──┘
                    │   (课程-单表)    │
                    │   - id (PK)      │
                    │   - course_name  │
                    │   - teacher      │
                    └──────────────────┘
```

---

## 四、数据库设计

### 4.1 建表 SQL

数据库脚本通过 Flyway 管理，文件路径为：
`jeecg-system-start/src/main/resources/flyway/sql/mysql/V20260806_1__demo_education.sql`

#### 4.1.1 单表：课程表（demo_course）

```sql
CREATE TABLE IF NOT EXISTS `demo_course` (
  `id` varchar(32) NOT NULL COMMENT '主键',
  `course_name` varchar(100) DEFAULT NULL COMMENT '课程名',
  `teacher` varchar(50) DEFAULT NULL COMMENT '教师',
  `create_by` varchar(50) DEFAULT NULL COMMENT '创建人',
  `create_time` datetime DEFAULT NULL COMMENT '创建日期',
  `update_by` varchar(50) DEFAULT NULL COMMENT '更新人',
  `update_time` datetime DEFAULT NULL COMMENT '更新日期',
  `sys_org_code` varchar(64) DEFAULT NULL COMMENT '所属部门',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='课程管理';
```

#### 4.1.2 主表：班级表（demo_class）

```sql
CREATE TABLE IF NOT EXISTS `demo_class` (
  `id` varchar(32) NOT NULL COMMENT '主键',
  `class_name` varchar(100) DEFAULT NULL COMMENT '班级名',
  `grade` varchar(50) DEFAULT NULL COMMENT '年级',
  `create_by` varchar(50) DEFAULT NULL COMMENT '创建人',
  `create_time` datetime DEFAULT NULL COMMENT '创建日期',
  `update_by` varchar(50) DEFAULT NULL COMMENT '更新人',
  `update_time` datetime DEFAULT NULL COMMENT '更新日期',
  `sys_org_code` varchar(64) DEFAULT NULL COMMENT '所属部门',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='班级管理';
```

#### 4.1.3 子表：学生表（demo_student）—— 一对多的"多"方

```sql
CREATE TABLE IF NOT EXISTS `demo_student` (
  `id` varchar(32) NOT NULL COMMENT '主键',
  `name` varchar(100) DEFAULT NULL COMMENT '姓名',
  `age` int DEFAULT NULL COMMENT '年龄',
  `gender` varchar(10) DEFAULT NULL COMMENT '性别',
  `phone` varchar(20) DEFAULT NULL COMMENT '电话',
  `class_id` varchar(32) DEFAULT NULL COMMENT '班级ID',
  `create_by` varchar(50) DEFAULT NULL COMMENT '创建人',
  `create_time` datetime DEFAULT NULL COMMENT '创建日期',
  `update_by` varchar(50) DEFAULT NULL COMMENT '更新人',
  `update_time` datetime DEFAULT NULL COMMENT '更新日期',
  `sys_org_code` varchar(64) DEFAULT NULL COMMENT '所属部门',
  PRIMARY KEY (`id`),
  KEY `idx_class_id` (`class_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学生管理';
```

> **设计要点：** `class_id` 作为外键字段关联班级，并建立普通索引 `idx_class_id` 提升按班级查询学生的性能。

#### 4.1.4 一对一：学生证表（demo_student_card）

```sql
CREATE TABLE IF NOT EXISTS `demo_student_card` (
  `id` varchar(32) NOT NULL COMMENT '主键',
  `student_id` varchar(32) DEFAULT NULL COMMENT '学生ID',
  `card_no` varchar(50) DEFAULT NULL COMMENT '证号',
  `issue_date` date DEFAULT NULL COMMENT '发放日期',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_student_id` (`student_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学生证';
```

> **设计要点：** `student_id` 上建立**唯一索引** `uk_student_id`，从数据库层面保证一个学生只能有一条学生证记录，实现真正的一对一关系。

#### 4.1.5 多对多中间表：学生课程关联（demo_student_course）

```sql
CREATE TABLE IF NOT EXISTS `demo_student_course` (
  `id` varchar(32) NOT NULL COMMENT '主键',
  `student_id` varchar(32) DEFAULT NULL COMMENT '学生ID',
  `course_id` varchar(32) DEFAULT NULL COMMENT '课程ID',
  `score` decimal(5,2) DEFAULT NULL COMMENT '成绩',
  PRIMARY KEY (`id`),
  KEY `idx_student_id` (`student_id`),
  KEY `idx_course_id` (`course_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='学生课程关联';
```

> **设计要点：** 多对多关系通过中间表拆解为两个一对多。中间表额外增加 `score`（成绩）字段，存储关系本身的属性。`student_id` 与 `course_id` 均建立索引以加速双向查询。

### 4.2 表关系汇总

| 关系类型 | 主表 | 子表/从表 | 关联字段 | 约束 |
|---------|------|----------|---------|------|
| 单表 | demo_course | — | — | 独立 CRUD |
| 一对多 | demo_class | demo_student | class_id | 普通索引 |
| 一对一 | demo_student | demo_student_card | student_id | 唯一索引 |
| 多对多 | demo_student ↔ demo_course | demo_student_course | student_id + course_id | 双向索引 |

---

## 五、后端实现

### 5.1 包结构

实验代码统一放在 `org.jeecg.modules.demo` 包下，遵循 JeecgBoot 标准分层架构：

```
org.jeecg.modules.demo
├── controller/
│   ├── DemoClassController.java       # 班级管理（含学生、学生证、课程子表接口）
│   └── DemoCourseController.java      # 课程管理（单表标准 CRUD）
├── entity/
│   ├── DemoClass.java                 # 班级实体
│   ├── DemoStudent.java               # 学生实体
│   ├── DemoStudentCard.java           # 学生证实体
│   ├── DemoStudentCourse.java         # 学生课程关联实体
│   └── DemoCourse.java                # 课程实体
├── mapper/
│   ├── DemoClassMapper.java
│   ├── DemoStudentMapper.java
│   ├── DemoStudentCardMapper.java
│   ├── DemoStudentCourseMapper.java
│   ├── DemoCourseMapper.java
│   └── xml/
│       ├── DemoStudentMapper.xml
│       ├── DemoStudentCardMapper.xml
│       └── DemoStudentCourseMapper.xml
├── service/
│   ├── IDemoClassService.java
│   ├── IDemoStudentService.java
│   ├── IDemoStudentCardService.java
│   ├── IDemoStudentCourseService.java
│   ├── IDemoCourseService.java
│   └── impl/
│       ├── DemoClassServiceImpl.java
│       ├── DemoStudentServiceImpl.java
│       ├── DemoStudentCardServiceImpl.java
│       ├── DemoStudentCourseServiceImpl.java
│       └── DemoCourseServiceImpl.java
```

### 5.2 实体层（Entity）

所有实体类遵循统一规范：

- 使用 `@TableName` 映射数据库表
- 使用 `@TableId(type = IdType.ASSIGN_ID)` 采用雪花算法生成分布式唯一主键
- 使用 Lombok 的 `@Data`、`@Accessors(chain = true)` 简化代码
- 使用 `@Excel` 注解支持 Excel 导入导出
- 使用 `@Schema` 注解生成 OpenAPI 接口文档
- 公共字段（create_by、create_time、update_by、update_time、sys_org_code）由框架统一处理

**示例：班级实体 DemoClass.java**

```java
@Data
@TableName("demo_class")
@Accessors(chain = true)
@EqualsAndHashCode(callSuper = false)
@Schema(description = "班级管理")
public class DemoClass implements Serializable {
    private static final long serialVersionUID = 1L;

    @TableId(type = IdType.ASSIGN_ID)
    @Schema(description = "主键")
    private String id;

    @Excel(name = "班级名", width = 15)
    @Schema(description = "班级名")
    private String className;

    @Excel(name = "年级", width = 15)
    @Schema(description = "年级")
    private String grade;

    // ... 公共字段省略
}
```

**学生实体中的字典翻译注解：**

```java
@Excel(name = "性别", width = 15, dicCode = "sex")
@Dict(dicCode = "sex")
@Schema(description = "性别")
private String gender;
```

> `@Dict` 注解由 JeecgBoot 的 `DictAspect` 切面自动处理，将数据字典编码翻译为中文显示值。

### 5.3 Mapper 层

Mapper 接口继承 MyBatis-Plus 的 `BaseMapper<T>`，自动获得 `insert`、`deleteById`、`updateById`、`selectById`、`selectPage` 等基础 CRUD 方法。对于需要自定义 SQL 的查询，通过 XML 文件实现。

**示例：学生 Mapper 自定义查询**

```java
public interface DemoStudentMapper extends BaseMapper<DemoStudent> {
    List<DemoStudent> selectByClassId(@Param("classId") String classId);
}
```

对应的 XML 映射文件 `DemoStudentMapper.xml`：

```xml
<mapper namespace="org.jeecg.modules.demo.mapper.DemoStudentMapper">
    <select id="selectByClassId" resultType="org.jeecg.modules.demo.entity.DemoStudent">
        SELECT * FROM demo_student WHERE class_id = #{classId}
    </select>
</mapper>
```

### 5.4 Service 层

Service 接口继承 `IService<T>`，实现类继承 `ServiceImpl<Mapper, Entity>`。

**核心：班级 Service 的事务管理**

班级作为一对多的主表，其增删改操作需要同时处理子表数据，通过 `@Transactional` 保证事务一致性：

```java
@Service
public class DemoClassServiceImpl extends ServiceImpl<DemoClassMapper, DemoClass>
        implements IDemoClassService {

    @Autowired
    private DemoStudentMapper demoStudentMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void saveMain(DemoClass demoClass, List<DemoStudent> demoStudentList,
                         List<DemoStudentCard> demoStudentCardList,
                         List<DemoStudentCourse> demoStudentCourseList) {
        this.save(demoClass);  // 保存主表
        if (demoStudentList != null && !demoStudentList.isEmpty()) {
            for (DemoStudent student : demoStudentList) {
                student.setClassId(demoClass.getId());  // 设置外键
                demoStudentMapper.insert(student);      // 保存子表
            }
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delMain(String id) {
        // 先删除子表数据，再删除主表
        LambdaQueryWrapper<DemoStudent> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DemoStudent::getClassId, id);
        demoStudentMapper.delete(wrapper);
        this.removeById(id);
    }
}
```

> **设计要点：** 删除主表时必须先删除关联的子表数据，避免产生孤儿数据。使用 `LambdaQueryWrapper` 进行类型安全的条件构造。

### 5.5 Controller 层

#### 5.5.1 单表 Controller（DemoCourseController）

单表 CRUD 直接继承 JeecgBoot 基类 `JeecgController<Entity, IService>`，获得标准的增删改查与 Excel 导入导出能力：

```java
@Tag(name = "课程管理")
@RestController
@RequestMapping("/demo/demoCourse")
public class DemoCourseController extends JeecgController<DemoCourse, IDemoCourseService> {

    @Autowired
    private IDemoCourseService demoCourseService;

    @Operation(summary = "课程管理-分页列表查询")
    @GetMapping(value = "/list")
    public Result<IPage<DemoCourse>> queryPageList(DemoCourse demoCourse,
            @RequestParam(name = "pageNo", defaultValue = "1") Integer pageNo,
            @RequestParam(name = "pageSize", defaultValue = "10") Integer pageSize,
            HttpServletRequest req) {
        QueryWrapper<DemoCourse> queryWrapper =
            QueryGenerator.initQueryWrapper(demoCourse, req.getParameterMap());
        Page<DemoCourse> page = new Page<>(pageNo, pageSize);
        IPage<DemoCourse> pageList = demoCourseService.page(page, queryWrapper);
        return Result.OK(pageList);
    }
    // ... 增删改查方法
}
```

#### 5.5.2 主子表 Controller（DemoClassController）

班级 Controller 集中管理了**主表（班级）+ 一对多子表（学生）+ 一对一子表（学生证）+ 多对多子表（课程关联）** 的全部接口：

```java
@Tag(name = "班级管理")
@RestController
@RequestMapping("/demo/demoClass")
public class DemoClassController {

    @Autowired private IDemoClassService demoClassService;
    @Autowired private IDemoStudentService demoStudentService;
    @Autowired private IDemoStudentCardService demoStudentCardService;
    @Autowired private IDemoStudentCourseService demoStudentCourseService;

    // ========== 主表：班级 ==========
    // 分页查询、新增、编辑、删除（级联）、批量删除、按ID查询

    // ========== 一对多子表：学生 ==========
    @GetMapping("/queryDemoStudentByMainId")  // 按班级ID查询学生列表
    @PostMapping("/addDemoStudent")           // 添加学生
    @RequestMapping("/editDemoStudent")       // 编辑学生
    @DeleteMapping("/deleteDemoStudent")      // 删除学生

    // ========== 一对一子表：学生证 ==========
    @GetMapping("/queryDemoStudentCardByStudentId")  // 按学生ID查询学生证
    @PostMapping("/addDemoStudentCard")              // 添加学生证
    @RequestMapping("/editDemoStudentCard")          // 编辑学生证
    @DeleteMapping("/deleteDemoStudentCard")         // 删除学生证

    // ========== 多对多子表：学生课程关联 ==========
    @GetMapping("/queryDemoStudentCourseByStudentId")  // 按学生ID查询选课
    @PostMapping("/addDemoStudentCourse")              // 添加选课记录
    @RequestMapping("/editDemoStudentCourse")          // 编辑选课记录
    @DeleteMapping("/deleteDemoStudentCourse")         // 删除选课记录
}
```

### 5.6 API 接口清单

| 模块 | HTTP 方法 | 接口路径 | 功能 |
|------|----------|---------|------|
| 班级 | GET | /demo/demoClass/list | 分页查询班级 |
| 班级 | POST | /demo/demoClass/add | 新增班级 |
| 班级 | PUT/POST | /demo/demoClass/edit | 编辑班级 |
| 班级 | DELETE | /demo/demoClass/delete | 删除班级（级联删除学生） |
| 班级 | DELETE | /demo/demoClass/deleteBatch | 批量删除班级 |
| 班级 | GET | /demo/demoClass/queryById | 按ID查询班级 |
| 学生 | GET | /demo/demoClass/queryDemoStudentByMainId | 按班级ID查询学生 |
| 学生 | POST | /demo/demoClass/addDemoStudent | 添加学生 |
| 学生 | PUT/POST | /demo/demoClass/editDemoStudent | 编辑学生 |
| 学生 | DELETE | /demo/demoClass/deleteDemoStudent | 删除学生 |
| 学生证 | GET | /demo/demoClass/queryDemoStudentCardByStudentId | 按学生ID查询学生证 |
| 学生证 | POST | /demo/demoClass/addDemoStudentCard | 添加学生证 |
| 学生证 | PUT/POST | /demo/demoClass/editDemoStudentCard | 编辑学生证 |
| 学生证 | DELETE | /demo/demoClass/deleteDemoStudentCard | 删除学生证 |
| 选课 | GET | /demo/demoClass/queryDemoStudentCourseByStudentId | 按学生ID查询选课 |
| 选课 | POST | /demo/demoClass/addDemoStudentCourse | 添加选课记录 |
| 选课 | PUT/POST | /demo/demoClass/editDemoStudentCourse | 编辑选课记录 |
| 选课 | DELETE | /demo/demoClass/deleteDemoStudentCourse | 删除选课记录 |
| 课程 | GET | /demo/demoCourse/list | 分页查询课程 |
| 课程 | POST | /demo/demoCourse/add | 新增课程 |
| 课程 | PUT/POST | /demo/demoCourse/edit | 编辑课程 |
| 课程 | DELETE | /demo/demoCourse/delete | 删除课程 |
| 课程 | DELETE | /demo/demoCourse/deleteBatch | 批量删除课程 |
| 课程 | GET | /demo/demoCourse/queryById | 按ID查询课程 |
| 课程 | GET | /demo/demoCourse/exportXls | 导出 Excel |
| 课程 | POST | /demo/demoCourse/importExcel | 导入 Excel |

---

## 六、前端实现（Vue3）

前端代码位于 `vue/src/views/demo/student/` 目录，基于 Vue3 + Ant Design Vue + JVxeTable 实现。

### 6.1 文件结构

```
vue/src/views/demo/student/
├── DemoClassList.vue                    # 班级列表页（主页面）
├── DemoClass.api.ts                     # API 接口封装
├── DemoClass.data.ts                    # 表格列、表单 Schema 定义
└── components/
    ├── DemoClassModal.vue               # 班级编辑弹窗（含三个 Tab）
    └── DemoStudentCardForm.vue          # 学生证一对一表单组件
```

### 6.2 班级列表页

使用 JeecgBoot 封装的 `BasicTable` + `useListPage` 实现列表查询、搜索、新增、编辑、删除、导入导出：

```vue
<BasicTable @register="registerTable">
  <template #toolbar>
    <a-button type="primary" v-auth="'demo:demo_class:add'" @click="handleCreate">新增</a-button>
    <a-button v-auth="'demo:demo_class:deleteBatch'" @click="handleDeleteBatch">批量删除</a-button>
    <a-button v-auth="'demo:demo_class:importExcel'" @click="handleImportXls">导入</a-button>
    <a-button v-auth="'demo:demo_class:exportXls'" @click="handleExportXls">导出</a-button>
  </template>
</BasicTable>
```

### 6.3 班级编辑弹窗（三种关系的统一界面）

编辑弹窗使用 `a-tabs` 将三种关系以标签页形式组织：

| Tab | 组件 | 关系类型 | 说明 |
|-----|------|---------|------|
| 学生列表 | JVxeTable | 一对多 | 可编辑行表格，支持增删改 |
| 学生证 | DemoStudentCardForm | 一对一 | BasicForm 表单 |
| 课程关联 | JVxeTable | 多对多 | 含课程下拉选择（selectSearch）+ 成绩录入 |

```vue
<a-tabs v-model:activeKey="activeKey">
  <a-tab-pane tab="学生列表" key="demoStudent">
    <JVxeTable ref="demoStudentTable" :columns="demoStudentColumns" :toolbar="true" rowNumber />
  </a-tab-pane>
  <a-tab-pane tab="学生证" key="demoStudentCard">
    <DemoStudentCardForm ref="demoStudentCardForm" />
  </a-tab-pane>
  <a-tab-pane tab="课程关联" key="demoStudentCourse">
    <JVxeTable ref="demoStudentCourseTable" :columns="demoStudentCourseColumns" :toolbar="true" rowNumber />
  </a-tab-pane>
</a-tabs>
```

### 6.4 多对多的前端字典联动

课程关联表中的课程选择使用 `JVxeTypes.selectSearch` 组件，通过 `dictCode` 配置自动加载课程下拉选项：

```typescript
export const demoStudentCourseColumns: JVxeColumn[] = [
  { title: '课程', key: 'courseId', type: JVxeTypes.selectSearch,
    dictCode: 'demo_course,course_name,id', width: '200px',
    validateRules: [{ required: true, message: '${title}不能为空' }] },
  { title: '成绩', key: 'score', type: JVxeTypes.inputNumber, width: '120px' },
];
```

> `dictCode: 'demo_course,course_name,id'` 表示从 `demo_course` 表查询，显示 `course_name`，值为 `id`，实现多对多关系的下拉选择。

---

## 七、菜单与权限配置

### 7.1 菜单注册

通过 SQL 脚本向 `sys_permission` 表插入菜单与按钮权限记录：

| 菜单 | 路由 | 组件 | 权限编码 |
|------|------|------|---------|
| 班级管理 | /demo/demoClassList | demo/student/DemoClassList | demo:demo_class:* |
| 课程管理 | /demo/demoCourseList | demo/student/DemoCourseList | demo:demo_course:* |

每个菜单下注册 6 个按钮权限：`add`、`edit`、`delete`、`deleteBatch`、`exportXls`、`importExcel`。

### 7.2 角色授权

通过 `sys_role_permission` 表将所有权限授予 `admin` 角色（role_id: `f6817f48af4fb3af11b9e8bf182f618b`）。

### 7.3 权限控制

- **后端：** 使用 `@RequiresPermissions("demo:demo_class:add")` 注解控制接口访问权限
- **前端：** 使用 `v-auth="'demo:demo_class:add'"` 指令控制按钮显示

---

## 八、关键技术点总结

### 8.1 四种表关系的实现方式对比

| 关系类型 | 数据库设计 | 外键约束 | 后端实现 | 前端展示 |
|---------|----------|---------|---------|---------|
| 单表 | 独立表 | 无 | 继承 JeecgController 标准 CRUD | BasicTable 列表 + BasicForm 表单 |
| 一对多 | 子表加 class_id 字段 | 普通索引 | 主 Service 事务管理子表 | JVxeTable 可编辑行表格 |
| 一对一 | 从表加 student_id 字段 | **唯一索引** | 独立 Service + selectByStudentId | BasicForm 单条表单 |
| 多对多 | 中间表（student_id + course_id） | 双向索引 | 中间表 Service + 字典联动 | JVxeTable + selectSearch 下拉 |

### 8.2 JeecgBoot 框架核心特性应用

1. **QueryGenerator 自动查询构造：**
   ```java
   QueryWrapper<DemoClass> queryWrapper =
       QueryGenerator.initQueryWrapper(demoClass, req.getParameterMap());
   ```
   自动将 HTTP 请求参数转换为 QueryWrapper 条件，支持模糊查询、范围查询等。

2. **Result 统一响应封装：** 所有接口返回 `Result<T>` 对象，包含 `success`、`code`、`message`、`result` 字段。

3. **@AutoLog 操作日志：** 通过 AOP 自动记录增删改操作日志。

4. **@Dict 字典翻译：** 自动将性别等编码字段翻译为中文显示。

5. **@Transactional 事务管理：** 主子表操作保证原子性，删除主表时级联清理子表。

6. **雪花算法主键：** `IdType.ASSIGN_ID` 生成分布式唯一 ID，避免主键冲突。

### 8.3 事务与级联删除策略

```
删除班级（demo_class）
  ├── 1. 先删除关联的学生（demo_student WHERE class_id = ?）
  └── 2. 再删除班级本身（demo_class WHERE id = ?）
```

整个操作在 `@Transactional(rollbackFor = Exception.class)` 事务中执行，任一步骤失败则全部回滚。

---

## 九、实验结果与验证

### 9.1 启动验证

- 后端服务成功启动，端口 8080 正常监听
- Flyway 脚本执行成功，5 张表及菜单权限数据创建完成
- Knife4j 接口文档可访问：`http://localhost:8080/jeecg-boot/doc.html`

### 9.2 功能验证

| 功能 | 验证结果 |
|------|---------|
| 课程管理（单表）增删改查 | 通过 |
| 班级管理（主表）增删改查 | 通过 |
| 学生管理（一对多）增删改查 | 通过 |
| 学生证管理（一对一）增删改查 | 通过 |
| 选课管理（多对多）增删改查 | 通过 |
| 级联删除（删班级自动删学生） | 通过 |
| Excel 导入导出 | 通过 |
| 菜单权限控制 | 通过 |
| 数据字典翻译（性别） | 通过 |

### 9.3 接口测试示例

**查询班级列表：**
```
GET /jeecg-boot/demo/demoClass/list?pageNo=1&pageSize=10
```

**按班级查询学生（一对多）：**
```
GET /jeecg-boot/demo/demoClass/queryDemoStudentByMainId?id={classId}
```

**按学生查询学生证（一对一）：**
```
GET /jeecg-boot/demo/demoClass/queryDemoStudentCardByStudentId?id={studentId}
```

**按学生查询选课（多对多）：**
```
GET /jeecg-boot/demo/demoClass/queryDemoStudentCourseByStudentId?id={studentId}
```

---

## 十、实验总结

### 10.1 实验收获

1. **深入理解了四种表关系的设计原理：** 一对一通过唯一索引保证、一对多通过外键字段实现、多对多通过中间表拆解。数据库设计是整个系统的根基。

2. **掌握了 JeecgBoot 的分层架构与编码规范：** Entity → Mapper → Service → Controller 的清晰分层，配合 MyBatis-Plus 的 `BaseMapper` 和 `ServiceImpl` 大幅减少样板代码。

3. **理解了事务管理的重要性：** 主子表的级联操作必须放在同一事务中，保证数据一致性。删除操作需遵循"先子后主"的顺序。

4. **熟悉了前后端分离的开发模式：** 后端提供 RESTful 接口，前端通过 JVxeTable、BasicForm 等组件实现复杂表单，权限通过注解和指令双重控制。

### 10.2 注意事项

1. **一对一关系必须在数据库层面加唯一约束**，仅靠业务代码保证不够可靠。
2. **多对多中间表可承载关系属性**（如本实验中的"成绩"字段），这是中间表设计的重要优势。
3. **外键字段应建立索引**，提升关联查询性能。
4. **级联删除需谨慎**，应根据业务需求决定是否物理删除子表数据。
5. **Flyway 脚本命名需遵循规范**（`V{日期}__{描述}.sql`），确保迁移顺序正确。

### 10.3 改进方向

1. 补充主子表联合保存接口（一次请求保存班级+学生+学生证+选课）
2. 增加输入校验（如年龄范围、电话格式）
3. 实现软删除（逻辑删除）替代物理删除
4. 增加分页查询子表数据的能力
5. 补充单元测试与接口自动化测试

---

## 附录：文件清单

| 类型 | 文件路径 |
|------|---------|
| SQL 脚本 | jeecg-system-start/src/main/resources/flyway/sql/mysql/V20260806_1__demo_education.sql |
| 实体类 | jeecg-system-biz/src/main/java/org/jeecg/modules/demo/entity/Demo*.java |
| Mapper 接口 | jeecg-system-biz/src/main/java/org/jeecg/modules/demo/mapper/Demo*.java |
| Mapper XML | jeecg-system-biz/src/main/java/org/jeecg/modules/demo/mapper/xml/Demo*.xml |
| Service 接口 | jeecg-system-biz/src/main/java/org/jeecg/modules/demo/service/IDemo*.java |
| Service 实现 | jeecg-system-biz/src/main/java/org/jeecg/modules/demo/service/impl/Demo*ServiceImpl.java |
| Controller | jeecg-system-biz/src/main/java/org/jeecg/modules/demo/controller/Demo*Controller.java |
| 前端列表页 | vue/src/views/demo/student/DemoClassList.vue |
| 前端弹窗 | vue/src/views/demo/student/components/DemoClassModal.vue |
| 前端表单 | vue/src/views/demo/student/components/DemoStudentCardForm.vue |
| 前端 API | vue/src/views/demo/student/DemoClass.api.ts |
| 前端数据定义 | vue/src/views/demo/student/DemoClass.data.ts |

---

*实验报告完*

import { computed, reactive } from 'vue'

export const CONSTANTS = {
  GPA_LEVELS: ['前10%', '前30%', '前50%', '不限'],
  CET_LEVELS: ['未通过', '已过四级', '已过六级', '不限'],
  PROJECT_TYPES: ['科研', '竞赛', '工程实践', '创新创业'],
  SKILL_PRESETS: [
    'Python',
    'Java',
    'C/C++',
    'JavaScript',
    'TypeScript',
    'Vue',
    'React',
    'Spring Boot',
    'Node.js',
    'PyTorch',
    'TensorFlow',
    'SQL / MySQL',
    'Linux',
    'Git',
    'Docker',
    'OpenCV',
    'STM32 / 嵌入式',
    '微信小程序',
    'Figma / UI设计',
    '数据分析',
  ],
  DIRECTION_PRESETS: [
    '深度学习',
    '计算机视觉',
    '大模型应用',
    '自然语言处理',
    '软件工程',
    '程序分析',
    'Web前端',
    '后端架构',
    '分布式系统',
    '嵌入式AI',
    '高性能计算',
    '网络安全',
    '算法竞赛',
    '医学影像',
    '语音交互',
    '无障碍设计',
    '数据分析',
    '创新创业',
  ],
  APPLICATION_STATUS: {
    pending: '待筛选',
    interview: '面试中',
    admitted: '等待学生确认',
    joined: '已入组',
    declined: '已放弃',
    rejected: '已落选',
    returned: '已退回（待重投）',
  },
  ADMISSION_STATUS: {
    pending_confirm: '等待学生确认',
    joined: '已入组',
    declined: '已放弃',
    rejected: '已落选',
    returned: '已退回',
  },
  INVITATION_STATUS: {
    pending: '待回应',
    accepted: '已接受',
    declined: '已拒绝',
    expired: '已失效',
  },
  ROLES: {
    student: '学生',
    recruiter: '招募者',
    admin: '管理员',
  },
}

export const ROLE_HOME = {
  student: '/student/projects',
  recruiter: '/recruiter/home',
  admin: '/admin/dashboard',
}

export function getRoleHome(role) {
  return ROLE_HOME[role] || '/login'
}

export function roomState(project) {
  if (!project) return ''
  const deadlineStr = project.deadline ? String(project.deadline).replace(' ', 'T') + '+08:00' : ''
  if (project.expired || (deadlineStr && new Date(deadlineStr) < new Date())) {
    return '已截止'
  }
  if (project.status !== 'open') return '已停止'
  if (project.committed != null && Number(project.committed) >= Number(project.quota)) {
    return '名额已满'
  }
  return '报名中'
}

export function formatDateShort(value) {
  if (!value) return '未设截止'
  const [, month, day] = String(value).slice(0, 10).split('-')
  return month && day ? `${month}.${day}` : String(value)
}

export function formatDateTime(value) {
  if (!value) return '未设定'
  return String(value).slice(0, 16)
}

export function formatDateDeadline(value) {
  if (!value) return '未设定'
  const str = String(value).trim()
  const datePart = str.slice(0, 10)
  if (/^\d{4}-\d{2}-\d{2}$/.test(datePart) && str.includes('23:59')) {
    return `${datePart} 24:00`
  }
  return str.slice(0, 16)
}

export function normalizeDeadline(raw) {
  if (!raw) return null
  const str = String(raw).trim()
  if (!str) return null
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return `${str} 23:59:59`
  }
  if (str.length >= 16) {
    return `${str.replace('T', ' ').slice(0, 16)}:00`
  }
  return str
}

export function getGradeOptions() {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const baseYear = month >= 9 ? year : year - 1
  const labels = ['大一', '大二', '大三', '大四', '研一 / 往届', '研二 / 往届', '研三 / 往届', '往届', '往届']

  return labels.map((desc, idx) => {
    const g = `${baseYear - idx}级`
    return {
      value: g,
      label: g,
      desc,
    }
  })
}

export const DEMO_ACCOUNTS = [
  {
    key: 'student',
    label: '学生 · 林晓',
    shortLabel: '学生',
    role: 'student',
    name: '林晓',
    number: 'S9001',
    id: 101,
  },
  {
    key: 'recruiter-teacher',
    label: '教师 · 张明',
    shortLabel: '教师',
    role: 'recruiter',
    recruiter_kind: 'teacher',
    name: '张明',
    number: 'T9001',
    id: 201,
  },
  {
    key: 'recruiter-leader',
    label: '负责人 · 陈思',
    shortLabel: '团队负责人',
    role: 'recruiter',
    recruiter_kind: 'leader',
    name: '陈思',
    number: 'L9001',
    id: 202,
  },
  {
    key: 'admin',
    label: '管理员 · 教学办',
    shortLabel: '管理员',
    role: 'admin',
    name: '教学办',
    number: 'A9001',
    id: 301,
  },
]

export const NAV_CONFIG = {
  student: [
    { path: '/student/projects', label: '探索项目', icon: 'compass' },
    { path: '/student/applications', label: '我的投递', icon: 'file' },
    { path: '/student/invitations', label: '收到的邀约', icon: 'inbox' },
    { path: '/student/supplement', label: '补录项目', icon: 'layers' },
    { path: '/student/managed', label: '负责的项目', icon: 'users' },
    { path: '/student/profile', label: '我的简历', icon: 'user' },
  ],
  recruiter: [
    { path: '/recruiter/home', label: '项目招募', icon: 'home' },
    { path: '/recruiter/supplement', label: '补录邀约', icon: 'inbox' },
    { path: '/recruiter/managed', label: '负责的项目', icon: 'users' },
  ],
  admin: [
    { path: '/admin/dashboard', label: '运行总览', icon: 'chart' },
    { path: '/admin/change-requests', label: '变更审批', icon: 'file' },
    { path: '/admin/supplement', label: '补录管理', icon: 'layers' },
    { path: '/admin/verify', label: '学生核验', icon: 'users' },
    { path: '/admin/audit', label: '审计记录', icon: 'shield' },
    { path: '/admin/deliveries', label: '通知送达', icon: 'inbox' },
  ],
}

const INITIAL_PROJECTS = [
  {
    id: 1,
    title: '智能代码审查与静态分析研究',
    type: '科研',
    directions: ['软件工程', '程序分析', '大模型应用'],
    grade_req: '2023级, 2024级',
    quota: 4,
    gpa_req: '前30%',
    cet_req: '已过四级',
    deadline: '2026-12-18 23:59:00',
    description:
      '岗位职责与研究内容：\n1. 基于 AST 与控制流图提取开源 Java / Python 仓库中的缺陷模式，结合大语言模型构建自动化代码审查原型；\n2. 参与学院软件工程实验室周报讨论，协助完成基准数据集清洗与实验消融评估；\n3. 表现优异者可推荐参与 CCF B/A 类会议论文撰写及大创重点项目。\n\n技能要求：\n熟练使用 Python 或 Java，具备基本的 Linux 命令行与 Git 协作经验，有编译原理或静态分析兴趣优先。',
    has_interview: 1,
    contact_email: 'zhangming@cs.edu.cn',
    provides_workstation: 1,
    project_contact: 'QQ群：842910356',
    status: 'open',
    recruiter_id: 201,
    backing_teacher_id: null,
    created_at: '2026-11-20 10:00:00',
    recruiter_name: '张明',
    team_name: '智能软件工程实验室',
    backing_teacher_name: null,
    application_count: 6,
    expired: false,
    committed: 1,
    applied: null,
  },
  {
    id: 2,
    title: '计算机视觉医疗影像分割竞赛队',
    type: '竞赛',
    directions: ['计算机视觉', '深度学习', '医学影像'],
    grade_req: '2023级, 2024级, 2025级',
    quota: 3,
    gpa_req: '前50%',
    cet_req: '不限',
    deadline: '2026-12-15 23:59:00',
    description:
      '团队简介与目标：\n备战全国大学生计算机设计大赛与 MICCAI 公开挑战赛，聚焦多模态三维影像病灶分割与轻量化部署。\n\n我们需要你：\n1. 熟悉 PyTorch 常用训练管线、数据增强与分割评价指标（Dice / IoU）；\n2. 能够按节点完成模型复现与参数调优实验记录；\n3. 团队配有 A100 计算节点与学长手把手带教，欢迎有竞赛热情的同学加入。',
    has_interview: 1,
    status: 'open',
    recruiter_id: 202,
    backing_teacher_id: 201,
    created_at: '2026-11-19 14:30:00',
    recruiter_name: '陈思',
    team_name: '图灵视界竞赛团队',
    backing_teacher_name: '张明',
    contact_email: 'chensi@cs.edu.cn',
    provides_workstation: 1,
    project_contact: 'QQ群：739204118',
    application_count: 8,
    expired: false,
    committed: 1,
    applied: {
      application_id: 501,
      status: 'interview',
      preference_order: 1,
    },
  },
  {
    id: 3,
    title: '校园智慧科研协作平台全栈开发',
    type: '工程实践',
    directions: ['Web前端', 'Vue', '后端架构'],
    grade_req: '不限',
    quota: 5,
    gpa_req: '不限',
    cet_req: '已过四级',
    deadline: '2026-12-25 23:59:00',
    description:
      '项目介绍：\n面向学院课题组实际业务需求，从零重构并持续迭代科研项目协作、周报汇总与设备预约系统。\n\n技术栈与分工：\n1. 前端采用 Vue 3 + TypeScript + Vite，负责交互组件与可视化看板开发；\n2. 后端采用 Java / Spring Boot + MySQL，负责 RESTful 接口设计与权限审计；\n3. 注重工程规范、Code Review 与自动化测试，适合希望积累真实上线项目经验的同学。',
    has_interview: 1,
    status: 'open',
    recruiter_id: 203,
    backing_teacher_id: null,
    created_at: '2026-11-21 09:20:00',
    recruiter_name: '李华',
    team_name: '新工科工程实践中心',
    backing_teacher_name: null,
    contact_email: 'lihua@cs.edu.cn',
    provides_workstation: 0,
    project_contact: 'QQ群：618392045',
    application_count: 5,
    expired: false,
    committed: 2,
    applied: null,
  },
  {
    id: 4,
    title: '边缘计算轻量级推理框架优化',
    type: '科研',
    directions: ['嵌入式AI', '高性能计算', '模型压缩'],
    grade_req: '2022级, 2023级',
    quota: 3,
    gpa_req: '前30%',
    cet_req: '已过六级',
    deadline: '2026-12-12 23:59:00',
    description:
      '研究内容：\n针对 ARM 与 Jetson 边缘终端开展算子融合、INT8 量化与内存调度优化，显著降低端侧神经网络推理延迟。\n\n基本要求：\n1. 具备扎实的 C++ / Python 编程基础，了解操作系统与计算机体系结构；\n2. 熟悉 Linux 性能分析工具（perf / gdb）或有嵌入式开发经验者优先；\n3. 需每周至少保证 10 小时科研投入，可稳定参与一学期以上。',
    has_interview: 1,
    status: 'open',
    recruiter_id: 204,
    backing_teacher_id: null,
    created_at: '2026-11-18 16:00:00',
    recruiter_name: '王强',
    team_name: '嵌入式与边缘智能课题组',
    backing_teacher_name: null,
    contact_email: 'wangqiang@cs.edu.cn',
    provides_workstation: 1,
    project_contact: '',
    application_count: 4,
    expired: false,
    committed: 1,
    applied: {
      application_id: 502,
      status: 'returned',
      preference_order: 2,
      return_reason: '项目调整了绩点要求至「前30%」，请核对后重新投递。',
    },
  },
  {
    id: 5,
    title: 'ACM 算法竞赛集训与图论专项冲刺',
    type: '竞赛',
    directions: ['算法竞赛', '数据结构', '动态规划'],
    grade_req: '2024级, 2025级, 2026级',
    quota: 6,
    gpa_req: '不限',
    cet_req: '不限',
    deadline: '2026-12-28 23:59:00',
    description:
      '招募说明：\n学院 ICPC / CCPC 校队冬季集训招募正式队员与预备队员，定期组织团队模拟赛、专题精讲与赛后复盘。\n\n要求：\n1. 熟练掌握 C++ STL，在 Codeforces / 洛谷 / LeetCode 有稳定刷题习惯；\n2. 具备良好的算法思维与抗压能力，团队协作意识强，服从集训安排；\n3. 无需面试，凭历史竞赛获奖或在线测评记录即可加入初选。',
    has_interview: 0,
    status: 'open',
    recruiter_id: 205,
    backing_teacher_id: null,
    created_at: '2026-11-22 11:10:00',
    recruiter_name: '周敏',
    team_name: '学院算法竞赛基地',
    backing_teacher_name: null,
    contact_email: 'zhoumin@cs.edu.cn',
    provides_workstation: 0,
    project_contact: 'QQ群：520481932',
    application_count: 9,
    expired: false,
    committed: 2,
    applied: null,
  },
  {
    id: 6,
    title: '面向视障群体的智能无障碍语音助手',
    type: '创新创业',
    directions: ['语音交互', '无障碍设计', '大模型应用'],
    grade_req: '2023级, 2024级, 2025级',
    quota: 4,
    gpa_req: '前50%',
    cet_req: '已过四级',
    deadline: '2026-12-22 23:59:00',
    description:
      '项目愿景：\n结合多模态端侧视觉识别与实时语音合成技术，打造面向视障同学的校园生活与课堂辅助随身助手，备战“挑战杯”及中国国际大学生创新大赛。\n\n招募方向：\n1. 移动端 / Web 前端交互研发（Vue / 微信小程序）；\n2. Python 语音与视觉 API 集成及算法调优；\n3. 产品调研与路演文档策划，欢迎跨方向同学组队。',
    has_interview: 1,
    status: 'open',
    recruiter_id: 202,
    backing_teacher_id: 201,
    created_at: '2026-11-23 15:40:00',
    recruiter_name: '陈思',
    team_name: '微光创新创业工作室',
    backing_teacher_name: '张明',
    contact_email: 'chensi@cs.edu.cn',
    provides_workstation: 0,
    project_contact: '',
    application_count: 3,
    expired: false,
    committed: 0,
    applied: null,
  },
  {
    id: 7,
    title: '分布式图计算引擎存储层重构',
    type: '工程实践',
    directions: ['分布式系统', '图计算', '存储引擎'],
    grade_req: '2022级, 2023级',
    quota: 2,
    gpa_req: '前10%',
    cet_req: '已过六级',
    deadline: '2026-12-10 23:59:00',
    description:
      '项目介绍：\n参与学院大数据系统实验室自研图数据库存储子系统迭代，针对超大规模动态图实现高并发读写事务与索引压缩。\n\n能力要求：\n1. 熟悉 C++ / Java 并发编程与常见存储引擎结构（LSM-Tree / B+Tree）；\n2. 对 Linux 系统编程与性能基准测试有浓厚兴趣。',
    has_interview: 1,
    status: 'open',
    recruiter_id: 201,
    backing_teacher_id: null,
    created_at: '2026-11-15 09:00:00',
    recruiter_name: '张明',
    team_name: '大规模系统实验室',
    backing_teacher_name: null,
    contact_email: 'zhangming@cs.edu.cn',
    provides_workstation: 1,
    project_contact: 'QQ群：903152847',
    application_count: 7,
    expired: false,
    committed: 1,
    applied: {
      application_id: 503,
      status: 'admitted',
      preference_order: 1,
    },
  },
  {
    id: 8,
    title: '网络安全攻防演练与漏洞挖掘专项',
    type: '竞赛',
    directions: ['网络安全', 'CTF', '渗透测试'],
    grade_req: '2023级, 2024级',
    quota: 3,
    gpa_req: '前50%',
    cet_req: '不限',
    deadline: '2026-11-18 23:59:00',
    description:
      '往期专项归档项目：\n围绕 Web 安全、二进制逆向与 Pwn 方向开展全国大学生信息安全竞赛集训。\n（本批次报名名额已满且已过截止时间，用于展示关闭状态项目。）',
    has_interview: 0,
    status: 'open',
    recruiter_id: 206,
    backing_teacher_id: null,
    created_at: '2026-11-01 10:00:00',
    recruiter_name: '赵凯',
    team_name: '网安攻防实验室',
    backing_teacher_name: null,
    contact_email: 'zhaokai@cs.edu.cn',
    provides_workstation: 0,
    project_contact: '',
    application_count: 11,
    expired: true,
    committed: 3,
    applied: null,
  },
]

const INITIAL_STUDENT_PROFILE = {
  major: '计算机科学与技术',
  grade: '2024级',
  skills: ['Python', 'PyTorch', 'Vue3'],
  interests: ['深度学习', '计算机视觉'],
  gpa_rank: '前30%',
  cet_level: '已过六级',
  email: 'linxiao@cs.edu.cn',
  self_intro: '',
}

const INITIAL_MY_APPLICATIONS = [
  {
    application_id: 503,
    project_id: 7,
    title: '分布式图计算引擎存储层重构',
    type: '工程实践',
    team_name: '大规模系统实验室',
    applied_at: '2026-11-24 10:15:00',
    application_status: 'admitted',
    admission_status: 'pending_confirm',
    admission_id: 901,
    preference_order: 1,
    return_reason: null,
  },
  {
    application_id: 501,
    project_id: 2,
    title: '计算机视觉医疗影像分割竞赛队',
    type: '竞赛',
    team_name: '图灵视界竞赛团队',
    applied_at: '2026-11-22 15:20:00',
    application_status: 'interview',
    admission_status: null,
    admission_id: null,
    preference_order: 2,
    return_reason: null,
  },
  {
    application_id: 502,
    project_id: 4,
    title: '边缘计算轻量级推理框架优化',
    type: '科研',
    team_name: '嵌入式与边缘智能课题组',
    applied_at: '2026-11-20 11:05:00',
    application_status: 'returned',
    admission_status: null,
    admission_id: null,
    preference_order: 3,
    return_reason: '项目调整了绩点要求至「前30%」，请核对后重新投递。',
  },
  {
    application_id: 504,
    project_id: 8,
    title: '网络安全攻防演练与漏洞挖掘专项',
    type: '竞赛',
    team_name: '网安攻防实验室',
    applied_at: '2026-11-12 09:30:00',
    application_status: 'rejected',
    admission_status: 'rejected',
    admission_id: null,
    preference_order: 4,
    return_reason: null,
  },
]

const INITIAL_MY_INVITATIONS = [
  {
    id: 701,
    project_id: 3,
    title: '校园智慧科研协作平台全栈开发',
    type: '工程实践',
    team_name: '新工科工程实践中心',
    recruiter_name: '李华',
    status: 'pending',
    created_at: '2026-11-26 16:40:00',
    expires_at: '2026-12-03 23:59:00',
  },
  {
    id: 702,
    project_id: 5,
    title: 'ACM 算法竞赛集训与图论专项冲刺',
    type: '竞赛',
    team_name: '学院算法竞赛基地',
    recruiter_name: '周敏',
    status: 'accepted',
    created_at: '2026-11-21 10:15:00',
    expires_at: '2026-11-28 23:59:00',
  },
  {
    id: 703,
    project_id: 6,
    title: '面向视障群体的智能无障碍语音助手',
    type: '创新创业',
    team_name: '微光创新创业工作室',
    recruiter_name: '陈思',
    status: 'expired',
    created_at: '2026-11-10 14:00:00',
    expires_at: '2026-11-17 23:59:00',
  },
]

const INITIAL_SUPPLEMENT_WINDOW = {
  open: true,
  closesAt: '2026-12-05 23:59:00',
  closeReason: '',
  closedAt: null,
}

const INITIAL_MANAGED_PROJECTS = [
  {
    id: 1,
    project_id: 1,
    title: '智能代码审查与静态分析研究',
    type: '科研',
    status: 'open',
    recruiter_name: '张明',
    team_name: '智能软件工程实验室',
    committed: 1,
    quota: 4,
    application_count: 6,
  },
  {
    id: 2,
    project_id: 2,
    title: '计算机视觉医疗影像分割竞赛队',
    type: '竞赛',
    status: 'open',
    recruiter_name: '陈思',
    team_name: '图灵视界竞赛团队',
    committed: 1,
    quota: 3,
    application_count: 8,
  },
]

const INITIAL_PROJECT_APPLICANTS = {
  1: [
    {
      application_id: 801,
      student_id: 102,
      name: '周明远',
      number: 'S9002',
      major: '软件工程',
      grade: '2024级',
      gpa_rank: '前10%',
      cet_level: '已过六级',
      application_status: 'interview',
      preference_order: 1,
      joined_group_count: 0,
      applied_at: '2026-11-23 10:15:00',
      skills: ['Java', 'AST', 'Spring Boot'],
      interests: ['静态分析', '编译原理'],
      self_intro:
        '在编译原理课程中独立完成微型语法分析器，熟悉 AST 遍历与控制流分析；希望加入实验室深入静态缺陷检测研究并积累 CCF 论文实验经验。',
    },
    {
      application_id: 802,
      student_id: 103,
      name: '赵思琪',
      number: 'S9003',
      major: '计算机科学与技术',
      grade: '2023级',
      gpa_rank: '前30%',
      cet_level: '已过四级',
      application_status: 'pending',
      preference_order: 2,
      joined_group_count: 1,
      applied_at: '2026-11-24 14:20:00',
      skills: ['Python', 'LLM', 'Git'],
      interests: ['大模型应用', '软件工程'],
      self_intro:
        '校级大创项目核心成员，平时常用大模型辅助代码评审，熟悉提示词工程与自动化评测脚本开发；期望掌握 Agent 结合静态分析的工程落地规范。',
    },
    {
      application_id: 804,
      student_id: 105,
      name: '吴雨晨',
      number: 'S9005',
      major: '计算机科学与技术',
      grade: '2024级',
      gpa_rank: '前50%',
      cet_level: '已过四级',
      application_status: 'admitted',
      admission_status: 'joined',
      preference_order: 1,
      joined_group_count: 1,
      applied_at: '2026-11-21 09:40:00',
      skills: ['Python', 'Linux', 'Docker'],
      interests: ['程序分析', '自动化测试'],
      self_intro:
        '参与开源社区静态规则扫描插件维护，熟悉 GitHub Actions 与 CI 流程集成；希望继续深耕真实软件工程项目的原型开发与论文撰写。',
    },
  ],
  2: [
    {
      application_id: 501,
      student_id: 101,
      name: '林晓',
      number: 'S9001',
      major: '计算机科学与技术',
      grade: '2024级',
      gpa_rank: '前30%',
      cet_level: '已过六级',
      application_status: 'interview',
      preference_order: 2,
      joined_group_count: 0,
      applied_at: '2026-11-22 15:20:00',
      skills: ['Python', 'PyTorch', 'Vue3'],
      interests: ['深度学习', '计算机视觉'],
      self_intro:
        '曾获蓝桥杯省赛奖项，已完成计算机视觉选修课大作业并熟悉 UNet 分割网络训练流程；希望随队参加全国竞赛，打磨模型调优与工程部署能力。',
    },
    {
      application_id: 803,
      student_id: 104,
      name: '刘宇航',
      number: 'S9004',
      major: '人工智能',
      grade: '2025级',
      gpa_rank: '前30%',
      cet_level: '已过四级',
      application_status: 'admitted',
      admission_status: 'joined',
      preference_order: 1,
      joined_group_count: 1,
      applied_at: '2026-11-20 11:10:00',
      skills: ['PyTorch', 'OpenCV', 'Linux'],
      interests: ['医学影像', '目标检测'],
      self_intro:
        '获全国大学生数学建模竞赛省一等奖，有公开医学影像数据集参赛经验，熟悉数据清洗与模型推理加速；目标是随队冲刺国家级竞赛奖项。',
    },
  ],
  6: [
    {
      application_id: 805,
      student_id: 106,
      name: '孙嘉敏',
      number: 'S9006',
      major: '软件工程',
      grade: '2024级',
      gpa_rank: '前30%',
      cet_level: '已过六级',
      application_status: 'pending',
      preference_order: 1,
      joined_group_count: 0,
      applied_at: '2026-11-25 16:00:00',
      skills: ['Vue', 'TypeScript', '微信小程序'],
      interests: ['无障碍设计', '前端工程'],
      self_intro:
        '主导过校园无障碍导览小程序开发（校级立项优秀结题），熟悉跨端交互设计；希望与团队打磨实际落地产品，全力备战挑战杯赛事。',
    },
  ],
  7: [
    {
      application_id: 503,
      student_id: 101,
      name: '林晓',
      number: 'S9001',
      major: '计算机科学与技术',
      grade: '2024级',
      gpa_rank: '前30%',
      cet_level: '已过六级',
      application_status: 'admitted',
      admission_status: 'pending_confirm',
      preference_order: 1,
      joined_group_count: 0,
      applied_at: '2026-11-24 10:15:00',
      skills: ['Python', 'PyTorch', 'Vue3'],
      interests: ['深度学习', '计算机视觉'],
      self_intro:
        '具备扎实的数据结构与系统编程基础，曾实现小型键值存储引擎课程项目；希望参与大规模图存储层重构，提升高并发性能调优能力。',
    },
  ],
}

const INITIAL_PROJECT_MANAGERS = {
  1: [
    { id: 1, user_id: 101, name: '林晓', number: 'S9001' },
  ],
  2: [
    { id: 2, user_id: 104, name: '刘宇航', number: 'S9004' },
  ],
  7: [],
}

const INITIAL_PROJECT_SUPPLEMENT_POOLS = {
  1: [
    {
      id: 107,
      name: '陈梓涵',
      number: 'S9007',
      major: '计算机科学与技术',
      grade: '2024级',
      gpa_rank: '前30%',
      cet_level: '已过六级',
      joined_group_count: 0,
      skills: ['Python', 'Java', 'SQL / MySQL'],
      interests: ['软件工程', '程序分析'],
      preference_order: 2,
      pool_source: '首轮落选',
      applied_at: '2026-11-22 14:20:00',
      invited: false,
    },
    {
      id: 108,
      name: '黄子墨',
      number: 'S9008',
      major: '软件工程',
      grade: '2023级',
      gpa_rank: '前50%',
      cet_level: '已过四级',
      joined_group_count: 0,
      skills: ['Java', 'Git', 'Docker'],
      interests: ['大模型应用', '后端架构'],
      preference_order: 3,
      pool_source: '首轮落选',
      applied_at: '2026-11-23 19:10:00',
      invited: false,
    },
  ],
  2: [
    {
      id: 109,
      name: '许知行',
      number: 'S9009',
      major: '人工智能',
      grade: '2025级',
      gpa_rank: '前10%',
      cet_level: '已过六级',
      joined_group_count: 1,
      skills: ['C/C++', 'PyTorch', 'OpenCV'],
      interests: ['深度学习', '计算机视觉', '医学影像'],
      preference_order: 1,
      pool_source: '首轮落选',
      applied_at: '2026-11-21 09:40:00',
      invited: false,
    },
  ],
  3: [
    {
      id: 108,
      name: '黄子墨',
      number: 'S9008',
      major: '软件工程',
      grade: '2023级',
      gpa_rank: '前50%',
      cet_level: '已过四级',
      joined_group_count: 0,
      skills: ['Vue', 'Node.js', 'Docker'],
      interests: ['Web前端', '后端架构'],
      preference_order: 2,
      pool_source: '首轮落选',
      applied_at: '2026-11-22 20:05:00',
      invited: false,
    },
  ],
  6: [
    {
      id: 110,
      name: '杨乐怡',
      number: 'S9010',
      major: '数字媒体技术',
      grade: '2024级',
      gpa_rank: '前30%',
      cet_level: '已过四级',
      joined_group_count: 0,
      skills: ['Vue', '微信小程序', 'Figma / UI设计'],
      interests: ['语音交互', '无障碍设计'],
      preference_order: 1,
      pool_source: '首轮落选',
      applied_at: '2026-11-23 11:30:00',
      invited: false,
    },
  ],
  7: [
    {
      id: 109,
      name: '许知行',
      number: 'S9009',
      major: '人工智能',
      grade: '2025级',
      gpa_rank: '前10%',
      cet_level: '已过六级',
      joined_group_count: 1,
      skills: ['C/C++', 'Linux', 'Docker'],
      interests: ['分布式系统', '高性能计算'],
      preference_order: 2,
      pool_source: '首轮落选',
      applied_at: '2026-11-24 16:45:00',
      invited: false,
    },
  ],
}

const INITIAL_CHANGE_REQUESTS = [
  {
    id: 601,
    project_id: 1,
    project_title: '智能代码审查与静态分析研究',
    type: 'change',
    status: 'pending',
    requester_name: '张明',
    requester_number: 'T9001',
    reason: '科研实验任务书微调，扩充 1 个招募名额并放宽四六级要求',
    created_at: '2026-11-26 17:20:00',
    reviewed_at: null,
    review_comment: null,
    current: {
      title: '智能代码审查与静态分析研究',
      type: '科研',
      grade_req: '2023级, 2024级',
      quota: 4,
      gpa_req: '前30%',
      cet_req: '已过四级',
      deadline: '2026-12-18 23:59:00',
      has_interview: 1,
    },
    payload: {
      title: '智能代码审查与静态分析研究',
      type: '科研',
      grade_req: '2023级, 2024级',
      quota: 5,
      gpa_req: '前30%',
      cet_req: '不限',
      deadline: '2026-12-18 23:59:00',
      has_interview: true,
    },
  },
  {
    id: 602,
    project_id: 7,
    project_title: '分布式图计算引擎存储层重构',
    type: 'extension',
    status: 'approved',
    requester_name: '张明',
    requester_number: 'T9001',
    reason: '期末周后仍有部分同学咨询报名，申请延长截止日期',
    created_at: '2026-11-24 14:10:00',
    reviewed_at: '2026-11-25 09:30:00',
    review_comment: '情况属实，同意延期',
    current: { deadline: '2026-12-01 23:59:00' },
    payload: { deadline: '2026-12-10 23:59:00' },
  },
]

export const AUDIT_ROLE_LABELS = {
  student: '学生',
  recruiter: '招募者',
  admin: '管理员',
  system: '系统',
}

export const AUDIT_TARGET_LABELS = {
  user: '用户',
  student: '学生',
  project: '项目',
  application: '投递',
  admission: '录取',
  invitation: '邀约',
  change_request: '变更申请',
  notification_delivery: '通知送达',
  supplement_window: '补录窗口',
  supplement_pool: '补录池',
  student_directory: '学生目录',
  audit_event: '审计记录',
}

export const AUDIT_EVENT_LABELS = {
  'auth.login': '登录系统',
  'admin.students.list': '查看学生列表',
  'admin.student.verify': '核验学生',
  'admin.audit_events.list': '查看审计日志',
  'admin.change_requests.list': '查看变更申请列表',
  'admin.notification_deliveries.list': '查看通知送达列表',
  'admin.change_request.approve': '通过变更申请',
  'admin.change_request.reject': '驳回变更申请',
  'admin.notification_delivery.retry': '重试通知送达',
  'recruiter.applicants.list': '查看投递学生列表',
  'supplement.pool.view': '查看补录池',
  'project.create': '发布项目',
  'project.update': '修改项目',
  'project.change_request.submit': '提交项目变更申请',
  'project.manager.add': '添加项目负责人',
  'project.manager.remove': '移除项目负责人',
  'application.create': '投递项目',
  'application.order.update': '调整志愿顺序',
  'application.interview': '将投递设为面试',
  'application.admit': '录取学生',
  'application.reject': '拒绝投递',
  'admission.confirm': '确认入组',
  'admission.decline': '放弃入组',
  'invitation.send': '发起补录邀约',
  'invitation.accept': '接受补录邀约',
  'invitation.decline': '拒绝补录邀约',
  'supplement.window.open': '开启补录窗口',
  'supplement.window.close': '关闭补录窗口',
  'user.profile.update': '更新个人画像',
}

const INITIAL_ADMIN_STUDENTS = [
  {
    id: 101,
    name: '林晓',
    number: 'S9001',
    major: '计算机科学与技术',
    grade: '2024级',
    gpa_rank: '前30%',
    cet_level: '已过六级',
    email: 'linxiao@cs.edu.cn',
    skills: ['Python', 'PyTorch', 'Vue3'],
    interests: ['深度学习', '计算机视觉'],
    self_intro:
      '曾获蓝桥杯省赛奖项，已完成计算机视觉选修课大作业并熟悉 UNet 分割网络训练流程；希望随队参加全国竞赛，打磨模型调优与工程部署能力。',
    verified_count: 1,
  },
  {
    id: 102,
    name: '周明远',
    number: 'S9002',
    major: '软件工程',
    grade: '2024级',
    gpa_rank: '前10%',
    cet_level: '已过六级',
    email: 'zhoumy@cs.edu.cn',
    skills: ['Java', 'AST', 'Spring Boot'],
    interests: ['静态分析', '编译原理'],
    self_intro:
      '在编译原理课程中独立完成微型语法分析器，熟悉 AST 遍历与控制流分析；希望加入实验室深入静态缺陷检测研究并积累 CCF 论文实验经验。',
    verified_count: 0,
  },
  {
    id: 103,
    name: '赵思琪',
    number: 'S9003',
    major: '计算机科学与技术',
    grade: '2023级',
    gpa_rank: '前30%',
    cet_level: '已过四级',
    email: 'zhaosq@cs.edu.cn',
    skills: ['Python', 'LLM', 'Git'],
    interests: ['大模型应用', '软件工程'],
    self_intro:
      '校级大创项目核心成员，平时常用大模型辅助代码评审，熟悉提示词工程与自动化评测脚本开发；期望掌握 Agent 结合静态分析的工程落地规范。',
    verified_count: 0,
  },
  {
    id: 104,
    name: '刘宇航',
    number: 'S9004',
    major: '人工智能',
    grade: '2025级',
    gpa_rank: '前30%',
    cet_level: '已过四级',
    email: 'liuyh@cs.edu.cn',
    skills: ['PyTorch', 'OpenCV', 'Linux'],
    interests: ['医学影像', '目标检测'],
    self_intro:
      '获全国大学生数学建模竞赛省一等奖，有公开医学影像数据集参赛经验，熟悉数据清洗与模型推理加速；目标是随队冲刺国家级竞赛奖项。',
    verified_count: 2,
  },
  {
    id: 105,
    name: '吴雨晨',
    number: 'S9005',
    major: '计算机科学与技术',
    grade: '2024级',
    gpa_rank: '前50%',
    cet_level: '已过四级',
    email: 'wuyc@cs.edu.cn',
    skills: ['Python', 'Linux', 'Docker'],
    interests: ['程序分析', '自动化测试'],
    self_intro:
      '参与开源社区静态规则扫描插件维护，熟悉 GitHub Actions 与 CI 流程集成；希望继续深耕真实软件工程项目的原型开发与论文撰写。',
    verified_count: 0,
  },
  {
    id: 106,
    name: '孙嘉敏',
    number: 'S9006',
    major: '软件工程',
    grade: '2024级',
    gpa_rank: '前30%',
    cet_level: '已过六级',
    email: 'sunjm@cs.edu.cn',
    skills: ['Vue', 'TypeScript', '微信小程序'],
    interests: ['无障碍设计', '前端工程'],
    self_intro:
      '主导过校园无障碍导览小程序开发（校级立项优秀结题），熟悉跨端交互设计；希望与团队打磨实际落地产品，全力备战挑战杯赛事。',
    verified_count: 1,
  },
  {
    id: 107,
    name: '陈梓涵',
    number: 'S9007',
    major: '计算机科学与技术',
    grade: '2024级',
    gpa_rank: '前30%',
    cet_level: '已过六级',
    email: 'chenzh@cs.edu.cn',
    skills: ['Python', 'Java', 'MySQL'],
    interests: ['分布式系统', '数据工程'],
    self_intro:
      '曾获校级程序设计竞赛二等奖，熟悉 Spring Boot 与关系型数据库索引优化；期望加入科研团队积累高并发后端及分布式存储研发经验。',
    verified_count: 0,
  },
  {
    id: 109,
    name: '许知行',
    number: 'S9009',
    major: '人工智能',
    grade: '2025级',
    gpa_rank: '前10%',
    cet_level: '已过六级',
    email: 'xuzx@cs.edu.cn',
    skills: ['C++', 'PyTorch', 'CUDA'],
    interests: ['模型压缩', '嵌入式AI'],
    self_intro:
      '对端侧大模型推理加速与算子融合有浓厚兴趣，完成过 Jetson Nano 部署实验并实现 1.8x 推理提速；目标是系统掌握高性能计算与模型压缩技术。',
    verified_count: 1,
  },
]

const INITIAL_AUDIT_EVENTS = [
  {
    id: 9012,
    created_at: '2026-11-27 18:10:00',
    actor_name: '教学办',
    actor_role: 'admin',
    event_type: 'admin.student.verify',
    target_type: 'student',
    target_id: '101',
    summary: '抽查核验学生 林晓（S9001）绩点与四六级画像',
    ip: '10.16.24.18',
    result: 'success',
    status_code: 200,
    detail: JSON.stringify({ studentId: 101, number: 'S9001', reason: '绩点抽查核验', gpaRank: '前30%' }),
  },
  {
    id: 9011,
    created_at: '2026-11-26 17:20:00',
    actor_name: '张明',
    actor_role: 'recruiter',
    event_type: 'project.change_request.submit',
    target_type: 'change_request',
    target_id: '601',
    summary: '提交项目 #1 变更申请（扩充名额至 5 人并调整四六级要求）',
    ip: '10.16.12.45',
    result: 'success',
    status_code: 200,
    detail: JSON.stringify({ projectId: 1, type: 'change', quota: 5, cetReq: '不限' }),
  },
  {
    id: 9010,
    created_at: '2026-11-26 16:40:00',
    actor_name: '李华',
    actor_role: 'recruiter',
    event_type: 'invitation.send',
    target_type: 'invitation',
    target_id: '701',
    summary: '向学生 林晓（S9001）发起补录邀约「校园智慧科研协作平台全栈开发」',
    ip: '10.16.12.71',
    result: 'success',
    status_code: 200,
    detail: JSON.stringify({ projectId: 3, studentId: 101, expiresAt: '2026-12-03 23:59:00' }),
  },
  {
    id: 9009,
    created_at: '2026-11-26 15:10:00',
    actor_name: '教学办',
    actor_role: 'admin',
    event_type: 'admin.change_request.approve',
    target_type: 'change_request',
    target_id: '602',
    summary: '通过项目 #7「分布式图计算引擎存储层重构」延期申请',
    ip: '10.16.24.18',
    result: 'success',
    status_code: 200,
    detail: JSON.stringify({ requestId: 602, comment: '情况属实，同意延期', deadline: '2026-12-10 23:59:00' }),
  },
  {
    id: 9008,
    created_at: '2026-11-26 10:15:00',
    actor_name: '张明',
    actor_role: 'recruiter',
    event_type: 'application.admit',
    target_type: 'admission',
    target_id: '901',
    summary: '拟录取学生 林晓（S9001）至项目 #7「分布式图计算引擎存储层重构」',
    ip: '10.16.12.45',
    result: 'success',
    status_code: 200,
    detail: JSON.stringify({ projectId: 7, studentId: 101, admissionStatus: 'pending_confirm' }),
  },
  {
    id: 9007,
    created_at: '2026-11-25 19:02:00',
    actor_name: '系统',
    actor_role: 'system',
    event_type: 'supplement.window.open',
    target_type: 'supplement_window',
    target_id: '1',
    summary: '补录窗口开启（5 个工作日，截止 2026-12-05 23:59）',
    ip: '127.0.0.1',
    result: 'success',
    status_code: 200,
    detail: JSON.stringify({ durationWorkdays: 5, closesAt: '2026-12-05 23:59:00' }),
  },
  {
    id: 9006,
    created_at: '2026-11-25 14:20:00',
    actor_name: '陈思',
    actor_role: 'recruiter',
    event_type: 'application.interview',
    target_type: 'application',
    target_id: '501',
    summary: '将学生 林晓 的投递标记为面试中',
    ip: '10.16.18.92',
    result: 'success',
    status_code: 200,
    detail: JSON.stringify({ projectId: 2, studentId: 101, applicationStatus: 'interview' }),
  },
  {
    id: 9005,
    created_at: '2026-11-24 16:05:00',
    actor_name: '张明',
    actor_role: 'recruiter',
    event_type: 'project.manager.add',
    target_type: 'project',
    target_id: '1',
    summary: '为项目 #1 指派负责人 林晓（S9001）',
    ip: '10.16.12.45',
    result: 'success',
    status_code: 200,
    detail: JSON.stringify({ projectId: 1, managerNumber: 'S9001' }),
  },
  {
    id: 9004,
    created_at: '2026-11-24 10:15:00',
    actor_name: '林晓',
    actor_role: 'student',
    event_type: 'application.create',
    target_type: 'application',
    target_id: '503',
    summary: '投递项目「分布式图计算引擎存储层重构」（第 1 志愿）',
    ip: '10.16.33.104',
    result: 'success',
    status_code: 200,
    detail: JSON.stringify({ projectId: 7, preferenceOrder: 1 }),
  },
  {
    id: 9003,
    created_at: '2026-11-23 15:40:00',
    actor_name: '陈思',
    actor_role: 'recruiter',
    event_type: 'project.create',
    target_type: 'project',
    target_id: '6',
    summary: '发布项目「面向视障群体的智能无障碍语音助手」（背书教师：张明）',
    ip: '10.16.18.92',
    result: 'success',
    status_code: 200,
    detail: JSON.stringify({ projectId: 6, type: '创新创业', quota: 4 }),
  },
  {
    id: 9002,
    created_at: '2026-11-22 11:00:00',
    actor_name: '林晓',
    actor_role: 'student',
    event_type: 'user.profile.update',
    target_type: 'user',
    target_id: '101',
    summary: '更新个人简历画像（补充技能标签与四六级档位）',
    ip: '10.16.33.104',
    result: 'success',
    status_code: 200,
    detail: JSON.stringify({ userId: 101, gpaRank: '前30%', cetLevel: '已过六级' }),
  },
  {
    id: 9001,
    created_at: '2026-11-22 09:00:00',
    actor_name: '教学办',
    actor_role: 'admin',
    event_type: 'auth.login',
    target_type: 'user',
    target_id: '301',
    summary: '管理员 教学办（A9001）登录系统',
    ip: '10.16.24.18',
    result: 'success',
    status_code: 200,
    detail: JSON.stringify({ role: 'admin', number: 'A9001' }),
  },
]

const INITIAL_NOTIFICATION_DELIVERIES = [
  {
    id: 4001,
    name: '林晓',
    number: 'S9001',
    channel: 'wecom',
    status: 'failed',
    attempts: 2,
    error: 'WeCom webhook timeout (504 Gateway Timeout)',
    created_at: '2026-11-26 19:15:10',
  },
  {
    id: 4002,
    name: '陈梓涵',
    number: 'S9007',
    channel: 'email',
    status: 'failed',
    attempts: 1,
    error: 'SMTP 421 temporary rate limit exceeded',
    created_at: '2026-11-26 16:42:05',
  },
  {
    id: 4003,
    name: '张明',
    number: 'T9001',
    channel: 'wecom',
    status: 'success',
    attempts: 1,
    error: null,
    created_at: '2026-11-26 15:10:02',
  },
  {
    id: 4004,
    name: '周明远',
    number: 'S9002',
    channel: 'wecom',
    status: 'success',
    attempts: 1,
    error: null,
    created_at: '2026-11-25 17:05:30',
  },
  {
    id: 4005,
    name: '林晓',
    number: 'S9001',
    channel: 'email',
    status: 'success',
    attempts: 1,
    error: null,
    created_at: '2026-11-25 14:20:15',
  },
  {
    id: 4006,
    name: '赵思琪',
    number: 'S9003',
    channel: 'email',
    status: 'skipped',
    attempts: 0,
    error: '用户未绑定兜底邮箱，跳过邮件通道',
    created_at: '2026-11-24 11:05:00',
  },
  {
    id: 4007,
    name: '刘宇航',
    number: 'S9004',
    channel: 'wecom',
    status: 'success',
    attempts: 1,
    error: null,
    created_at: '2026-11-23 18:30:22',
  },
]

const INITIAL_NOTIFICATIONS = {
  student: [
    {
      id: 1001,
      type: 'admission',
      content: '你投递的「智能代码审查与静态分析研究」已进入拟录取状态，请在 48 小时内前往“我的投递”确认入组或放弃名额。',
      created_at: '2026-11-26 19:15',
      is_read: 0,
    },
    {
      id: 1002,
      type: 'invite',
      content: '张明导师向你发出了补录邀约：「分布式图计算引擎优化」，点击前往“收到的邀约”查看详情。',
      created_at: '2026-11-26 16:40',
      is_read: 0,
    },
    {
      id: 1003,
      type: 'interview',
      content: '「计算机视觉医疗影像分割竞赛队」已将你的投递状态标记为面试中，请留意团队负责人联系信息。',
      created_at: '2026-11-25 14:20',
      is_read: 1,
    },
    {
      id: 1004,
      type: 'returned',
      content: '「边缘计算轻量级推理框架优化」因导师调整了名额与绩点要求，原投递已退回，请确认后重新投递。',
      created_at: '2026-11-24 11:05',
      is_read: 1,
    },
    {
      id: 1005,
      type: 'rejected',
      content: '很遗憾，你在「大模型多智能体协同平台」首轮筛选未通过，可在补录窗口开启后前往补录池继续投递。',
      created_at: '2026-11-23 09:30',
      is_read: 1,
    },
  ],
  recruiter: [
    {
      id: 2001,
      type: 'result',
      content: '学生林晓（S9001）已投递你的项目「智能代码审查与静态分析研究」（第 1 志愿），请及时查看候选人画像。',
      created_at: '2026-11-26 18:50',
      is_read: 0,
    },
    {
      id: 2002,
      type: 'system',
      content: '你的项目变更申请「调整招募截止时间至 12 月 05 日」已由教学办审批通过并生效。',
      created_at: '2026-11-26 15:10',
      is_read: 0,
    },
    {
      id: 2003,
      type: 'invite',
      content: '你向学生周明远发出的补录邀约已被接受，学生已自动计入项目已录取名额。',
      created_at: '2026-11-25 17:05',
      is_read: 1,
    },
  ],
  admin: [
    {
      id: 3001,
      type: 'system',
      content: '待办提醒：现有 2 项项目要求变更与延期申请待管理员审批，请前往“变更审批”处理。',
      created_at: '2026-11-26 19:30',
      is_read: 0,
    },
    {
      id: 3002,
      type: 'result',
      content: '通知投递渠道监控：昨日共有 1 条邮件兜底通知发送失败，可在“通知送达”列表点击重试。',
      created_at: '2026-11-26 10:12',
      is_read: 0,
    },
    {
      id: 3003,
      type: 'system',
      content: '本轮补录窗口预设时长为 5 个工作日，可在“补录管理”按需开启或提前关闭。',
      created_at: '2026-11-24 09:00',
      is_read: 1,
    },
  ],
}

const STORAGE_KEY = 'nf_mock_user'

function loadPersistedUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && parsed.role && parsed.name && parsed.number) {
      return parsed
    }
    return null
  } catch {
    return null
  }
}

function cloneInitialNotifications() {
  return {
    student: INITIAL_NOTIFICATIONS.student.map((n) => ({ ...n })),
    recruiter: INITIAL_NOTIFICATIONS.recruiter.map((n) => ({ ...n })),
    admin: INITIAL_NOTIFICATIONS.admin.map((n) => ({ ...n })),
  }
}

export const appStore = reactive({
  user: loadPersistedUser(),
  constants: CONSTANTS,
  projectExploreFilters: {
    searchInput: '',
    appliedQuery: '',
    type: '',
    grade: '',
    direction: '',
    skill: '',
  },
  studentProfile: {
    ...INITIAL_STUDENT_PROFILE,
    skills: [...INITIAL_STUDENT_PROFILE.skills],
    interests: [...INITIAL_STUDENT_PROFILE.interests],
  },
  projects: INITIAL_PROJECTS.map((p) => ({
    ...p,
    directions: [...p.directions],
    applied: p.applied ? { ...p.applied } : null,
  })),
  myApplications: INITIAL_MY_APPLICATIONS.map((a) => ({ ...a })),
  myInvitations: INITIAL_MY_INVITATIONS.map((i) => ({ ...i })),
  supplementWindow: { ...INITIAL_SUPPLEMENT_WINDOW },
  managedProjects: INITIAL_MANAGED_PROJECTS.map((m) => ({ ...m })),
  projectApplicants: Object.fromEntries(
    Object.entries(INITIAL_PROJECT_APPLICANTS).map(([k, list]) => [
      k,
      list.map((a) => ({ ...a, skills: [...a.skills], interests: [...a.interests] })),
    ]),
  ),
  projectManagers: Object.fromEntries(
    Object.entries(INITIAL_PROJECT_MANAGERS).map(([k, list]) => [
      k,
      list.map((m) => ({ ...m })),
    ]),
  ),
  projectSupplementPools: Object.fromEntries(
    Object.entries(INITIAL_PROJECT_SUPPLEMENT_POOLS).map(([k, list]) => [
      k,
      list.map((s) => ({
        ...s,
        skills: [...(s.skills || [])],
        interests: [...(s.interests || [])],
      })),
    ]),
  ),
  changeRequests: INITIAL_CHANGE_REQUESTS.map((cr) => ({
    ...cr,
    current: cr.current ? { ...cr.current } : {},
    payload: cr.payload ? { ...cr.payload } : {},
  })),
  adminStudents: INITIAL_ADMIN_STUDENTS.map((s) => ({
    ...s,
    skills: [...s.skills],
    interests: [...s.interests],
  })),
  auditEvents: INITIAL_AUDIT_EVENTS.map((e) => ({ ...e })),
  notificationDeliveries: INITIAL_NOTIFICATION_DELIVERIES.map((d) => ({ ...d })),
  notificationsByRole: cloneInitialNotifications(),
  toast: {
    show: false,
    message: '',
    type: 'info',
  },
  applyDialog: {
    show: false,
    project: null,
    order: 1,
    isSupplement: false,
    busy: false,
    error: '',
    onSuccess: null,
  },
})

export const currentNotifications = computed(() => {
  const role = appStore.user?.role
  if (!role) return []
  return appStore.notificationsByRole[role] || []
})

export const unreadCount = computed(() => {
  return currentNotifications.value.filter((n) => !n.is_read).length
})

let toastTimer = null

export function showToast(message, type = 'info') {
  appStore.toast.message = message
  appStore.toast.type = type
  appStore.toast.show = true
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    appStore.toast.show = false
  }, 2600)
}

export function loginUser({ role, name, number, recruiterKind = 'teacher' }) {
  const user = {
    id: role === 'student' ? 101 : role === 'recruiter' ? (recruiterKind === 'leader' ? 202 : 201) : 301,
    role,
    name: name.trim(),
    number: number.trim(),
  }
  if (role === 'recruiter') {
    user.recruiter_kind = recruiterKind
  }
  appStore.user = user
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
  } catch {
    // Ignore storage failures
  }
  return user
}

export function quickSwitchAccount(accountKey) {
  const target = DEMO_ACCOUNTS.find((a) => a.key === accountKey)
  if (!target) return null
  const user = loginUser({
    role: target.role,
    name: target.name,
    number: target.number,
    recruiterKind: target.recruiter_kind || 'teacher',
  })
  showToast(`已切换为「${target.label}」`, 'success')
  return user
}

export function logoutUser() {
  appStore.user = null
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage failures
  }
}

export function markNotificationRead(id) {
  const list = currentNotifications.value
  const item = list.find((n) => n.id === id)
  if (item && !item.is_read) {
    item.is_read = 1
    showToast('已标记为已读', 'success')
  }
}

export function markAllNotificationsRead() {
  const list = currentNotifications.value
  let changed = false
  list.forEach((n) => {
    if (!n.is_read) {
      n.is_read = 1
      changed = true
    }
  })
  if (changed) {
    showToast('全部消息已标记为已读', 'success')
  }
}

export function getProjectSupplementPool(projectId) {
  if (!projectId) return []
  return appStore.projectSupplementPools[projectId] || []
}

export function getUniqueSupplementStudentCount() {
  const ids = new Set()
  appStore.projects.forEach((p) => {
    if (roomState(p) === '报名中' && Number(p.committed) < Number(p.quota)) {
      const pool = appStore.projectSupplementPools[p.id] || []
      pool.forEach((s) => {
        if (!s.invited) ids.add(s.id)
      })
    }
  })
  return ids.size
}

export function openApplyDialog(project, onSuccess = null, options = {}) {
  const maxOrder = Math.max(
    0,
    ...appStore.myApplications.map((a) => Number(a.preference_order) || 0),
  )
  appStore.applyDialog.project = project
  appStore.applyDialog.order = Math.min(99, maxOrder + 1)
  appStore.applyDialog.isSupplement = Boolean(options?.isSupplement)
  appStore.applyDialog.busy = false
  appStore.applyDialog.error = ''
  appStore.applyDialog.onSuccess = onSuccess
  appStore.applyDialog.show = true
}

export function closeApplyDialog() {
  if (appStore.applyDialog.busy) return
  appStore.applyDialog.show = false
  appStore.applyDialog.project = null
  appStore.applyDialog.isSupplement = false
  appStore.applyDialog.error = ''
  appStore.applyDialog.onSuccess = null
}

export function submitApplyDialog() {
  const d = appStore.applyDialog
  if (d.busy || !d.show) return
  const order = Number(d.order)
  if (!Number.isInteger(order) || order < 1 || order > 99) {
    d.error = '志愿顺序必须为 1–99 的整数。'
    return
  }
  d.busy = true
  d.error = ''
  setTimeout(() => {
    const callback = d.onSuccess
    const targetProject = d.project
    const isSupplement = d.isSupplement
    const projectTitle = targetProject?.title || '目标项目'

    if (targetProject?.id) {
      const storeProject = appStore.projects.find((p) => p.id === targetProject.id)
      const appId = storeProject?.applied?.application_id || Date.now()
      const wasApplied = Boolean(storeProject?.applied)
      if (storeProject) {
        storeProject.applied = {
          application_id: appId,
          status: 'pending',
          preference_order: order,
        }
        if (!wasApplied) {
          storeProject.application_count = (storeProject.application_count || 0) + 1
        }
      }

      const existingApp = appStore.myApplications.find(
        (a) => a.project_id === targetProject.id,
      )
      const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ')
      if (existingApp) {
        existingApp.application_status = 'pending'
        existingApp.preference_order = order
        existingApp.applied_at = nowStr
        existingApp.return_reason = null
      } else {
        appStore.myApplications.unshift({
          application_id: appId,
          project_id: targetProject.id,
          title: targetProject.title,
          type: targetProject.type,
          team_name: targetProject.team_name || '招募团队',
          applied_at: nowStr,
          application_status: 'pending',
          admission_status: null,
          admission_id: null,
          preference_order: order,
          return_reason: null,
        })
      }

      if (!appStore.projectApplicants[targetProject.id]) {
        appStore.projectApplicants[targetProject.id] = []
      }
      const applicants = appStore.projectApplicants[targetProject.id]
      const stuId = appStore.user?.id || 101
      const existingApplicant = applicants.find((a) => a.student_id === stuId)
      if (existingApplicant) {
        existingApplicant.application_status = 'pending'
        existingApplicant.admission_status = null
        existingApplicant.preference_order = order
        existingApplicant.applied_at = nowStr
        existingApplicant.is_supplement_apply = isSupplement
      } else {
        const prof = appStore.studentProfile
        applicants.unshift({
          application_id: appId,
          student_id: stuId,
          name: appStore.user?.name || '林晓',
          number: appStore.user?.number || 'S9001',
          major: prof.major || '未填专业',
          grade: prof.grade || '未填年级',
          gpa_rank: prof.gpa_rank || '未填',
          cet_level: prof.cet_level || '未填',
          application_status: 'pending',
          admission_status: null,
          preference_order: order,
          joined_group_count: appStore.myApplications.filter(
            (a) => a.admission_status === 'joined',
          ).length,
          applied_at: nowStr,
          skills: [...(prof.skills || [])],
          interests: [...(prof.interests || [])],
          self_intro: prof.self_intro || '',
          is_supplement_apply: isSupplement,
        })
      }
    }

    d.busy = false
    d.show = false
    d.project = null
    d.isSupplement = false
    d.onSuccess = null
    showToast(
      isSupplement
        ? `已向「${projectTitle}」提交补录投递（第 ${order} 志愿），将按正常流程由导师筛选录取`
        : `已投递「${projectTitle}」（第 ${order} 志愿）`,
      'success',
    )
    if (typeof callback === 'function') {
      callback(order)
    }
  }, 200)
}

export function saveStudentProfile(payload) {
  appStore.studentProfile = {
    major: (payload.major || '').trim(),
    grade: payload.grade || '',
    skills: Array.isArray(payload.skills) ? [...payload.skills] : [],
    interests: Array.isArray(payload.interests) ? [...payload.interests] : [],
    gpa_rank: payload.gpa_rank || '',
    cet_level: payload.cet_level || '',
    email: (payload.email || '').trim(),
    self_intro: (payload.self_intro || '').trim(),
  }
  showToast('简历已保存', 'success')
  return appStore.studentProfile
}

export function updateApplicationOrder(applicationId, nextOrder) {
  const order = Number(nextOrder)
  if (!Number.isInteger(order) || order < 1 || order > 99) {
    showToast('志愿顺序必须为 1–99 的整数', 'error')
    return false
  }
  const app = appStore.myApplications.find((a) => a.application_id === applicationId)
  if (!app) return false
  app.preference_order = order
  const proj = appStore.projects.find((p) => p.id === app.project_id)
  if (proj?.applied) {
    proj.applied.preference_order = order
  }
  showToast('志愿顺序已更新', 'success')
  return true
}

export function confirmAdmission(admissionId) {
  const app = appStore.myApplications.find((a) => a.admission_id === admissionId)
  if (!app) return false
  app.admission_status = 'joined'
  app.application_status = 'joined'
  const proj = appStore.projects.find((p) => p.id === app.project_id)
  if (proj) {
    proj.committed = Math.min(proj.quota, (proj.committed || 0) + 1)
    if (proj.applied) proj.applied.status = 'joined'
  }
  showToast(`已确认入组「${app.title}」`, 'success')
  return true
}

export function declineAdmission(admissionId) {
  const app = appStore.myApplications.find((a) => a.admission_id === admissionId)
  if (!app) return false
  app.admission_status = 'declined'
  app.application_status = 'declined'
  const proj = appStore.projects.find((p) => p.id === app.project_id)
  if (proj?.applied) {
    proj.applied.status = 'declined'
  }
  showToast(`已放弃「${app.title}」的录取名额`, 'info')
  return true
}

export function acceptInvitation(invitationId) {
  const inv = appStore.myInvitations.find((i) => i.id === invitationId)
  if (!inv || inv.status !== 'pending') return false
  inv.status = 'accepted'
  const proj = appStore.projects.find((p) => p.id === inv.project_id)
  if (proj) {
    proj.committed = Math.min(proj.quota, (proj.committed || 0) + 1)
    proj.applied = {
      application_id: inv.id,
      status: 'joined',
      preference_order: 1,
    }
  }
  const exists = appStore.myApplications.find((a) => a.project_id === inv.project_id)
  if (!exists) {
    appStore.myApplications.unshift({
      application_id: inv.id,
      project_id: inv.project_id,
      title: inv.title,
      type: inv.type,
      team_name: inv.team_name,
      applied_at: new Date().toISOString().slice(0, 19).replace('T', ' '),
      application_status: 'joined',
      admission_status: 'joined',
      admission_id: inv.id,
      preference_order: 1,
      return_reason: null,
    })
  }
  showToast(`已接受「${inv.title}」的邀约并入组`, 'success')
  return true
}

export function declineInvitation(invitationId) {
  const inv = appStore.myInvitations.find((i) => i.id === invitationId)
  if (!inv || inv.status !== 'pending') return false
  inv.status = 'declined'
  showToast(`已拒绝「${inv.title}」的邀约`, 'info')
  return true
}

export function computeApplicantScores(applicant) {
  const gpaMap = { '前10%': 100, '前30%': 80, '前50%': 60, 不限: 40 }
  const gpaScore = gpaMap[applicant.gpa_rank] ?? 40
  const prefOrder = Number(applicant.preference_order) || 99
  const prefScore = Math.max(20, 100 - (prefOrder - 1) * 20)
  const groupCount = Number(applicant.joined_group_count) || 0
  const groupScore = Math.max(20, 100 - groupCount * 25)
  const compositeScore = Number(
    (gpaScore * 0.5 + prefScore * 0.3 + groupScore * 0.2).toFixed(1),
  )
  return {
    gpa_score: gpaScore,
    composite_score: compositeScore,
  }
}

export function canManageProject(project, user = appStore.user) {
  if (!project || !user || user.role !== 'recruiter') return false
  return project.recruiter_id === user.id || project.backing_teacher_id === user.id
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function createProject(payload) {
  const user = appStore.user
  const title = (payload.title || '').trim()
  if (!title) {
    showToast('请填写项目名称', 'error')
    return null
  }
  const type = (payload.type || '').trim()
  if (!type) {
    showToast('请选择项目类型', 'error')
    return null
  }
  const quota = Number(payload.quota)
  if (!Number.isInteger(quota) || quota < 1) {
    showToast('名额必须为不少于 1 的整数', 'error')
    return null
  }
  const contactEmail = (payload.contact_email || '').trim()
  if (!contactEmail) {
    showToast('请填写导师联系方式（邮箱）', 'error')
    return null
  }
  if (!EMAIL_PATTERN.test(contactEmail)) {
    showToast('请填写有效的邮箱地址', 'error')
    return null
  }
  const isLeader = user?.recruiter_kind === 'leader'
  const backingNumber = (payload.backingTeacherNumber || '').trim()
  if (isLeader && !backingNumber) {
    showToast('团队负责人发布项目必须填写背书教师工号', 'error')
    return null
  }

  const id = Math.max(0, ...appStore.projects.map((p) => p.id)) + 1
  const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ')
  const deadlineFormatted = normalizeDeadline(payload.deadline)

  const newProject = {
    id,
    title,
    type,
    directions: Array.isArray(payload.directions) ? [...payload.directions] : [],
    grade_req: (payload.grade_req || '').trim() || '不限',
    quota,
    gpa_req: payload.gpa_req || '不限',
    cet_req: payload.cet_req || '不限',
    deadline: deadlineFormatted,
    description: (payload.description || '').trim(),
    has_interview: payload.has_interview ? 1 : 0,
    contact_email: contactEmail,
    provides_workstation: payload.provides_workstation ? 1 : 0,
    project_contact: (payload.project_contact || '').trim(),
    status: 'open',
    recruiter_id: user?.id || 201,
    backing_teacher_id: isLeader ? 201 : null,
    created_at: nowStr,
    recruiter_name: user?.name || '张明',
    team_name: isLeader ? '学生创新实践团队' : `${user?.name || '导师'}课题组`,
    backing_teacher_name: isLeader ? `张明（${backingNumber}）` : null,
    application_count: 0,
    expired: false,
    committed: 0,
    applied: null,
  }

  appStore.projects.unshift(newProject)
  appStore.projectApplicants[id] = []
  appStore.projectManagers[id] = []
  appStore.projectSupplementPools[id] = []
  showToast('项目已发布', 'success')
  return newProject
}

export function updateProjectOrRequestChange(projectId, payload) {
  const project = appStore.projects.find((p) => p.id === projectId)
  if (!project) return null

  const hasEmailField = Object.prototype.hasOwnProperty.call(payload, 'contact_email')
  const contactEmail = hasEmailField
    ? (payload.contact_email || '').trim()
    : (project.contact_email || '').trim()
  if (hasEmailField && !contactEmail) {
    showToast('请填写导师联系方式（邮箱）', 'error')
    return null
  }
  if (contactEmail && !EMAIL_PATTERN.test(contactEmail)) {
    showToast('请填写有效的邮箱地址', 'error')
    return null
  }
  const hasWorkstationField = Object.prototype.hasOwnProperty.call(payload, 'provides_workstation')
  const providesWorkstation = hasWorkstationField
    ? (payload.provides_workstation ? 1 : 0)
    : (project.provides_workstation ? 1 : 0)
  const projectContact = Object.prototype.hasOwnProperty.call(payload, 'project_contact')
    ? (payload.project_contact || '').trim()
    : (project.project_contact || '')

  const createdMs = project.created_at
    ? new Date(String(project.created_at).replace(' ', 'T') + '+08:00').getTime()
    : 0
  const within30Min = createdMs && Date.now() - createdMs <= 30 * 60 * 1000
  const deadlineFormatted = normalizeDeadline(payload.deadline) || project.deadline

  if (within30Min) {
    Object.assign(project, {
      title: (payload.title || '').trim() || project.title,
      type: payload.type || project.type,
      directions: Array.isArray(payload.directions) ? [...payload.directions] : project.directions,
      grade_req: (payload.grade_req || '').trim() || '不限',
      quota: Math.max(project.committed || 0, Number(payload.quota) || project.quota),
      gpa_req: payload.gpa_req || '不限',
      cet_req: payload.cet_req || '不限',
      deadline: deadlineFormatted,
      description: payload.description ?? project.description,
      has_interview: payload.has_interview ? 1 : 0,
      contact_email: contactEmail,
      provides_workstation: providesWorkstation,
      project_contact: projectContact,
    })
    const list = appStore.projectApplicants[projectId] || []
    let returnedCount = 0
    list.forEach((a) => {
      if (['pending', 'interview', 'admitted'].includes(a.application_status) && a.admission_status !== 'joined') {
        a.application_status = 'returned'
        returnedCount += 1
      }
    })
    showToast(`项目已更新，已退回 ${returnedCount} 份在途投递`, 'success')
    return { mode: 'updated', returnedCount }
  }

  const reqId = Math.max(600, ...appStore.changeRequests.map((c) => c.id)) + 1
  const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ')
  appStore.changeRequests.unshift({
    id: reqId,
    project_id: project.id,
    project_title: project.title,
    type: 'change',
    status: 'pending',
    requester_name: appStore.user?.name || project.recruiter_name,
    requester_number: appStore.user?.number || 'T9001',
    reason: '项目要求变更',
    created_at: nowStr,
    reviewed_at: null,
    review_comment: null,
    current: {
      title: project.title,
      type: project.type,
      grade_req: project.grade_req,
      quota: project.quota,
      gpa_req: project.gpa_req,
      cet_req: project.cet_req,
      deadline: project.deadline,
      has_interview: project.has_interview,
      contact_email: project.contact_email || '',
      provides_workstation: project.provides_workstation ? 1 : 0,
      project_contact: project.project_contact || '',
    },
    payload: {
      title: (payload.title || '').trim() || project.title,
      type: payload.type || project.type,
      directions: Array.isArray(payload.directions) ? [...payload.directions] : project.directions,
      grade_req: (payload.grade_req || '').trim() || '不限',
      quota: Number(payload.quota) || project.quota,
      gpa_req: payload.gpa_req || '不限',
      cet_req: payload.cet_req || '不限',
      deadline: deadlineFormatted,
      description: payload.description ?? project.description,
      has_interview: Boolean(payload.has_interview),
      contact_email: contactEmail,
      provides_workstation: Boolean(providesWorkstation),
      project_contact: projectContact,
    },
  })
  showToast('发布已超 30 分钟，已自动转为提交变更申请，待管理员审批', 'info')
  return { mode: 'requested' }
}

export function submitExtensionRequest(projectId, { deadline, reason }) {
  const project = appStore.projects.find((p) => p.id === projectId)
  if (!project) return false
  if (!deadline) {
    showToast('请选择新的报名截止时间', 'error')
    return false
  }
  const reqId = Math.max(600, ...appStore.changeRequests.map((c) => c.id)) + 1
  const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ')
  const deadlineFormatted = normalizeDeadline(deadline)
  appStore.changeRequests.unshift({
    id: reqId,
    project_id: project.id,
    project_title: project.title,
    type: 'extension',
    status: 'pending',
    requester_name: appStore.user?.name || project.recruiter_name,
    requester_number: appStore.user?.number || 'T9001',
    reason: (reason || '').trim() || '报名截止后申请延期',
    created_at: nowStr,
    reviewed_at: null,
    review_comment: null,
    current: { deadline: project.deadline },
    payload: { deadline: deadlineFormatted },
  })
  showToast('延期申请已提交，待管理员审批', 'success')
  return true
}

export function addProjectManager(projectId, numberInput) {
  const number = (numberInput || '').trim()
  if (!number) {
    showToast('请输入学号或工号', 'error')
    return false
  }
  if (!appStore.projectManagers[projectId]) {
    appStore.projectManagers[projectId] = []
  }
  const list = appStore.projectManagers[projectId]
  if (list.some((m) => m.number.toLowerCase() === number.toLowerCase())) {
    showToast('该负责人已在列表中', 'error')
    return false
  }
  const knownMap = {
    S9001: { user_id: 101, name: '林晓' },
    S9002: { user_id: 102, name: '周明远' },
    S9003: { user_id: 103, name: '赵思琪' },
    S9004: { user_id: 104, name: '刘宇航' },
    T9001: { user_id: 201, name: '张明' },
    L9001: { user_id: 202, name: '陈思' },
  }
  const matched = knownMap[number.toUpperCase()]
  list.push({
    id: Date.now(),
    user_id: matched ? matched.user_id : Date.now(),
    name: matched ? matched.name : `成员 ${number}`,
    number,
  })
  showToast('负责人已指派', 'success')
  return true
}

export function removeProjectManager(projectId, userId) {
  const list = appStore.projectManagers[projectId]
  if (!list) return false
  appStore.projectManagers[projectId] = list.filter((m) => m.user_id !== userId)
  showToast('负责人已移除', 'info')
  return true
}

export function actOnApplicant(projectId, studentId, action) {
  const project = appStore.projects.find((p) => p.id === projectId)
  const list = appStore.projectApplicants[projectId] || []
  const applicant = list.find((a) => a.student_id === studentId)
  if (!project || !applicant) return false

  if (action === 'interview') {
    applicant.application_status = 'interview'
    showToast(`已将「${applicant.name}」标记为面试中`, 'success')
    return true
  }
  if (action === 'admit') {
    if ((project.committed || 0) >= project.quota) {
      showToast('该项目名额已满，无法继续录取', 'error')
      return false
    }
    applicant.application_status = 'admitted'
    applicant.admission_status = 'pending_confirm'
    project.committed = Math.min(project.quota, (project.committed || 0) + 1)
    showToast(`已向「${applicant.name}」发出录取通知`, 'success')
    return true
  }
  if (action === 'reject') {
    applicant.application_status = 'rejected'
    applicant.admission_status = 'rejected'
    if (!applicant.is_supplement_apply) {
      if (!appStore.projectSupplementPools[projectId]) {
        appStore.projectSupplementPools[projectId] = []
      }
      const pool = appStore.projectSupplementPools[projectId]
      if (!pool.some((s) => s.id === applicant.student_id)) {
        pool.unshift({
          id: applicant.student_id,
          name: applicant.name,
          number: applicant.number,
          major: applicant.major || '未填专业',
          grade: applicant.grade || '未填年级',
          gpa_rank: applicant.gpa_rank || '未填',
          cet_level: applicant.cet_level || '未填',
          joined_group_count: applicant.joined_group_count || 0,
          skills: [...(applicant.skills || [])],
          interests: [...(applicant.interests || [])],
          preference_order: applicant.preference_order || 1,
          pool_source: '首轮落选',
          applied_at: applicant.applied_at || new Date().toISOString().slice(0, 19).replace('T', ' '),
          invited: false,
        })
      }
      showToast(`已拒绝「${applicant.name}」的投递，学生已进入本项目补录池`, 'info')
    } else {
      showToast(`已拒绝「${applicant.name}」的补录投递`, 'info')
    }
    return true
  }
  return false
}

export function sendSupplementInvite(projectId, studentId) {
  if (!appStore.supplementWindow?.open) {
    showToast('补录窗口未开启，暂不能发送邀约', 'error')
    return false
  }
  const project = appStore.projects.find((p) => p.id === projectId)
  if (!project) {
    showToast('未找到目标项目', 'error')
    return false
  }
  if (roomState(project) !== '报名中' || Number(project.committed) >= Number(project.quota)) {
    showToast('该项目当前不可发起补录邀约（已停止或名额已满）', 'error')
    return false
  }
  const pool = appStore.projectSupplementPools[projectId] || []
  const entry = pool.find((s) => s.id === studentId)
  if (!entry) {
    showToast('只有首轮投递本项目且录取失败进入补录池的学生才可主动邀约', 'error')
    return false
  }
  if (entry.invited) {
    showToast('已向该学生发送过本项目补录邀约', 'info')
    return false
  }

  const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ')
  entry.invited = true
  entry.invited_at = nowStr

  if (entry.id === 101) {
    appStore.myInvitations.unshift({
      id: Date.now(),
      project_id: project.id,
      title: project.title,
      type: project.type,
      team_name: project.team_name,
      recruiter_name: appStore.user?.name || project.recruiter_name,
      status: 'pending',
      created_at: nowStr,
      expires_at: appStore.supplementWindow.closesAt || '2026-12-05 23:59:00',
    })
  }

  appendAuditEvent({
    event_type: 'invitation.send',
    target_type: 'invitation',
    target_id: project.id,
    summary: `向本项目补录池学生 ${entry.name}（${entry.number}）发起「${project.title}」补录邀约`,
    detail: { projectId: project.id, studentId: entry.id, number: entry.number },
  })
  showToast(`已向「${entry.name}」发送「${project.title}」的补录邀约，等待学生确认`, 'success')
  return true
}

export function appendAuditEvent({
  event_type,
  target_type,
  target_id,
  summary,
  detail = {},
  result = 'success',
  status_code = 200,
}) {
  const nextId = Math.max(9000, ...appStore.auditEvents.map((e) => e.id)) + 1
  const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ')
  appStore.auditEvents.unshift({
    id: nextId,
    created_at: nowStr,
    actor_name: appStore.user?.name || '教学办',
    actor_role: appStore.user?.role || 'admin',
    event_type,
    target_type,
    target_id: target_id != null ? String(target_id) : null,
    summary,
    ip: '10.16.24.18',
    result,
    status_code,
    detail: typeof detail === 'string' ? detail : JSON.stringify(detail),
  })
}

export function approveChangeRequest(requestId, comment = '审批通过') {
  const cr = appStore.changeRequests.find((c) => c.id === requestId)
  if (!cr || cr.status !== 'pending') return false
  const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ')
  cr.status = 'approved'
  cr.reviewed_at = nowStr
  cr.review_comment = (comment || '').trim() || '审批通过'

  const project = appStore.projects.find((p) => p.id === cr.project_id)
  if (project && cr.payload) {
    if (cr.type === 'extension' && cr.payload.deadline) {
      project.deadline = cr.payload.deadline
      project.expired = false
    } else if (cr.type === 'change') {
      if (cr.payload.title) project.title = cr.payload.title
      if (cr.payload.type) project.type = cr.payload.type
      if (Array.isArray(cr.payload.directions)) project.directions = [...cr.payload.directions]
      if (cr.payload.grade_req) project.grade_req = cr.payload.grade_req
      if (cr.payload.quota) project.quota = cr.payload.quota
      if (cr.payload.gpa_req) project.gpa_req = cr.payload.gpa_req
      if (cr.payload.cet_req) project.cet_req = cr.payload.cet_req
      if (cr.payload.deadline) {
        project.deadline = cr.payload.deadline
        project.expired = false
      }
      if (cr.payload.description !== undefined) project.description = cr.payload.description
      if (cr.payload.has_interview !== undefined) {
        project.has_interview = cr.payload.has_interview ? 1 : 0
      }
      if (cr.payload.contact_email !== undefined) project.contact_email = cr.payload.contact_email
      if (cr.payload.provides_workstation !== undefined) {
        project.provides_workstation = cr.payload.provides_workstation ? 1 : 0
      }
      if (cr.payload.project_contact !== undefined) {
        project.project_contact = cr.payload.project_contact
      }
    }
  }

  appendAuditEvent({
    event_type: 'admin.change_request.approve',
    target_type: 'change_request',
    target_id: cr.id,
    summary: `通过项目 #${cr.project_id}「${cr.project_title}」的${cr.type === 'extension' ? '延期' : '变更'}申请`,
    detail: { requestId: cr.id, comment: cr.review_comment },
  })
  showToast('已审批通过并同步生效', 'success')
  return true
}

export function rejectChangeRequest(requestId, comment) {
  const trimmed = (comment || '').trim()
  if (!trimmed) {
    showToast('驳回意见必填', 'error')
    return false
  }
  const cr = appStore.changeRequests.find((c) => c.id === requestId)
  if (!cr || cr.status !== 'pending') return false
  const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ')
  cr.status = 'rejected'
  cr.reviewed_at = nowStr
  cr.review_comment = trimmed

  appendAuditEvent({
    event_type: 'admin.change_request.reject',
    target_type: 'change_request',
    target_id: cr.id,
    summary: `驳回项目 #${cr.project_id}「${cr.project_title}」的${cr.type === 'extension' ? '延期' : '变更'}申请`,
    detail: { requestId: cr.id, comment: trimmed },
  })
  showToast('已驳回该申请', 'info')
  return true
}

export function openSupplementWindow(durationWorkdays = 5) {
  const days = Math.max(1, Math.min(15, Number(durationWorkdays) || 5))
  const d = new Date()
  let added = 0
  while (added < days) {
    d.setDate(d.getDate() + 1)
    const wd = d.getDay()
    if (wd !== 0 && wd !== 6) added += 1
  }
  const datePart = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const closesAt = `${datePart} 23:59:59`

  appStore.supplementWindow = {
    open: true,
    closesAt,
    closeReason: '',
    closedAt: null,
  }
  appendAuditEvent({
    event_type: 'supplement.window.open',
    target_type: 'supplement_window',
    target_id: 1,
    summary: `开启补录窗口（${days} 个工作日，至 ${datePart} 24:00）`,
    detail: { durationWorkdays: days, closesAt },
  })
  showToast(`补录窗口已开启（${days} 个工作日）`, 'success')
  return true
}

export function closeSupplementWindow(reason) {
  const trimmed = (reason || '').trim()
  if (trimmed.length < 2 || trimmed.length > 200) {
    showToast('关闭事由必填（2–200 字）', 'error')
    return false
  }
  const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ')
  appStore.supplementWindow = {
    open: false,
    closesAt: null,
    closeReason: trimmed,
    closedAt: nowStr,
  }
  appendAuditEvent({
    event_type: 'supplement.window.close',
    target_type: 'supplement_window',
    target_id: 1,
    summary: `提前关闭补录窗口：${trimmed}`,
    detail: { reason: trimmed, closedAt: nowStr },
  })
  showToast('补录窗口已关闭', 'info')
  return true
}

export function verifyStudentProfile(studentId, reason = '绩点抽查核验') {
  const student = appStore.adminStudents.find((s) => s.id === studentId)
  if (!student) return null
  student.verified_count = (student.verified_count || 0) + 1
  appendAuditEvent({
    event_type: 'admin.student.verify',
    target_type: 'student',
    target_id: student.id,
    summary: `抽查核验学生 ${student.name}（${student.number}）绩点与四六级画像`,
    detail: { studentId: student.id, number: student.number, reason, gpaRank: student.gpa_rank },
  })
  showToast('已查看学生画像并写入核验留痕', 'success')
  return student
}

export function retryNotificationDelivery(deliveryId) {
  const row = appStore.notificationDeliveries.find((d) => d.id === deliveryId)
  if (!row || row.status !== 'failed') return false
  row.attempts = (row.attempts || 0) + 1
  row.status = 'success'
  row.error = null
  appendAuditEvent({
    event_type: 'admin.notification_delivery.retry',
    target_type: 'notification_delivery',
    target_id: row.id,
    summary: `重试向 ${row.name}（${row.number}）发送${row.channel === 'wecom' ? '企业微信' : '邮箱'}通知并送达成功`,
    detail: { deliveryId: row.id, channel: row.channel, attempts: row.attempts },
  })
  showToast('通知已重试送达', 'success')
  return true
}

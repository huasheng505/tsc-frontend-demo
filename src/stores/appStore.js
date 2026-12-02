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
    pending: '待审核',
    interview: '待面试',
    waitlist: '已落选待补录',
    selected: '通过选拔',
    supp_interview_invited: '补录面试邀请',
    supp_interviewing: '补录面试中',
    supp_admit_invited: '补录入组邀约',
    joined: '已入组',
  },
  ADMISSION_STATUS: {
    pending_confirm: '通过选拔',
    joined: '已入组',
  },
  INVITATION_STATUS: {
    pending: '待回应',
    accepted: '已接受',
    declined: '已拒绝',
    expired: '已失效',
  },
  ROLES: {
    student: '学生',
    teacher: '教师',
    admin: '管理员',
  },
}

export const ROLE_HOME = {
  student: '/projects',
  teacher: '/projects',
  admin: '/admin/dashboard',
}

export function getRoleHome(role) {
  return ROLE_HOME[role] || '/login'
}

export function relativeDeadline(offsetDays) {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd} 23:59:59`
}

export function relativeDateTime(offsetDays, timeStr = '10:00:00') {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd} ${timeStr}`
}

function parseLocalTimeMs(value) {
  if (!value) return 0
  const normalized = String(value).trim().replace(' ', 'T')
  const withTz = normalized.includes('+') || normalized.endsWith('Z') ? normalized : `${normalized}+08:00`
  const ms = new Date(withTz).getTime()
  return Number.isNaN(ms) ? 0 : ms
}

export const SUPPLEMENT_DURATION_DAYS = 5

export function isOfficialProject(project) {
  return Boolean(project?.first_owner && project.first_owner.user_id)
}

export function getProjectPhaseInfo(project) {
  if (!project) {
    return { phase: 'closed', label: '未知状态', supplementDaysLeft: 0 }
  }
  if (project.status !== 'open') {
    return { phase: 'closed', label: '已停止', supplementDaysLeft: 0 }
  }
  if (project.committed != null && Number(project.committed) >= Number(project.quota)) {
    return { phase: 'full', label: '名额已满', supplementDaysLeft: 0 }
  }
  if (project.expired) {
    return { phase: 'ended', label: '已截止', supplementDaysLeft: 0 }
  }
  const dlMs = parseLocalTimeMs(project.deadline)
  const nowMs = Date.now()
  if (!dlMs || nowMs <= dlMs) {
    return { phase: 'recruiting', label: '招募中', supplementDaysLeft: 0 }
  }
  const suppEndMs = dlMs + SUPPLEMENT_DURATION_DAYS * 24 * 60 * 60 * 1000
  if (nowMs <= suppEndMs) {
    const daysLeft = Math.max(1, Math.ceil((suppEndMs - nowMs) / 86400000))
    return {
      phase: 'supplement',
      label: `补录中（剩 ${daysLeft} 天）`,
      shortLabel: '补录中',
      supplementDaysLeft: daysLeft,
    }
  }
  return { phase: 'ended', label: '已截止', supplementDaysLeft: 0 }
}

export function roomState(project) {
  const info = getProjectPhaseInfo(project)
  if (info.phase === 'recruiting' || info.phase === 'supplement') {
    return '报名中'
  }
  return info.label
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

export const KNOWN_USERS = [
  { user_id: 101, name: '林晓', number: 'S9001', role: 'student' },
  { user_id: 102, name: '周明远', number: 'S9002', role: 'student' },
  { user_id: 103, name: '赵思琪', number: 'S9003', role: 'student' },
  { user_id: 104, name: '刘宇航', number: 'S9004', role: 'student' },
  { user_id: 105, name: '吴雨晨', number: 'S9005', role: 'student' },
  { user_id: 106, name: '孙嘉敏', number: 'S9006', role: 'student' },
  { user_id: 107, name: '陈梓涵', number: 'S9007', role: 'student' },
  { user_id: 108, name: '黄子墨', number: 'S9008', role: 'student' },
  { user_id: 109, name: '许知行', number: 'S9009', role: 'student' },
  { user_id: 110, name: '杨乐怡', number: 'S9010', role: 'student' },
  { user_id: 201, name: '张明', number: 'T9001', role: 'teacher' },
  { user_id: 203, name: '李华', number: 'T9002', role: 'teacher' },
  { user_id: 204, name: '王强', number: 'T9003', role: 'teacher' },
  { user_id: 205, name: '周敏', number: 'T9004', role: 'teacher' },
  { user_id: 206, name: '赵凯', number: 'T9005', role: 'teacher' },
  { user_id: 301, name: '教学办', number: 'A9001', role: 'admin' },
]

export const DEMO_ACCOUNTS = [
  {
    key: 'student',
    label: '学生端 · 林晓',
    shortLabel: '学生端',
    role: 'student',
    name: '林晓',
    number: 'S9001',
    id: 101,
  },
  {
    key: 'teacher',
    label: '教师端 · 张明',
    shortLabel: '教师端',
    role: 'teacher',
    name: '张明',
    number: 'T9001',
    id: 201,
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
    { path: '/projects', label: '探索项目', icon: 'compass' },
    { path: '/student/applications', label: '我的投递', icon: 'file' },
    { path: '/publish', label: '项目招募', icon: 'plus' },
    { path: '/managed', label: '负责的项目', icon: 'users' },
    { path: '/student/profile', label: '我的简历', icon: 'user' },
  ],
  teacher: [
    { path: '/projects', label: '探索项目', icon: 'compass' },
    { path: '/publish', label: '项目招募', icon: 'plus' },
    { path: '/managed', label: '负责的项目', icon: 'users' },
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
    deadline: relativeDeadline(12),
    description:
      '岗位职责与研究内容：\n1. 基于 AST 与控制流图提取开源 Java / Python 仓库中的缺陷模式，结合大语言模型构建自动化代码审查原型；\n2. 参与学院软件工程实验室周报讨论，协助完成基准数据集清洗与实验消融评估；\n3. 表现优异者可推荐参与 CCF B/A 类会议论文撰写及大创重点项目。\n\n技能要求：\n熟练使用 Python 或 Java，具备基本的 Linux 命令行与 Git 协作经验，有编译原理或静态分析兴趣优先。',
    has_interview: 1,
    contact_email: 'zhangming@cs.edu.cn',
    provides_workstation: 1,
    project_contact: 'QQ群：842910356',
    status: 'open',
    first_owner: { user_id: 201, name: '张明', number: 'T9001' },
    second_owners: [{ user_id: 109, name: '许知行', number: 'S9009', role: 'student' }],
    created_at: relativeDateTime(-10, '10:00:00'),
    recruiter_name: '张明',
    team_name: '智能软件工程实验室',
    application_count: 3,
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
    quota: 4,
    gpa_req: '前50%',
    cet_req: '不限',
    deadline: relativeDeadline(-2),
    description:
      '团队简介与目标：\n备战全国大学生计算机设计大赛与 MICCAI 公开挑战赛，聚焦多模态三维影像病灶分割与轻量化部署。\n\n我们需要你：\n1. 熟悉 PyTorch 常用训练管线、数据增强与分割评价指标（Dice / IoU）；\n2. 能够按节点完成模型复现与参数调优实验记录；\n3. 团队配有 A100 计算节点与学长手把手带教，欢迎有竞赛热情的同学加入。',
    has_interview: 1,
    contact_email: 'zhangming@cs.edu.cn',
    provides_workstation: 1,
    project_contact: 'QQ群：739204118',
    status: 'open',
    first_owner: { user_id: 201, name: '张明', number: 'T9001' },
    second_owners: [{ user_id: 110, name: '杨乐怡', number: 'S9010', role: 'student' }],
    created_at: relativeDateTime(-14, '14:30:00'),
    recruiter_name: '张明',
    team_name: '图灵视界竞赛团队',
    application_count: 4,
    expired: false,
    committed: 1,
    applied: null,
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
    deadline: relativeDeadline(18),
    description:
      '项目介绍：\n面向学院课题组实际业务需求，从零重构并持续迭代科研项目协作、周报汇总与设备预约系统。\n\n技术栈与分工：\n1. 前端采用 Vue 3 + TypeScript + Vite，负责交互组件与可视化看板开发；\n2. 后端采用 Java / Spring Boot + MySQL，负责 RESTful 接口设计与权限审计；\n3. 注重工程规范、Code Review 与自动化测试，适合希望积累真实上线项目经验的同学。',
    has_interview: 1,
    contact_email: 'lihua@cs.edu.cn',
    provides_workstation: 0,
    project_contact: 'QQ群：618392045',
    status: 'open',
    first_owner: { user_id: 203, name: '李华', number: 'T9002' },
    second_owners: [],
    created_at: relativeDateTime(-8, '09:20:00'),
    recruiter_name: '李华',
    team_name: '新工科工程实践中心',
    application_count: 2,
    expired: false,
    committed: 2,
    applied: {
      application_id: 505,
      status: 'selected',
      preference_order: 1,
    },
  },
  {
    id: 4,
    title: '边缘计算轻量级推理框架优化',
    type: '科研',
    directions: ['嵌入式AI', '高性能计算', '模型压缩'],
    grade_req: '2022级, 2023级, 2024级',
    quota: 3,
    gpa_req: '前30%',
    cet_req: '已过六级',
    deadline: relativeDeadline(-1),
    description:
      '研究内容：\n针对 ARM 与 Jetson 边缘终端开展算子融合、INT8 量化与内存调度优化，显著降低端侧神经网络推理延迟。\n\n基本要求：\n1. 具备扎实的 C++ / Python 编程基础，了解操作系统与计算机体系结构；\n2. 熟悉 Linux 性能分析工具（perf / gdb）或有嵌入式开发经验者优先；\n3. 需每周至少保证 10 小时科研投入，可稳定参与一学期以上。',
    has_interview: 1,
    contact_email: 'wangqiang@cs.edu.cn',
    provides_workstation: 1,
    project_contact: '',
    status: 'open',
    first_owner: { user_id: 204, name: '王强', number: 'T9003' },
    second_owners: [],
    created_at: relativeDateTime(-15, '16:00:00'),
    recruiter_name: '王强',
    team_name: '嵌入式与边缘智能课题组',
    application_count: 3,
    expired: false,
    committed: 1,
    applied: {
      application_id: 502,
      status: 'waitlist',
      preference_order: 2,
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
    deadline: relativeDeadline(15),
    description:
      '招募说明：\n学院 ICPC / CCPC 校队冬季集训招募正式队员与预备队员，定期组织团队模拟赛、专题精讲与赛后复盘。\n\n要求：\n1. 熟练掌握 C++ STL，在 Codeforces / 洛谷 / LeetCode 有稳定刷题习惯；\n2. 具备良好的算法思维与抗压能力，团队协作意识强，服从集训安排；\n3. 无需面试，凭历史竞赛获奖或在线测评记录即可加入初选。',
    has_interview: 0,
    contact_email: 'zhoumin@cs.edu.cn',
    provides_workstation: 0,
    project_contact: 'QQ群：520481932',
    status: 'open',
    first_owner: { user_id: 205, name: '周敏', number: 'T9004' },
    second_owners: [],
    created_at: relativeDateTime(-6, '11:10:00'),
    recruiter_name: '周敏',
    team_name: '学院算法竞赛基地',
    application_count: 4,
    expired: false,
    committed: 2,
    applied: {
      application_id: 506,
      status: 'pending',
      preference_order: 3,
    },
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
    deadline: relativeDeadline(14),
    description:
      '项目愿景：\n结合多模态端侧视觉识别与实时语音合成技术，打造面向视障同学的校园生活与课堂辅助随身助手，备战“挑战杯”及中国国际大学生创新大赛。\n\n招募方向：\n1. 移动端 / Web 前端交互研发（Vue / 微信小程序）；\n2. Python 语音与视觉 API 集成及算法调优；\n3. 产品调研与路演文档策划，欢迎跨方向同学组队。',
    has_interview: 1,
    contact_email: 'linxiao@cs.edu.cn',
    provides_workstation: 0,
    project_contact: 'QQ群：319540822',
    status: 'open',
    first_owner: null,
    second_owners: [{ user_id: 101, name: '林晓', number: 'S9001', role: 'student' }],
    created_at: relativeDateTime(-5, '15:40:00'),
    recruiter_name: '林晓',
    team_name: '微光创新创业工作室',
    application_count: 1,
    expired: false,
    committed: 0,
    applied: null,
  },
  {
    id: 7,
    title: '分布式图计算引擎存储层重构',
    type: '工程实践',
    directions: ['分布式系统', '图计算', '存储引擎'],
    grade_req: '2022级, 2023级, 2024级',
    quota: 3,
    gpa_req: '前30%',
    cet_req: '已过六级',
    deadline: relativeDeadline(-2),
    description:
      '项目介绍：\n参与学院大数据系统实验室自研图数据库存储子系统迭代，针对超大规模动态图实现高并发读写事务与索引压缩。\n\n能力要求：\n1. 熟悉 C++ / Java 并发编程与常见存储引擎结构（LSM-Tree / B+Tree）；\n2. 对 Linux 系统编程与性能基准测试有浓厚兴趣。',
    has_interview: 1,
    contact_email: 'zhangming@cs.edu.cn',
    provides_workstation: 1,
    project_contact: 'QQ群：903152847',
    status: 'open',
    first_owner: { user_id: 201, name: '张明', number: 'T9001' },
    second_owners: [{ user_id: 104, name: '刘宇航', number: 'S9004', role: 'student' }],
    created_at: relativeDateTime(-16, '09:00:00'),
    recruiter_name: '张明',
    team_name: '大规模系统实验室',
    application_count: 3,
    expired: false,
    committed: 1,
    applied: {
      application_id: 503,
      status: 'supp_interview_invited',
      preference_order: 4,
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
    deadline: relativeDeadline(-10),
    description:
      '往期专项归档项目：\n围绕 Web 安全、二进制逆向与 Pwn 方向开展全国大学生信息安全竞赛集训。\n（本批次报名名额已满且已过截止时间与补录期，用于展示已结束状态项目。）',
    has_interview: 0,
    contact_email: 'zhaokai@cs.edu.cn',
    provides_workstation: 0,
    project_contact: '',
    status: 'open',
    first_owner: { user_id: 206, name: '赵凯', number: 'T9005' },
    second_owners: [],
    created_at: relativeDateTime(-28, '10:00:00'),
    recruiter_name: '赵凯',
    team_name: '网安攻防实验室',
    application_count: 9,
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
  self_intro:
    '曾获蓝桥杯省赛二等奖，参与校级大创并负责 PyTorch 模型训练管线开发；具备扎实的 Python 与工程协作基础，希望加入科研或竞赛团队持续提升实战能力。',
}

const INITIAL_MY_APPLICATIONS = [
  {
    application_id: 505,
    project_id: 3,
    title: '校园智慧科研协作平台全栈开发',
    type: '工程实践',
    team_name: '新工科工程实践中心',
    applied_at: relativeDateTime(-4, '10:15:00'),
    application_status: 'selected',
    preference_order: 1,
    is_supplement_apply: false,
  },
  {
    application_id: 502,
    project_id: 4,
    title: '边缘计算轻量级推理框架优化',
    type: '科研',
    team_name: '嵌入式与边缘智能课题组',
    applied_at: relativeDateTime(-5, '11:05:00'),
    application_status: 'waitlist',
    preference_order: 2,
    is_supplement_apply: false,
  },
  {
    application_id: 506,
    project_id: 5,
    title: 'ACM 算法竞赛集训与图论专项冲刺',
    type: '竞赛',
    team_name: '学院算法竞赛基地',
    applied_at: relativeDateTime(-2, '14:20:00'),
    application_status: 'pending',
    preference_order: 3,
    is_supplement_apply: false,
  },
  {
    application_id: 503,
    project_id: 7,
    title: '分布式图计算引擎存储层重构',
    type: '工程实践',
    team_name: '大规模系统实验室',
    applied_at: relativeDateTime(-7, '09:30:00'),
    application_status: 'supp_interview_invited',
    preference_order: 4,
    is_supplement_apply: false,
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
      applied_at: relativeDateTime(-3, '10:15:00'),
      skills: ['Java', 'AST', 'Spring Boot'],
      interests: ['静态分析', '编译原理'],
      self_intro:
        '在编译原理课程中独立完成微型语法分析器，熟悉 AST 遍历与控制流分析；希望加入实验室深入静态缺陷检测研究并积累 CCF 论文实验经验。',
      is_supplement_apply: false,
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
      applied_at: relativeDateTime(-2, '14:20:00'),
      skills: ['Python', 'LLM', 'Git'],
      interests: ['大模型应用', '软件工程'],
      self_intro:
        '校级大创项目核心成员，平时常用大模型辅助代码评审，熟悉提示词工程与自动化评测脚本开发；期望掌握 Agent 结合静态分析的工程落地规范。',
      is_supplement_apply: false,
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
      application_status: 'joined',
      preference_order: 1,
      joined_group_count: 1,
      applied_at: relativeDateTime(-6, '09:40:00'),
      skills: ['Python', 'Linux', 'Docker'],
      interests: ['程序分析', '自动化测试'],
      self_intro:
        '参与开源社区静态规则扫描插件维护，熟悉 GitHub Actions 与 CI 流程集成；希望继续深耕真实软件工程项目的原型开发与论文撰写。',
      is_supplement_apply: false,
    },
  ],
  2: [
    {
      application_id: 811,
      student_id: 107,
      name: '陈梓涵',
      number: 'S9007',
      major: '计算机科学与技术',
      grade: '2024级',
      gpa_rank: '前30%',
      cet_level: '已过六级',
      application_status: 'waitlist',
      preference_order: 2,
      joined_group_count: 0,
      applied_at: relativeDateTime(-6, '14:20:00'),
      skills: ['Python', 'PyTorch', 'OpenCV'],
      interests: ['计算机视觉', '医学影像'],
      self_intro:
        '熟悉三维医疗图像预处理与 PyTorch 训练调优，曾获校级人工智能算法竞赛二等奖，期待随队继续打磨模型精度并冲击国赛奖项。',
      is_supplement_apply: false,
    },
    {
      application_id: 812,
      student_id: 108,
      name: '黄子墨',
      number: 'S9008',
      major: '软件工程',
      grade: '2023级',
      gpa_rank: '前50%',
      cet_level: '已过四级',
      application_status: 'supp_interviewing',
      preference_order: 3,
      joined_group_count: 0,
      applied_at: relativeDateTime(-5, '19:10:00'),
      skills: ['Python', 'Docker', 'Linux'],
      interests: ['深度学习', '模型部署'],
      self_intro:
        '擅长模型轻量化打包与 TensorRT 推理加速，参与过学院智能医学项目前后端联调，希望能负责竞赛团队的部署与评测管线。',
      is_supplement_apply: false,
    },
    {
      application_id: 813,
      student_id: 103,
      name: '赵思琪',
      number: 'S9003',
      major: '计算机科学与技术',
      grade: '2023级',
      gpa_rank: '前30%',
      cet_level: '已过四级',
      application_status: 'pending',
      preference_order: 1,
      joined_group_count: 1,
      applied_at: relativeDateTime(-1, '10:30:00'),
      skills: ['Python', 'PyTorch', 'Git'],
      interests: ['计算机视觉', '大模型应用'],
      self_intro:
        '在视觉课程中完成过图像语义分割对比实验，具备良好代码规范与实验记录习惯，希望能在补录阶段加入队伍参与赛题复现。',
      is_supplement_apply: true,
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
      application_status: 'joined',
      preference_order: 1,
      joined_group_count: 1,
      applied_at: relativeDateTime(-8, '11:10:00'),
      skills: ['PyTorch', 'OpenCV', 'Linux'],
      interests: ['医学影像', '目标检测'],
      self_intro:
        '获全国大学生数学建模竞赛省一等奖，有公开医学影像数据集参赛经验，熟悉数据清洗与模型推理加速；目标是随队冲刺国家级竞赛奖项。',
      is_supplement_apply: false,
    },
  ],
  3: [
    {
      application_id: 505,
      student_id: 101,
      name: '林晓',
      number: 'S9001',
      major: '计算机科学与技术',
      grade: '2024级',
      gpa_rank: '前30%',
      cet_level: '已过六级',
      application_status: 'selected',
      preference_order: 1,
      joined_group_count: 0,
      applied_at: relativeDateTime(-4, '10:15:00'),
      skills: ['Python', 'PyTorch', 'Vue3'],
      interests: ['深度学习', '计算机视觉'],
      self_intro: INITIAL_STUDENT_PROFILE.self_intro,
      is_supplement_apply: false,
    },
  ],
  4: [
    {
      application_id: 502,
      student_id: 101,
      name: '林晓',
      number: 'S9001',
      major: '计算机科学与技术',
      grade: '2024级',
      gpa_rank: '前30%',
      cet_level: '已过六级',
      application_status: 'waitlist',
      preference_order: 2,
      joined_group_count: 0,
      applied_at: relativeDateTime(-5, '11:05:00'),
      skills: ['Python', 'PyTorch', 'Vue3'],
      interests: ['深度学习', '计算机视觉'],
      self_intro: INITIAL_STUDENT_PROFILE.self_intro,
      is_supplement_apply: false,
    },
    {
      application_id: 821,
      student_id: 109,
      name: '许知行',
      number: 'S9009',
      major: '人工智能',
      grade: '2025级',
      gpa_rank: '前10%',
      cet_level: '已过六级',
      application_status: 'joined',
      preference_order: 1,
      joined_group_count: 1,
      applied_at: relativeDateTime(-7, '16:45:00'),
      skills: ['C/C++', 'Linux', 'Docker'],
      interests: ['嵌入式AI', '高性能计算'],
      self_intro:
        '对端侧大模型推理加速与算子融合有浓厚兴趣，完成过 Jetson Nano 部署实验并实现 1.8x 推理提速；目标是系统掌握高性能计算与模型压缩技术。',
      is_supplement_apply: false,
    },
  ],
  5: [
    {
      application_id: 506,
      student_id: 101,
      name: '林晓',
      number: 'S9001',
      major: '计算机科学与技术',
      grade: '2024级',
      gpa_rank: '前30%',
      cet_level: '已过六级',
      application_status: 'pending',
      preference_order: 3,
      joined_group_count: 0,
      applied_at: relativeDateTime(-2, '14:20:00'),
      skills: ['Python', 'PyTorch', 'Vue3'],
      interests: ['深度学习', '计算机视觉'],
      self_intro: INITIAL_STUDENT_PROFILE.self_intro,
      is_supplement_apply: false,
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
      applied_at: relativeDateTime(-3, '16:00:00'),
      skills: ['Vue', 'TypeScript', '微信小程序'],
      interests: ['无障碍设计', 'Web前端'],
      self_intro:
        '主导过校园无障碍导览小程序开发（校级立项优秀结题），熟悉跨端交互设计；希望与团队打磨实际落地产品，全力备战挑战杯赛事。',
      is_supplement_apply: false,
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
      application_status: 'supp_interview_invited',
      preference_order: 4,
      joined_group_count: 0,
      applied_at: relativeDateTime(-7, '09:30:00'),
      skills: ['Python', 'PyTorch', 'Vue3'],
      interests: ['深度学习', '计算机视觉'],
      self_intro: INITIAL_STUDENT_PROFILE.self_intro,
      is_supplement_apply: false,
    },
    {
      application_id: 831,
      student_id: 109,
      name: '许知行',
      number: 'S9009',
      major: '人工智能',
      grade: '2025级',
      gpa_rank: '前10%',
      cet_level: '已过六级',
      application_status: 'waitlist',
      preference_order: 2,
      joined_group_count: 1,
      applied_at: relativeDateTime(-6, '16:45:00'),
      skills: ['C/C++', 'Linux', 'Docker'],
      interests: ['分布式系统', '高性能计算'],
      self_intro:
        '熟悉并发编程与 LSM-Tree 存储结构实现，期待参与大规模图数据库存储子系统重构。',
      is_supplement_apply: false,
    },
  ],
}

const INITIAL_SUPPLEMENT_WINDOW = {
  open: true,
  closesAt: relativeDeadline(5),
  closeReason: '',
  closedAt: null,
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
    created_at: relativeDateTime(-1, '17:20:00'),
    reviewed_at: null,
    review_comment: null,
    current: {
      title: '智能代码审查与静态分析研究',
      type: '科研',
      grade_req: '2023级, 2024级',
      quota: 4,
      gpa_req: '前30%',
      cet_req: '已过四级',
      deadline: relativeDeadline(12),
      has_interview: 1,
      provides_workstation: 1,
    },
    payload: {
      title: '智能代码审查与静态分析研究',
      type: '科研',
      grade_req: '2023级, 2024级',
      quota: 5,
      gpa_req: '前30%',
      cet_req: '不限',
      deadline: relativeDeadline(12),
      has_interview: true,
      provides_workstation: true,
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
    created_at: relativeDateTime(-5, '14:10:00'),
    reviewed_at: relativeDateTime(-4, '09:30:00'),
    review_comment: '情况属实，同意延期',
    current: { deadline: relativeDeadline(-6) },
    payload: { deadline: relativeDeadline(-2) },
  },
]

export const AUDIT_ROLE_LABELS = {
  student: '学生',
  teacher: '教师',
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
  'admin.student.verify': '抽查核验学生画像',
  'admin.overview.view': '查看运行总览',
  'admin.deliveries.view': '查看通知送达',
  'admin.notification_delivery.retry': '重试通知送达',
  'admin.change_requests.list': '查看变更审批列表',
  'admin.change_request.approve': '通过项目变更申请',
  'admin.change_request.reject': '驳回项目变更申请',
  'supplement.window.open': '开启补录窗口',
  'supplement.window.close': '关闭补录窗口',
  'supplement.pool.view': '查看补录池',
  'project.create': '发布新项目',
  'project.update': '直接修改项目',
  'project.owner.bind': '绑定第一责任人',
  'project.manager.add': '添加第二责任人',
  'project.manager.remove': '移除第二责任人',
  'project.change_request.submit': '提交变更或延期申请',
  'recruiter.applicants.list': '查看项目投递学生',
  'application.create': '提交项目投递',
  'application.withdraw': '撤回项目投递',
  'application.order.update': '调整志愿顺序',
  'application.interview': '标记进入面试',
  'application.select': '通过项目选拔',
  'application.reject': '拒绝学生投递',
  'admission.confirm': '学生确认入组',
  'admission.decline': '学生放弃入组',
  'invitation.send': '发起补录邀请',
  'invitation.accept': '学生回应补录邀请',
  'invitation.decline': '学生拒绝补录邀请',
  'user.profile.update': '更新个人简历画像',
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
    self_intro: INITIAL_STUDENT_PROFILE.self_intro,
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
    skills: ['Python', 'Java', 'SQL / MySQL'],
    interests: ['分布式系统', '计算机视觉'],
    self_intro:
      '曾获校级人工智能算法竞赛二等奖，熟悉 PyTorch 训练调优与关系型数据库索引优化。',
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
    skills: ['C/C++', 'PyTorch', 'Linux'],
    interests: ['分布式系统', '嵌入式AI'],
    self_intro:
      '对端侧大模型推理加速与高性能计算有浓厚兴趣，完成过 Jetson Nano 部署实验。',
    verified_count: 1,
  },
]

const INITIAL_AUDIT_EVENTS = [
  {
    id: 9012,
    created_at: relativeDateTime(-1, '18:10:00'),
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
    created_at: relativeDateTime(-2, '17:20:00'),
    actor_name: '张明',
    actor_role: 'teacher',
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
    created_at: relativeDateTime(-2, '16:40:00'),
    actor_name: '张明',
    actor_role: 'teacher',
    event_type: 'invitation.send',
    target_type: 'invitation',
    target_id: '7',
    summary: '向项目 #7 补录名单学生 林晓（S9001）发起补录面试邀请',
    ip: '10.16.12.71',
    result: 'success',
    status_code: 200,
    detail: JSON.stringify({ projectId: 7, studentId: 101 }),
  },
  {
    id: 9009,
    created_at: relativeDateTime(-3, '15:10:00'),
    actor_name: '教学办',
    actor_role: 'admin',
    event_type: 'admin.change_request.approve',
    target_type: 'change_request',
    target_id: '602',
    summary: '通过项目 #7「分布式图计算引擎存储层重构」延期申请',
    ip: '10.16.24.18',
    result: 'success',
    status_code: 200,
    detail: JSON.stringify({ requestId: 602, comment: '情况属实，同意延期' }),
  },
  {
    id: 9008,
    created_at: relativeDateTime(-3, '10:15:00'),
    actor_name: '李华',
    actor_role: 'teacher',
    event_type: 'application.select',
    target_type: 'application',
    target_id: '505',
    summary: '学生 林晓（S9001）通过「校园智慧科研协作平台全栈开发」选拔，等待学生确认',
    ip: '10.16.12.45',
    result: 'success',
    status_code: 200,
    detail: JSON.stringify({ projectId: 3, studentId: 101 }),
  },
  {
    id: 9005,
    created_at: relativeDateTime(-5, '16:05:00'),
    actor_name: '张明',
    actor_role: 'teacher',
    event_type: 'project.manager.add',
    target_type: 'project',
    target_id: '1',
    summary: '为项目 #1 添加第二责任人 许知行（S9009）',
    ip: '10.16.12.45',
    result: 'success',
    status_code: 200,
    detail: JSON.stringify({ projectId: 1, number: 'S9009' }),
  },
  {
    id: 9001,
    created_at: relativeDateTime(-6, '09:00:00'),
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
    created_at: relativeDateTime(-1, '19:15:10'),
  },
  {
    id: 4002,
    name: '陈梓涵',
    number: 'S9007',
    channel: 'email',
    status: 'failed',
    attempts: 1,
    error: 'SMTP 421 temporary rate limit exceeded',
    created_at: relativeDateTime(-1, '16:42:05'),
  },
  {
    id: 4003,
    name: '张明',
    number: 'T9001',
    channel: 'wecom',
    status: 'success',
    attempts: 1,
    error: null,
    created_at: relativeDateTime(-2, '15:10:02'),
  },
  {
    id: 4004,
    name: '周明远',
    number: 'S9002',
    channel: 'wecom',
    status: 'success',
    attempts: 1,
    error: null,
    created_at: relativeDateTime(-2, '17:05:30'),
  },
]

const INITIAL_NOTIFICATIONS = {
  student: [
    {
      id: 1001,
      type: 'admission',
      content: '你投递的「校园智慧科研协作平台全栈开发」已通过选拔，请前往“我的投递”再次确认是否入组。',
      created_at: relativeDateTime(-1, '19:15'),
      is_read: 0,
    },
    {
      id: 1002,
      type: 'invite',
      content: '「分布式图计算引擎存储层重构」进入 5 日补录期，项目责任人向你发出了补录面试邀请，请前往“我的投递”回应。',
      created_at: relativeDateTime(-1, '16:40'),
      is_read: 0,
    },
    {
      id: 1003,
      type: 'rejected',
      content: '「边缘计算轻量级推理框架优化」首轮暂未通过，你已进入该项目补录名单（已落选待补录），补录期内仍可能收到责任人邀约。',
      created_at: relativeDateTime(-2, '11:05'),
      is_read: 1,
    },
  ],
  teacher: [
    {
      id: 2001,
      type: 'result',
      content: '「计算机视觉医疗影像分割竞赛队」已到达招募截止时间，现已自动开启 5 日补录阶段，已在“负责的项目”中置顶。',
      created_at: relativeDateTime(-1, '00:05'),
      is_read: 0,
    },
    {
      id: 2002,
      type: 'result',
      content: '学生赵思琪（S9003）在补录阶段投递了「计算机视觉医疗影像分割竞赛队」，请前往“负责的项目”查看并筛选。',
      created_at: relativeDateTime(-1, '10:35'),
      is_read: 0,
    },
    {
      id: 2003,
      type: 'system',
      content: '项目「分布式图计算引擎存储层重构」延期申请已由教学办审批通过并生效。',
      created_at: relativeDateTime(-3, '15:10'),
      is_read: 1,
    },
  ],
  admin: [
    {
      id: 3001,
      type: 'system',
      content: '待办提醒：现有 1 项项目要求变更申请待管理员审批，请前往“变更审批”处理。',
      created_at: relativeDateTime(-1, '19:30'),
      is_read: 0,
    },
    {
      id: 3002,
      type: 'result',
      content: '通知投递渠道监控：昨日共有 2 条兜底通知发送失败，可在“通知送达”列表点击重试。',
      created_at: relativeDateTime(-1, '10:12'),
      is_read: 0,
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
      if (parsed.role === 'recruiter') {
        return {
          ...parsed,
          role: parsed.recruiter_kind === 'leader' ? 'student' : 'teacher',
        }
      }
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
    teacher: INITIAL_NOTIFICATIONS.teacher.map((n) => ({ ...n })),
    admin: INITIAL_NOTIFICATIONS.admin.map((n) => ({ ...n })),
  }
}

function pushRoleNotification(role, { type = 'result', content }) {
  const list = appStore.notificationsByRole[role]
  if (!list || !content) return
  list.unshift({
    id: Date.now() + Math.floor(Math.random() * 100),
    type,
    content,
    created_at: new Date().toISOString().slice(0, 16).replace('T', ' '),
    is_read: 0,
  })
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
    first_owner: p.first_owner ? { ...p.first_owner } : null,
    second_owners: (p.second_owners || []).map((o) => ({ ...o })),
    applied: p.applied ? { ...p.applied } : null,
  })),
  exitedProjectIds: [],
  myApplications: INITIAL_MY_APPLICATIONS.map((a) => ({ ...a })),
  supplementWindow: { ...INITIAL_SUPPLEMENT_WINDOW },
  projectApplicants: Object.fromEntries(
    Object.entries(INITIAL_PROJECT_APPLICANTS).map(([k, list]) => [
      k,
      list.map((a) => ({ ...a, skills: [...a.skills], interests: [...a.interests] })),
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
  }, 2800)
}

export function resolveKnownUser(numberInput) {
  const clean = String(numberInput || '').trim()
  if (!clean) return null
  return KNOWN_USERS.find((u) => u.number.toLowerCase() === clean.toLowerCase()) || null
}

export function loginUser({ role, name, number, id }) {
  const normalizedRole = role === 'recruiter' ? 'teacher' : role
  const matched = resolveKnownUser(number)
  const resolvedId =
    id ||
    matched?.user_id ||
    (normalizedRole === 'student' ? 101 : normalizedRole === 'teacher' ? 201 : 301)

  const user = {
    id: resolvedId,
    role: normalizedRole,
    name: String(name || matched?.name || '').trim() || '用户',
    number: String(number || matched?.number || '').trim() || 'U9001',
  }
  appStore.user = user
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
  } catch {
    // Ignore storage failures
  }
  return user
}

export function loginUnifiedUser({ authCode, password, isAdmin = false }) {
  const code = String(authCode || '').trim()
  const pwd = String(password || '').trim()
  if (!code || !pwd) {
    return { error: isAdmin ? '请输入管理员账号与密码。' : '请输入统一认证码与密码。' }
  }
  if (isAdmin) {
    const matched = resolveKnownUser(code)
    const user = loginUser({
      role: 'admin',
      name: matched?.role === 'admin' ? matched.name : '教学办',
      number: code.toUpperCase(),
      id: matched?.role === 'admin' ? matched.user_id : 301,
    })
    return { user }
  }

  const matched = resolveKnownUser(code)
  const isTeacherCode = matched ? matched.role === 'teacher' : /^t/i.test(code)
  const role = isTeacherCode ? 'teacher' : 'student'
  const fallbackName = role === 'teacher' ? `教师 ${code}` : `同学 ${code}`
  const user = loginUser({
    role,
    name: matched?.name || fallbackName,
    number: matched?.number || code.toUpperCase(),
    id: matched?.user_id || (role === 'teacher' ? 299 : 199),
  })
  return { user }
}

export function quickSwitchAccount(accountKey) {
  const target = DEMO_ACCOUNTS.find((a) => a.key === accountKey)
  if (!target) return null
  const user = loginUser({
    role: target.role,
    name: target.name,
    number: target.number,
    id: target.id,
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

const SUPPLEMENT_ELIGIBLE_STATUSES = [
  'waitlist',
  'supp_interview_invited',
  'supp_interviewing',
  'supp_admit_invited',
]

export function isSupplementStatus(status) {
  return SUPPLEMENT_ELIGIBLE_STATUSES.includes(status)
}

// Compatibility helper for AdminSupplementView & AdminDashboardView
export function getProjectSupplementPool(projectId) {
  if (!projectId) return []
  const list = appStore.projectApplicants[projectId] || []
  return list
    .filter((a) => SUPPLEMENT_ELIGIBLE_STATUSES.includes(a.application_status))
    .map((a) => ({
      id: a.student_id,
      name: a.name,
      number: a.number,
      major: a.major,
      grade: a.grade,
      gpa_rank: a.gpa_rank,
      cet_level: a.cet_level,
      joined_group_count: a.joined_group_count,
      skills: a.skills,
      interests: a.interests,
      preference_order: a.preference_order,
      pool_source: '首轮落选',
      applied_at: a.applied_at,
      invited: a.application_status !== 'waitlist',
    }))
}

export function getUniqueSupplementStudentCount() {
  const ids = new Set()
  appStore.projects.forEach((p) => {
    const phase = getProjectPhaseInfo(p).phase
    if (phase === 'recruiting' || phase === 'supplement') {
      getProjectSupplementPool(p.id).forEach((s) => {
        if (!s.invited) ids.add(s.id)
      })
    }
  })
  return ids.size
}

export function canManageProject(project, user = appStore.user) {
  if (!project || !user) return false
  if (user.role !== 'student' && user.role !== 'teacher') return false
  if (project.first_owner && project.first_owner.user_id === user.id) {
    return true
  }
  return (project.second_owners || []).some((o) => o.user_id === user.id)
}

export function getMyOwnerRole(project, user = appStore.user) {
  if (!project || !user) return ''
  if (project.first_owner?.user_id === user.id) return '第一责任人'
  if ((project.second_owners || []).some((o) => o.user_id === user.id)) return '第二责任人'
  return ''
}

export function getMyManagedProjects(user = appStore.user) {
  const phasePriority = { supplement: 0, recruiting: 1, full: 2, ended: 3, closed: 4 }
  return appStore.projects
    .filter((p) => canManageProject(p, user))
    .sort((a, b) => {
      const pa = phasePriority[getProjectPhaseInfo(a).phase] ?? 9
      const pb = phasePriority[getProjectPhaseInfo(b).phase] ?? 9
      if (pa !== pb) return pa - pb
      return Number(b.id) - Number(a.id)
    })
}

export function canBindFirstOwner(project) {
  if (!project || project.first_owner) return false
  return getProjectPhaseInfo(project).phase === 'recruiting'
}

export function hasStudentExitedProject(projectId) {
  return appStore.exitedProjectIds.includes(projectId)
}

const GPA_SCORE = { 不限: 1, '前50%': 2, '前30%': 3, '前10%': 4 }
const CET_SCORE = { 不限: 1, 未通过: 2, 已过四级: 3, 已过六级: 4 }

export function checkStudentEligibility(project) {
  const prof = appStore.studentProfile
  const problems = []
  if (!prof.major?.trim() || !prof.grade?.trim() || !prof.gpa_rank || !prof.cet_level) {
    problems.push('请先前往「我的简历」填写专业、年级、绩点排名与四六级档位')
    return problems
  }
  if ((GPA_SCORE[prof.gpa_rank] || 0) < (GPA_SCORE[project.gpa_req || '不限'] || 1)) {
    problems.push(`绩点排名「${prof.gpa_rank}」不满足要求「${project.gpa_req}」`)
  }
  if ((CET_SCORE[prof.cet_level] || 0) < (CET_SCORE[project.cet_req || '不限'] || 1)) {
    problems.push(`四六级「${prof.cet_level}」不满足要求「${project.cet_req}」`)
  }
  const gradeReq = String(project.grade_req || '').trim()
  if (gradeReq && gradeReq !== '不限') {
    const allowed = gradeReq
      .split(/[,，、;；\s]+/)
      .map((s) => s.trim())
      .filter(Boolean)
    if (!allowed.includes(prof.grade)) {
      problems.push(`年级「${prof.grade}」不满足要求「${gradeReq}」`)
    }
  }
  return problems
}

export function openApplyDialog(project, onSuccess = null) {
  if (!project) return
  if (appStore.user?.role !== 'student') {
    showToast('教师端仅支持浏览项目，不可投递', 'error')
    return
  }
  if (canManageProject(project)) {
    showToast('您是该项目的责任人，不能投递自己负责的项目', 'info')
    return
  }
  if (hasStudentExitedProject(project.id)) {
    showToast('您已放弃或拒绝该项目，无法再次投递', 'error')
    return
  }
  const phaseInfo = getProjectPhaseInfo(project)
  if (phaseInfo.phase !== 'recruiting' && phaseInfo.phase !== 'supplement') {
    showToast(`该项目当前处于「${phaseInfo.label}」，暂不可投递`, 'error')
    return
  }
  const problems = checkStudentEligibility(project)
  if (problems.length > 0) {
    showToast(`投递被打回：${problems.join('；')}`, 'error')
    return
  }

  const maxOrder = Math.max(
    0,
    ...appStore.myApplications.map((a) => Number(a.preference_order) || 0),
  )
  appStore.applyDialog.project = project
  appStore.applyDialog.order = Math.min(99, maxOrder + 1)
  appStore.applyDialog.busy = false
  appStore.applyDialog.error = ''
  appStore.applyDialog.onSuccess = onSuccess
  appStore.applyDialog.show = true
}

export function closeApplyDialog() {
  if (appStore.applyDialog.busy) return
  appStore.applyDialog.show = false
  appStore.applyDialog.project = null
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
    const projectTitle = targetProject?.title || '目标项目'
    const storeProject = targetProject?.id
      ? appStore.projects.find((p) => p.id === targetProject.id)
      : null
    const isSupplementApply = storeProject
      ? getProjectPhaseInfo(storeProject).phase === 'supplement'
      : false

    if (storeProject) {
      const appId = storeProject.applied?.application_id || Date.now()
      const wasApplied = Boolean(storeProject.applied)
      storeProject.applied = {
        application_id: appId,
        status: 'pending',
        preference_order: order,
      }
      if (!wasApplied) {
        storeProject.application_count = (storeProject.application_count || 0) + 1
      }

      const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ')
      const existingApp = appStore.myApplications.find(
        (a) => a.project_id === storeProject.id,
      )
      if (existingApp) {
        existingApp.application_status = 'pending'
        existingApp.preference_order = order
        existingApp.applied_at = nowStr
        existingApp.is_supplement_apply = isSupplementApply
      } else {
        appStore.myApplications.unshift({
          application_id: appId,
          project_id: storeProject.id,
          title: storeProject.title,
          type: storeProject.type,
          team_name: storeProject.team_name || '招募团队',
          applied_at: nowStr,
          application_status: 'pending',
          preference_order: order,
          is_supplement_apply: isSupplementApply,
        })
      }

      if (!appStore.projectApplicants[storeProject.id]) {
        appStore.projectApplicants[storeProject.id] = []
      }
      const applicants = appStore.projectApplicants[storeProject.id]
      const stuId = appStore.user?.id || 101
      const prof = appStore.studentProfile
      const existingApplicant = applicants.find((a) => a.student_id === stuId)
      if (existingApplicant) {
        existingApplicant.application_status = 'pending'
        existingApplicant.preference_order = order
        existingApplicant.applied_at = nowStr
        existingApplicant.is_supplement_apply = isSupplementApply
      } else {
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
          preference_order: order,
          joined_group_count: appStore.myApplications.filter(
            (a) => a.application_status === 'joined',
          ).length,
          applied_at: nowStr,
          skills: [...(prof.skills || [])],
          interests: [...(prof.interests || [])],
          self_intro: prof.self_intro || '',
          is_supplement_apply: isSupplementApply,
        })
      }

      pushRoleNotification('teacher', {
        type: 'result',
        content: `学生${appStore.user?.name || '林晓'}（${appStore.user?.number || 'S9001'}）${
          isSupplementApply ? '在补录期投递了' : '投递了'
        }「${projectTitle}」（第 ${order} 志愿），请在“负责的项目”中查看并审核。`,
      })
      appendAuditEvent({
        event_type: 'application.create',
        target_type: 'application',
        target_id: appId,
        summary: `投递项目「${projectTitle}」（第 ${order} 志愿）`,
        detail: { projectId: storeProject.id, order, isSupplementApply },
      })
    }

    d.busy = false
    d.show = false
    d.project = null
    d.onSuccess = null
    showToast(
      isSupplementApply
        ? `已提交补录投递「${projectTitle}」（第 ${order} 志愿），将按正常流程审核`
        : `已投递「${projectTitle}」（第 ${order} 志愿）`,
      'success',
    )
    if (typeof callback === 'function') {
      callback(order)
    }
  }, 180)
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
  const stuId = appStore.user?.id || 101
  const cand = (appStore.projectApplicants[app.project_id] || []).find(
    (a) => a.student_id === stuId,
  )
  if (cand) cand.preference_order = order
  showToast('志愿顺序已更新', 'success')
  return true
}

function removeStudentApplicationFromProject(projectId, studentId, { markExited = false } = {}) {
  const project = appStore.projects.find((p) => p.id === projectId)
  if (appStore.projectApplicants[projectId]) {
    appStore.projectApplicants[projectId] = appStore.projectApplicants[projectId].filter(
      (a) => a.student_id !== studentId,
    )
  }
  if ((appStore.user?.id || 101) === studentId || studentId === 101) {
    appStore.myApplications = appStore.myApplications.filter(
      (a) => a.project_id !== projectId,
    )
    if (project) {
      project.applied = null
      if (markExited && !appStore.exitedProjectIds.includes(projectId)) {
        appStore.exitedProjectIds.push(projectId)
      }
    }
  }
}

export function withdrawApplication(applicationId) {
  const app = appStore.myApplications.find((a) => a.application_id === applicationId)
  if (!app) return false
  if (!['pending', 'interview'].includes(app.application_status)) {
    showToast('当前状态不可撤回投递', 'error')
    return false
  }
  const project = appStore.projects.find((p) => p.id === app.project_id)
  if (project && project.application_count > 0) {
    project.application_count -= 1
  }
  const stuId = appStore.user?.id || 101
  removeStudentApplicationFromProject(app.project_id, stuId, { markExited: false })
  appendAuditEvent({
    event_type: 'application.withdraw',
    target_type: 'application',
    target_id: applicationId,
    summary: `撤回项目「${app.title}」的投递并释放第 ${app.preference_order} 志愿`,
    detail: { projectId: app.project_id },
  })
  showToast(`已撤回「${app.title}」的投递，志愿顺序已释放`, 'info')
  return true
}

export function confirmJoinProject(applicationId) {
  const app = appStore.myApplications.find((a) => a.application_id === applicationId)
  if (!app) return false
  if (!['selected', 'supp_admit_invited'].includes(app.application_status)) {
    showToast('当前状态不可确认入组', 'error')
    return false
  }
  const proj = appStore.projects.find((p) => p.id === app.project_id)
  if (proj && Number(proj.committed) >= Number(proj.quota)) {
    showToast('该项目名额已满，无法入组', 'error')
    return false
  }

  app.application_status = 'joined'
  app.preference_order = null
  if (proj) {
    proj.committed = Math.min(proj.quota, (proj.committed || 0) + 1)
    if (proj.applied) {
      proj.applied.status = 'joined'
      proj.applied.preference_order = null
    }
  }
  const stuId = appStore.user?.id || 101
  const cand = (appStore.projectApplicants[app.project_id] || []).find(
    (a) => a.student_id === stuId,
  )
  if (cand) {
    cand.application_status = 'joined'
    cand.joined_group_count = (cand.joined_group_count || 0) + 1
  }

  pushRoleNotification('teacher', {
    type: 'result',
    content: `学生${appStore.user?.name || '林晓'}已确认入组「${app.title}」，项目当前已录 ${proj?.committed ?? 1}/${proj?.quota ?? 1} 名。`,
  })
  appendAuditEvent({
    event_type: 'admission.confirm',
    target_type: 'application',
    target_id: applicationId,
    summary: `确认入组「${app.title}」`,
    detail: { projectId: app.project_id },
  })
  showToast(`已确认入组「${app.title}」，对应志愿顺序已释放`, 'success')
  return true
}

export function declineJoinProject(applicationId) {
  const app = appStore.myApplications.find((a) => a.application_id === applicationId)
  if (!app) return false
  if (!['selected', 'supp_admit_invited'].includes(app.application_status)) {
    showToast('当前状态不可操作', 'error')
    return false
  }
  const stuId = appStore.user?.id || 101
  const title = app.title
  const projectId = app.project_id
  removeStudentApplicationFromProject(projectId, stuId, { markExited: true })

  pushRoleNotification('teacher', {
    type: 'rejected',
    content: `学生${appStore.user?.name || '林晓'}（${appStore.user?.number || 'S9001'}）已拒绝入组「${title}」，其投递信息已移出该项目。`,
  })
  appendAuditEvent({
    event_type: 'admission.decline',
    target_type: 'application',
    target_id: applicationId,
    summary: `拒绝入组「${title}」，信息退出该项目`,
    detail: { projectId },
  })
  showToast(`已拒绝「${title}」的入组确认，投递信息已退出该项目`, 'info')
  return true
}

export function respondSupplementInterview(applicationId, accept) {
  const app = appStore.myApplications.find((a) => a.application_id === applicationId)
  if (!app || app.application_status !== 'supp_interview_invited') return false
  const stuId = appStore.user?.id || 101
  const project = appStore.projects.find((p) => p.id === app.project_id)
  const cand = (appStore.projectApplicants[app.project_id] || []).find(
    (a) => a.student_id === stuId,
  )

  if (accept) {
    app.application_status = 'supp_interviewing'
    if (project?.applied) project.applied.status = 'supp_interviewing'
    if (cand) cand.application_status = 'supp_interviewing'
    pushRoleNotification('teacher', {
      type: 'interview',
      content: `补录学生${appStore.user?.name || '林晓'}已同意「${app.title}」的补录面试邀请，请安排线下或线上联系并在面试后做出决定。`,
    })
    appendAuditEvent({
      event_type: 'invitation.accept',
      target_type: 'application',
      target_id: applicationId,
      summary: `同意「${app.title}」的补录面试邀请`,
      detail: { projectId: app.project_id },
    })
    showToast(`已同意「${app.title}」的补录面试邀请`, 'success')
    return true
  }

  const title = app.title
  const projectId = app.project_id
  removeStudentApplicationFromProject(projectId, stuId, { markExited: true })
  pushRoleNotification('teacher', {
    type: 'rejected',
    content: `补录学生${appStore.user?.name || '林晓'}已拒绝「${title}」的补录面试邀请，该生已离开补录名单。`,
  })
  appendAuditEvent({
    event_type: 'invitation.decline',
    target_type: 'application',
    target_id: applicationId,
    summary: `拒绝「${title}」的补录面试邀请并离开补录名单`,
    detail: { projectId },
  })
  showToast(`已拒绝「${title}」的补录面试邀请`, 'info')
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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateTeacherNumber(numberInput) {
  const clean = String(numberInput || '').trim()
  if (!clean) return { error: '请输入指导教师工号' }
  const known = resolveKnownUser(clean)
  if (known) {
    if (known.role !== 'teacher') {
      return { error: '第一责任人必须由教师担任，请填写教师工号（如 T9001）' }
    }
    return {
      teacher: { user_id: known.user_id, name: known.name, number: known.number },
    }
  }
  if (!/^t/i.test(clean)) {
    return { error: '第一责任人仅限教师担任，请填写以 T 开头的教师工号（如 T9001）' }
  }
  return {
    teacher: { user_id: Date.now(), name: `导师 ${clean.toUpperCase()}`, number: clean.toUpperCase() },
  }
}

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

  let firstOwner = null
  let secondOwners = []

  if (user?.role === 'teacher') {
    firstOwner = {
      user_id: user.id,
      name: user.name,
      number: user.number,
    }
  } else {
    secondOwners = [
      {
        user_id: user?.id || 101,
        name: user?.name || '林晓',
        number: user?.number || 'S9001',
        role: 'student',
      },
    ]
    const teacherNumber = (payload.firstOwnerNumber || '').trim()
    if (teacherNumber) {
      const res = validateTeacherNumber(teacherNumber)
      if (res.error) {
        showToast(res.error, 'error')
        return null
      }
      firstOwner = res.teacher
    }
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
    first_owner: firstOwner,
    second_owners: secondOwners,
    created_at: nowStr,
    recruiter_name: firstOwner?.name || user?.name || '项目发起人',
    team_name:
      user?.role === 'teacher'
        ? `${user.name}课题组`
        : `${user?.name || '学生'}创新实践团队`,
    application_count: 0,
    expired: false,
    committed: 0,
    applied: null,
  }

  appStore.projects.unshift(newProject)
  appStore.projectApplicants[id] = []
  appendAuditEvent({
    event_type: 'project.create',
    target_type: 'project',
    target_id: id,
    summary: `发布项目「${title}」（${firstOwner ? '官方项目' : '非官方项目'}）`,
    detail: { projectId: id, official: Boolean(firstOwner) },
  })
  showToast(
    firstOwner ? '官方项目已发布，已自动加入「负责的项目」' : '项目已发布（未指定第一责任人，暂为非官方项目）',
    'success',
  )
  return newProject
}

export function bindFirstOwner(projectId, teacherNumber) {
  const project = appStore.projects.find((p) => p.id === projectId)
  if (!project) return false
  if (!canBindFirstOwner(project)) {
    showToast('仅招募截止前尚未指定第一责任人的项目可补充第一责任人', 'error')
    return false
  }
  const res = validateTeacherNumber(teacherNumber)
  if (res.error) {
    showToast(res.error, 'error')
    return false
  }
  project.first_owner = res.teacher
  project.second_owners = (project.second_owners || []).filter(
    (o) => o.user_id !== res.teacher.user_id,
  )
  appendAuditEvent({
    event_type: 'project.owner.bind',
    target_type: 'project',
    target_id: projectId,
    summary: `为项目「${project.title}」绑定第一责任人 ${res.teacher.name}（${res.teacher.number}），升级为官方项目`,
    detail: { projectId, teacher: res.teacher },
  })
  showToast(`已绑定第一责任人「${res.teacher.name}」，本项目现为官方项目`, 'success')
  return true
}

export function addSecondOwner(projectId, numberInput) {
  const project = appStore.projects.find((p) => p.id === projectId)
  if (!project) return false
  const number = (numberInput || '').trim()
  if (!number) {
    showToast('请输入学号或工号', 'error')
    return false
  }
  if (
    project.first_owner &&
    project.first_owner.number.toLowerCase() === number.toLowerCase()
  ) {
    showToast('该用户已是本项目第一责任人，已拥有全部权限', 'info')
    return false
  }
  if (!project.second_owners) project.second_owners = []
  if (project.second_owners.some((o) => o.number.toLowerCase() === number.toLowerCase())) {
    showToast('该责任人已在第二责任人列表中', 'info')
    return false
  }
  const matched = resolveKnownUser(number)
  const inferredRole = matched?.role || (/^t/i.test(number) ? 'teacher' : 'student')
  const owner = {
    user_id: matched?.user_id || Date.now(),
    name: matched?.name || `成员 ${number.toUpperCase()}`,
    number: matched?.number || number.toUpperCase(),
    role: inferredRole,
  }
  project.second_owners.push(owner)
  appendAuditEvent({
    event_type: 'project.manager.add',
    target_type: 'project',
    target_id: projectId,
    summary: `为项目「${project.title}」添加第二责任人 ${owner.name}（${owner.number}）`,
    detail: { projectId, number: owner.number },
  })
  showToast(`已添加第二责任人「${owner.name}」`, 'success')
  return true
}

export function removeSecondOwner(projectId, userId) {
  const project = appStore.projects.find((p) => p.id === projectId)
  if (!project) return false
  const remainingSecond = (project.second_owners || []).filter((o) => o.user_id !== userId)
  if (!project.first_owner && remainingSecond.length === 0) {
    showToast('项目至少需要保留一位责任人', 'error')
    return false
  }
  project.second_owners = remainingSecond
  appendAuditEvent({
    event_type: 'project.manager.remove',
    target_type: 'project',
    target_id: projectId,
    summary: `移除项目「${project.title}」第二责任人`,
    detail: { projectId, userId },
  })
  showToast('已移除该第二责任人', 'info')
  return true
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

  const createdMs = parseLocalTimeMs(project.created_at)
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
    showToast('项目要求已更新并立即生效', 'success')
    return { mode: 'updated' }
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

function syncStudentStatus(projectId, studentId, status) {
  const project = appStore.projects.find((p) => p.id === projectId)
  if (studentId === 101 || studentId === appStore.user?.id) {
    if (project?.applied) {
      project.applied.status = status
    }
    const myApp = appStore.myApplications.find((a) => a.project_id === projectId)
    if (myApp) {
      myApp.application_status = status
    }
  }
}

export function actOnApplicant(projectId, studentId, action) {
  const project = appStore.projects.find((p) => p.id === projectId)
  const list = appStore.projectApplicants[projectId] || []
  const applicant = list.find((a) => a.student_id === studentId)
  if (!project || !applicant) return false

  const phaseInfo = getProjectPhaseInfo(project)

  if (action === 'interview') {
    applicant.application_status = 'interview'
    syncStudentStatus(projectId, studentId, 'interview')
    pushRoleNotification('student', {
      type: 'interview',
      content: `「${project.title}」已将你的投递更新为待面试，请留意项目联系方式与导师邮件通知。`,
    })
    showToast(`已将「${applicant.name}」设为待面试`, 'success')
    return true
  }

  if (action === 'select') {
    if ((project.committed || 0) >= project.quota) {
      showToast('该项目名额已满，无法继续通过选拔', 'error')
      return false
    }
    applicant.application_status = 'selected'
    syncStudentStatus(projectId, studentId, 'selected')
    pushRoleNotification('student', {
      type: 'admission',
      content: `恭喜！你投递的「${project.title}」已通过选拔，请前往“我的投递”再次确认是否入组。`,
    })
    showToast(`已通过「${applicant.name}」的选拔，等待学生确认入组`, 'success')
    return true
  }

  if (action === 'reject') {
    if (applicant.is_supplement_apply) {
      removeStudentApplicationFromProject(projectId, studentId, { markExited: true })
      pushRoleNotification('student', {
        type: 'rejected',
        content: `很遗憾，你在「${project.title}」补录投递中未通过筛选，信息已移出该项目。`,
      })
      showToast(`已拒绝「${applicant.name}」的补录投递`, 'info')
      return true
    }
    applicant.application_status = 'waitlist'
    syncStudentStatus(projectId, studentId, 'waitlist')
    pushRoleNotification('student', {
      type: 'rejected',
      content: `你投递的「${project.title}」当前状态更新为「已落选待补录」，项目进入补录期后责任人仍可向你发出面试或入组邀约。`,
    })
    showToast(`已将「${applicant.name}」移入本项目补录名单（已落选待补录）`, 'info')
    return true
  }

  if (action === 'supp_interview') {
    if (phaseInfo.phase !== 'supplement') {
      showToast('项目尚未进入 5 日补录阶段，无法发起补录邀约', 'error')
      return false
    }
    if (applicant.application_status !== 'waitlist') {
      showToast('仅待补录状态的学生可发起补录面试邀请', 'error')
      return false
    }
    applicant.application_status = 'supp_interview_invited'
    syncStudentStatus(projectId, studentId, 'supp_interview_invited')
    pushRoleNotification('student', {
      type: 'invite',
      content: `「${project.title}」责任人向你发出了补录面试邀请，请前往“我的投递”同意或拒绝面试。`,
    })
    showToast(`已向「${applicant.name}」发送补录面试邀请`, 'success')
    return true
  }

  if (action === 'supp_admit') {
    if (phaseInfo.phase !== 'supplement') {
      showToast('项目尚未进入 5 日补录阶段，无法发起补录邀约', 'error')
      return false
    }
    if ((project.committed || 0) >= project.quota) {
      showToast('该项目名额已满，无法继续发起入组邀约', 'error')
      return false
    }
    if (!['waitlist', 'supp_interviewing'].includes(applicant.application_status)) {
      showToast('当前候选人状态不支持直接发起入组邀约', 'error')
      return false
    }
    applicant.application_status = 'supp_admit_invited'
    syncStudentStatus(projectId, studentId, 'supp_admit_invited')
    pushRoleNotification('student', {
      type: 'invite',
      content: `「${project.title}」责任人向你发出了补录入组邀约，请前往“我的投递”确认入组或拒绝。`,
    })
    showToast(`已向「${applicant.name}」发起补录入组邀约`, 'success')
    return true
  }

  if (action === 'supp_reject') {
    const name = applicant.name
    removeStudentApplicationFromProject(projectId, studentId, { markExited: true })
    pushRoleNotification('student', {
      type: 'rejected',
      content: `「${project.title}」在补录筛选后决定不予入组，你已离开该项目补录名单。`,
    })
    showToast(`已拒绝「${name}」，学生已离开本项目补录名单`, 'info')
    return true
  }

  return false
}

export function sendSupplementInvite(projectId, studentId) {
  return actOnApplicant(projectId, studentId, 'supp_admit')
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

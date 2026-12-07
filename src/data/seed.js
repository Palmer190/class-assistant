// src/data/seed.js
// 演示数据：从原型 HTML 的 SPEC 常量逐字抽取（示例值均为虚构）。
export const SPEC = {
  "meta": {
    "product": "课堂作业小助手",
    "version": "V3.0",
    "date": "2026-11-24",
    "platform": "PC 端可登录网站（桌面浏览器 ≥1280px 优先）",
    "author": "司南（资深产品经理 Agent）",
    "status": "原型评审稿 / 示意数据，待业务确认",
    "scope": "管理员账号治理、教师布置与督促课堂作业、学生提交与查分",
    "changeSummary": "V3 按第三次修改建议：①三类角色统一以工号/学号单字段登录；②教师台账「通知」弹窗可编辑短信并有默认内容，两种获批方式均弹确认框（发送/取消）；③短信记录可删除；④教师注册页去掉「当前待审核申请」「另一种开通方式」；⑤工作台去掉右侧「快捷操作」卡片；⑥新增「学期课程」模块并承接新增学期/课程/课程名单/保存前核对；⑦修复作业详情上传点击区。"
  },
  "demoNow": "2026-11-10 15:36",
  "score": {
    "onTime": 10,
    "late": 5,
    "missing": -10,
    "unit": "分",
    "note": "分值为作业创建时可配置项；本原型示例数据统一采用 10 / 5 / -10。"
  },
  "enums": {
    "homeworkStatus": {
      "not_started": "未开始",
      "open": "进行中",
      "closed_manual": "已关闭·手动",
      "closed_auto": "已关闭·自动"
    },
    "submitStatus": {
      "not_submitted": "未提交",
      "on_time": "正常提交",
      "late": "补交",
      "missing": "未交（已扣分）"
    },
    "closeMode": {
      "manual": "教师手动关闭",
      "auto": "到时自动关闭"
    },
    "allowedExt": [
      ".doc",
      ".docx",
      ".pdf",
      ".wps",
      ".jpg",
      ".jpeg",
      ".png"
    ],
    "maxFileMB": 20,
    "maxFiles": 3,
    "roles": {
      "admin": "管理员",
      "teacher": "教师",
      "student": "学生"
    },
    "teacherStatus": {
      "active": "已启用",
      "pending": "待审核",
      "rejected": "未通过"
    },
    "smsType": {
      "approve": "注册审核通过通知",
      "reject": "注册审核不通过通知",
      "direct": "后台添加账号通知（口头告知场景留痕）",
      "reset": "密码重置通知"
    },
    "passwordRule": {
      "studentDefault": "学生缺省密码 = 本人学号",
      "teacherDefault": "教师初始密码由注册时填写或管理员设置",
      "adminDefault": "管理员账号由系统预置"
    },
    "rosterRule": {
      "courseDefault": "每次课堂作业默认使用该课程名单",
      "override": "可为单次作业单独上传名单，覆盖课程名单",
      "noOrphan": "不存在没有课程的学生名单"
    }
  },
  "terms": [
    {
      "id": "T-01",
      "name": "2026-2027-1",
      "label": "2026–2027 学年 第一学期",
      "active": true
    },
    {
      "id": "T-02",
      "name": "2025-2026-2",
      "label": "2025–2026 学年 第二学期",
      "active": false
    }
  ],
  "courses": [
    {
      "id": "C01",
      "name": "大学物理",
      "code": "PHY-102",
      "termId": "T-01",
      "teacher": "李文渊"
    },
    {
      "id": "C02",
      "name": "数据结构",
      "code": "CS-203",
      "termId": "T-01",
      "teacher": "李文渊"
    },
    {
      "id": "C03",
      "name": "高等数学",
      "code": "MATH-101",
      "termId": "T-02",
      "teacher": "李文渊"
    }
  ],
  "students": [
    {
      "id": "S01",
      "no": "20230101",
      "name": "陈一诺",
      "cls": "计科2301"
    },
    {
      "id": "S02",
      "no": "20230102",
      "name": "林知远",
      "cls": "计科2301"
    },
    {
      "id": "S03",
      "no": "20230103",
      "name": "苏晚晴",
      "cls": "计科2301"
    },
    {
      "id": "S04",
      "no": "20230104",
      "name": "周砚舟",
      "cls": "计科2301"
    },
    {
      "id": "S05",
      "no": "20230201",
      "name": "许清和",
      "cls": "软工2302"
    },
    {
      "id": "S06",
      "no": "20230202",
      "name": "沈亦白",
      "cls": "软工2302"
    },
    {
      "id": "S07",
      "no": "20230203",
      "name": "唐可欣",
      "cls": "软工2302"
    },
    {
      "id": "S08",
      "no": "20230204",
      "name": "陆行舟",
      "cls": "软工2302"
    },
    {
      "id": "S09",
      "no": "20230301",
      "name": "江屿",
      "cls": "智能2303"
    },
    {
      "id": "S10",
      "no": "20230302",
      "name": "顾星遥",
      "cls": "智能2303"
    },
    {
      "id": "S11",
      "no": "20230303",
      "name": "温以宁",
      "cls": "智能2303"
    },
    {
      "id": "S12",
      "no": "20230304",
      "name": "叶承宇",
      "cls": "智能2303"
    }
  ],
  "homeworks": [
    {
      "id": "HW-01",
      "seq": 1,
      "name": "第1章 质点运动学 随堂练",
      "courseId": "C01",
      "termId": "T-01",
      "openAt": "2026-09-14 08:00",
      "closeAt": "2026-09-18 12:00",
      "scoreOnTime": 10,
      "scoreLate": 5,
      "scoreMissing": -10,
      "status": "closed_auto",
      "closeMode": "auto",
      "closedAt": "2026-09-18 12:00",
      "allowLate": true
    },
    {
      "id": "HW-02",
      "seq": 2,
      "name": "第2章 动量守恒 实验报告",
      "courseId": "C01",
      "termId": "T-01",
      "openAt": "2026-10-12 08:00",
      "closeAt": "2026-10-16 23:59",
      "scoreOnTime": 10,
      "scoreLate": 5,
      "scoreMissing": -10,
      "status": "closed_auto",
      "closeMode": "auto",
      "closedAt": "2026-10-16 23:59",
      "allowLate": true
    },
    {
      "id": "HW-03",
      "seq": 3,
      "name": "第3章 能量守恒 课堂作业",
      "courseId": "C01",
      "termId": "T-01",
      "openAt": "2026-11-06 08:00",
      "closeAt": "2026-11-10 12:00",
      "scoreOnTime": 10,
      "scoreLate": 5,
      "scoreMissing": -10,
      "status": "closed_manual",
      "closeMode": "manual",
      "closedAt": "2026-11-10 11:42",
      "closeNote": "教师于截止时间前手动关闭，用于演示「手动关闭」",
      "allowLate": true,
      "isFocus": true
    },
    {
      "id": "HW-04",
      "seq": 4,
      "name": "第4章 刚体转动 习题",
      "courseId": "C01",
      "termId": "T-01",
      "openAt": "2026-11-10 10:00",
      "closeAt": "2026-11-15 23:59",
      "scoreOnTime": 10,
      "scoreLate": 5,
      "scoreMissing": -10,
      "status": "open",
      "closeMode": null,
      "closedAt": null,
      "closeNote": "进行中，用于演示「上传→删除→重新提交」与「教师手动关闭」",
      "allowLate": true
    },
    {
      "id": "HW-05",
      "seq": 5,
      "name": "第5章 简谐振动 预习",
      "courseId": "C01",
      "termId": "T-01",
      "openAt": "2026-11-20 08:00",
      "closeAt": "2026-11-27 23:59",
      "scoreOnTime": 10,
      "scoreLate": 5,
      "scoreMissing": -10,
      "status": "not_started",
      "closeMode": null,
      "closedAt": null,
      "allowLate": true
    },
    {
      "id": "HW-CS-01",
      "seq": 1,
      "name": "第1章 线性表 随堂练",
      "courseId": "C02",
      "termId": "T-01",
      "openAt": "2026-09-20 08:00",
      "closeAt": "2026-09-25 23:59",
      "scoreOnTime": 10,
      "scoreLate": 5,
      "scoreMissing": -10,
      "status": "closed_auto",
      "closeMode": "auto",
      "closedAt": "2026-09-25 23:59",
      "allowLate": true
    },
    {
      "id": "HW-CS-02",
      "seq": 2,
      "name": "第6章 图 课堂作业",
      "courseId": "C02",
      "termId": "T-01",
      "openAt": "2026-11-08 08:00",
      "closeAt": "2026-11-18 23:59",
      "scoreOnTime": 10,
      "scoreLate": 5,
      "scoreMissing": -10,
      "status": "open",
      "closeMode": null,
      "closedAt": null,
      "allowLate": true
    },
    {
      "id": "HW-OLD-01",
      "seq": 1,
      "name": "热学 课堂练习",
      "courseId": "C03",
      "termId": "T-02",
      "openAt": "2026-03-09 08:00",
      "closeAt": "2026-03-14 23:59",
      "scoreOnTime": 10,
      "scoreLate": 5,
      "scoreMissing": -10,
      "status": "closed_auto",
      "closeMode": "auto",
      "closedAt": "2026-03-14 23:59",
      "allowLate": true
    }
  ],
  "submissions": {
    "HW-03": {
      "S01": {
        "state": "on_time",
        "at": "2026-11-09 20:14",
        "files": [
          "陈一诺_第3章作业.pdf"
        ]
      },
      "S02": {
        "state": "on_time",
        "at": "2026-11-08 21:03",
        "files": [
          "第3章能量守恒_林知远.docx"
        ]
      },
      "S03": {
        "state": "on_time",
        "at": "2026-11-10 09:26",
        "files": [
          "能量守恒习题.pdf"
        ]
      },
      "S04": {
        "state": "late",
        "at": "2026-11-10 13:05",
        "files": [
          "周砚舟_补交.wps"
        ]
      },
      "S05": {
        "state": "on_time",
        "at": "2026-11-07 18:42",
        "files": [
          "许清和_第3章.pdf"
        ]
      },
      "S06": {
        "state": "on_time",
        "at": "2026-11-09 22:11",
        "files": [
          "沈亦白_作业.png"
        ]
      },
      "S07": {
        "state": "late",
        "at": "2026-11-10 14:20",
        "files": [
          "唐可欣_第3章补交.pdf",
          "补充推导.jpg"
        ]
      },
      "S09": {
        "state": "on_time",
        "at": "2026-11-10 10:57",
        "files": [
          "江屿_第3章.docx"
        ]
      },
      "S10": {
        "state": "late",
        "at": "2026-11-10 15:02",
        "files": [
          "顾星遥_补交.pdf"
        ]
      }
    },
    "HW-04": {
      "S01": {
        "state": "on_time",
        "at": "2026-11-10 11:20",
        "files": [
          "陈一诺_第4章.pdf"
        ]
      },
      "S02": {
        "state": "on_time",
        "at": "2026-11-10 14:08",
        "files": [
          "刚体转动_林知远.docx"
        ]
      }
    },
    "HW-01": {
      "S01": {
        "state": "on_time",
        "at": "2026-09-17 19:00",
        "files": [
          "随堂练.pdf"
        ]
      },
      "S02": {
        "state": "on_time",
        "at": "2026-09-16 20:31",
        "files": [
          "林知远.pdf"
        ]
      },
      "S03": {
        "state": "on_time",
        "at": "2026-09-18 09:12",
        "files": [
          "苏晚晴.pdf"
        ]
      },
      "S04": {
        "state": "late",
        "at": "2026-09-18 15:40",
        "files": [
          "周砚舟_补交.pdf"
        ]
      }
    },
    "HW-02": {
      "S01": {
        "state": "on_time",
        "at": "2026-10-15 21:00",
        "files": [
          "动量实验报告.pdf"
        ]
      },
      "S02": {
        "state": "on_time",
        "at": "2026-10-14 18:22",
        "files": [
          "林知远_实验.docx"
        ]
      },
      "S12": {
        "state": "on_time",
        "at": "2026-10-16 22:40",
        "files": [
          "叶承宇_实验.pdf"
        ]
      }
    },
    "HW-CS-01": {
      "S01": {
        "state": "on_time",
        "at": "2026-09-24 20:00",
        "files": [
          "线性表.pdf"
        ]
      },
      "S12": {
        "state": "late",
        "at": "2026-09-26 08:10",
        "files": [
          "叶承宇_补交.pdf"
        ]
      }
    },
    "HW-CS-02": {},
    "HW-05": {},
    "HW-OLD-01": {
      "S01": {
        "state": "on_time",
        "at": "2026-03-13 20:00",
        "files": [
          "热学练习.pdf"
        ]
      },
      "S12": {
        "state": "on_time",
        "at": "2026-03-12 19:00",
        "files": [
          "叶承宇_热学.pdf"
        ]
      }
    }
  },
  "accounts": {
    "teacher": {
      "role": "teacher",
      "name": "李文渊",
      "account": "T2026001",
      "title": "任课教师",
      "id": "T2026001",
      "no": "T2026001",
      "password": "demo1234",
      "phone": "139****1122",
      "status": "active",
      "source": "后台直接添加"
    },
    "students": [
      {
        "role": "student",
        "id": "S12",
        "name": "叶承宇",
        "account": "20230304",
        "hint": "推荐演示：本次作业未交",
        "password": "20230304",
        "phone": ""
      },
      {
        "role": "student",
        "id": "S01",
        "name": "陈一诺",
        "account": "20230101",
        "hint": "已正常提交",
        "password": "20230101",
        "phone": ""
      },
      {
        "role": "student",
        "id": "S04",
        "name": "周砚舟",
        "account": "20230104",
        "hint": "已补交",
        "password": "20230104",
        "phone": ""
      },
      {
        "role": "student",
        "id": "S02",
        "name": "林知远",
        "account": "20230102",
        "hint": "已正常提交",
        "password": "20230102",
        "phone": ""
      }
    ],
    "admin": {
      "role": "admin",
      "id": "A2026001",
      "account": "A2026001",
      "name": "赵敏",
      "password": "admin888",
      "phone": "138****0001",
      "title": "系统管理员"
    }
  },
  "pages": [
    {
      "id": "login",
      "role": "public",
      "title": "登录页",
      "nav": "工号 / 学号 / 管理员账号 + 密码登录；教师注册入口"
    },
    {
      "id": "register-teacher",
      "role": "public",
      "title": "教师注册",
      "nav": "填写工号、姓名、手机号、初始密码并提交审核"
    },
    {
      "id": "guide",
      "role": "public",
      "title": "原型导览",
      "nav": "三类角色演示脚本与页面直达"
    },
    {
      "id": "a-dash",
      "role": "admin",
      "title": "管理员总览",
      "nav": "待审核教师、账号数、名单数、短信数"
    },
    {
      "id": "a-requests",
      "role": "admin",
      "title": "注册审核",
      "nav": "批准/驳回教师注册并触发短信通知"
    },
    {
      "id": "a-teachers",
      "role": "admin",
      "title": "教师账号管理",
      "nav": "后台直接添加或批量导入教师工号与密码"
    },
    {
      "id": "a-passwords",
      "role": "admin",
      "title": "学生密码管理",
      "nav": "按课程查名单，重置为学号或设置特定密码"
    },
    {
      "id": "a-sms",
      "role": "admin",
      "title": "短信通知记录",
      "nav": "审核结果与账号通知的留痕"
    },
    {
      "id": "t-dash",
      "role": "teacher",
      "title": "教师工作台",
      "nav": "任意学期/课程/作业总览；右上角四项快捷操作；不再显示快捷操作卡片"
    },
    {
      "id": "t-termcourse",
      "role": "teacher",
      "title": "学期课程",
      "nav": "新增学期、新增课程、课程名单（一门课一份）、保存前核对"
    },
    {
      "id": "t-works",
      "role": "teacher",
      "title": "作业管理",
      "nav": "任意学期/课程/作业查询与关闭"
    },
    {
      "id": "t-setup",
      "role": "teacher",
      "title": "作业设置",
      "nav": "单次名单覆盖、分值与时间；不再出现新增学期/课程与课程名单"
    },
    {
      "id": "t-roster",
      "role": "teacher",
      "title": "学生名单",
      "nav": "按学期+课程查看与维护该课程名单"
    },
    {
      "id": "t-ledger",
      "role": "teacher",
      "title": "本次作业台账",
      "nav": "已交/未交/补交与每人分数"
    },
    {
      "id": "t-stats",
      "role": "teacher",
      "title": "提交统计",
      "nav": "单次作业或整门课程全部作业的统计，点击下钻名单"
    },
    {
      "id": "t-list",
      "role": "teacher",
      "title": "统计名单详情",
      "nav": "按统计项筛选名单"
    },
    {
      "id": "t-profile",
      "role": "teacher",
      "title": "教师个人中心",
      "nav": "修改密码与短信接收手机号"
    },
    {
      "id": "s-home",
      "role": "student",
      "title": "学生作业中心",
      "nav": "按学期与课程查找课堂作业"
    },
    {
      "id": "s-detail",
      "role": "student",
      "title": "作业详情与提交",
      "nav": "上传/删除/重交/关闭后补交"
    },
    {
      "id": "s-grades",
      "role": "student",
      "title": "我的成绩",
      "nav": "该学期该课程全部作业、得分与未交情况"
    },
    {
      "id": "s-profile",
      "role": "student",
      "title": "学生个人中心",
      "nav": "修改密码、添加手机号"
    }
  ],
  "design": {
    "direction": "教务档案 / 编辑式纸质（Editorial register）",
    "displayFont": "Fraunces（拉丁展示）+ 思源宋体 / Songti SC（中文标题）",
    "bodyFont": "思源黑体 / PingFang SC / Microsoft YaHei",
    "monoFont": "DM Mono / JetBrains Mono（学号、时间、分数等宽数字）",
    "tokens": {
      "paper": "#F6F2E8",
      "surface": "#FFFCF5",
      "ink": "#211F1A",
      "inkSoft": "#4A463D",
      "muted": "#7A756A",
      "line": "#DCD4C2",
      "accent": "#C2452D",
      "green": "#2C6A4B",
      "ochre": "#B07A22",
      "red": "#C2452D",
      "sidebar": "#211F1A",
      "sidebarText": "#F0EBDF"
    },
    "memoryPoint": "「作业登记册」——台账采用横线登记册与序号列，状态用一方印章式色块标记，而非普通圆角徽标。",
    "canvas": {
      "w": 1440,
      "h": 900
    }
  },
  "stats": {
    "total": 12,
    "onTime": 6,
    "late": 3,
    "missing": 3,
    "submitted": 9,
    "onTimePct": 50,
    "latePct": 25,
    "missingPct": 25,
    "submittedPct": 75,
    "scoreSum": 45
  },
  "smsTemplates": {
    "approve": {
      "title": "注册审核通过通知",
      "content": "您已通过审批，现在可以使用课堂作业小助手了，您的登录号是您的工号，初始密码也是您的工号。",
      "note": "默认内容；发送前可编辑。实际以该教师工号与初始密码为准。"
    },
    "reject": {
      "title": "注册审核不通过通知",
      "content": "您的教师注册申请未通过。原因：{原因}，请联系教务核实后重新提交。",
      "note": "默认内容；驳回时需补充原因。"
    },
    "direct": {
      "title": "后台开通账号通知",
      "content": "管理员已为您开通教师账号，登录号是您的工号{工号}，初始密码是{初始密码}，请登录后及时修改密码。",
      "note": "后台直接添加/批量导入获批后可选发送。"
    }
  },
  "teachers": [
    {
      "id": "T2026001",
      "no": "T2026001",
      "name": "李文渊",
      "phone": "139****1122",
      "password": "demo1234",
      "status": "active",
      "source": "后台直接添加",
      "appliedAt": "2026-08-20 09:00",
      "reason": ""
    },
    {
      "id": "T2026002",
      "no": "T2026002",
      "name": "宋知微",
      "phone": "139****3344",
      "password": "song2026",
      "status": "active",
      "source": "教师注册审核通过",
      "appliedAt": "2026-09-01 10:22",
      "reason": ""
    },
    {
      "id": "T2026003",
      "no": "T2026003",
      "name": "陆青川",
      "phone": "137****5566",
      "password": "demo1234",
      "status": "pending",
      "source": "教师注册申请",
      "appliedAt": "2026-11-16 14:05",
      "reason": ""
    },
    {
      "id": "T2026004",
      "no": "T2026004",
      "name": "沈书宁",
      "phone": "136****7788",
      "password": "shen2026",
      "status": "pending",
      "source": "教师注册申请",
      "appliedAt": "2026-11-17 09:31",
      "reason": ""
    },
    {
      "id": "T2026005",
      "no": "T2026005",
      "name": "方亦舟",
      "phone": "135****9900",
      "password": "fang2026",
      "status": "rejected",
      "source": "教师注册申请",
      "appliedAt": "2026-11-14 16:40",
      "reason": "工号与人事系统不一致，请联系教务核实后重新提交"
    }
  ],
  "studentPasswords": {
    "S01": {
      "current": "20230101",
      "default": "20230101",
      "updatedAt": "—",
      "updatedBy": "系统默认"
    },
    "S02": {
      "current": "20230102",
      "default": "20230102",
      "updatedAt": "—",
      "updatedBy": "系统默认"
    },
    "S03": {
      "current": "20230103",
      "default": "20230103",
      "updatedAt": "—",
      "updatedBy": "系统默认"
    },
    "S04": {
      "current": "ZYZ*0426",
      "default": "20230104",
      "updatedAt": "2026-11-15 10:12",
      "updatedBy": "管理员 赵敏"
    },
    "S05": {
      "current": "20230201",
      "default": "20230201",
      "updatedAt": "—",
      "updatedBy": "系统默认"
    },
    "S06": {
      "current": "20230202",
      "default": "20230202",
      "updatedAt": "—",
      "updatedBy": "系统默认"
    },
    "S07": {
      "current": "20230203",
      "default": "20230203",
      "updatedAt": "—",
      "updatedBy": "系统默认"
    },
    "S08": {
      "current": "20230204",
      "default": "20230204",
      "updatedAt": "—",
      "updatedBy": "系统默认"
    },
    "S09": {
      "current": "20230301",
      "default": "20230301",
      "updatedAt": "—",
      "updatedBy": "系统默认"
    },
    "S10": {
      "current": "20230302",
      "default": "20230302",
      "updatedAt": "—",
      "updatedBy": "系统默认"
    },
    "S11": {
      "current": "20230303",
      "default": "20230303",
      "updatedAt": "—",
      "updatedBy": "系统默认"
    },
    "S12": {
      "current": "20230304",
      "default": "20230304",
      "updatedAt": "—",
      "updatedBy": "系统默认"
    }
  },
  "studentPhones": {
    "S01": "",
    "S02": "",
    "S03": "",
    "S04": "",
    "S05": "",
    "S06": "",
    "S07": "",
    "S08": "",
    "S09": "",
    "S10": "",
    "S11": "",
    "S12": "138****3021"
  },
  "courseRosters": {
    "C01": [
      "S01",
      "S02",
      "S03",
      "S04",
      "S05",
      "S06",
      "S07",
      "S08",
      "S09",
      "S10",
      "S11",
      "S12"
    ],
    "C02": [
      "S01",
      "S02",
      "S03",
      "S04",
      "S09",
      "S10",
      "S11",
      "S12"
    ],
    "C03": [
      "S05",
      "S06",
      "S07",
      "S08"
    ]
  },
  "homeworkRosters": {},
  "smsLog": [
    {
      "id": "SMS-001",
      "to": "139****3344",
      "teacher": "宋知微",
      "type": "approve",
      "content": "您的教师注册申请已通过。登录工号：T2026002，初始密码：song2026。请登录后及时修改密码。",
      "time": "2026-09-01 11:05",
      "status": "已发送"
    },
    {
      "id": "SMS-002",
      "to": "135****9900",
      "teacher": "方亦舟",
      "type": "reject",
      "content": "您的教师注册申请未通过。原因：工号与人事系统不一致，请联系教务核实后重新提交。",
      "time": "2026-11-14 17:02",
      "status": "已发送"
    },
    {
      "id": "SMS-003",
      "to": "139****1122",
      "teacher": "李文渊",
      "type": "direct",
      "content": "管理员已为您创建教师账号，工号 T2026001。密码已口头告知，请登录后在个人中心修改。",
      "time": "2026-08-20 09:05",
      "status": "已发送（口头告知场景留痕）"
    }
  ],
  "credentials": {
    "admin": {
      "account": "A2026001",
      "password": "admin888"
    },
    "teacher": {
      "account": "T2026001",
      "password": "demo1234"
    },
    "teacherPending": {
      "account": "T2026003",
      "password": "demo1234",
      "name": "陆青川"
    },
    "student": {
      "account": "20230304",
      "password": "20230304",
      "name": "叶承宇"
    }
  },
  "demoRoutes": [
    {
      "id": "R1",
      "name": "教师注册 → 审核 → 登录",
      "desc": "登录页点「教师注册」提交申请 → 管理员端审核批准 → 自动弹出短信确认框（默认写明登录号=工号、初始密码=工号，可编辑，发送/取消）→ 短信记录可删除 → 用工号登录教师端。"
    },
    {
      "id": "R2",
      "name": "后台直接添加教师",
      "desc": "管理员端「教师账号管理」手工添加或批量导入工号与密码 → 保存后自动弹出短信确认框（发送/取消）→ 教师用工号登录。"
    },
    {
      "id": "R3",
      "name": "学期课程与作业名单",
      "desc": "教师端「学期课程」新增学期与课程、维护课程名单（一门课一份）、保存前核对 → 新建作业默认继承课程名单，可切换为单次作业单独名单。"
    },
    {
      "id": "R4",
      "name": "全局查询",
      "desc": "工作台/作业管理/学生名单/提交统计均可选任意学期、任意课程；统计支持「全部作业汇总」与「单次作业」两种口径。"
    },
    {
      "id": "R5",
      "name": "个人中心",
      "desc": "教师与学生均可在个人中心修改密码；教师可修改短信手机号，学生可添加手机号。"
    },
    {
      "id": "R6",
      "name": "学生密码治理",
      "desc": "管理员端「学生密码管理」选课程 → 重置某学生为学号缺省密码，或设置特定密码。"
    },
    {
      "id": "R7",
      "name": "统一账号登录",
      "desc": "管理员、教师、学生均只用账号字段登录：管理员 A2026001、教师 T2026001（工号）、学生 20230304（学号）+ 密码，系统按账号自动识别角色。"
    },
    {
      "id": "R8",
      "name": "短信通知管理",
      "desc": "教师账号台账「通知」打开可编辑短信弹窗；审核通过/后台添加获批后自动弹确认框；短信通知记录支持逐条删除。"
    }
  ]
}

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

// 每次返回全新深拷贝，避免各次重置之间共享可变引用。
export function freshDB() {
  return {
    terms: clone(SPEC.terms),
    courses: clone(SPEC.courses),
    students: clone(SPEC.students),
    homeworks: clone(SPEC.homeworks),
    submissions: clone(SPEC.submissions),
    focusWorkId: 'HW-03',
    teachers: clone(SPEC.teachers),
    courseRosters: clone(SPEC.courseRosters),
    homeworkRosters: clone(SPEC.homeworkRosters),
    studentPasswords: clone(SPEC.studentPasswords),
    studentPhones: clone(SPEC.studentPhones),
    smsLog: clone(SPEC.smsLog),
    accounts: clone(SPEC.accounts)
  }
}

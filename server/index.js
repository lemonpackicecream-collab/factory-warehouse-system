import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 静态文件服务（生产环境，服务前端打包文件）
app.use(express.static(path.join(__dirname, '../dist')));

// ==================== 模拟数据库 ====================

// 用户数据
let users = [
  { id: 1, username: 'boss', password: '123456', role: 'boss', realName: '李总', phone: '13800138000', email: 'boss@factory.com', status: '启用', createTime: '2025-01-01 10:00' },
  { id: 2, username: 'admin', password: '123456', role: 'admin', realName: '张三', phone: '13800138001', email: 'admin@factory.com', status: '启用', createTime: '2025-01-02 10:00' },
  { id: 3, username: 'engineer', password: '123456', role: 'engineer', realName: '王五', phone: '13800138002', email: 'engineer@factory.com', status: '启用', createTime: '2025-01-03 10:00' },
  { id: 4, username: 'admin2', password: '123456', role: 'admin', realName: '李四', phone: '13800138003', email: 'admin2@factory.com', status: '启用', createTime: '2025-01-04 10:00' },
  { id: 5, username: 'engineer2', password: '123456', role: 'engineer', realName: '孙七', phone: '13800138004', email: 'engineer2@factory.com', status: '启用', createTime: '2025-01-05 10:00' }
];

// 物资数据
let materials = [
  { id: 1, name: '钢材Q235', category: '钢材', specification: '6m*200mm', unit: '吨', price: 4500, minStock: 50, maxStock: 500, currentStock: 150, location: 'A区-01' },
  { id: 2, name: '水泥425', category: '水泥', specification: '50kg/袋', unit: '袋', price: 25, minStock: 500, maxStock: 5000, currentStock: 2000, location: 'B区-03' },
  { id: 3, name: '电线BV2.5', category: '电线', specification: '2.5平方', unit: '米', price: 3.5, minStock: 1000, maxStock: 10000, currentStock: 5000, location: 'C区-05' },
  { id: 4, name: '油漆', category: '涂料', specification: '5L/桶', unit: '桶', price: 120, minStock: 100, maxStock: 1000, currentStock: 80, location: 'D区-02' },
  { id: 5, name: '螺丝M8', category: '五金', specification: 'M8*50', unit: '个', price: 0.5, minStock: 5000, maxStock: 50000, currentStock: 4500, location: 'E区-01' },
  { id: 6, name: '钢筋HRB400', category: '钢材', specification: '12mm', unit: '吨', price: 4200, minStock: 30, maxStock: 300, currentStock: 120, location: 'A区-02' },
  { id: 7, name: '砂石', category: '建材', specification: '中砂', unit: '吨', price: 80, minStock: 100, maxStock: 1000, currentStock: 450, location: 'F区-01' },
  { id: 8, name: '防水涂料', category: '涂料', specification: '20kg/桶', unit: '桶', price: 280, minStock: 50, maxStock: 500, currentStock: 180, location: 'D区-03' }
];

// 入库记录
let inboundRecords = [
  { id: 1, orderNo: 'IN202511260001', materialId: 1, materialName: '钢材Q235', specification: '6m*200mm', quantity: 50, unit: '吨', supplier: 'XX钢铁公司', operator: '张三', operatorId: 2, batchNo: 'B20251126001', inboundTime: '2025-11-26 14:30', remark: '采购入库' },
  { id: 2, orderNo: 'IN202511250002', materialId: 2, materialName: '水泥425', specification: '50kg/袋', quantity: 1000, unit: '袋', supplier: 'YY水泥厂', operator: '李四', operatorId: 4, batchNo: 'B20251125001', inboundTime: '2025-11-25 15:20', remark: '补货入库' },
  { id: 3, orderNo: 'IN202511240003', materialId: 3, materialName: '电线BV2.5', specification: '2.5平方', quantity: 2000, unit: '米', supplier: 'ZZ电缆厂', operator: '张三', operatorId: 2, batchNo: 'B20251124001', inboundTime: '2025-11-24 10:15', remark: '采购入库' },
  { id: 4, orderNo: 'IN202511230004', materialId: 6, materialName: '钢筋HRB400', specification: '12mm', quantity: 80, unit: '吨', supplier: 'XX钢铁公司', operator: '张三', operatorId: 2, batchNo: 'B20251123001', inboundTime: '2025-11-23 09:30', remark: '项目备货' },
  { id: 5, orderNo: 'IN202511220005', materialId: 7, materialName: '砂石', specification: '中砂', quantity: 200, unit: '吨', supplier: '本地砂石场', operator: '李四', operatorId: 4, batchNo: 'B20251122001', inboundTime: '2025-11-22 11:00', remark: '常规补货' }
];

// 出库记录
let outboundRecords = [
  { id: 1, orderNo: 'OUT202511260001', materialId: 1, materialName: '钢材Q235', quantity: 30, unit: '吨', type: '领用', recipient: '王五', recipientId: 3, purpose: '项目建设', status: '已完成', operator: '张三', operatorId: 2, outboundTime: '2025-11-26 13:15', approver: '张三', approveTime: '2025-11-26 13:10' },
  { id: 2, orderNo: 'OUT202511250002', materialId: 2, materialName: '水泥425', quantity: 200, unit: '袋', type: '领用', recipient: '孙七', recipientId: 5, purpose: '车间维修', status: '已完成', operator: '李四', operatorId: 4, outboundTime: '2025-11-25 14:10', approver: '李四', approveTime: '2025-11-25 14:05' },
  { id: 3, orderNo: 'OUT202511240003', materialId: 3, materialName: '电线BV2.5', quantity: 500, unit: '米', type: '借用', recipient: '王五', recipientId: 3, purpose: '临时用电', status: '已完成', operator: '张三', operatorId: 2, outboundTime: '2025-11-24 11:30', approver: '张三', approveTime: '2025-11-24 11:20' },
  { id: 4, orderNo: 'OUT202511230004', materialId: 4, materialName: '油漆', quantity: 20, unit: '桶', type: '领用', recipient: '孙七', recipientId: 5, purpose: '设备保养', status: '待审核', operator: '李四', operatorId: 4, outboundTime: '2025-11-23 16:00' },
  { id: 5, orderNo: 'OUT202511220005', materialId: 6, materialName: '钢筋HRB400', quantity: 40, unit: '吨', type: '调拨', recipient: '分厂', recipientId: null, purpose: '分厂项目', status: '已完成', operator: '张三', operatorId: 2, outboundTime: '2025-11-22 09:45', approver: '李四', approveTime: '2025-11-22 09:40' }
];

// 申请记录
let applications = [
  { id: 1, applyNo: 'APP202511260001', applicant: '王五', applicantId: 3, materialId: 1, materialName: '钢材Q235', specification: '6m*200mm', quantity: 100, unit: '吨', purpose: '项目建设需要，用于主体结构施工', expectedTime: '2025-11-28 08:00', urgency: '紧急', status: 'pending', applyTime: '2025-11-26 10:20', remark: '请尽快审批' },
  { id: 2, applyNo: 'APP202511250002', applicant: '孙七', applicantId: 5, materialId: 2, materialName: '水泥425', specification: '50kg/袋', quantity: 500, unit: '袋', purpose: '车间地面修复工程', expectedTime: '2025-11-27 09:00', urgency: '普通', status: 'pending', applyTime: '2025-11-25 14:35', remark: '' },
  { id: 3, applyNo: 'APP202511240003', applicant: '王五', applicantId: 3, materialId: 3, materialName: '电线BV2.5', specification: '2.5平方', quantity: 300, unit: '米', purpose: '设备线路改造，更换老化线路', expectedTime: '2025-11-26 14:00', urgency: '普通', status: 'approved', applyTime: '2025-11-24 09:15', approver: '张三', approverId: 2, approveTime: '2025-11-24 10:30', approveRemark: '审核通过' },
  { id: 4, applyNo: 'APP202511230004', applicant: '孙七', applicantId: 5, materialId: 4, materialName: '油漆', specification: '5L/桶', quantity: 50, unit: '桶', purpose: '厂房外墙粉刷', expectedTime: '2025-11-25 08:00', urgency: '特急', status: 'rejected', applyTime: '2025-11-23 16:20', approver: '张三', approverId: 2, approveTime: '2025-11-23 17:00', approveRemark: '申请数量过多，请重新评估后再申请', remark: '紧急项目' },
  { id: 5, applyNo: 'APP202511220005', applicant: '王五', applicantId: 3, materialId: 5, materialName: '螺丝M8', specification: 'M8*50', quantity: 1000, unit: '个', purpose: '设备维护', expectedTime: '2025-11-24 10:00', urgency: '普通', status: 'approved', applyTime: '2025-11-22 11:30', approver: '李四', approverId: 4, approveTime: '2025-11-22 14:00', approveRemark: '同意领用' }
];

// 操作日志
let operationLogs = [
  { id: 1, operator: '张三', operatorId: 2, type: '入库', target: '钢材Q235', quantity: 50, time: '2025-11-26 14:30', description: '采购入库' },
  { id: 2, operator: '张三', operatorId: 2, type: '出库', target: '钢材Q235', quantity: 30, time: '2025-11-26 13:15', description: '项目建设领用' },
  { id: 3, operator: '李四', operatorId: 4, type: '入库', target: '水泥425', quantity: 1000, time: '2025-11-25 15:20', description: '补货入库' },
  { id: 4, operator: '李四', operatorId: 4, type: '出库', target: '水泥425', quantity: 200, time: '2025-11-25 14:10', description: '车间维修领用' },
  { id: 5, operator: '张三', operatorId: 2, type: '审核', target: 'APP202511240003', quantity: null, time: '2025-11-24 10:30', description: '审核通过物资申请' },
  { id: 6, operator: '张三', operatorId: 2, type: '盘点', target: '油漆', quantity: 80, time: '2025-11-24 09:00', description: '定期盘点' },
  { id: 7, operator: '李四', operatorId: 4, type: '入库', target: '砂石', quantity: 200, time: '2025-11-22 11:00', description: '常规补货' }
];

// 工具函数
let orderCounter = { inbound: 6, outbound: 6, application: 6 };

function generateOrderNo(type) {
  const date = new Date();
  const dateStr = date.toISOString().slice(0,10).replace(/-/g, '');
  const prefix = type === 'inbound' ? 'IN' : type === 'outbound' ? 'OUT' : 'APP';
  const num = String(orderCounter[type]++).padStart(4, '0');
  return `${prefix}${dateStr}${num}`;
}

function formatDateTime(date = new Date()) {
  return date.toLocaleString('zh-CN', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false
  }).replace(/\//g, '-');
}

// ==================== 认证接口 ====================

function generateToken(user) {
  return `token_${user.id}_${Date.now()}`;
}

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);

  if (user && user.status === '启用') {
    res.json({
      code: 200,
      message: 'success',
      data: {
        token: generateToken(user),
        username: user.username,
        realName: user.realName,
        role: user.role,
        userId: user.id
      }
    });
  } else if (user && user.status === '禁用') {
    res.status(403).json({ code: 403, message: '账号已被禁用' });
  } else {
    res.status(401).json({ code: 401, message: '用户名或密码错误' });
  }
});

app.post('/api/logout', (req, res) => {
  res.json({ code: 200, message: '退出成功' });
});

// ==================== 物资管理接口 ====================

app.get('/api/materials', (req, res) => {
  const { name, category, page = 1, size = 10 } = req.query;
  let filtered = [...materials];

  if (name) filtered = filtered.filter(m => m.name.includes(name));
  if (category) filtered = filtered.filter(m => m.category === category);

  const start = (page - 1) * size;
  const list = filtered.slice(start, start + Number(size));

  res.json({ code: 200, data: { list, total: filtered.length } });
});

app.post('/api/materials', (req, res) => {
  const newMaterial = {
    id: materials.length + 1,
    ...req.body,
    currentStock: 0
  };
  materials.push(newMaterial);
  res.json({ code: 200, message: '添加成功', data: newMaterial });
});

app.put('/api/materials/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = materials.findIndex(m => m.id === id);
  if (index > -1) {
    materials[index] = { ...materials[index], ...req.body };
    res.json({ code: 200, message: '更新成功' });
  } else {
    res.status(404).json({ code: 404, message: '物资不存在' });
  }
});

app.delete('/api/materials/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = materials.findIndex(m => m.id === id);
  if (index > -1) {
    materials.splice(index, 1);
    res.json({ code: 200, message: '删除成功' });
  } else {
    res.status(404).json({ code: 404, message: '物资不存在' });
  }
});

// ==================== 库存管理接口 ====================

app.get('/api/inventory', (req, res) => {
  const { name, status } = req.query;
  let list = materials.map(m => ({
    id: m.id,
    materialName: m.name,
    category: m.category,
    specification: m.specification,
    unit: m.unit,
    currentStock: m.currentStock,
    minStock: m.minStock,
    maxStock: m.maxStock,
    location: m.location,
    price: m.price
  }));

  if (name) list = list.filter(m => m.materialName.includes(name));
  if (status === 'low') list = list.filter(m => m.currentStock < m.minStock);
  if (status === 'high') list = list.filter(m => m.currentStock > m.maxStock);
  if (status === 'normal') list = list.filter(m => m.currentStock >= m.minStock && m.currentStock <= m.maxStock);

  res.json({ code: 200, data: { list, total: list.length } });
});

app.get('/api/inventory/alerts', (req, res) => {
  const alerts = materials.filter(m => m.currentStock < m.minStock).map(m => ({
    id: m.id,
    materialName: m.name,
    currentStock: m.currentStock,
    minStock: m.minStock,
    shortage: m.minStock - m.currentStock
  }));
  res.json({ code: 200, data: alerts });
});

app.post('/api/inventory/check', (req, res) => {
  const { materialId, actualStock, remark, operatorId } = req.body;
  const material = materials.find(m => m.id === materialId);
  if (material) {
    const diff = actualStock - material.currentStock;
    material.currentStock = actualStock;

    const operator = users.find(u => u.id === operatorId);
    operationLogs.push({
      id: operationLogs.length + 1,
      operator: operator?.realName || '未知',
      operatorId,
      type: '盘点',
      target: material.name,
      quantity: actualStock,
      time: formatDateTime(),
      description: `盘点差异: ${diff > 0 ? '+' : ''}${diff}, ${remark || '无备注'}`
    });

    res.json({ code: 200, message: '盘点成功', data: { diff } });
  } else {
    res.status(404).json({ code: 404, message: '物资不存在' });
  }
});

// ==================== 入库管理接口 ====================

app.get('/api/inbound', (req, res) => {
  const { material, startDate, endDate } = req.query;
  let list = [...inboundRecords];

  if (material) list = list.filter(r => r.materialName.includes(material));

  res.json({ code: 200, data: { list: list.reverse(), total: list.length } });
});

app.post('/api/inbound', (req, res) => {
  const { materialId, quantity, supplier, batchNo, remark, operatorId } = req.body;
  const material = materials.find(m => m.id === materialId);
  const operator = users.find(u => u.id === operatorId);

  if (!material) {
    return res.status(404).json({ code: 404, message: '物资不存在' });
  }

  const record = {
    id: inboundRecords.length + 1,
    orderNo: generateOrderNo('inbound'),
    materialId,
    materialName: material.name,
    specification: material.specification,
    quantity,
    unit: material.unit,
    supplier,
    operator: operator?.realName || '未知',
    operatorId,
    batchNo: batchNo || `B${Date.now()}`,
    inboundTime: formatDateTime(),
    remark: remark || ''
  };

  inboundRecords.push(record);
  material.currentStock += quantity;

  operationLogs.push({
    id: operationLogs.length + 1,
    operator: operator?.realName || '未知',
    operatorId,
    type: '入库',
    target: material.name,
    quantity,
    time: formatDateTime(),
    description: `入库单号: ${record.orderNo}, 供应商: ${supplier}`
  });

  res.json({ code: 200, message: '入库成功', data: record });
});

// 删除入库记录
app.delete('/api/inbound/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = inboundRecords.findIndex(r => r.id === id);

  if (index === -1) {
    return res.status(404).json({ code: 404, message: '入库记录不存在' });
  }

  const record = inboundRecords[index];

  // 恢复库存
  const material = materials.find(m => m.id === record.materialId);
  if (material) {
    material.currentStock -= record.quantity;
    if (material.currentStock < 0) material.currentStock = 0;
  }

  inboundRecords.splice(index, 1);

  res.json({ code: 200, message: '删除成功' });
});

// ==================== 出库管理接口 ====================

app.get('/api/outbound', (req, res) => {
  const { material, type, status } = req.query;
  let list = [...outboundRecords];

  if (material) list = list.filter(r => r.materialName.includes(material));
  if (type) list = list.filter(r => r.type === type);
  if (status) list = list.filter(r => r.status === status);

  res.json({ code: 200, data: { list: list.reverse(), total: list.length } });
});

app.post('/api/outbound', (req, res) => {
  const { materialId, quantity, type, recipientId, recipient, purpose, remark, operatorId } = req.body;
  const material = materials.find(m => m.id === materialId);
  const operator = users.find(u => u.id === operatorId);

  if (!material) {
    return res.status(404).json({ code: 404, message: '物资不存在' });
  }
  if (material.currentStock < quantity) {
    return res.status(400).json({ code: 400, message: '库存不足' });
  }

  const record = {
    id: outboundRecords.length + 1,
    orderNo: generateOrderNo('outbound'),
    materialId,
    materialName: material.name,
    quantity,
    unit: material.unit,
    type,
    recipient,
    recipientId,
    purpose,
    status: '待审核',
    operator: operator?.realName || '未知',
    operatorId,
    outboundTime: formatDateTime(),
    remark: remark || ''
  };

  outboundRecords.push(record);
  res.json({ code: 200, message: '出库申请已提交', data: record });
});

app.post('/api/outbound/:id/approve', (req, res) => {
  const id = parseInt(req.params.id);
  const { approved, remark, approverId } = req.body;
  const record = outboundRecords.find(r => r.id === id);
  const approver = users.find(u => u.id === approverId);

  if (!record) {
    return res.status(404).json({ code: 404, message: '出库记录不存在' });
  }

  if (approved) {
    const material = materials.find(m => m.id === record.materialId);
    if (material && material.currentStock >= record.quantity) {
      material.currentStock -= record.quantity;
      record.status = '已完成';
      record.approver = approver?.realName || '未知';
      record.approveTime = formatDateTime();

      operationLogs.push({
        id: operationLogs.length + 1,
        operator: approver?.realName || '未知',
        operatorId: approverId,
        type: '出库',
        target: record.materialName,
        quantity: record.quantity,
        time: formatDateTime(),
        description: `出库单号: ${record.orderNo}, 领用人: ${record.recipient}`
      });

      res.json({ code: 200, message: '审核通过' });
    } else {
      res.status(400).json({ code: 400, message: '库存不足，无法完成出库' });
    }
  } else {
    record.status = '已拒绝';
    record.approver = approver?.realName || '未知';
    record.approveTime = formatDateTime();
    record.approveRemark = remark;
    res.json({ code: 200, message: '已拒绝' });
  }
});

// 删除出库记录
app.delete('/api/outbound/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = outboundRecords.findIndex(r => r.id === id);

  if (index === -1) {
    return res.status(404).json({ code: 404, message: '出库记录不存在' });
  }

  const record = outboundRecords[index];

  // 如果已完成出库，需要恢复库存
  if (record.status === '已完成') {
    const material = materials.find(m => m.id === record.materialId);
    if (material) {
      material.currentStock += record.quantity;
    }
  }

  outboundRecords.splice(index, 1);

  res.json({ code: 200, message: '删除成功' });
});

// ==================== 申请管理接口 ====================

app.get('/api/applications', (req, res) => {
  const { status } = req.query;
  let list = [...applications];
  if (status) list = list.filter(a => a.status === status);
  res.json({ code: 200, data: { list: list.reverse(), total: list.length } });
});

app.get('/api/applications/my', (req, res) => {
  const { applicantId, status } = req.query;
  let list = applications.filter(a => a.applicantId === parseInt(applicantId));
  if (status) list = list.filter(a => a.status === status);
  res.json({ code: 200, data: { list: list.reverse(), total: list.length } });
});

app.post('/api/applications', (req, res) => {
  const { materialId, quantity, purpose, expectedTime, urgency, remark, applicantId } = req.body;
  const material = materials.find(m => m.id === materialId);
  const applicant = users.find(u => u.id === applicantId);

  if (!material) {
    return res.status(404).json({ code: 404, message: '物资不存在' });
  }

  const application = {
    id: applications.length + 1,
    applyNo: generateOrderNo('application'),
    applicant: applicant?.realName || '未知',
    applicantId,
    materialId,
    materialName: material.name,
    specification: material.specification,
    quantity,
    unit: material.unit,
    purpose,
    expectedTime,
    urgency,
    status: 'pending',
    applyTime: formatDateTime(),
    remark: remark || ''
  };

  applications.push(application);
  res.json({ code: 200, message: '申请提交成功', data: application });
});

app.post('/api/applications/:id/approve', (req, res) => {
  const id = parseInt(req.params.id);
  const { approved, remark, approverId } = req.body;
  const application = applications.find(a => a.id === id);
  const approver = users.find(u => u.id === approverId);

  if (!application) {
    return res.status(404).json({ code: 404, message: '申请不存在' });
  }

  application.status = approved ? 'approved' : 'rejected';
  application.approver = approver?.realName || '未知';
  application.approverId = approverId;
  application.approveTime = formatDateTime();
  application.approveRemark = remark || '';

  operationLogs.push({
    id: operationLogs.length + 1,
    operator: approver?.realName || '未知',
    operatorId: approverId,
    type: '审核',
    target: application.applyNo,
    quantity: null,
    time: formatDateTime(),
    description: `${approved ? '通过' : '拒绝'}物资申请: ${application.materialName} x ${application.quantity}`
  });

  res.json({ code: 200, message: approved ? '审核通过' : '已拒绝' });
});

app.delete('/api/applications/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = applications.findIndex(a => a.id === id);
  if (index > -1 && applications[index].status === 'pending') {
    applications.splice(index, 1);
    res.json({ code: 200, message: '撤销成功' });
  } else {
    res.status(400).json({ code: 400, message: '无法撤销' });
  }
});

// ==================== 用户管理接口 ====================

app.get('/api/users', (req, res) => {
  const { username, role } = req.query;
  let list = users.map(u => ({ ...u, password: undefined }));
  if (username) list = list.filter(u => u.username.includes(username));
  if (role) list = list.filter(u => u.role === role);
  res.json({ code: 200, data: { list, total: list.length } });
});

app.post('/api/users', (req, res) => {
  const { username } = req.body;
  if (users.find(u => u.username === username)) {
    return res.status(400).json({ code: 400, message: '用户名已存在' });
  }
  const newUser = {
    id: users.length + 1,
    ...req.body,
    createTime: formatDateTime()
  };
  users.push(newUser);
  res.json({ code: 200, message: '添加成功', data: { ...newUser, password: undefined } });
});

app.put('/api/users/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = users.findIndex(u => u.id === id);
  if (index > -1) {
    users[index] = { ...users[index], ...req.body };
    res.json({ code: 200, message: '更新成功' });
  } else {
    res.status(404).json({ code: 404, message: '用户不存在' });
  }
});

app.delete('/api/users/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = users.findIndex(u => u.id === id);
  if (index > -1) {
    users.splice(index, 1);
    res.json({ code: 200, message: '删除成功' });
  } else {
    res.status(404).json({ code: 404, message: '用户不存在' });
  }
});

app.post('/api/users/:id/reset-password', (req, res) => {
  const id = parseInt(req.params.id);
  const user = users.find(u => u.id === id);
  if (user) {
    user.password = '123456';
    res.json({ code: 200, message: '密码已重置为: 123456' });
  } else {
    res.status(404).json({ code: 404, message: '用户不存在' });
  }
});

// ==================== 报表统计接口 ====================

app.get('/api/reports/statistics', (req, res) => {
  const totalMaterials = materials.length;
  const totalInventory = materials.reduce((sum, m) => sum + m.currentStock, 0);
  const totalValue = materials.reduce((sum, m) => sum + m.currentStock * m.price, 0);
  const lowStockCount = materials.filter(m => m.currentStock < m.minStock).length;
  const pendingApplications = applications.filter(a => a.status === 'pending').length;
  const todayInbound = inboundRecords.filter(r => r.inboundTime.startsWith(new Date().toISOString().slice(0,10).replace(/-/g, '-').slice(0,10))).length;
  const todayOutbound = outboundRecords.filter(r => r.status === '已完成' && r.outboundTime.startsWith(new Date().toISOString().slice(0,10))).length;

  res.json({
    code: 200,
    data: {
      totalMaterials,
      totalInventory,
      totalValue,
      lowStockCount,
      pendingApplications,
      todayInbound,
      todayOutbound
    }
  });
});

app.get('/api/reports/inventory', (req, res) => {
  const list = materials.map(m => ({
    materialName: m.name,
    category: m.category,
    specification: m.specification,
    unit: m.unit,
    quantity: m.currentStock,
    price: m.price,
    totalValue: m.currentStock * m.price,
    location: m.location
  }));

  res.json({ code: 200, data: { list, totalValue: list.reduce((sum, m) => sum + m.totalValue, 0) } });
});

app.get('/api/reports/inout', (req, res) => {
  // 按物资汇总出入库
  const summary = {};

  inboundRecords.forEach(r => {
    if (!summary[r.materialName]) {
      summary[r.materialName] = { materialName: r.materialName, inboundQty: 0, outboundQty: 0 };
    }
    summary[r.materialName].inboundQty += r.quantity;
  });

  outboundRecords.filter(r => r.status === '已完成').forEach(r => {
    if (!summary[r.materialName]) {
      summary[r.materialName] = { materialName: r.materialName, inboundQty: 0, outboundQty: 0 };
    }
    summary[r.materialName].outboundQty += r.quantity;
  });

  const list = Object.values(summary).map(s => ({
    ...s,
    balance: s.inboundQty - s.outboundQty
  }));

  res.json({ code: 200, data: { list } });
});

app.get('/api/reports/operation', (req, res) => {
  // 按人员统计操作
  const summary = {};

  operationLogs.forEach(log => {
    if (!summary[log.operator]) {
      const user = users.find(u => u.id === log.operatorId);
      summary[log.operator] = {
        username: log.operator,
        role: user?.role || 'unknown',
        inboundCount: 0,
        outboundCount: 0,
        checkCount: 0,
        approveCount: 0,
        lastOperation: log.time
      };
    }

    if (log.type === '入库') summary[log.operator].inboundCount++;
    if (log.type === '出库') summary[log.operator].outboundCount++;
    if (log.type === '盘点') summary[log.operator].checkCount++;
    if (log.type === '审核') summary[log.operator].approveCount++;

    if (log.time > summary[log.operator].lastOperation) {
      summary[log.operator].lastOperation = log.time;
    }
  });

  const list = Object.values(summary).map(s => ({
    ...s,
    totalOperations: s.inboundCount + s.outboundCount + s.checkCount + s.approveCount,
    accuracy: 95 + Math.floor(Math.random() * 5)
  }));

  res.json({ code: 200, data: { list } });
});

app.get('/api/reports/logs', (req, res) => {
  res.json({ code: 200, data: { list: [...operationLogs].reverse() } });
});

// 大屏数据接口
app.get('/api/dashboard/data', (req, res) => {
  const totalMaterials = materials.length;
  const totalInventory = materials.reduce((sum, m) => sum + m.currentStock, 0);
  const totalValue = materials.reduce((sum, m) => sum + m.currentStock * m.price, 0);
  const lowStockCount = materials.filter(m => m.currentStock < m.minStock).length;

  // 分类统计
  const categoryStats = {};
  materials.forEach(m => {
    if (!categoryStats[m.category]) categoryStats[m.category] = { count: 0, value: 0 };
    categoryStats[m.category].count += m.currentStock;
    categoryStats[m.category].value += m.currentStock * m.price;
  });

  // 近7天出入库趋势
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const inboundTrend = [320, 280, 450, 380, 420, 350, 400];
  const outboundTrend = [220, 180, 250, 280, 320, 250, 300];

  // 库存预警列表
  const alertList = materials.filter(m => m.currentStock < m.minStock).map(m => ({
    name: m.name,
    current: m.currentStock,
    min: m.minStock,
    shortage: m.minStock - m.currentStock
  }));

  res.json({
    code: 200,
    data: {
      summary: { totalMaterials, totalInventory, totalValue, lowStockCount },
      categoryStats: Object.entries(categoryStats).map(([name, data]) => ({ name, ...data })),
      trend: { days, inbound: inboundTrend, outbound: outboundTrend },
      alertList,
      recentLogs: operationLogs.slice(-10).reverse()
    }
  });
});

// 前端路由处理（SPA history模式，所有非API请求返回index.html）
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

// 启动服务器
app.listen(PORT, '0.0.0.0', () => {
  console.log(`服务已启动，运行在 http://0.0.0.0:${PORT}`);
  console.log('可用的测试账号：');
  console.log('  老板: boss / 123456');
  console.log('  管理员: admin / 123456');
  console.log('  工程人员: engineer / 123456');
});


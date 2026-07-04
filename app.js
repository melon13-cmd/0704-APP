// ============= STATE =============
let loggedIn = false;
let pageStack = [];
let currentPage = 'login';
let modalCallback = null;
let paramConfigDefaultTab = 'cfg-define';
let currentSensorCode = '';

// ============= PAGE TEMPLATES =============
const pages = {
  'login': `<div class="login-page"><div class="login-logo"><div class="logo-icon">⚙️</div><h2>设备诊断系统</h2><p>智能设备监控与诊断平台 V1.0.0</p></div>
<div class="login-form" id="loginFormPwd">
<div class="form-group"><label>手机号 / 邮箱</label><input class="form-input" placeholder="请输入手机号或邮箱"></div>
<div class="form-group"><label>密码</label><input class="form-input" type="password" placeholder="请输入密码"></div>
<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><label style="font-size:11px;color:var(--text-light);display:flex;align-items:center;gap:4px"><input type="checkbox"> 记住账号</label><span style="font-size:11px;color:var(--primary);cursor:pointer" onclick="showToast('忘记密码功能')">忘记密码?</span></div>
<button class="btn btn-primary btn-lg" onclick="doLogin()">登 录</button>
<div class="login-switch" onclick="switchLoginMode()">验证码登录 ›</div></div>
<div class="login-form" id="loginFormSms" style="display:none">
<div class="form-group"><label>手机号</label><input class="form-input" placeholder="请输入手机号"></div>
<div class="form-group" style="display:flex;gap:8px"><input class="form-input" placeholder="验证码" style="flex:1"><button class="btn btn-outline btn-sm" style="white-space:nowrap;height:42px" onclick="smsCountdownFn(this)">获取验证码</button></div>
<button class="btn btn-primary btn-lg" onclick="doLogin()">登 录</button>
<div class="login-switch" onclick="switchLoginMode()">密码登录 ›</div></div>
<div class="bottom-links">登录即表示同意 <span onclick="showToast('用户协议')">《用户协议》</span> 和 <span onclick="showToast('隐私政策')">《隐私政策》</span></div></div>`,

  'home': `<div class="stats-grid">
<div class="stat-card" onclick="navigateTo('equipment-list')"><div class="stat-icon blue">🖥️</div><div class="stat-value">156</div><div class="stat-label">设备上线数</div><div class="stat-trend up">↑ +2.5%</div></div>
<div class="stat-card" onclick="navigateTo('alarm-list')"><div class="stat-icon red">🔔</div><div class="stat-value">23</div><div class="stat-label">当前报警数</div><div class="stat-trend down">↓ -15.3%</div></div>
<div class="stat-card"><div class="stat-icon orange">⚠️</div><div class="stat-value">5</div><div class="stat-label">传感器离线</div><div class="stat-trend up" style="background:#fff2f0;color:var(--danger)">↑ +1</div></div>
<div class="stat-card" onclick="navigateTo('report-list')"><div class="stat-icon green">📋</div><div class="stat-value">8</div><div class="stat-label">诊断报告数</div><div class="stat-trend up">↑ +3</div></div></div>

<div class="card home-status-overview"><div class="card-header"><span class="card-title">📊 设备状态概览</span></div><div class="ring-row"><div class="ring-item"><svg viewBox="0 0 90 90"><circle class="ring-track" cx="45" cy="45" r="38"/><circle class="ring-progress green" cx="45" cy="45" r="38" stroke-dasharray="238.8" stroke-dashoffset="31.8"/></svg><div class="ring-info"><span class="ring-pct">86.7%</span><span class="ring-label">传感器在线</span><span class="ring-sub">26/30</span></div></div><div class="ring-item"><svg viewBox="0 0 90 90"><circle class="ring-track" cx="45" cy="45" r="38"/><circle class="ring-progress blue" cx="45" cy="45" r="38" stroke-dasharray="238.8" stroke-dashoffset="16.0"/></svg><div class="ring-info"><span class="ring-pct">93.3%</span><span class="ring-label">采集器在线</span><span class="ring-sub">28/30</span></div></div></div></div>
<div class="card home-battery"><div class="card-header"><span class="card-title">🔋 电池管理预警</span></div><div class="battery-row"><span class="battery-dot red"></span><span class="battery-label">需要更换电池</span><span class="battery-count red">4</span></div><div class="battery-row"><span class="battery-dot green"></span><span class="battery-label">已更换电池</span><span class="battery-count green">1</span></div><div class="battery-row"><span class="battery-dot orange"></span><span class="battery-label">低电量告警</span><span class="battery-count orange">0</span></div><div class="home-more" onclick="navigateTo('smart-hardware')">点击查看更多 →</div></div>
<div class="card home-alarm-trend"><div class="card-header"><span class="card-title">📈 报警趋势</span><div class="segmented"><span class="active" onclick="switchHomeTrend(this,'month')">月</span><span onclick="switchHomeTrend(this,'quarter')">季</span><span onclick="switchHomeTrend(this,'year')">年</span></div></div><div class="chart-wrap"><canvas id="ctxHomeAlarmTrend" width="330" height="150"></canvas></div></div>
<div class="card home-fault-stats"><div class="card-header"><span class="card-title">🔥 故障类型统计</span></div><div class="donut-wrap"><canvas id="ctxHomeFaultDonut" width="150" height="150"></canvas><div class="donut-center"><span>100</span><div>总故障数</div></div></div><div class="donut-legend" id="homeFaultLegend"></div></div>
<div class="card"><div class="card-header"><span class="card-title">⚠️ 报警设备</span><span class="card-more" onclick="navigateTo('alarm-list')">查看全部 ›</span></div>
<div class="list-item" onclick="navigateTo('alarm-detail')" style="box-shadow:none;padding:10px 0"><div class="li-icon red">🔴</div><div class="li-content"><div class="li-title">1号循环水泵</div><div class="li-sub">轴承振动超标，当前值12.5mm/s</div></div><div class="li-right"><div class="li-time">10分钟前</div><span class="badge red">红色</span></div></div>
<div class="list-item" onclick="navigateTo('alarm-detail')" style="box-shadow:none;padding:10px 0"><div class="li-icon orange">🟠</div><div class="li-content"><div class="li-title">2号高压电机</div><div class="li-sub">绕组温度偏高，当前值98℃</div></div><div class="li-right"><div class="li-time">25分钟前</div><span class="badge orange">橙色</span></div></div>
<div class="list-item" onclick="navigateTo('alarm-detail')" style="box-shadow:none;padding:10px 0"><div class="li-icon yellow" style="background:var(--alarm-yellow-light);color:#D48806">🟡</div><div class="li-content"><div class="li-title">3号离心风机</div><div class="li-sub">振动幅值呈上升趋势</div></div><div class="li-right"><div class="li-time">1小时前</div><span class="badge yellow">黄色</span></div></div></div>
<div class="card"><div class="card-header"><span class="card-title">📋 最新诊断报告</span><span class="card-more" onclick="navigateTo('report-list')">查看全部 ›</span></div>
<div class="list-item" onclick="navigateTo('report-detail')" style="box-shadow:none;padding:10px 0"><div class="li-icon blue">📄</div><div class="li-content"><div class="li-title">1号循环水泵振动异常诊断报告</div><div class="li-sub">诊断工程师 · 张三</div></div><div class="li-right"><div class="li-time">今天 10:30</div><span class="badge green">已确认</span></div></div>
<div class="list-item" onclick="navigateTo('report-detail')" style="box-shadow:none;padding:10px 0"><div class="li-icon green">📄</div><div class="li-content"><div class="li-title">2号高压电机温度偏高分析报告</div><div class="li-sub">诊断工程师 · 李四</div></div><div class="li-right"><div class="li-time">昨天 14:20</div><span class="badge orange">待确认</span></div></div>
<div class="list-item" onclick="navigateTo('report-detail')" style="box-shadow:none;padding:10px 0"><div class="li-icon blue">📄</div><div class="li-content"><div class="li-title">3号压缩机月度健康评估报告</div><div class="li-sub">系统自动生成</div></div><div class="li-right"><div class="li-time">6月28日</div><span class="badge green">已发布</span></div></div></div>`,

  'alarm-list': `<div class="filter-tabs"><div class="filter-tab active" onclick="setFilter(this)">全部</div><div class="filter-tab" onclick="setFilter(this)">红色</div><div class="filter-tab" onclick="setFilter(this)">橙色</div><div class="filter-tab" onclick="setFilter(this)">黄色</div><div class="filter-tab" onclick="setFilter(this)">电池</div></div>
<div class="filter-tabs" style="padding-top:0"><div class="filter-tab active" onclick="setFilter(this)">全部状态</div><div class="filter-tab" onclick="setFilter(this)">未处理</div><div class="filter-tab" onclick="setFilter(this)">处理中</div><div class="filter-tab" onclick="setFilter(this)">已处理</div></div>
<div style="display:flex;gap:6px;padding:0 10px 6px"><input class="form-input" style="flex:1;height:34px;font-size:12px" placeholder="搜索设备名称或编码..."><button class="btn btn-outline btn-sm" style="height:34px;white-space:nowrap" onclick="navigateTo('alarm-statistics')">📊 统计</button></div>
<div class="list-section" style="padding-top:0"><div class="list-item" onclick="navigateTo('alarm-detail')"><div class="li-icon red">🔴</div><div class="li-content"><div class="li-title">1号循环水泵 - 轴承振动超标</div><div class="li-sub">XP-001 · 振动报警 · 12.5mm/s</div></div><div class="li-right"><div class="li-time">10:30</div><span class="badge red">红色</span></div></div>
<div class="list-item" onclick="navigateTo('alarm-detail')"><div class="li-icon red">🔴</div><div class="li-content"><div class="li-title">2号高压电机 - 绕组温度偏高</div><div class="li-sub">DJ-002 · 温度报警 · 98℃</div></div><div class="li-right"><div class="li-time">10:55</div><span class="badge orange">橙色</span></div></div>
<div class="list-item" onclick="navigateTo('alarm-detail')"><div class="li-icon red">🔴</div><div class="li-content"><div class="li-title">3号离心风机 - 振动趋势上升</div><div class="li-sub">FJ-003 · 振动报警 · 8.2mm/s</div></div><div class="li-right"><div class="li-time">09:15</div><span class="badge yellow">黄色</span></div></div>
<div class="list-item" onclick="navigateTo('alarm-detail')"><div class="li-icon blue">🔵</div><div class="li-content"><div class="li-title">4号给水泵 - 出口压力偏低</div><div class="li-sub">GS-004 · 压力报警 · 0.35MPa</div></div><div class="li-right"><div class="li-time">昨天</div><span class="badge green">已处理</span></div></div>
<div class="list-item" onclick="navigateTo('alarm-detail')"><div class="li-icon blue">🔵</div><div class="li-content"><div class="li-title">5号空压机 - 排气温度偏高</div><div class="li-sub">KY-005 · 温度报警 · 105℃</div></div><div class="li-right"><div class="li-time">6月29日</div><span class="badge green">已处理</span></div></div>
<div class="list-item" onclick="navigateTo('battery-alarm')"><div class="li-icon red">🔋</div><div class="li-content"><div class="li-title">CD78D3015DD4E6A - 电池极低电量</div><div class="li-sub">DXS200 · 电池报警 · 剩余5% · 电压2.61V</div></div><div class="li-right"><div class="li-time">08:15</div><span class="badge red">红色</span></div></div>
<div class="list-item" onclick="navigateTo('battery-alarm')"><div class="li-icon orange">🔋</div><div class="li-content"><div class="li-title">CD78D3015BBC185 - 电池低电量</div><div class="li-sub">DXS200 · 电池报警 · 剩余8% · 电压2.85V</div></div><div class="li-right"><div class="li-time">11:20</div><span class="badge orange">橙色</span></div></div>
<div class="list-item" onclick="navigateTo('battery-alarm')"><div class="li-icon orange">🔋</div><div class="li-content"><div class="li-title">CD78D3015A1C2F3 - 电池低电压</div><div class="li-sub">DXS200 · 电池报警 · 剩余12% · 电压2.92V</div></div><div class="li-right"><div class="li-time">昨天</div><span class="badge orange">橙色</span></div></div></div>`,

  'alarm-detail': `<div class="detail-hero"><div class="hero-level badge red">🔴 红色报警</div><div class="hero-name">1号循环水泵 - 轴承振动超标</div><div class="hero-time">报警时间：2025-01-25 10:30:00 · 持续 28 分钟</div></div>
<div class="info-card"><div class="info-row"><span class="info-label">设备名称</span><span class="info-value">1号循环水泵</span></div><div class="info-row"><span class="info-label">设备编码</span><span class="info-value">XP-001</span></div><div class="info-row"><span class="info-label">设备类型</span><span class="info-value">泵 (PUMP)</span></div><div class="info-row"><span class="info-label">设备位置</span><span class="info-value">A区-1号泵房</span></div><div class="info-row"><span class="info-label">测点位置</span><span class="info-value">驱动端轴承-水平方向</span></div><div class="info-row"><span class="info-label">报警类型</span><span class="info-value">振动报警</span></div><div class="info-row"><span class="info-label">报警值</span><span class="info-value" style="color:var(--danger);font-weight:600">12.5 mm/s</span></div><div class="info-row"><span class="info-label">报警阈值</span><span class="info-value">10.0 mm/s (红色)</span></div><div class="info-row"><span class="info-label">峰值</span><span class="info-value">14.2 mm/s</span></div><div class="info-row"><span class="info-label">有效值</span><span class="info-value">8.9 mm/s RMS</span></div></div>
<div class="chart-container" style="cursor:pointer" onclick="navigateTo('equipment-diagnosis')"><h4>📈 时域波形预览</h4><canvas id="ctxAlarmWave" width="330" height="130"></canvas></div>
<div class="chart-container" style="cursor:pointer" onclick="navigateTo('equipment-diagnosis')"><h4>📊 频谱预览</h4><canvas id="ctxAlarmSpec" width="330" height="130"></canvas></div>
<div class="card"><div class="card-header"><span class="card-title">📝 处理记录</span></div><div class="timeline"><div class="timeline-item"><div class="timeline-dot red"></div><div class="timeline-content"><div class="tl-title">系统自动报警</div><div class="tl-time">2025-01-25 10:30:00</div><div class="tl-desc">轴承振动值超过红色阈值(10.0mm/s)，当前值12.5mm/s</div></div></div>
<div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-content"><div class="tl-title">张三 确认报警</div><div class="tl-time">2025-01-25 10:35:00</div><div class="tl-desc">已确认收到报警，正在赶往现场检查</div></div></div></div></div>
<div style="display:flex;gap:8px;padding:0 10px 16px"><button class="btn btn-primary btn-lg" style="flex:1;border-radius:22px" onclick="navigateTo('alarm-process')">处理报警</button><button class="btn btn-outline btn-lg" style="flex:1;border-radius:22px" onclick="navigateTo('report-detail')">查看报告</button></div>`,

  'alarm-process': `<div class="card" style="background:var(--danger-light);border:1px solid #ffccc7"><div style="display:flex;align-items:center;gap:6px"><span style="font-size:16px">🔴</span><div><div style="font-size:13px;font-weight:600">1号循环水泵 - 轴承振动超标</div><div style="font-size:11px;color:var(--text-secondary)">振动值 12.5mm/s · 2025-01-25 10:30</div></div></div></div>
<div class="process-form"><div class="process-section"><h4>📌 原因分析 <span style="color:var(--danger)">*</span></h4><div class="option-group">${['设备本身故障','传感器故障','参数设置不当','工况异常','误报','其他'].map(s=>`<div class="process-option" onclick="selOpt(this,'cause')">${s}</div>`).join('')}</div><textarea class="process-textarea" placeholder="请详细描述报警原因...（最少10个字符）" style="margin-top:8px"></textarea></div>
<div class="process-section"><h4>🔧 处理措施 <span style="color:var(--danger)">*</span></h4><div class="option-group">${['更换传感器','调整报警阈值','清洁保养','紧固松动部件','更换备件','停机检修','联系厂家'].map(s=>`<div class="process-option" onclick="selOpt(this,'measure')">${s}</div>`).join('')}</div><textarea class="process-textarea" placeholder="请描述具体处理措施..." style="margin-top:8px"></textarea></div>
<div class="process-section"><h4>📎 上传附件</h4><div style="display:flex;gap:6px"><div style="width:70px;height:70px;border:1px dashed var(--border);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:24px;cursor:pointer;color:var(--text-light)" onclick="showToast('选择照片/文件')">＋</div></div></div>
<div class="process-section"><h4>✅ 处理结果 <span style="color:var(--danger)">*</span></h4><div class="option-group">${['已解决','无法解决（需升级）'].map(s=>`<div class="process-option" onclick="selOpt(this,'result')">${s}</div>`).join('')}</div><textarea class="process-textarea" placeholder="备注（可选）..." style="margin-top:8px"></textarea></div></div>
<button class="btn btn-primary btn-lg btn-block" onclick="submitProcess()" style="border-radius:22px;margin-bottom:16px">提交处理结果</button>`,

  'alarm-statistics': `<div class="filter-tabs"><div class="filter-tab active" onclick="setFilter(this)">日</div><div class="filter-tab" onclick="setFilter(this)">周</div><div class="filter-tab" onclick="setFilter(this)">月</div><div class="filter-tab" onclick="setFilter(this)">年</div></div>
<div class="stats-summary"><div class="stats-summary-item"><div class="ss-value" style="color:var(--danger)">156</div><div class="ss-label">总报警数</div><div class="ss-trend" style="color:var(--danger)">↑ 12.3%</div></div><div class="stats-summary-item"><div class="ss-value" style="color:var(--warning)">23</div><div class="ss-label">未处理报警</div><div class="ss-trend" style="color:var(--success)">↓ 15.3%</div></div><div class="stats-summary-item"><div class="ss-value">87.5%</div><div class="ss-label">处理及时率</div><div class="ss-trend" style="color:var(--success)">↑ 3.2%</div></div><div class="stats-summary-item"><div class="ss-value">45min</div><div class="ss-label">平均处理时长</div><div class="ss-trend" style="color:var(--success)">↓ 8min</div></div></div>
<div class="chart-container"><h4>📈 报警趋势图</h4><canvas id="ctxAlarmTrend" width="330" height="150"></canvas></div>
<div class="chart-container"><h4>🎯 报警等级分布</h4><canvas id="ctxAlarmPie" width="330" height="150"></canvas></div>
<div class="chart-container"><h4>📊 设备报警排名</h4><div style="font-size:12px;padding:6px 0">${[['1号循环水泵',42,180,'#ff4d4f'],['2号高压电机',28,130,'#fa8c16'],['3号离心风机',18,90,'#1890ff'],['5号空压机',12,55,'#999'],['4号给水泵',8,35,'#ccc']].map((d,i)=>`<div style="display:flex;align-items:center;gap:6px;padding:5px 0"><span style="width:16px;color:${i<3?'var(--danger)':'var(--text-light)'}">${i+1}</span><span style="flex:1;font-size:12px">${d[0]}</span><span style="background:${d[3]};width:${d[2]}px;height:16px;border-radius:8px;display:inline-block"></span><span style="width:28px;text-align:right;font-weight:600;font-size:12px">${d[1]}</span></div>`).join('')}</div></div>`,

  'equipment-list': `<div style="display:flex;gap:6px;padding:6px 10px"><input class="form-input" style="flex:1;height:34px;font-size:12px" placeholder="搜索设备名称或编码..."><button class="btn btn-outline btn-sm" style="height:34px;white-space:nowrap" onclick="showToast('高级筛选')">🔍 筛选</button></div>
<div class="filter-tabs">${['全部','运行','停机','报警','离线'].map(s=>`<div class="filter-tab${s==='全部'?' active':''}" onclick="setFilter(this)">${s}</div>`).join('')}</div>
<div class="list-section" style="padding-top:0">${[{n:'1号循环水泵',c:'XP-001',l:'A区1号泵房',p:6,s:['报警','red'],a:3,x:12.5,y:6.8,z:4.2},{n:'2号高压电机',c:'DJ-002',l:'B区动力车间',p:4,s:['黄色','yellow'],a:1,x:8.9,y:5.3,z:3.1},{n:'3号离心风机',c:'FJ-003',l:'C区通风房',p:5,s:['运行','green'],a:0,x:3.2,y:2.1,z:1.5},{n:'4号给水泵',c:'GS-004',l:'A区2号泵房',p:4,s:['运行','green'],a:0,x:2.8,y:1.9,z:1.2},{n:'5号空压机',c:'KY-005',l:'D区空压站',p:6,s:['停机','gray'],a:0,x:0,y:0,z:0}].map((d,i)=>`<div class="list-item" onclick="navigateTo('equipment-detail')" style="flex-wrap:wrap;align-items:flex-start"><div style="display:flex;align-items:center;width:100%"><div class="li-icon ${d.s[1]==='gray'?'gray':'green'}">${['🔧','⚡','🌀','🔄','⏸️'][i]}</div><div class="li-content"><div class="li-title">${d.n} <span class="badge ${d.s[1]}" style="margin-left:4px">${d.s[0]}</span></div><div class="li-sub">${d.c} · ${d.l} · ${d.p}个测点</div></div><div class="li-right">${d.a>0?`<span style="color:var(--danger);font-size:11px">⚠ ${d.a}条报警</span>`:`<span style="font-size:11px;color:var(--success)">正常</span>`}</div></div><div style="display:flex;gap:12px;padding-left:42px;padding-bottom:4px;width:100%;font-size:11px">${[['X',d.x,'#F5222D'],['Y',d.y,'#52C41A'],['Z',d.z,'#1890FF']].map(a=>`<span><span style="color:var(--text-light)">${a[0]}轴速度</span> <span style="color:${a[2]};font-weight:600">${a[1].toFixed(1)} mm/s</span></span>`).join('')}</div></div>`).join('')}</div>`,

  'equipment-detail': `<div class="equip-hero-img">🏭</div><div style="padding:0 10px;margin-top:-8px"><div style="display:flex;align-items:center;gap:8px"><h2 style="font-size:18px;font-weight:700;flex:1">1号循环水泵</h2><span class="badge red" style="font-size:11px;padding:3px 10px">报警中</span></div><div style="font-size:12px;color:var(--text-light);margin-top:3px">XP-001 · A区1号泵房 · 南方泵业 NS-250</div></div>
<div class="card" style="margin-top:10px"><div class="card-header"><span class="card-title">📋 基本信息</span></div>
<div class="info-card">${[['设备名称','1号循环水泵'],['设备编号','XP-001'],['设备型号','南方泵业 NS-250'],['设计转速','1480 rpm'],['重要等级','<span style="background:#F5222D;color:#fff;padding:2px 10px;border-radius:4px;font-size:12px;font-weight:600">A</span>']].map(d=>`<div class="info-row"><span class="info-label">${d[0]}</span><span class="info-value">${d[1]}</span></div>`).join('')}</div></div>
<div class="card" style="margin-top:10px"><div class="card-header"><span class="card-title">📍 测点信息 — 驱动端轴承</span></div>
${['Z','Y','X'].map((axis,i)=>{
const data = {
Z:{speed:4.2,speedTime:'2025-01-25 10:30:00',temp:68,tempTime:'2025-01-25 10:29:45',acc:2.8,accTime:'2025-01-25 10:30:05'},
Y:{speed:6.8,speedTime:'2025-01-25 10:30:00',temp:null,acc:4.6,accTime:'2025-01-25 10:30:03'},
X:{speed:12.5,speedTime:'2025-01-25 10:30:00',temp:null,acc:7.9,accTime:'2025-01-25 10:30:02'}
}[axis];
return `<div style="background:#fff;border-radius:10px;padding:14px;margin-bottom:10px${i===2?'':';box-shadow:0 1px 4px rgba(0,0,0,0.06)'};cursor:pointer" onclick="navigateTo('equipment-diagnosis')">
<div style="font-size:15px;font-weight:700;margin-bottom:10px;color:var(--text-primary)">${axis}-轴</div>
<div style="padding-left:12px">
<div style="font-size:13px;font-weight:600;margin-bottom:6px;color:var(--text-primary)">风机PYFJ-2#${axis}轴速度(mm/s)</div>
<div style="display:flex;justify-content:space-between;padding:3px 0;font-size:12px"><span style="color:var(--text-light)">有效值：<span style="color:${axis==='X'?'var(--danger)':axis==='Y'?'#52C41A':'#1890FF'};font-weight:600">${data.speed.toFixed(1)} mm/s</span></span></div>
<div style="display:flex;justify-content:space-between;padding:3px 0 10px;font-size:12px;color:var(--text-light)">采集时间：${data.speedTime}</div>
${axis==='Z'?`<div style="font-size:13px;font-weight:600;margin-bottom:6px;margin-top:4px;color:var(--text-primary)">CD78D3015BBC185-1-电池NTC温度℃</div>
<div style="display:flex;justify-content:space-between;padding:3px 0;font-size:12px"><span style="color:var(--text-light)">有效值：<span style="color:var(--warning);font-weight:600">${data.temp}℃</span></span></div>
<div style="display:flex;justify-content:space-between;padding:3px 0 10px;font-size:12px;color:var(--text-light)">采集时间：${data.tempTime}</div>`:''}
<div style="font-size:13px;font-weight:600;margin-bottom:6px;margin-top:${axis==='Z'?'4px':'0'};color:var(--text-primary)">风机PYFJ-2#${axis}轴加速度(m/s^2)</div>
<div style="display:flex;justify-content:space-between;padding:3px 0;font-size:12px"><span style="color:var(--text-light)">有效值：<span style="color:#666;font-weight:600">${data.acc.toFixed(1)} m/s^2</span></span></div>
<div style="display:flex;justify-content:space-between;padding:3px 0;font-size:12px;color:var(--text-light)">采集时间：${data.accTime}</div>
</div></div>`;
}).join('')}</div>`,

  'equipment-guard': `<div class="guard-tabs"><div class="guard-tab active" onclick="switchGuardTab(this,'guard-basic')">基础信息</div><div class="guard-tab" onclick="switchGuardTab(this,'guard-reports')">周期性报告</div></div>
<div id="guard-basic"><div class="card"><div class="card-header"><span class="card-title">📏 基线配置</span></div>${[['振动基线','4.2 mm/s'],['温度基线','45 ℃'],['基线参考日期','2024-06-15'],['基线报警','已启用 (绿色)']].map(d=>`<div class="info-row"><span class="info-label">${d[0]}</span><span class="info-value"${d[1].includes('启用')?' style="color:var(--success)"':''}>${d[1]}</span></div>`).join('')}</div>
<div class="card"><div class="card-header"><span class="card-title">🔍 测点列表</span></div>${[{t:'驱动端轴承-水平',s:'振动 · 12.5mm/s',b:'red',l:'报警'},{t:'驱动端轴承-垂直',s:'振动 · 8.2mm/s',b:'orange',l:'黄色'},{t:'驱动端轴承-温度',s:'温度 · 68℃',b:'green',l:'正常'}].map(d=>`<div class="list-item" style="box-shadow:none;padding:8px 0" onclick="showToast('测点详情')"><div class="li-icon ${d.b}">📍</div><div class="li-content"><div class="li-title">${d.t}</div><div class="li-sub">${d.s}</div></div><div class="li-right"><span class="badge ${d.b}">${d.l}</span></div></div>`).join('')}</div></div>
<div id="guard-reports" style="display:none"><div class="card">${[{t:'周度看护报告 - 第26周',s:'1号循环水泵 · 2025-06-30'},{t:'周度看护报告 - 第25周',s:'1号循环水泵 · 2025-06-23'},{t:'月度看护报告 - 6月',s:'1号循环水泵 · 2025-06-30'}].map(d=>`<div class="list-item" style="box-shadow:none;padding:8px 0" onclick="navigateTo('report-detail')"><div class="li-icon blue">📄</div><div class="li-content"><div class="li-title">${d.t}</div><div class="li-sub">${d.s}</div></div><div class="li-right"><span class="badge green">已生成</span></div></div>`).join('')}</div></div>`,

  'equipment-diagnosis': `<div style="display:flex;gap:6px;padding:6px 10px"><select class="form-input" style="flex:1;font-size:12px;height:32px"><option>1号循环水泵 (XP-001)</option><option>2号高压电机 (DJ-002)</option></select><select class="form-input" style="flex:1;font-size:12px;height:32px"><option>驱动端轴承-水平</option><option>驱动端轴承-垂直</option></select></div>
<div class="diag-tabs">${['频谱分析','趋势分析','瀑布图','多趋势对比','AI智能诊断','诊断工具'].map((s,i)=>`<div class="diag-tab${i===0?' active':''}" onclick="switchDiagTab(this,'diag-${['spectrum','trend','waterfall','compare','ai','tools'][i]}')">${s}</div>`).join('')}</div>
<div class="diag-content active" id="diag-spectrum"><div class="chart-container"><div style="display:flex;justify-content:space-between;margin-bottom:8px"><h4>📊 频谱图 (FFT)</h4><div style="font-size:10px;color:var(--text-light)">2025-01-25 10:30</div></div><div class="spectrum-bars" id="spectrumBars"></div><div class="spectrum-axis"><span>0 Hz</span><span>250</span><span>500</span><span>750</span><span>1000 Hz</span></div></div>
<div class="info-card">${[['主频率','24.8 Hz','color:var(--danger);font-weight:600'],['主频幅值','5.6 mm/s','color:var(--danger)'],['2×谐波','2.3 mm/s'],['3×谐波','1.1 mm/s'],['包络分析','检测到冲击信号','color:var(--warning)']].map(d=>`<div class="info-row"><span class="info-label">${d[0]}</span><span class="info-value"${d[2]?' style="'+d[2]+'"':''}>${d[1]}</span></div>`).join('')}</div></div>
<div class="diag-content" id="diag-trend"><div class="chart-container"><h4>📈 振动趋势图 (7天)</h4><canvas id="ctxTrend" width="330" height="170"></canvas></div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:0 10px">${[['14.2','最大值mm/s'],['3.8','最小值mm/s'],['7.6','平均值mm/s'],['2.4','标准差']].map(d=>`<div class="stats-summary-item" style="padding:8px 4px"><div class="ss-value" style="font-size:16px">${d[0]}</div><div class="ss-label">${d[1]}</div></div>`).join('')}</div></div>
<div class="diag-content" id="diag-waterfall"><div class="chart-container"><h4>🌊 瀑布图</h4><canvas id="ctxWaterfall" width="330" height="180"></canvas><div style="text-align:center;margin-top:6px"><button class="btn btn-primary btn-sm" onclick="showToast('播放中...')">▶ 播放</button><span style="font-size:10px;color:var(--text-light);margin-left:6px">速度: 1x | 帧: 12/48</span></div></div><div style="display:flex;gap:8px;padding:0 10px"><input class="form-input" style="flex:1;height:30px;font-size:11px" value="2025-01-19"><span style="align-self:center;color:var(--text-light)">至</span><input class="form-input" style="flex:1;height:30px;font-size:11px" value="2025-01-25"></div></div>
<div class="diag-content" id="diag-compare"><div class="chart-container"><h4>📊 多参数趋势对比</h4><canvas id="ctxCompare" width="330" height="170"></canvas><div style="font-size:10px;text-align:center;margin-top:4px"><span style="color:var(--danger)">━ 振动</span> <span style="color:var(--primary)">━ 温度</span> <span style="color:var(--success)">━ 压力</span></div></div></div>
<div class="diag-content" id="diag-ai"><div class="card" style="background:linear-gradient(135deg,#e6f7ff,#bae7ff)"><div style="display:flex;align-items:center;gap:10px"><div style="width:44px;height:44px;border-radius:50%;background:var(--primary);display:flex;align-items:center;justify-content:center;font-size:22px">🤖</div><div><div style="font-size:14px;font-weight:600">AI 智能诊断助手</div><div style="font-size:11px;color:var(--text-secondary)">基于深度学习模型的故障诊断引擎</div></div></div></div>
<div class="ai-chat-area"><div class="ai-message"><div class="ai-avatar bot">🤖</div><div class="ai-bubble bot"><b>数据摘要：</b><br>1号循环水泵 · 驱动端轴承-水平<br>当前振动：12.5 mm/s (超红色阈值)<br>主频：24.8Hz · 检测到冲击信号</div></div><div style="text-align:center;margin:14px 0"><button class="btn btn-primary" onclick="runAi()">🔍 开始AI诊断</button></div>
<div id="aiResult" style="display:none"><div class="ai-message"><div class="ai-avatar bot">🤖</div><div class="ai-bubble bot"><b>诊断结论：</b><br>该设备存在<b style="color:var(--danger)">不平衡故障</b>的典型特征</div></div>
<div class="ai-result"><div class="ar-header"><span class="ar-title">故障类型：转子不平衡</span><span class="ar-conf">置信度 92.5%</span></div><div style="font-size:11px;color:var(--text-secondary);margin-bottom:6px">诊断依据：</div>${['1×转频(24.8Hz)幅值显著增大，占主导地位','存在2×、3×谐波，但幅值递减','振动幅值呈上升趋势，与转速平方成正比','相位稳定，无剧烈变化'].map(s=>`<div class="ar-item">${s}</div>`).join('')}<div style="font-size:11px;color:var(--text-secondary);margin:8px 0 6px">建议措施：</div>${['安排停机进行转子动平衡校正','检查叶轮有无积垢或不均匀磨损','加大振动监测频率至每小时一次','关联案例：相似故障案例 CASE-2024-085'].map(s=>`<div class="ar-item">${s}</div>`).join('')}</div>
<div style="text-align:center;margin-top:14px"><button class="btn btn-primary btn-sm" onclick="navigateTo('report-create')">📝 生成诊断报告</button></div></div></div></div>
<div class="diag-content" id="diag-tools"><div class="card"><div class="card-header"><span class="card-title">🛠️ 诊断工具</span></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${['📊 FFT变换','📈 包络分析','🔄 轴心轨迹','📐 阶次分析','🔗 相关分析','〰️ 小波分析','📉 倒频谱'].map(s=>`<div class="feature-btn" onclick="showToast('${s.split(' ')[1]}')"><div class="fb-icon">${s.split(' ')[0]}</div><div class="fb-label">${s.split(' ').slice(1).join(' ')}</div></div>`).join('')}</div></div></div>`,

  'report-list': `<div class="filter-tabs">${['全部','待确认','已确认','我创建的'].map(s=>`<div class="filter-tab${s==='全部'?' active':''}" onclick="setFilter(this)">${s}</div>`).join('')}</div>
<div style="display:flex;gap:6px;padding:0 10px 6px"><select class="form-input" style="flex:1;font-size:12px;height:32px"><option>全部类型</option><option>周期性报告</option><option>诊断报告</option><option>巡检报告</option></select><button class="btn btn-primary btn-sm" style="height:32px;white-space:nowrap" onclick="navigateTo('report-create')">＋ 新建</button></div>
<div class="list-section" style="padding-top:0">${[{t:'1号循环水泵振动异常诊断报告',s:'诊断报告 · 1号循环水泵',d:'今天 10:30',b:'green',l:'已确认'},{t:'2号高压电机温度偏高分析报告',s:'诊断报告 · 2号高压电机',d:'昨天 14:20',b:'orange',l:'待确认'},{t:'3号压缩机月度健康评估',s:'周期性报告 · 3号压缩机',d:'6月28日',b:'green',l:'已发布'}].map(d=>`<div class="list-item" onclick="navigateTo('report-detail')"><div class="li-icon blue">📄</div><div class="li-content"><div class="li-title">${d.t}</div><div class="li-sub">${d.s}</div></div><div class="li-right"><div class="li-time">${d.d}</div><span class="badge ${d.b}">${d.l}</span></div></div>`).join('')}</div>`,

  'report-detail': `<div class="report-preview"><div style="display:flex;justify-content:space-between;align-items:flex-start"><h3>1号循环水泵振动异常诊断报告</h3><span class="badge green">已确认</span></div><div class="report-meta"><span>设备：1号循环水泵 XP-001</span><span>创建人：张三</span><span>诊断工程师</span></div><div class="report-meta" style="margin-top:3px"><span>创建时间：2025-01-25 10:30</span><span>确认人：李四</span><span>确认时间：2025-01-25 11:00</span></div><div class="report-body"><p><b>一、诊断概述</b></p><p>2025年1月25日10:30，系统监测到1号循环水泵驱动端轴承水平方向振动值达12.5mm/s，超过红色阈值(10.0mm/s)。经频谱分析和趋势分析，确认存在转子不平衡故障。</p><p><b>二、故障分析</b></p><p>频谱显示1×转频(24.8Hz)处存在明显峰值，幅值5.6mm/s，占整体62%。同时检测到2×、3×谐波，幅值递减，符合转子不平衡典型特征。7天内振动值从8.2mm/s持续上升至12.5mm/s。</p><p><b>三、诊断结论</b></p><p><b>转子不平衡</b>，置信度92.5%。</p><p><b>四、建议措施</b></p><p>1. 安排停机进行转子动平衡校正<br>2. 检查叶轮有无积垢或不均匀磨损<br>3. 加大振动监测频率至每小时一次</p></div></div>
<div style="display:flex;gap:8px;padding:0 10px 16px"><button class="btn btn-primary btn-sm" onclick="showToast('导出PDF中...')">📥 导出</button><button class="btn btn-outline btn-sm" onclick="showToast('已分享')">📤 分享</button><button class="btn btn-outline btn-sm" onclick="showToast('打印')">🖨️ 打印</button></div>`,

  'report-create': `<div class="process-form" style="padding-top:6px"><div class="form-group"><label>报告标题 <span style="color:var(--danger)">*</span></label><input class="form-input" placeholder="请输入报告标题"></div>
<div class="form-group"><label>关联设备 <span style="color:var(--danger)">*</span></label><select class="form-input"><option>1号循环水泵 (XP-001)</option><option>2号高压电机 (DJ-002)</option></select></div>
<div class="form-group"><label>报告类型 <span style="color:var(--danger)">*</span></label><div style="display:flex;gap:6px"><span class="badge blue" style="padding:7px 14px;cursor:pointer">诊断报告</span><span class="badge" style="padding:7px 14px;cursor:pointer;background:#f5f5f5;color:var(--text-light)">周期性报告</span><span class="badge" style="padding:7px 14px;cursor:pointer;background:#f5f5f5;color:var(--text-light)">巡检报告</span></div></div>
<div class="form-group"><label>报告正文 <span style="color:var(--danger)">*</span></label><textarea class="process-textarea" style="min-height:180px" placeholder="请输入报告正文...支持Markdown格式"></textarea></div>
<div class="form-group"><label>确认人 <span style="color:var(--danger)">*</span></label><select class="form-input"><option>李四 - 诊断工程师</option><option>王五 - 设备主管</option></select></div></div>
<div style="display:flex;gap:8px;padding:0 10px 16px"><button class="btn btn-outline btn-lg" style="flex:1;border-radius:22px" onclick="showToast('已保存草稿')">💾 保存草稿</button><button class="btn btn-primary btn-lg" style="flex:1;border-radius:22px" onclick="navigateTo('report-list');showToast('报告已提交确认')">✅ 提交确认</button></div>`,

  'smart-hardware': `<div class="workspace-group">
<div class="wg-title">诊断报告</div>
<div class="wg-card" onclick="navigateTo('report-list')">
<div class="wg-icon" style="background:#E6F7FF;color:var(--primary)">📋</div>
<div class="wg-content"><div class="wg-title">诊断报告管理</div><div class="wg-desc">报告生成、人工确认、历史记录</div></div>
<div class="wg-arrow">→</div>
</div>
</div>
<div class="workspace-group">
<div class="wg-title">参数配置</div>
<div class="wg-card" onclick="navigateTo('param-config');setDefaultParamTab('cfg-define')">
<div class="wg-icon" style="background:#FFF7E6;color:var(--warning)">⚙️</div>
<div class="wg-content"><div class="wg-title">采集器定义</div><div class="wg-desc">振动、温度、压力/流量采集器</div></div>
<div class="wg-arrow">→</div>
</div>
<div class="wg-card" onclick="navigateTo('param-config');setDefaultParamTab('cfg-setting')">
<div class="wg-icon" style="background:#FFF7E6;color:var(--warning)">📡</div>
<div class="wg-content"><div class="wg-title">采集器配置</div><div class="wg-desc">采样频率、周期、上传设置</div></div>
<div class="wg-arrow">→</div>
</div>
</div>
<div class="workspace-group">
<div class="wg-title">知识库</div>
<div class="wg-card" onclick="navigateTo('knowledge')">
<div class="wg-icon" style="background:#F6FFED;color:var(--success)">📚</div>
<div class="wg-content"><div class="wg-title">文档与案例</div><div class="wg-desc">说明书、维护手册、故障案例检索</div></div>
<div class="wg-arrow">→</div>
</div>
</div>
<div class="workspace-group">
<div class="wg-title">远程控制</div>
<div class="wg-card" onclick="navigateTo('battery-management')">
<div class="wg-icon" style="background:#FFEDEA;color:var(--danger)">🔋</div>
<div class="wg-content"><div class="wg-title">电池状态监控</div><div class="wg-desc">电量监控、更换记录、趋势分析</div></div>
<div class="wg-arrow">→</div>
</div>
<div class="wg-card" onclick="navigateTo('battery-alarm')">
<div class="wg-icon" style="background:#FFF2F0;color:var(--danger)">🔔</div>
<div class="wg-content"><div class="wg-title">电池报警</div><div class="wg-desc">低电量、低电压告警与寿命预测</div></div>
<div class="wg-arrow">→</div>
</div>
</div>`,

  'battery-management': `<div class="sensor-search-bar">
<input type="text" class="sensor-search-input" placeholder="搜索采集器编码...">
<select class="sensor-filter-select" onchange="filterSensors(this)">
<option value="all">全部</option>
<option value="online">在线</option>
<option value="delay">延时</option>
<option value="offline">离线</option>
</select>
</div>
<div id="sensorList">
${[{c:'CD78D3015BBC185',m:'DXS200',s:'online',l:'在线',d:'电机A001、风机B002',t:'2026-06-29 10:30:00'},{c:'AB23F1098CDE456',m:'DXS200',s:'delay',l:'延时',d:'水泵C001',t:'2026-06-29 09:45:00'},{c:'EF56A2024FGH789',m:'DXS300',s:'online',l:'在线',d:'空压机D001、风机E002',t:'2026-06-29 08:20:00'},{c:'GH89B3035IJK012',m:'DXS200',s:'offline',l:'离线',d:'电机F001',t:'2026-06-28 22:10:00'},{c:'IJ12C4046LMN345',m:'DXS300',s:'online',l:'在线',d:'水泵G001、水泵H002',t:'2026-06-29 10:15:00'}].map(d=>`<div class="sensor-card" data-status="${d.s}">
<div class="sensor-card-header"><span class="sensor-card-code">${d.c}</span><span class="sensor-card-status ${d.s}">${d.l}</span></div>
<div class="sensor-card-model">型号: ${d.m}</div>
<div class="sensor-card-info">
<div class="sensor-info-row"><span class="sensor-info-label">监控设备</span><span class="sensor-info-value">${d.d}</span></div>
<div class="sensor-info-row"><span class="sensor-info-label">最后通信</span><span class="sensor-info-value">${d.t}</span></div>
</div>
<div class="sensor-card-actions"><button onclick="showSensorRealtime('${d.c}')">实时数据</button><button onclick="showSensorConfig('${d.c}')">配置详情</button></div>
</div>`).join('')}
</div>`,

  'param-config': `<div class="guard-tabs" style="margin:0 10px 10px"><div id="cfg-define-tab" class="guard-tab active" onclick="switchGuardTab(this,'cfg-define')">采集器定义</div><div id="cfg-setting-tab" class="guard-tab" onclick="switchGuardTab(this,'cfg-setting')">采集器配置</div></div>
<div id="cfg-define">
<div style="display:flex;gap:8px;padding:6px 10px"><input class="form-input" style="flex:1;height:34px;font-size:12px" placeholder="搜索采集定义名称..."><button class="btn btn-primary btn-sm" style="height:34px;white-space:nowrap" onclick="navigateTo('cfg-define-add')">＋ 新增</button></div>
<div class="cd-table-wrap">
<table class="cd-table">
<thead><tr><th style="width:36px">序号</th><th>采集定义名称</th><th>采集器型号</th><th>下行通讯</th><th>上行通讯</th><th>厂商</th><th>通信协议</th><th style="width:72px">操作</th></tr></thead>
<tbody>${[
{id:1,name:'振动采集定义-A区',model:'DXS200',down:'RS485',up:'4G/NB-IoT',vendor:'深圳德科',proto:'Modbus RTU'},
{id:2,name:'温度采集定义-B区',model:'DXS300',down:'I2C',up:'4G/WiFi',vendor:'上海仪电',proto:'MQTT'},
{id:3,name:'压力采集定义-C区',model:'DXS200',down:'RS485',up:'4G/NB-IoT',vendor:'深圳德科',proto:'Modbus RTU'},
{id:4,name:'振动采集定义-D区',model:'DXS500',down:'SPI',up:'5G/LoRa',vendor:'北京华控',proto:'HTTP/JSON'},
{id:5,name:'流量采集定义-E区',model:'DXS300',down:'I2C',up:'4G/WiFi',vendor:'上海仪电',proto:'MQTT'},
{id:6,name:'振动采集定义-F区',model:'DXS200',down:'RS485',up:'NB-IoT',vendor:'深圳德科',proto:'CoAP'}
].map(d=>`<tr><td>${d.id}</td><td>${d.name}</td><td>${d.model}</td><td>${d.down}</td><td>${d.up}</td><td>${d.vendor}</td><td>${d.proto}</td><td><span class="cd-action" onclick="event.stopPropagation();navigateTo('cfg-define-add');editCollectorDef(${d.id})">编辑</span><span class="cd-action cd-action-del" onclick="event.stopPropagation();showConfirm('确认删除采集定义：${d.name}？',()=>showToast('已删除'))">删除</span></td></tr>`).join('')}</tbody>
</table>
</div>
<div class="card" style="margin-top:8px"><div class="card-header"><span class="card-title">📏 保留关联设备</span></div>${[{n:'1号循环水泵',c:'XP-001',a:'振动采集定义-A区'},{n:'2号高压电机',c:'DJ-002',a:'温度采集定义-B区'},{n:'3号离心风机',c:'FJ-003',a:'压力采集定义-C区'},{n:'4号给水泵',c:'GS-004',a:'振动采集定义-A区'}].map(d=>`<div class="info-row"><span class="info-label">${d.n}</span><span class="info-value" style="font-size:11px">${d.c} → ${d.a}</span></div>`).join('')}</div>
</div>
<div id="cfg-setting" style="display:none">
<div class="cc-query-bar">
<div class="cc-query-row"><input class="form-input cc-query-input" placeholder="采集器编码" id="ccCode"><select class="form-input cc-query-input" id="ccModel"><option value="">采集器型号</option><option>DXS200</option><option>DXS300</option><option>DXS500</option></select></div>
<div class="cc-query-row"><select class="form-input cc-query-input" id="ccDevice"><option value="">设备</option><option>1号循环水泵</option><option>2号高压电机</option><option>3号离心风机</option><option>4号给水泵</option><option>5号空压机</option></select><button class="btn btn-primary cc-query-btn" onclick="showToast('查询采集器')">🔍 查询</button><button class="btn btn-primary cc-query-btn" style="background:var(--success)" onclick="navigateTo('cc-config-add')">＋ 新增</button></div>
</div>
<div class="cc-list">${[
{code:'COL-001-A1',model:'DXS200',status:'在线',statusCls:'online',dataStatus:'正常',dataStatusCls:'normal',time:'2026-07-04 08:30:15',device:'1号循环水泵',ip:'192.168.1.101'},
{code:'COL-002-B2',model:'DXS300',status:'在线',statusCls:'online',dataStatus:'正常',dataStatusCls:'normal',time:'2026-07-04 08:28:42',device:'2号高压电机',ip:'192.168.1.102'},
{code:'COL-003-C1',model:'DXS200',status:'离线',statusCls:'offline',dataStatus:'中断',dataStatusCls:'error',time:'2026-07-03 18:15:33',device:'3号离心风机',ip:'192.168.1.103'},
{code:'COL-004-D3',model:'DXS500',status:'在线',statusCls:'online',dataStatus:'延迟',dataStatusCls:'delay',time:'2026-07-04 08:25:09',device:'4号给水泵',ip:'192.168.1.104'},
{code:'COL-005-E2',model:'DXS300',status:'在线',statusCls:'online',dataStatus:'正常',dataStatusCls:'normal',time:'2026-07-04 08:31:50',device:'5号空压机',ip:'192.168.1.105'}
].map(d=>`<div class="cc-card">
<div class="cc-card-row1"><span class="cc-code">${d.code}</span><span class="cc-status cc-status-${d.statusCls}">● ${d.status}</span><span class="cc-model">${d.model}</span><div class="cc-actions"><span class="cc-action" onclick="showToast('查看采集器: ${d.code}')">查看</span><span class="cc-action" onclick="event.stopPropagation();navigateTo('cc-config-add');editCCConfig('${d.code}','${d.model}')">编辑</span><span class="cc-action cc-action-del" onclick="event.stopPropagation();showConfirm('确认删除采集器：${d.code}？',()=>showToast('已删除'))">删除</span></div></div>
<div class="cc-card-row2"><span class="cc-ip">🌐 ${d.ip}</span></div>
<div class="cc-card-row3"><span class="cc-device">🖥️ ${d.device}</span></div>
<div class="cc-card-row4"><span class="cc-time">⏱ ${d.time}</span><span class="cc-data-status cc-data-${d.dataStatusCls}">📊 数据: ${d.dataStatus}</span></div>
</div>`).join('')}</div>
</div>`,  'cfg-define-add': `<div style="padding:6px 10px"><div class="card" style="margin:0 0 10px"><div class="card-header"><span class="card-title" id="cdFormTitle">📡 新增采集定义</span></div></div><div class="process-form"><div class="form-group"><label>采集定义名称 <span style="color:var(--danger)">*</span></label><input class="form-input" id="cdName" placeholder="请输入采集定义名称"></div><div class="form-group"><label>采集器型号 <span style="color:var(--danger)">*</span></label><select class="form-input" id="cdModel"><option value="">请选择采集器型号</option><option>DXS200</option><option>DXS300</option><option>DXS500</option></select></div><div class="form-group"><label>类型 <span style="color:var(--danger)">*</span></label><div class="option-group" id="cdType">${['振动采集','温度采集','压力采集','流量采集','转速采集','位移采集'].map(s=>`<div class="process-option" onclick="selSingleOpt(this,'cdType')">${s}</div>`).join('')}</div></div><div class="form-group"><label>厂商 <span style="color:var(--danger)">*</span></label><select class="form-input" id="cdVendor"><option value="">请选择厂商</option><option>深圳德科</option><option>上海仪电</option><option>北京华控</option><option>杭州中控</option></select></div><div class="form-group"><label>上行通讯 <span style="color:var(--danger)">*</span></label><select class="form-input" id="cdUpComm"><option value="">请选择上行通讯方式</option><option>4G/NB-IoT</option><option>4G/WiFi</option><option>5G/LoRa</option><option>NB-IoT</option><option>以太网</option></select></div><div class="form-group"><label>下行通讯 <span style="color:var(--danger)">*</span></label><select class="form-input" id="cdDownComm"><option value="">请选择下行通讯方式</option><option>RS485</option><option>I2C</option><option>SPI</option><option>CAN总线</option><option>模拟量4-20mA</option></select></div><div class="form-group"><label>通讯协议 <span style="color:var(--danger)">*</span></label><select class="form-input" id="cdProtocol"><option value="">请选择通讯协议</option><option>Modbus RTU</option><option>MQTT</option><option>HTTP/JSON</option><option>CoAP</option><option>OPC UA</option></select></div><div class="form-group"><label>传感器轴向</label><div class="option-group" id="cdAxis">${['X轴','Y轴','Z轴','双轴(XY)','三轴(XYZ)'].map(s=>`<div class="process-option" onclick="selSingleOpt(this,'cdAxis')">${s}</div>`).join('')}</div></div><div class="form-group"><label>振动数量类型</label><div class="option-group" id="cdVibType">${['单通道','双通道','三通道'].map(s=>`<div class="process-option" onclick="selSingleOpt(this,'cdVibType')">${s}</div>`).join('')}</div></div><div class="form-group"><label>特征值（选择特征值）</label><div class="option-group" id="cdFeatures">${['峰值','有效值(RMS)','峭度','歪度','峰峰值','波峰因子','裕度因子','脉冲因子'].map(s=>`<div class="process-option" onclick="selMultiOpt(this)">${s}</div>`).join('')}</div></div><div class="form-group"><label>保留关联设备</label><select class="form-input" id="cdDevice"><option value="">请选择关联设备</option><option>1号循环水泵 (XP-001)</option><option>2号高压电机 (DJ-002)</option><option>3号离心风机 (FJ-003)</option><option>4号给水泵 (GS-004)</option><option>5号空压机 (KY-005)</option></select></div></div><div style="display:flex;gap:8px;padding:0 10px 16px"><button class="btn btn-outline btn-lg" style="flex:1;border-radius:22px" onclick="goBack()">取消</button><button class="btn btn-primary btn-lg" style="flex:1;border-radius:22px" onclick="submitCollectorDef()">💾 保存</button></div></div>`,

  'cc-config-add': `<div style="padding:6px 10px"><div class="card" style="margin:0 0 10px"><div class="card-header"><span class="card-title" id="ccFormTitle">📡 新增采集器配置</span></div></div>
<div class="process-form">
<div class="form-group"><label>数采器型号 <span style="color:var(--danger)">*</span></label><select class="form-input" id="cccModel"><option value="">请选择数采器型号</option><option>DXS200</option><option>DXS300</option><option>DXS500</option></select></div>
<div class="form-group"><label>数采器编码 <span style="color:var(--danger)">*</span></label><input class="form-input" id="cccCode" placeholder="请输入数采器编码"></div>
<div class="form-group"><label>数据监控</label><div class="toggle-row"><span class="toggle-label">数据监控开关</span><label class="toggle-switch"><input type="checkbox" id="cccMonitor" onchange="updateToggleText(this)"><span class="toggle-slider"></span></label><span class="toggle-state" id="cccMonitorText">关</span></div></div>
<div class="form-group"><label>波形间隔 <span style="color:var(--danger)">*</span></label><input class="form-input" id="cccWaveInterval" placeholder="请输入波形间隔（单位：分钟）" type="number" step="1" min="1"></div>
<div class="form-group"><label>长波形间隔 <span style="color:var(--danger)">*</span></label><input class="form-input" id="cccLongWaveInterval" placeholder="请输入长波形间隔（单位：分钟）" type="number" step="1" min="1"></div>
<div class="form-group"><label>采样值间隔 <span style="color:var(--danger)">*</span></label><input class="form-input" id="cccSampleInterval" placeholder="请输入采样值间隔（单位：分钟）" type="number" step="1" min="1"></div>
<div class="form-group"><label>采集定义 <span style="color:var(--danger)">*</span></label><div style="display:flex;gap:8px;align-items:center"><select class="form-input" id="cccDefine" style="flex:1"><option value="">请选择采集定义</option><option>振动采集定义-A区</option><option>温度采集定义-B区</option><option>压力采集定义-C区</option><option>振动采集定义-D区</option><option>流量采集定义-E区</option><option>振动采集定义-F区</option></select><span class="cc-detail-link" onclick="showCollectorDefDetail()">详情 ›</span></div></div>
</div>
<div style="display:flex;gap:8px;padding:0 10px 16px"><button class="btn btn-outline btn-lg" style="flex:1;border-radius:22px" onclick="goBack()">取消</button><button class="btn btn-primary btn-lg" style="flex:1;border-radius:22px" onclick="submitCCConfig()">💾 保存</button></div></div>`,

  'knowledge': `<div class="kb-search"><input type="text" placeholder="🔍 搜索设备文档、手册、案例..."></div>
<div class="filter-tabs">${['全部','说明书','维护手册','故障案例','技术规范'].map(s=>`<div class="filter-tab${s==='全部'?' active':''}" onclick="setFilter(this)">${s}</div>`).join('')}</div>
<div class="list-section" style="padding-top:0">${[{t:'NS-250型循环水泵说明书',s:'循环水泵 · 说明书',b:'blue',d:'2.4 MB',l:'PDF'},{t:'旋转机械振动诊断手册',s:'通用 · 维护手册 · 浏览326次',b:'green',d:'8.1 MB',l:'PDF'},{t:'CASE-2024-085：转子不平衡案例',s:'循环水泵 · 故障案例',b:'orange',d:'1.2 MB',l:'案例'},{t:'ISO 10816-3 振动评定标准',s:'通用 · 技术规范 · 浏览892次',b:'blue',d:'3.5 MB',l:'PDF'},{t:'高压电机维护保养操作规程',s:'高压电机 · 维护手册',b:'green',d:'4.7 MB',l:'PDF'}].map(d=>`<div class="list-item" onclick="showToast('打开文档')"><div class="li-icon ${d.b}">📕</div><div class="li-content"><div class="li-title">${d.t}</div><div class="li-sub">${d.s}</div></div><div class="li-right"><div class="li-time">${d.d}</div><span class="badge blue">${d.l}</span></div></div>`).join('')}</div>`,

  'profile': `<div class="profile-page" style="min-height:100%"><div class="profile-header"><div class="profile-avatar">👷</div><div class="p-name">张三</div><div class="p-role">诊断工程师</div><div class="p-org">A区设备管理部</div></div>
${[{t:'个人信息',m:[['👤','编辑资料','edit-profile'],['🔒','修改密码','show']]},{t:'安全设置',m:[['📜','登录日志','show'],['🔔','消息通知','show','已开启']]},{t:'管理功能',m:[['🏢','组织架构管理','organization'],['🛡️','权限分配','permission'],['⚙️','参数配置','param-config']]},{t:'其他',m:[['🗑️','清除缓存','show','128MB'],['🔄','检查更新','show','V1.0.0'],['ℹ️','关于我们','show']]}].map(g=>`<div class="menu-group"><div class="mg-title">${g.t}</div>${g.m.map(m=>`<div class="menu-item" onclick="${m[2]==='show'?`showToast('${m[1]}')`:`navigateTo('${m[2]}')`}"><span class="mi-icon">${m[0]}</span><span class="mi-text">${m[1]}</span>${m[3]?`<span class="mi-right">${m[3]}</span>`:''}<span class="mi-arrow">›</span></div>`).join('')}</div>`).join('')}
<div class="menu-group"><div class="menu-item logout-btn" onclick="doLogout()"><span class="mi-text">退出登录</span></div></div></div>`,

  'edit-profile': `<div style="text-align:center;padding:20px 0"><div style="width:70px;height:70px;border-radius:50%;background:var(--primary-light);margin:0 auto;display:flex;align-items:center;justify-content:center;font-size:32px;cursor:pointer;position:relative" onclick="showToast('更换头像')">👷</div><div style="font-size:11px;color:var(--primary);margin-top:6px;cursor:pointer" onclick="showToast('更换头像')">更换头像</div></div>
<div class="process-form">${[['姓名','张三'],['手机号','138****8888',true],['邮箱','zhangsan@example.com'],['部门','A区设备管理部',true],['职位','诊断工程师']].map(d=>`<div class="form-group"><label>${d[0]}</label><input class="form-input" value="${d[1]}"${d[2]?' disabled style="color:var(--text-light)"':''}></div>`).join('')}</div>
<button class="btn btn-primary btn-lg btn-block" onclick="showToast('保存成功')" style="border-radius:22px">保存</button>`,

  'organization': `<div class="kb-search"><input type="text" placeholder="🔍 搜索部门或人员..."></div>
<div class="org-tree"><div class="tree-node" onclick="toggleNode(this)"><span class="tn-icon">▶</span><span class="tn-name">🏢 集团总部</span><span class="tn-count">(128人)</span></div>
<div class="tree-children"><div class="tree-node" onclick="toggleNode(this)"><span class="tn-icon">▶</span><span class="tn-name">🏭 生产事业部</span><span class="tn-count">(86人)</span></div>
<div class="tree-children"><div class="tree-node" onclick="toggleNode(this)"><span class="tn-icon">▶</span><span class="tn-name">📁 A区设备管理部</span><span class="tn-count">(32人)</span></div>
<div class="tree-children">${['👷 张三 - 诊断工程师','👨‍🔧 李四 - 现场工程师','👩‍💼 王五 - 设备主管'].map(s=>`<div class="tree-child"><span class="tc-icon">${s.split(' ')[0]}</span><span class="tc-name">${s.split(' ').slice(1).join(' ')}</span></div>`).join('')}</div>
<div class="tree-child"><span class="tc-icon">📁</span><span class="tc-name">B区动力车间 (24人)</span></div></div>
<div class="tree-child"><span class="tc-icon">📁</span><span class="tc-name">技术中心 (42人)</span></div></div></div>`,

  'permission': `<div class="guard-tabs"><div class="guard-tab active" onclick="setFilter(this)">角色管理</div><div class="guard-tab" onclick="setFilter(this)">权限配置</div></div>
<div class="list-section" style="padding-top:6px">${[{t:'系统管理员',s:'全部权限 · 2人',b:'red'},{t:'诊断工程师',s:'诊断分析权限 · 8人',b:'blue'},{t:'现场人员',s:'基础查看权限 · 32人',b:'green'}].map(d=>`<div class="list-item" onclick="showToast('角色详情')"><div class="li-icon ${d.b}">🛡️</div><div class="li-content"><div class="li-title">${d.t}</div><div class="li-sub">${d.s}</div></div></div>`).join('')}</div>
<button class="btn btn-primary btn-lg btn-block" onclick="showToast('添加角色')" style="border-radius:22px">＋ 添加角色</button>`,

  'sensor-realtime': `<div class="sensor-realtime-wrap">
<div class="rt-query-bar">
<div class="rt-query-row">
<span class="rt-query-label">开始时间</span>
<input type="datetime-local" class="rt-input" id="rtStartTime" value="2026-06-28T00:00">
</div>
<div class="rt-query-row">
<span class="rt-query-label">结束时间</span>
<input type="datetime-local" class="rt-input" id="rtEndTime" value="2026-06-29T23:59">
</div>
<div class="rt-query-row">
<span class="rt-query-label">采样间隔</span>
<select class="rt-input" id="rtInterval">
<option value="1">1分钟</option>
<option value="5" selected>5分钟</option>
<option value="10">10分钟</option>
<option value="30">30分钟</option>
<option value="60">1小时</option>
</select>
</div>
<button class="btn btn-primary rt-query-btn" onclick="querySensorData()">🔍 查询</button>
</div>
<div id="rtCharts">
<div class="chart-container"><h4>📊 电池电压 V</h4><canvas id="rtBattVoltage" width="330" height="130"></canvas></div>
<div class="chart-container"><h4>📊 采样超时标记</h4><canvas id="rtSampleTimeout" width="330" height="130"></canvas></div>
<div class="chart-container"><h4>📊 采样时长 ms</h4><canvas id="rtSampleDuration" width="330" height="130"></canvas></div>
<div class="chart-container"><h4>📊 电池剩余电量 %</h4><canvas id="rtBattPercent" width="330" height="130"></canvas></div>
<div class="chart-container"><h4>📊 电池NTC温度 ℃</h4><canvas id="rtBattTemp" width="330" height="130"></canvas></div>
<div class="chart-container"><h4>📊 LTE信号强度</h4><canvas id="rtLteSignal" width="330" height="130"></canvas></div>
<div class="chart-container"><h4>📊 电池电流 mA</h4><canvas id="rtBattCurrent" width="330" height="130"></canvas></div>
<div class="chart-container"><h4>📊 电池累积消耗容量 μAh</h4><canvas id="rtBattCapacity" width="330" height="130"></canvas></div>
</div></div>`,

  'sensor-config': function() {
    return `<div class="sensor-config-wrap">
<div class="sensor-config-code">采集器编码：<span>${currentSensorCode || '--'}</span></div>
<div class="sensor-config-card">
<div class="sc-section-title">基本信息</div>
${['设备SN号','命令码','命令类型','RTC','LTE信号强度','固件版本','硬件版本','加速度芯片型号','重启原因','采样模式(g)','GPRS状态','MQTT状态'].map(l=>`<div class="sc-row"><span class="sc-label">${l}</span><span class="sc-value sc-empty">--</span></div>`).join('')}
</div>
<div class="sensor-config-card">
<div class="sc-section-title">电池信息</div>
${['电压','剩余电量'].map(l=>`<div class="sc-row"><span class="sc-label">${l}</span><span class="sc-value sc-empty">--</span></div>`).join('')}
</div>
<div class="sensor-config-card">
<div class="sc-section-title">网络配置</div>
${['公司编码','MQTT客户','MQTT服务','MQTT端口','GPRS注册','MQTT连接'].map(l=>`<div class="sc-row"><span class="sc-label">${l}</span><span class="sc-value sc-empty">--</span></div>`).join('')}
</div>
<div class="sensor-config-card">
<div class="sc-section-title">模块状态</div>
${['LTE模块','M1601模块','ADXL38','BQ35110','SIM卡','HMC588','MX25R96'].map(l=>`<div class="sc-row"><span class="sc-label">${l}</span><span class="sc-value sc-empty">--</span></div>`).join('')}
</div>
<div class="sensor-config-card">
<div class="sc-section-title">工作模式与霍尔配置</div>
${['工作模式','BLE连接状态','重启原因','采样模式(g)','霍尔开关','霍尔触发状态'].map(l=>`<div class="sc-row"><span class="sc-label">${l}</span><span class="sc-value sc-empty">--</span></div>`).join('')}
</div>
<div class="sensor-config-card">
<div class="sc-section-title">加速度配置</div>
${['采样间隔(秒)','低频采样频率','低频采样点数','高频采样频率','高频采样点数','长波采样频率','长波采样点数'].map(l=>`<div class="sc-row"><span class="sc-label">${l}</span><span class="sc-value sc-empty">--</span></div>`).join('')}
</div>
</div>`;
  },

  'battery-alarm': function() {
    const sensors = [
      {code:'CD78D3015BBC185',battLevel:8,voltage:'2.85',capRemain:'320mAh',lifeMonths:36,serviceMonths:28,status:'low',alarmType:'低电量',predDays:45,predLabel:'建议30天内更换'},
      {code:'CD78D3015A1C2F3',battLevel:12,voltage:'2.92',capRemain:'480mAh',lifeMonths:36,serviceMonths:32,status:'low',alarmType:'低电压',predDays:60,predLabel:'建议60天内更换'},
      {code:'CD78D3015DD4E6A',battLevel:5,voltage:'2.61',capRemain:'180mAh',lifeMonths:36,serviceMonths:34,status:'critical',alarmType:'极低电量',predDays:14,predLabel:'请立即更换'},
      {code:'CD78D3015F1A8B2',battLevel:22,voltage:'3.05',capRemain:'850mAh',lifeMonths:36,serviceMonths:24,status:'normal',alarmType:'正常',predDays:210,predLabel:'预计7个月后更换'},
      {code:'CD78D3015C9E7D4',battLevel:15,voltage:'2.94',capRemain:'560mAh',lifeMonths:36,serviceMonths:30,status:'low',alarmType:'低电量',predDays:52,predLabel:'建议45天内更换'},
      {code:'CD78D3015B4F2C8',battLevel:18,voltage:'3.01',capRemain:'690mAh',lifeMonths:36,serviceMonths:26,status:'normal',alarmType:'正常',predDays:175,predLabel:'预计6个月后更换'},
    ];
    const statAlert = sensors.filter(s=>s.status!=='normal').length;
    const statCritical = sensors.filter(s=>s.status==='critical').length;
    const statLow = sensors.filter(s=>s.status==='low').length;
    const statTotal = sensors.length;

    return `<div class="ba-wrap">
<div class="ba-stats">
<div class="ba-stat danger"><div class="ba-stat-val">${statAlert}</div><div class="ba-stat-lbl">电池告警</div></div>
<div class="ba-stat critical"><div class="ba-stat-val">${statCritical}</div><div class="ba-stat-lbl">严重告警</div></div>
<div class="ba-stat warning"><div class="ba-stat-val">${statLow}</div><div class="ba-stat-lbl">低电量告警</div></div>
<div class="ba-stat normal"><div class="ba-stat-val">${statTotal}</div><div class="ba-stat-lbl">监测传感器</div></div>
</div>
<div class="ba-section-title">🔋 传感器电池状态</div>
${sensors.map((s,i)=>{let cls='';let lvlCls='';if(s.status==='critical'){cls='ba-card-critical';lvlCls='ba-level-critical';}else if(s.status==='low'){cls='ba-card-low';lvlCls='ba-level-low';}else{cls='';lvlCls='ba-level-normal';}
return `<div class="ba-card ${cls}">
<div class="ba-card-top"><span class="ba-sensor-code">${s.code}</span><span class="ba-alarm-tag ${lvlCls}">${s.alarmType}</span></div>
<div class="ba-level-row"><span class="ba-level-label">电池电量</span><div class="ba-bar-wrap"><div class="ba-bar-fill ${s.status==='critical'?'ba-fill-critical':s.status==='low'?'ba-fill-low':'ba-fill-normal'}" style="width:${s.battLevel}%"></div></div><span class="ba-level-val ${s.status==='critical'?'ba-text-danger':''}">${s.battLevel}%</span></div>
<div class="ba-info-grid"><div class="ba-info-item"><span class="ba-info-label">电压</span><span class="ba-info-value ${s.status==='critical'?'ba-text-danger':''}">${s.voltage}V</span></div>
<div class="ba-info-item"><span class="ba-info-label">剩余容量</span><span class="ba-info-value">${s.capRemain}</span></div>
<div class="ba-info-item"><span class="ba-info-label">电池寿命</span><span class="ba-info-value">${s.lifeMonths}个月</span></div>
<div class="ba-info-item"><span class="ba-info-label">已服役</span><span class="ba-info-value ${s.serviceMonths>=30?'ba-text-warning':''}">${s.serviceMonths}个月</span></div></div>
</div>`;}).join('')}

<div class="ba-section-title">🤖 AI 电池寿命预测</div>
<div class="ba-ai-card">
<div class="ba-ai-header"><span class="ba-ai-icon">🧠</span><span>基于历史数据分析的电池剩余使用时间预测</span></div>
<div class="ba-ai-list">
${sensors.filter(s=>s.status!=='normal'||s.predDays<200).map(s=>{let cls='';if(s.status==='critical')cls='ba-pred-critical';else if(s.status==='low')cls='ba-pred-low';else cls='ba-pred-ok';
return `<div class="ba-pred-item ${cls}"><div class="ba-pred-left"><span class="ba-pred-code">${s.code}</span><span class="ba-pred-label">${s.predLabel}</span></div><div class="ba-pred-right"><span class="ba-pred-days">${s.predDays}天</span><span class="ba-pred-sub">剩余使用时间</span></div></div>`;}).join('')}
</div>
<div class="ba-ai-note">📌 预测基于电池电压衰减曲线、放电次数及环境温度综合分析，置信度 87.3%</div>
</div>

<div class="ba-section-title">📊 电池健康趋势</div>
<div class="ba-card"><div class="chart-wrap"><canvas id="ctxBatteryHealth" width="330" height="180"></canvas></div></div>
</div>`;
  }
};

// ============= INIT =============
document.addEventListener('DOMContentLoaded', () => {
  showPage('login');
  document.querySelectorAll('.bottom-tab .tab-item').forEach(tab => {
    tab.addEventListener('click', function() {
      const tabName = this.getAttribute('data-tab');
      switchTab(tabName);
    });
  });
});

// ============= NAVIGATION =============
function showPage(pageName) {
  const pageHtml = typeof pages[pageName] === 'function' ? pages[pageName]() : (pages[pageName] || '');
  document.getElementById('pageContent').innerHTML = pageHtml;
  const page = document.getElementById('pageContent');
  page.querySelector('.page')?.classList?.add('active');
  currentPage = pageName;
  updateNavHeader(pageName);
  updateBottomTab(pageName);
  document.getElementById('pageContent').scrollTop = 0;

  // Draw charts after page render
  setTimeout(() => {
    if (pageName === 'alarm-detail') { drawWaveform('ctxAlarmWave'); drawSpectrumChart('ctxAlarmSpec'); }
    if (pageName === 'alarm-statistics') { drawAlarmTrendChart('ctxAlarmTrend'); drawPieChart('ctxAlarmPie'); }
    if (pageName === 'equipment-diagnosis') { drawSpectrumBars(); }
    if (pageName === 'home') { drawHomeAlarmTrend('month'); drawHomeFaultDonut(); }
    if (pageName === 'param-config') { applyParamConfigTab(); }
    if (pageName === 'sensor-realtime') { drawAllSensorCharts(); }
    if (pageName === 'battery-alarm') { drawBatteryHealthChart(); }
  }, 100);
}

function navigateTo(pageName) {
  if (!loggedIn && pageName !== 'login') { showToast('请先登录'); return; }
  if (pageName === 'param-config') setDefaultParamTab('cfg-define');
  pageStack.push(currentPage);
  showPage(pageName);
}

function goBack() {
  if (pageStack.length > 0) showPage(pageStack.pop());
}

function switchTab(tab) {
  pageStack = [];
  showPage(tab);
}

function updateNavHeader(pageName) {
  const title = document.getElementById('navTitle');
  const backBtn = document.getElementById('navBack');
  const actionBtn = document.getElementById('navAction');
  const msgBtn = document.getElementById('navMsg');
  const scanBtn = document.getElementById('navScan');

  const titles = {login:'登录',home:'首页','alarm-list':'报警管理','alarm-detail':'报警详情','alarm-process':'处理报警','alarm-statistics':'报警统计','equipment-list':'设备总览','equipment-detail':'设备详情','equipment-guard':'设备看护','equipment-diagnosis':'设备诊断','report-list':'诊断报告','report-detail':'报告详情','report-create':'新建报告','smart-hardware':'工作台','battery-management':'电池管理','sensor-realtime':'实时数据','sensor-config':'配置详情','battery-alarm':'电池报警','param-config':'参数配置','cfg-define-add':'采集定义','cc-config-add':'采集器配置',knowledge:'知识库',profile:'我的','edit-profile':'编辑资料',organization:'组织架构',permission:'权限管理'};
  title.textContent = titles[pageName] || pageName;

  const rootPages = ['login','home','alarm-list','equipment-list','smart-hardware','profile'];
  const hasBack = !rootPages.includes(pageName);
  backBtn.style.display = hasBack ? 'flex' : 'none';

  const isHome = pageName === 'home';
  msgBtn.style.display = isHome ? 'inline-flex' : 'none';
  scanBtn.style.display = isHome ? 'inline-flex' : 'none';
  actionBtn.style.display = 'none';

  if (pageName === 'alarm-list') { actionBtn.style.display = 'inline-flex'; actionBtn.textContent = '📊'; actionBtn.onclick = () => navigateTo('alarm-statistics'); }
  if (pageName === 'report-list') { actionBtn.style.display = 'inline-flex'; actionBtn.textContent = '＋'; actionBtn.onclick = () => navigateTo('report-create'); }
}

function updateBottomTab(pageName) {
  const tabMap = {home:0,'alarm-list':1,'alarm-detail':1,'alarm-process':1,'alarm-statistics':1,'equipment-list':2,'equipment-detail':2,'equipment-guard':2,'equipment-diagnosis':2,'report-list':2,'report-detail':2,'report-create':2,'smart-hardware':3,'battery-management':3,'sensor-realtime':3,'sensor-config':3,'battery-alarm':3,'param-config':3,'cfg-define-add':3,'cc-config-add':3,knowledge:3,profile:4,'edit-profile':4,organization:4,permission:4};
  document.querySelectorAll('.tab-item').forEach((t,i) => t.classList.toggle('active', i === tabMap[pageName]));
}

// ============= LOGIN =============
function switchLoginMode() {
  const pwd = document.getElementById('loginFormPwd');
  const sms = document.getElementById('loginFormSms');
  if (pwd && sms) {
    if (pwd.style.display === 'none') { pwd.style.display = 'block'; sms.style.display = 'none'; }
    else { pwd.style.display = 'none'; sms.style.display = 'block'; }
  }
}

function smsCountdownFn(btn) {
  if (btn.dataset.counting) return;
  let sec = 60;
  const orig = btn.textContent;
  btn.dataset.counting = '1';
  btn.disabled = true;
  showToast('验证码已发送');
  const timer = setInterval(() => {
    sec--;
    btn.textContent = sec + 's后重试';
    if (sec <= 0) { clearInterval(timer); btn.textContent = orig; btn.disabled = false; delete btn.dataset.counting; }
  }, 1000);
}

function doLogin() {
  showToast('登录成功');
  loggedIn = true;
  pageStack = [];
  showPage('home');
}

function doLogout() {
  showConfirm('确认退出登录？', () => {
    loggedIn = false;
    pageStack = [];
    showPage('login');
    document.querySelectorAll('.tab-item').forEach(t => t.classList.remove('active'));
    showToast('已退出登录');
  });
}

// ============= TOAST =============
function showToast(msg) {
  const old = document.querySelector('.toast');
  if (old) old.remove();
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2000);
}

// ============= MODAL =============
function showConfirm(msg, cb) {
  document.getElementById('modalMessage').textContent = msg;
  document.getElementById('modalOverlay').style.display = 'flex';
  modalCallback = cb;
}
function closeModal() { document.getElementById('modalOverlay').style.display = 'none'; modalCallback = null; }
function confirmModal() { if (modalCallback) modalCallback(); closeModal(); }

// ============= FILTERS =============
function setFilter(el) {
  el.parentElement.querySelectorAll('.filter-tab,.guard-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
}

// ============= OPTION SELECT =============
function selOpt(el, group) {
  if (group === 'cause' || group === 'result') {
    el.parentElement.querySelectorAll('.process-option').forEach(o => o.classList.remove('selected'));
  }
  el.classList.toggle('selected');
}

// ============= COLLECTOR DEF OPTIONS =============
function selSingleOpt(el, groupId) {
  var container = document.getElementById(groupId);
  if (container) {
    container.querySelectorAll('.process-option').forEach(function(o) { o.classList.remove('selected'); });
    el.classList.add('selected');
  }
}

function selMultiOpt(el) {
  el.classList.toggle('selected');
}

var editingCollectorId = null;

function editCollectorDef(id) {
  editingCollectorId = id;
  var titleEl = document.getElementById('cdFormTitle');
  if (titleEl) titleEl.textContent = '📡 编辑采集定义';
  showToast('编辑采集定义 #' + id);
}

function submitCollectorDef() {
  var name = document.getElementById('cdName') ? document.getElementById('cdName').value.trim() : '';
  var model = document.getElementById('cdModel') ? document.getElementById('cdModel').value : '';
  var vendor = document.getElementById('cdVendor') ? document.getElementById('cdVendor').value : '';
  var upComm = document.getElementById('cdUpComm') ? document.getElementById('cdUpComm').value : '';
  var downComm = document.getElementById('cdDownComm') ? document.getElementById('cdDownComm').value : '';
  var protocol = document.getElementById('cdProtocol') ? document.getElementById('cdProtocol').value : '';
  var device = document.getElementById('cdDevice') ? document.getElementById('cdDevice').value : '';

  if (!name) { showToast('请输入采集定义名称'); return; }
  if (!model) { showToast('请选择采集器型号'); return; }

  var typeEl = document.getElementById('cdType');
  var selectedType = typeEl ? typeEl.querySelector('.process-option.selected') : null;
  if (!selectedType) { showToast('请选择类型'); return; }
  if (!vendor) { showToast('请选择厂商'); return; }
  if (!upComm) { showToast('请选择上行通讯方式'); return; }
  if (!downComm) { showToast('请选择下行通讯方式'); return; }
  if (!protocol) { showToast('请选择通讯协议'); return; }

  // Collect axis
  var axisEl = document.getElementById('cdAxis');
  var selectedAxis = axisEl ? axisEl.querySelector('.process-option.selected') : null;

  // Collect vib type
  var vibEl = document.getElementById('cdVibType');
  var selectedVib = vibEl ? vibEl.querySelector('.process-option.selected') : null;

  // Collect features (multi-select)
  var featEl = document.getElementById('cdFeatures');
  var selectedFeats = featEl ? Array.from(featEl.querySelectorAll('.process-option.selected')).map(function(f) { return f.textContent; }) : [];

  var msg = editingCollectorId ? '采集定义更新成功' : '采集定义保存成功';
  showConfirm(msg, function() {
    showToast(msg);
    editingCollectorId = null;
    setTimeout(function() { goBack(); }, 600);
  });
}

// ============= CC CONFIG ADD/EDIT =============
var editingCCCode = null;

function editCCConfig(code, model) {
  editingCCCode = code;
  var titleEl = document.getElementById('ccFormTitle');
  if (titleEl) titleEl.textContent = '📡 编辑采集器配置';
  // Pre-fill will happen after DOM renders
}

function updateToggleText(cb) {
  var textEl = document.getElementById('cccMonitorText');
  if (textEl) textEl.textContent = cb.checked ? '开' : '关';
}

function showCollectorDefDetail() {
  var def = document.getElementById('cccDefine');
  var defName = def ? def.value : '';
  if (!defName) { showToast('请先选择采集定义'); return; }
  showToast('采集定义详情：' + defName + '\\n型号: DXS200\\n下行: RS485\\n上行: 4G/NB-IoT\\n协议: Modbus RTU');
}

function submitCCConfig() {
  var model = document.getElementById('cccModel') ? document.getElementById('cccModel').value : '';
  var code = document.getElementById('cccCode') ? document.getElementById('cccCode').value.trim() : '';
  var monitor = document.getElementById('cccMonitor') ? document.getElementById('cccMonitor').checked : false;
  var waveInterval = document.getElementById('cccWaveInterval') ? document.getElementById('cccWaveInterval').value.trim() : '';
  var longWaveInterval = document.getElementById('cccLongWaveInterval') ? document.getElementById('cccLongWaveInterval').value.trim() : '';
  var sampleInterval = document.getElementById('cccSampleInterval') ? document.getElementById('cccSampleInterval').value.trim() : '';
  var define = document.getElementById('cccDefine') ? document.getElementById('cccDefine').value : '';

  if (!model) { showToast('请选择数采器型号'); return; }
  if (!code) { showToast('请输入数采器编码'); return; }
  if (!waveInterval) { showToast('请输入波形间隔'); return; }
  if (!longWaveInterval) { showToast('请输入长波形间隔'); return; }
  if (!sampleInterval) { showToast('请输入采样值间隔'); return; }
  if (!define) { showToast('请选择采集定义'); return; }

  var msg = editingCCCode ? '采集器配置更新成功' : '采集器配置保存成功';
  showConfirm(msg, function() {
    showToast(msg);
    editingCCCode = null;
    setTimeout(function() { goBack(); }, 600);
  });
}

// ============= SUBMIT =============
function submitProcess() {
  showConfirm('确认提交处理结果？', () => {
    showToast('处理成功！');
    setTimeout(() => { pageStack = []; showPage('alarm-list'); }, 600);
  });
}

// ============= DIAG TABS =============
function switchDiagTab(el, tabId) {
  el.parentElement.querySelectorAll('.diag-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  document.querySelectorAll('.diag-content').forEach(d => d.classList.remove('active'));
  const target = document.getElementById(tabId);
  if (target) {
    target.classList.add('active');
    if (tabId === 'diag-spectrum') drawSpectrumBars();
    if (tabId === 'diag-trend') drawTrendChart('ctxTrend');
    if (tabId === 'diag-waterfall') drawWaterfall('ctxWaterfall');
    if (tabId === 'diag-compare') drawCompareChart('ctxCompare');
  }
}

// ============= GUARD/HW TABS =============
function switchGuardTab(el, targetId) {
  el.parentElement.querySelectorAll('.guard-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  if (targetId) {
    ['guard-basic','guard-reports','hw-ctrl','hw-bat','hw-fw','cfg-define','cfg-setting'].forEach(id => {
      const d = document.getElementById(id);
      if (d) d.style.display = id === targetId ? 'block' : 'none';
    });
  }
}

// ============= PARAM CONFIG TAB =============
function setDefaultParamTab(tab) {
  paramConfigDefaultTab = tab;
}

function applyParamConfigTab() {
  const targetTab = paramConfigDefaultTab === 'cfg-setting' ? 'cfg-setting-tab' : 'cfg-define-tab';
  const tabEl = document.getElementById(targetTab);
  if (tabEl) switchGuardTab(tabEl, paramConfigDefaultTab);
}

// ============= TREE =============
function toggleNode(el) {
  const icon = el.querySelector('.tn-icon');
  const children = el.nextElementSibling;
  if (children && children.classList.contains('tree-children')) {
    children.classList.toggle('show');
    icon.classList.toggle('expanded');
  }
}

// ============= AI DIAGNOSIS =============
function runAi() {
  showToast('AI诊断中...');
  setTimeout(() => {
    const r = document.getElementById('aiResult');
    if (r) { r.style.display = 'block'; r.scrollIntoView({behavior:'smooth'}); }
  }, 1500);
}

// ============= CHART DRAWING =============

function drawSpectrumBars() {
  const c = document.getElementById('spectrumBars');
  if (!c) return;
  const bars = 50;
  let html = '';
  for (let i = 0; i < bars; i++) {
    let h;
    if (i === 10) h = 130;
    else if (i === 20 || i === 21) h = 45 + Math.random() * 25;
    else if (i === 30) h = 30;
    else if (i === 40) h = 18;
    else h = Math.random() * 15 + 2;
    const highlight = (i === 10 || i === 20 || i === 21);
    html += `<div class="spectrum-bar${highlight?' highlight':''}" style="height:${h}px;animation-delay:${i*0.01}s"></div>`;
  }
  c.innerHTML = html;
}

function drawWaveform(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0,0,W,H);
  ctx.beginPath();
  ctx.strokeStyle = '#1890FF';
  ctx.lineWidth = 1.5;
  for (let x = 0; x < W; x++) {
    const y = H/2 + Math.sin(x*0.05)*25 + Math.sin(x*0.12)*12 + Math.sin(x*0.25)*6 + Math.random()*3;
    x === 0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);
  }
  ctx.stroke();
  // threshold line
  ctx.beginPath(); ctx.strokeStyle = '#F5222D'; ctx.lineWidth = 1; ctx.setLineDash([4,4]);
  ctx.moveTo(0,H/2+30); ctx.lineTo(W,H/2+30); ctx.stroke();
  ctx.setLineDash([]);
}

function drawSpectrumChart(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0,0,W,H);
  const w = 6, gap = 0.5;
  for (let i = 0; i < W/(w+gap); i++) {
    let h;
    if (i === 10) h = H - 20;
    else if (i === 20 || i === 21) h = H * 0.35;
    else if (i === 30) h = H * 0.22;
    else h = Math.random() * H * 0.1;
    const isPeak = (i === 10 || i === 20);
    ctx.fillStyle = isPeak ? '#F5222D' : '#1890FF';
    ctx.fillRect(i*(w+gap), H-h-10, w, h);
  }
}

function drawTrendChart(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0,0,W,H);
  const points = [];
  for (let i = 0; i < 30; i++) {
    points.push({x: i*(W/29), y: H*0.3 + Math.sin(i*0.4)*H*0.1 + (i>20?(i-20)*(H*0.025):0) + Math.random()*H*0.05});
  }
  ctx.beginPath(); ctx.strokeStyle = '#F5222D'; ctx.lineWidth = 2;
  points.forEach((p,i) => i===0 ? ctx.moveTo(p.x,p.y) : ctx.lineTo(p.x,p.y));
  ctx.stroke();
  // threshold line
  ctx.beginPath(); ctx.strokeStyle = '#F5222D'; ctx.lineWidth = 1; ctx.setLineDash([4,4]);
  ctx.moveTo(0,H*0.6); ctx.lineTo(W,H*0.6); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#F5222D'; ctx.font = '9px sans-serif'; ctx.fillText('红色阈值 10.0', W-70, H*0.6-4);
}

function drawWaterfall(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0,0,W,H);
  for (let row = 0; row < 20; row++) {
    const y = row * (H/22) + 10;
    for (let col = 0; col < W; col += 3) {
      const v = Math.sin(col*0.02+row*0.15) * 0.5 + 0.5 + Math.random()*0.2;
      const r = Math.floor(v*255); const g = Math.floor((1-v)*200); const b = Math.floor(v*200);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(col, y, 3, H/22-1);
    }
  }
}

function drawCompareChart(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0,0,W,H);
  [{c:'#F5222D',o:0.1,f:1.5},{c:'#1890FF',o:0.3,f:1},{c:'#52C41A',o:0.5,f:2}].forEach(s => {
    ctx.beginPath(); ctx.strokeStyle = s.c; ctx.lineWidth = 1.8;
    for (let x = 0; x < W; x++) {
      const y = H*0.5 + Math.sin(x*s.f*0.02+s.o)*H*0.15 + Math.cos(x*0.03)*H*0.08;
      x === 0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);
    }
    ctx.stroke();
  });
}

function drawAlarmTrendChart(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0,0,W,H);
  const data = [8,10,7,12,15,9,14,18,13,11,16,20,17,22,19,14,18,23,21,25,19,22,28,24,21,26,30,27,24,29];
  ctx.beginPath(); ctx.strokeStyle = '#F5222D'; ctx.lineWidth = 2;
  ctx.fillStyle = 'rgba(245,34,45,0.08)';
  const pts = [];
  data.forEach((v,i) => {
    const x = i*(W/(data.length-1)), y = H - (v/35)*H - 10;
    pts.push({x,y});
    i === 0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);
  });
  ctx.stroke();
  ctx.beginPath(); pts.forEach((p,i) => i===0 ? ctx.moveTo(p.x,p.y) : ctx.lineTo(p.x,p.y));
  ctx.lineTo(pts[pts.length-1].x, H); ctx.lineTo(pts[0].x, H); ctx.closePath(); ctx.fill();
}

function drawPieChart(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const cx = 120, cy = 75, r = 55;
  const data = [{p:0.15,c:'#F5222D',l:'红色 15%'},{p:0.30,c:'#FA8C16',l:'橙色 30%'},{p:0.35,c:'#FADB14',l:'黄色 35%'},{p:0.20,c:'#52C41A',l:'正常 20%'}];
  let start = -Math.PI/2;
  data.forEach(d => {
    const angle = d.p * Math.PI * 2;
    ctx.beginPath(); ctx.fillStyle = d.c;
    ctx.moveTo(cx,cy); ctx.arc(cx,cy,r,start,start+angle); ctx.closePath(); ctx.fill();
    start += angle;
  });
  // Legend
  data.forEach((d,i) => {
    ctx.fillStyle = d.c; ctx.fillRect(200, 20+i*22, 10, 10);
    ctx.fillStyle = '#333'; ctx.font = '10px sans-serif'; ctx.fillText(d.l, 215, 29+i*22);
  });
}

function switchHomeTrend(el, period) {
  el.parentElement.querySelectorAll('span').forEach(s => s.classList.remove('active'));
  el.classList.add('active');
  drawHomeAlarmTrend(period);
}

function drawHomeAlarmTrend(period) {
  const canvas = document.getElementById('ctxHomeAlarmTrend');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  let data, labels;
  if (period === 'quarter') {
    data = [18, 25, 22, 30, 28, 35, 32, 29, 33, 38, 31, 36];
    labels = ['1周', '4周', '8周', '12周'];
  } else if (period === 'year') {
    data = [132, 145, 138, 162, 175, 158, 183, 196, 188, 205, 199, 218];
    labels = ['1月', '3月', '5月', '7月', '9月', '11月'];
  } else {
    data = [4, 7, 1, 2, 6, 11, 5, 9, 3, 2, 8, 12, 9, 7, 5, 6, 2, 10, 1, 7, 4, 6, 3, 9, 5, 1, 7, 10, 6, 4];
    labels = ['1日', '5日', '10日', '15日', '20日', '25日', '30日'];
  }
  const max = period === 'month' ? 14 : Math.max(...data) * 1.1;
  const left = 30, right = W - 10, bottom = H - 20, top = 20;
  const chartW = right - left, chartH = bottom - top;
  // grid
  ctx.strokeStyle = '#f0f0f0'; ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = bottom - i * (chartH / 4);
    ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(right, y); ctx.stroke();
  }
  const pts = data.map((v, i) => ({ x: left + i * (chartW / (data.length - 1)), y: bottom - (v / max) * chartH }));
  // fill
  ctx.beginPath(); pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  ctx.lineTo(pts[pts.length - 1].x, bottom); ctx.lineTo(pts[0].x, bottom); ctx.closePath();
  ctx.fillStyle = 'rgba(24,144,255,0.08)'; ctx.fill();
  // line
  ctx.beginPath(); ctx.strokeStyle = '#1890FF'; ctx.lineWidth = 2;
  pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  ctx.stroke();
  // points
  pts.forEach(p => { ctx.beginPath(); ctx.fillStyle = '#1890FF'; ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill(); });
  // y labels
  ctx.fillStyle = '#999'; ctx.font = '9px sans-serif'; ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) { const v = Math.round((max / 4) * i); ctx.fillText(v, left - 5, bottom - i * (chartH / 4) + 3); }
  // x labels
  ctx.textAlign = 'center';
  labels.forEach((l, i) => { const x = left + (i / (labels.length - 1)) * chartW; ctx.fillText(l, x, H - 5); });
}

function drawHomeFaultDonut() {
  const canvas = document.getElementById('ctxHomeFaultDonut');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height, cx = W / 2, cy = H / 2, r = 58, inner = 40;
  const data = [
    { v: 35, c: '#F5222D', l: '轴承故障' },
    { v: 22, c: '#FA8C16', l: '不对中' },
    { v: 18, c: '#1890FF', l: '不平衡' },
    { v: 12, c: '#722ED1', l: '松动' },
    { v: 5, c: '#999999', l: '其他' }
  ];
  const total = data.reduce((a, b) => a + b.v, 0);
  let start = -Math.PI / 2;
  data.forEach(d => {
    const angle = (d.v / total) * Math.PI * 2;
    ctx.beginPath(); ctx.fillStyle = d.c;
    ctx.arc(cx, cy, r, start, start + angle);
    ctx.arc(cx, cy, inner, start + angle, start, true);
    ctx.closePath(); ctx.fill();
    start += angle;
  });
  const legend = document.getElementById('homeFaultLegend');
  if (legend) legend.innerHTML = data.map(d => `<div class="dl-item"><span class="dl-color" style="background:${d.c}"></span><span class="dl-text">${d.l}</span><span class="dl-count">${d.v}次(${d.v}%)</span></div>`).join('');
}

function drawBatteryTrend(canvasId) {
  drawTrendChart(canvasId || 'ctxBatteryTrend');
}

function filterSensors(sel) {
  const v = sel.value;
  document.querySelectorAll('.sensor-card').forEach(c => {
    c.style.display = v === 'all' || c.dataset.status === v ? 'block' : 'none';
  });
}

function showSensorRealtime(code) {
  navigateTo('sensor-realtime');
}

function showSensorConfig(code) {
  currentSensorCode = code;
  navigateTo('sensor-config');
}

// ============= SENSOR REALTIME CHARTS =============
function querySensorData() {
  showToast('数据查询中...');
  setTimeout(() => drawAllSensorCharts(), 600);
}

function drawAllSensorCharts() {
  drawSensorLine('rtBattVoltage', '#1890FF', 'V', 3.5, 3.7, 3.63, 0.02);
  drawSensorTimeoutChart('rtSampleTimeout');
  drawSensorLine('rtSampleDuration', '#52C41A', 'ms', 200, 500, 350, 40);
  drawSensorLine('rtBattPercent', '#F5222D', '%', 81, 86, 84, 1.2);
  drawSensorLine('rtBattTemp', '#FA8C16', '°C', 22, 38, 30, 3);
  drawSensorLine('rtLteSignal', '#722ED1', 'dBm', -95, -65, -78, 5);
  drawSensorLine('rtBattCurrent', '#13C2C2', 'mA', 5, 55, 30, 8);
  drawSensorCapacityChart('rtBattCapacity');
}

function drawSensorLine(canvasId, color, unit, yMin, yMax, baseline, amplitude) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const margin = {top: 8, bottom: 20, left: 36, right: 8};
  const cw = W - margin.left - margin.right, ch = H - margin.top - margin.bottom;
  const pts = [];
  const count = 48;
  for (let i = 0; i < count; i++) {
    const v = baseline + Math.sin(i * 0.3) * amplitude + Math.sin(i * 0.7) * amplitude * 0.5 + (Math.random() - 0.5) * amplitude * 0.4;
    pts.push(v);
  }
  const vMin = Math.max(yMin, Math.min(...pts) - amplitude * 0.3);
  const vMax = Math.min(yMax, Math.max(...pts) + amplitude * 0.3);
  const scale = (v) => margin.top + ch - ((v - vMin) / (vMax - vMin)) * ch;

  // Grid
  ctx.strokeStyle = '#f0f0f0'; ctx.lineWidth = 0.5;
  for (let i = 0; i <= 2; i++) {
    const y = margin.top + (ch / 2) * i;
    ctx.beginPath(); ctx.moveTo(margin.left, y); ctx.lineTo(W - margin.right, y); ctx.stroke();
  }

  // Line
  ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = 1.8;
  pts.forEach((v, i) => {
    const x = margin.left + (i / (count - 1)) * cw;
    const y = scale(v);
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Fill
  ctx.beginPath();
  pts.forEach((v, i) => {
    const x = margin.left + (i / (count - 1)) * cw;
    i === 0 ? ctx.moveTo(x, margin.top + ch) : ctx.lineTo(x, scale(v));
  });
  ctx.lineTo(margin.left + cw, margin.top + ch);
  ctx.closePath();
  ctx.fillStyle = color.replace(')', ',0.06)').replace('rgb', 'rgba');
  if (color.startsWith('#')) {
    const r = parseInt(color.slice(1, 3), 16), g = parseInt(color.slice(3, 5), 16), b = parseInt(color.slice(5, 7), 16);
    ctx.fillStyle = `rgba(${r},${g},${b},0.06)`;
  }
  ctx.fill();

  // Axes labels
  ctx.fillStyle = '#999'; ctx.font = '9px sans-serif'; ctx.textAlign = 'right';
  for (let i = 0; i <= 2; i++) {
    const val = vMin + ((vMax - vMin) / 2) * i;
    ctx.fillText(val.toFixed(1) + ' ' + unit, margin.left - 3, scale(val) + 4);
  }
  ctx.textAlign = 'center';
  const timeLabels = ['00:00', '06:00', '12:00', '18:00', '24:00'];
  timeLabels.forEach((l, i) => {
    ctx.fillText(l, margin.left + (i / (timeLabels.length - 1)) * cw, H - 4);
  });
}

function drawSensorTimeoutChart(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const margin = {top: 8, bottom: 20, left: 36, right: 8};
  const cw = W - margin.left - margin.right, ch = H - margin.top - margin.bottom;
  const count = 48;
  const pts = [];
  for (let i = 0; i < count; i++) {
    pts.push(Math.random() < 0.08 ? 1 : 0);
  }

  ctx.strokeStyle = '#f0f0f0'; ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.moveTo(margin.left, margin.top + ch / 2); ctx.lineTo(W - margin.right, margin.top + ch / 2); ctx.stroke();

  pts.forEach((v, i) => {
    if (v === 1) {
      const x = margin.left + (i / (count - 1)) * cw - 1.5;
      ctx.fillStyle = '#F5222D';
      ctx.fillRect(x, margin.top + ch / 2 - 12, 3, 24);
    }
  });

  ctx.fillStyle = '#999'; ctx.font = '9px sans-serif'; ctx.textAlign = 'right';
  ctx.fillText('超时', margin.left - 3, margin.top + ch / 2 - 4);
  ctx.fillText('正常', margin.left - 3, margin.top + ch / 2 + 12);
  ctx.textAlign = 'center';
  const timeLabels = ['00:00', '06:00', '12:00', '18:00', '24:00'];
  timeLabels.forEach((l, i) => {
    ctx.fillText(l, margin.left + (i / (timeLabels.length - 1)) * cw, H - 4);
  });
}

function drawSensorCapacityChart(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const margin = {top: 8, bottom: 20, left: 50, right: 8};
  const cw = W - margin.left - margin.right, ch = H - margin.top - margin.bottom;
  const count = 48;
  const pts = [];
  for (let i = 0; i < count; i++) {
    pts.push(i * 2800 + Math.random() * 500);
  }

  const vMin = 0, vMax = Math.max(...pts) * 1.05;
  const scale = (v) => margin.top + ch - (v / vMax) * ch;

  ctx.strokeStyle = '#f0f0f0'; ctx.lineWidth = 0.5;
  [0, 1, 2].forEach(i => {
    const y = margin.top + (ch / 2) * i;
    ctx.beginPath(); ctx.moveTo(margin.left, y); ctx.lineTo(W - margin.right, y); ctx.stroke();
  });

  ctx.beginPath(); ctx.strokeStyle = '#CF1322'; ctx.lineWidth = 1.8;
  pts.forEach((v, i) => {
    const x = margin.left + (i / (count - 1)) * cw;
    i === 0 ? ctx.moveTo(x, scale(v)) : ctx.lineTo(x, scale(v));
  });
  ctx.stroke();

  ctx.beginPath();
  pts.forEach((v, i) => {
    const x = margin.left + (i / (count - 1)) * cw;
    i === 0 ? ctx.moveTo(x, margin.top + ch) : ctx.lineTo(x, scale(v));
  });
  ctx.lineTo(margin.left + cw, margin.top + ch);
  ctx.closePath();
  ctx.fillStyle = 'rgba(207,19,34,0.06)'; ctx.fill();

  ctx.fillStyle = '#999'; ctx.font = '9px sans-serif'; ctx.textAlign = 'right';
  [0, 1, 2].forEach(i => {
    const val = vMax * i / 2;
    ctx.fillText((val / 1000).toFixed(0) + 'k μAh', margin.left - 3, scale(val) + 4);
  });
  ctx.textAlign = 'center';
  ['00:00', '06:00', '12:00', '18:00', '24:00'].forEach((l, i) => {
    ctx.fillText(l, margin.left + (i / 4) * cw, H - 4);
  });
}

// ============= BATTERY ALARM HEALTH CHART =============
function drawBatteryHealthChart() {
  const canvas = document.getElementById('ctxBatteryHealth');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const margin = {top: 16, bottom: 24, left: 42, right: 10};
  const cw = W - margin.left - margin.right, ch = H - margin.top - margin.bottom;
  
  const months = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
  const criticalData = [27,25,24,23,22,21,19,18,16,14,12,10];
  const lowData = [55,53,50,48,45,43,40,38,35,33,30,26];
  const normalData = [18,22,26,29,33,36,41,44,49,53,58,64];
  
  // Y axis
  ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = 0.5;
  for (let i = 0; i <= 4; i++) {
    const y = margin.top + (ch / 4) * i;
    ctx.beginPath(); ctx.moveTo(margin.left, y); ctx.lineTo(W - margin.right, y); ctx.stroke();
  }
  
  // Scale labels
  ctx.fillStyle = '#999'; ctx.font = '9px sans-serif'; ctx.textAlign = 'right';
  [0,25,50,75,100].forEach((v, i) => {
    ctx.fillText(v + '%', margin.left - 4, margin.top + ch - (ch / 4) * i + 3);
  });
  
  // Draw stacked area
  const step = cw / (months.length - 1);
  const toY = (v) => margin.top + ch - (v / 100) * ch;
  
  function drawStackArea(dataArr, colors) {
    const [bottom, top] = dataArr;
    ctx.beginPath();
    months.forEach((_, i) => {
      const x = margin.left + step * i;
      const y = toY(top[i]);
      ctx.lineTo(x, y);
    });
    for (let i = months.length - 1; i >= 0; i--) {
      const x = margin.left + step * i;
      const y = toY(bottom[i]);
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = colors.fill;
    ctx.fill();
    
    // Line on top
    ctx.beginPath();
    months.forEach((_, i) => {
      const x = margin.left + step * i;
      const y = toY(top[i]);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = colors.stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  
  // Normal layer (top)
  const normalTop = normalData.map((_,i) => normalData[i] + lowData[i] + criticalData[i]);
  const normalBottom = normalData.map((_,i) => lowData[i] + criticalData[i]);
  drawStackArea([normalBottom, normalTop], {fill:'rgba(82,196,26,0.15)', stroke:'#52C41A'});
  
  // Low layer (middle)
  const lowTop = lowData.map((_,i) => lowData[i] + criticalData[i]);
  drawStackArea([criticalData, lowTop], {fill:'rgba(250,140,22,0.2)', stroke:'#FA8C16'});
  
  // Critical layer (bottom)
  const criticalTop = criticalData;
  drawStackArea([new Array(criticalTop.length).fill(0), criticalTop], {fill:'rgba(245,34,45,0.25)', stroke:'#F5222D'});
  
  // X axis labels
  ctx.fillStyle = '#999'; ctx.font = '9px sans-serif'; ctx.textAlign = 'center';
  months.forEach((l, i) => {
    if (i % 2 === 0) ctx.fillText(l, margin.left + step * i, H - 4);
  });
  
  // Legend
  const legendY = margin.top - 4;
  [
    {label:'严重告警', color:'#F5222D', x: margin.left},
    {label:'低电量告警', color:'#FA8C16', x: margin.left + 70},
    {label:'正常', color:'#52C41A', x: margin.left + 155},
  ].forEach(item => {
    ctx.fillStyle = item.color; ctx.fillRect(item.x, legendY - 6, 8, 8);
    ctx.fillStyle = '#666'; ctx.font = '9px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(item.label, item.x + 12, legendY + 1);
  });
}

// ============= INIT CHARTS ON LOAD =============
document.addEventListener('DOMContentLoaded', () => {
  // Initial charts will be drawn when their pages are shown
});

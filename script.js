const dishes = [
  { id: 1, name: '韩式拌饭', price: 24, category: '主食', available: true },
  { id: 2, name: '牛肉面', price: 22, category: '主食', available: true },
  { id: 3, name: '炒河粉', price: 20, category: '主食', available: true },
  { id: 4, name: '可乐', price: 6, category: '饮品', available: true, promptOnAdd: { options: ['常温', '加冰'] } },
  { id: 5, name: '奶茶', price: 10, category: '饮品', available: true },
  { id: 6, name: '柠檬水', price: 8, category: '饮品', available: true },
  { id: 7, name: '白开水', price: 0, category: '饮品', available: true, promptOnAdd: { options: ['常温', '温热'] } },
  { id: 101, name: '芒椰米蛋糕', price: 35, category: '甜品', available: true, subcategory: '蛋糕类' },
  { id: 102, name: '九层青提抹茶蛋糕', price: 35, category: '甜品', available: true, subcategory: '蛋糕类' },
  { id: 103, name: '水蜜桃蛋糕', price: 35, category: '甜品', available: true, subcategory: '蛋糕类' },
  { id: 104, name: '四拼水果提拉米苏', price: 35, category: '甜品', available: true, subcategory: '蛋糕类' },
  { id: 105, name: '黑巧磅蛋糕', price: 35, category: '甜品', available: true, subcategory: '蛋糕类' },
  { id: 111, name: '海盐柠檬卷', price: 18, category: '甜品', available: true, subcategory: '欧式面包类' },
  { id: 112, name: '提子奶酪法棍', price: 18, category: '甜品', available: true, subcategory: '欧式面包类' },
  { id: 113, name: '南瓜奶酪碱水', price: 16, category: '甜品', available: true, subcategory: '欧式面包类' },
  { id: 114, name: '肉桂卷', price: 18, category: '甜品', available: true, subcategory: '欧式面包类' },
  { id: 115, name: '海盐羊角', price: 8, category: '甜品', available: true, subcategory: '欧式面包类' },
  { id: 121, name: '蓝莓酸奶扁泡芙', price: 22, category: '甜品', available: true, subcategory: '酥皮面包' },
  { id: 122, name: '抹茶柚子压扁可颂', price: 18, category: '甜品', available: true, subcategory: '酥皮面包' },
  { id: 123, name: '原味可颂', price: 15, category: '甜品', available: true, subcategory: '酥皮面包' },
  { id: 131, name: '原味贝果', price: 8, category: '甜品', available: true, subcategory: '贝果' },
  { id: 132, name: '蓝莓乳酪贝果', price: 15, category: '甜品', available: true, subcategory: '贝果' },
  { id: 133, name: '苦抹碱水贝果', price: 18, category: '甜品', available: true, subcategory: '贝果' }
];

// 单独的服务列表（与菜品并列）
const services = [
  { id: 's1', name: '餐巾纸', price: 5 },
  { id: 's2', name: '热毛巾', price: 0 }
];

// 每个有子选项的菜品在界面上当前选中的选项
const selectedOptions = {};

const categories = ['主食', '饮品', '甜品'];
const coupons = [
  { name: '新人券', desc: '满100减10' },
  { name: '周末券', desc: '满80减8' }
];

// 当前选中的甜品子分类（若在甜品类别下）
let currentDessertSub = null;

let currentCategory = categories[0];
let order = [];
let addDishImageDataUrl = '';
let userName = '张三';
let memberBalance = 0;
let historyOrders = [];
let currentRechargeAmount = 0;
let pendingCheckout = false;
let currentMember = null;
let members = [];
let checkoutFlow = {
  mode: 'member',
  feedback: { type: '', message: '' },
  lastResult: null
};

let activeFeatureSection = '';

const entertainmentRoomPrices = {
  '标准包厢': 40,
  '豪华包厢': 80,
  'VIP包厢': 120
};

function getEntertainmentPrice() {
  const roomSelect = document.getElementById('ktvRoomSelect');
  const durationSelect = document.getElementById('entertainmentDurationSelect');
  const karaokeSwitch = document.getElementById('karaokeSwitch');
  if (!roomSelect || !durationSelect) return 0;

  const room = roomSelect.value || '标准包厢';
  const duration = parseInt(durationSelect.value, 10) || 1;
  const karaoke = karaokeSwitch ? karaokeSwitch.checked : false;
  const baseRoomPrice = entertainmentRoomPrices[room] || 40;
  const karaokeFee = karaoke ? 20 * duration : 0;
  return baseRoomPrice + karaokeFee;
}

function setActiveFeatureSection(section) {
  activeFeatureSection = section;

  document.querySelectorAll('.feature-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-section') === section);
  });

  const placeholder = document.getElementById('featurePlaceholder');
  if (placeholder) {
    placeholder.style.display = section ? 'none' : 'flex';
  }

  document.querySelectorAll('.feature-panel').forEach(panel => {
    const shouldShow = panel.id === `${section}Panel`;
    panel.classList.toggle('active', shouldShow);
    panel.style.display = shouldShow ? 'block' : 'none';
  });
}

function updateDestinationInput() {
  const deliveryRadios = document.querySelectorAll('input[name="deliveryMode"]');
  const destinationLabel = document.getElementById('destinationLabel');
  const tableInput = document.getElementById('tableInput');
  if (!destinationLabel || !tableInput) return;

  const selectedValue = Array.from(deliveryRadios).find(r => r.checked)?.value || '包厢';
  const isRoom = selectedValue === '包厢';

  destinationLabel.textContent = isRoom ? '包厢号码' : '桌号';
  tableInput.placeholder = isRoom ? '请输入包厢号码' : '请输入桌号';
  tableInput.setAttribute('aria-label', isRoom ? '包厢号码' : '桌号');
  tableInput.value = '';
}

function updateEntertainmentSelection() {
  const roomSelect = document.getElementById('ktvRoomSelect');
  const durationSelect = document.getElementById('entertainmentDurationSelect');
  const summaryText = document.getElementById('entertainmentSummary');
  const addBtn = document.getElementById('addEntertainmentDurationBtn');
  const karaokeSwitch = document.getElementById('karaokeSwitch');
  const tableInput = document.getElementById('tableInput');
  const deliveryRadios = document.querySelectorAll('input[name="deliveryMode"]');
  if (!roomSelect || !durationSelect || !summaryText) return;

  const room = roomSelect.value || '标准包厢';
  const duration = durationSelect.value || '1';
  const karaoke = karaokeSwitch ? karaokeSwitch.checked : false;
  const target = deliveryRadios.length
    ? Array.from(deliveryRadios).find(r => r.checked)?.value || '包厢'
    : '包厢';
  const roomNumber = tableInput ? tableInput.value.trim() : '';
  const canConfirm = order.length > 0;
  const entertainmentPrice = getEntertainmentPrice();

  if (addBtn) {
    addBtn.disabled = !canConfirm;
    addBtn.title = canConfirm ? '确认娱乐内容' : '请先点餐后再确认娱乐内容';
  }

  const karaokeLabel = karaoke ? '，唱歌' : '';
  const roomNumberLabel = target === '包厢' && roomNumber ? `，包厢号 ${roomNumber}` : '';
  const targetLabel = target === '包厢' ? '送到包厢' : '送到桌上';
  summaryText.textContent = canConfirm
    ? `当前选择：${room} · ${duration}小时${karaokeLabel}${roomNumberLabel}，${targetLabel}，预计费用 ￥${entertainmentPrice.toFixed(2)}`
    : `请先点餐后再确认娱乐内容（当前：${room} · ${duration}小时${karaokeLabel}${roomNumberLabel}）`;
}

function confirmEntertainmentSelection() {
  if (order.length === 0) {
    updateEntertainmentSelection();
    return;
  }

  const roomSelect = document.getElementById('ktvRoomSelect');
  const durationSelect = document.getElementById('entertainmentDurationSelect');
  const karaokeSwitch = document.getElementById('karaokeSwitch');
  const tableInput = document.getElementById('tableInput');
  const deliveryRadios = document.querySelectorAll('input[name="deliveryMode"]');
  if (!roomSelect || !durationSelect) return;

  const room = roomSelect.value || '标准包厢';
  const duration = durationSelect.value || '1';
  const karaoke = karaokeSwitch ? karaokeSwitch.checked : false;
  const target = deliveryRadios.length
    ? Array.from(deliveryRadios).find(r => r.checked)?.value || '包厢'
    : '包厢';
  const roomNumber = tableInput ? tableInput.value.trim() : '';
  const entertainmentPrice = getEntertainmentPrice();
  const karaokeLabel = karaoke ? '，唱歌' : '';
  const roomNumberLabel = target === '包厢' && roomNumber ? `，包厢号 ${roomNumber}` : '';
  const targetLabel = target === '包厢' ? '送到包厢' : '送到桌上';

  const entertainmentItem = {
    id: 'entertainment_kktv',
    name: `KTV包厢（${room}，${duration}小时${karaokeLabel}${roomNumberLabel}，${targetLabel}）`,
    price: entertainmentPrice,
    qty: 1,
    category: '娱乐'
  };

  const existingEntertainment = order.find(item => item.category === '娱乐');
  if (existingEntertainment) {
    existingEntertainment.name = entertainmentItem.name;
    existingEntertainment.price = entertainmentItem.price;
    existingEntertainment.qty = 1;
  } else {
    order.push(entertainmentItem);
  }

  renderOrder();
  updateEntertainmentSelection();
}

function showWelcomePage() {
  document.getElementById('welcomeScreen').style.display = 'flex';
  document.getElementById('appScreen').style.display = 'none';
  document.getElementById('reservationScreen').style.display = 'none';
  document.getElementById('memberRegisterScreen').style.display = 'none';
}

function showReservationPage() {
  document.getElementById('welcomeScreen').style.display = 'none';
  document.getElementById('appScreen').style.display = 'none';
  document.getElementById('reservationScreen').style.display = 'block';
  document.getElementById('memberRegisterScreen').style.display = 'none';
}

function showMemberRegisterPage() {
  document.getElementById('welcomeScreen').style.display = 'none';
  document.getElementById('appScreen').style.display = 'none';
  document.getElementById('reservationScreen').style.display = 'none';
  document.getElementById('memberRegisterScreen').style.display = 'block';
  document.getElementById('memberRegisterResult').textContent = '';
  setMemberRecharge(0);
}

function showApp() {
  document.getElementById('welcomeScreen').style.display = 'none';
  document.getElementById('appScreen').style.display = 'block';
  document.getElementById('reservationScreen').style.display = 'none';
  document.getElementById('memberRegisterScreen').style.display = 'none';
  renderDishes();
  renderManagerPanels();
  renderMemberPage();
  setActiveFeatureSection('');
  updateEntertainmentSelection();
}

function showManagementPage() {
  document.getElementById('managementModal').style.display = 'flex';
  renderManagerPanels();
}

function closeManagementPage() {
  document.getElementById('managementModal').style.display = 'none';
}

function showMyPage() {
  document.getElementById('myModal').style.display = 'flex';
  renderMemberPage();
}

function closeMyPage() {
  document.getElementById('myModal').style.display = 'none';
}

function filterDishes(category) {
  currentCategory = category;
  currentDessertSub = null;
  document.querySelectorAll('.category-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-category') === category);
  });
  renderDishes();
}

function renderCategoryBar() {
  const categoryBar = document.getElementById('categoryBar');
  if (!categoryBar) return;

  if (!categories.includes(currentCategory)) {
    currentCategory = categories[0];
  }

  categoryBar.innerHTML = '';

  categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'category-btn' + (cat === currentCategory ? ' active' : '');
    btn.setAttribute('data-category', cat);
    btn.textContent = cat;
    btn.onclick = () => filterDishes(cat);
    categoryBar.appendChild(btn);
  });
}

function renderServices() {
  const grid = document.getElementById('serviceGrid');
  if (!grid) return;
  grid.innerHTML = '';
  services.forEach(svc => {
    const card = document.createElement('div');
    card.className = 'dish-card';
    const existing = order.find(item => item.serviceId === svc.id);
    const qty = existing ? existing.qty : 0;
    card.innerHTML = `
      <div class="dish-name">${svc.name}</div>
      <div class="dish-price">￥${svc.price.toFixed(2)}</div>
      <div class="counter-row">
        <button class="counter-btn" onclick="event.stopPropagation(); changeServiceQty('${svc.id}', -1)">-</button>
        <span class="counter-value">${qty}</span>
        <button class="counter-btn" onclick="event.stopPropagation(); changeServiceQty('${svc.id}', 1)">+</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

function renderDessertSubBar(visibleDesserts) {
  const grid = document.getElementById('dishGrid');
  // 插入子分类栏到菜品网格上方
  const existingBar = document.getElementById('dessertSubBar');
  if (existingBar) existingBar.remove();
  const subcats = Array.from(new Set(visibleDesserts.map(d => d.subcategory))).filter(Boolean);
  if (subcats.length === 0) return;
  const bar = document.createElement('div');
  bar.id = 'dessertSubBar';
  bar.style.marginBottom = '8px';
  subcats.forEach(sc => {
    const label = sc.replace(/类$/, '');
    const btn = document.createElement('button');
    btn.textContent = label;
    btn.className = currentDessertSub === sc ? 'category-btn active' : 'category-btn';
    btn.onclick = () => { currentDessertSub = sc; renderDishes(); };
    bar.appendChild(btn);
  });
  grid.parentNode.insertBefore(bar, grid);
}

function renderManagerPanels() {
  const userNameInput = document.getElementById('userNameInput');
  if (userNameInput) {
    userNameInput.value = '';
  }

  const categoryList = document.getElementById('categoryList');
  if (categoryList) {
    categoryList.innerHTML = '';
    categories.forEach(cat => {
      const row = document.createElement('div');
      row.className = 'manager-row';
      row.innerHTML = `
        <span>${cat}</span>
        <button class="small-btn danger-btn" onclick="deleteCategory('${cat}')">删除</button>
      `;
      categoryList.appendChild(row);
    });
  }

  const dishManageList = document.getElementById('dishManageList');
  if (dishManageList) {
    dishManageList.innerHTML = '';
    dishes.forEach(dish => {
      const row = document.createElement('div');
      row.className = 'manager-row dish-manage-row';
      row.innerHTML = `
        <div class="manage-dish-info">
          <img class="manage-dish-thumb" src="${dish.image || 'https://via.placeholder.com/80x60?text=+'}" alt="${dish.name}" />
          <span>${dish.name}（${dish.category}）￥${dish.price.toFixed(2)}${dish.available ? '' : '（已下架）'}</span>
        </div>
        <div class="manage-dish-actions">
          <label class="upload-label small-btn-label">
            文件上传
            <input type="file" accept="image/*" onchange="uploadDishImage(${dish.id}, event)" />
          </label>
          <div class="image-url-group">
            <input id="dishImageUrlInput_${dish.id}" class="dish-url-input" placeholder="图片 URL" />
            <button class="small-btn" onclick="uploadDishImageUrl(${dish.id})">保存 URL</button>
          </div>
        </div>
        <button class="small-btn ${dish.available ? 'danger-btn' : ''}" onclick="toggleDishAvailability(${dish.id})">${dish.available ? '下架' : '上架'}</button>
        <button class="small-btn danger-btn" onclick="deleteDish(${dish.id})">删除</button>
      `;
      dishManageList.appendChild(row);
    });
  }
}

  // 动态填充新增菜品的分类选择框
  const dishCategorySelect = document.getElementById('dishCategorySelect');
  if (dishCategorySelect) {
    dishCategorySelect.innerHTML = categories.map(c => `<option value="${c}">${c}</option>`).join('');
  }

function renderMemberInfoPanel() {
  const panel = document.getElementById('memberInfoPanel');
  if (!panel) return;

  if (!members.length) {
    panel.innerHTML = `
      <h4>会员信息</h4>
      <div class="checkout-help-card">暂无注册会员，注册后将显示会员名称和余额。</div>
    `;
    return;
  }

  const memberRows = members.slice(0, 4).map(member => `
    <div class="member-info-item">
      <span>${member.name}（${member.phone}）</span>
      <strong>余额 ￥${member.balance.toFixed(2)}</strong>
    </div>
  `).join('');

  panel.innerHTML = `
    <h4>会员信息</h4>
    <div class="checkout-help-card">
      <div><strong>${currentMember ? currentMember.name : '暂无当前会员'}</strong></div>
      <div>余额：￥${currentMember ? currentMember.balance.toFixed(2) : '0.00'}</div>
      <div class="member-info-list">${memberRows}</div>
    </div>
  `;
}

function renderCheckoutPanel() {
  const panel = document.getElementById('checkoutPanel');
  if (!panel) return;

  document.querySelectorAll('.checkout-mode-btn').forEach(btn => {
    btn.classList.toggle('active', btn.textContent.includes(checkoutFlow.mode === 'member' ? '会员' : '非会员'));
  });

  if (checkoutFlow.lastResult && checkoutFlow.lastResult.type === 'success') {
    panel.innerHTML = `
      <div class="checkout-success-card">
        <div><strong>${checkoutFlow.lastResult.title}</strong></div>
        <div>会员：${checkoutFlow.lastResult.memberName}</div>
        <div>折后金额：￥${checkoutFlow.lastResult.total.toFixed(2)}</div>
        <div>结后余额：￥${checkoutFlow.lastResult.balance.toFixed(2)}</div>
      </div>
    `;
    return;
  }

  if (checkoutFlow.feedback.message) {
    panel.innerHTML += `
      <div class="checkout-feedback ${checkoutFlow.feedback.type}">${checkoutFlow.feedback.message}</div>
    `;
  }

  if (checkoutFlow.mode === 'member') {
    panel.innerHTML = `
      <div class="checkout-help-card">
        会员结账支持使用余额付款，主食类可享受 88 折优惠。
      </div>
      <div class="checkout-input-row">
        <input id="checkoutMemberPhoneInput" placeholder="请输入会员手机号" value="${currentMember ? currentMember.phone : ''}" />
        <button class="checkout-inline-btn" onclick="submitCheckout()">确认会员结账</button>
      </div>
      <div class="checkout-input-row">
        <button class="checkout-inline-btn" onclick="startCheckoutMode('guest')">切换为非会员</button>
      </div>
    `;
  } else {
    panel.innerHTML = `
      <div class="checkout-help-card">
        注册会员可享主食 88 折、充值赠送与余额支付，结账后可立即查看会员卡余额。
      </div>
      <div class="checkout-input-row">
        <button class="checkout-inline-btn" onclick="showMemberRegisterPage(); pendingCheckout = false;">前往注册会员</button>
        <button class="checkout-inline-btn" onclick="submitGuestCheckout()">继续非会员结账</button>
      </div>
    `;
  }

  if (checkoutFlow.feedback.message) {
    panel.innerHTML += `
      <div class="checkout-feedback ${checkoutFlow.feedback.type}">${checkoutFlow.feedback.message}</div>
    `;
  }
}

function renderMemberPage() {
  const memberStatusText = document.getElementById('memberStatusText');
  if (memberStatusText) {
    memberStatusText.textContent = currentMember ? '已注册' : '未注册';
  }

  const memberNameText = document.getElementById('memberNameText');
  if (memberNameText) {
    memberNameText.textContent = currentMember ? currentMember.name : '未注册';
  }

  const memberPointsText = document.getElementById('memberPointsText');
  if (memberPointsText) {
    memberPointsText.textContent = currentMember ? memberBalance.toFixed(2) : '0.00';
  }

  renderMemberInfoPanel();

  const couponList = document.getElementById('couponList');
  if (couponList) {
    couponList.innerHTML = '';
    coupons.forEach(coupon => {
      const item = document.createElement('div');
      item.className = 'coupon-item';
      item.innerHTML = `<strong>${coupon.name}</strong><span>${coupon.desc}</span>`;
      couponList.appendChild(item);
    });
  }

  const historyOrderList = document.getElementById('historyOrderList');
  if (historyOrderList) {
    historyOrderList.innerHTML = '';
    if (historyOrders.length === 0) {
      historyOrderList.innerHTML = '<p class="empty-state">暂无历史订单</p>';
      return;
    }

    historyOrders.slice(0, 6).forEach(entry => {
      const item = document.createElement('div');
      item.className = 'history-item';
      item.innerHTML = `
        <div class="history-main">
          <strong>桌号 ${entry.table}</strong>
          <span>${entry.time}</span>
        </div>
        <div class="history-meta">${entry.items.map(i => `${i.name}×${i.qty}`).join('，')}</div>
        <div class="history-total">￥${entry.total.toFixed(2)}</div>
      `;
      historyOrderList.appendChild(item);
    });
  }
}

function addCategory() {
  const input = document.getElementById('categoryInput').value.trim();
  if (!input) {
    alert('请输入分类名');
    return;
  }
  if (categories.includes(input)) {
    alert('分类已存在');
    return;
  }
  categories.push(input);
  document.getElementById('categoryInput').value = '';
  renderManagerPanels();
  renderDishes();
  alert('分类添加成功');
}

function deleteCategory(name) {
  if (name === '主食' || name === '饮品') {
    alert('默认分类不能删除');
    return;
  }
  const idx = categories.indexOf(name);
  if (idx >= 0) {
    categories.splice(idx, 1);
    dishes.forEach(dish => {
      if (dish.category === name) {
        dish.category = '主食';
      }
    });
    renderManagerPanels();
    renderDishes();
    alert('分类删除成功');
  }
}

function handleAddDishImage(event) {
  const file = event.target.files[0];
  const nameSpan = document.getElementById('dishImageName');
  if (!file) {
    addDishImageDataUrl = '';
    if (nameSpan) nameSpan.textContent = '未选择图片';
    return;
  }
  const reader = new FileReader();
  reader.onload = function(e) {
    addDishImageDataUrl = e.target.result;
    if (nameSpan) nameSpan.textContent = file.name;
  };
  reader.readAsDataURL(file);
}

function uploadDishImage(dishId, event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    const dish = dishes.find(item => item.id === dishId);
    if (dish) {
      dish.image = e.target.result;
      renderManagerPanels();
      renderDishes();
    }
  };
  reader.readAsDataURL(file);
}

function uploadDishImageUrl(dishId) {
  const urlInput = document.getElementById(`dishImageUrlInput_${dishId}`);
  if (!urlInput) return;
  const url = urlInput.value.trim();
  if (!url) {
    alert('请输入图片 URL');
    return;
  }
  const dish = dishes.find(item => item.id === dishId);
  if (dish) {
    dish.image = url;
    renderManagerPanels();
    renderDishes();
    alert('图片 URL 保存成功');
  }
}

function addDish() {
  const name = document.getElementById('dishNameInput').value.trim();
  const price = parseFloat(document.getElementById('dishPriceInput').value);
  const category = document.getElementById('dishCategorySelect').value;
  const url = document.getElementById('dishImageUrlInput').value.trim();
  if (!name || isNaN(price)) {
    alert('请输入完整菜品信息');
    return;
  }
  let image = addDishImageDataUrl;
  if (!image && url) {
    image = url;
  }
  dishes.push({ id: Date.now(), name, price, category, available: true, image });
  document.getElementById('dishNameInput').value = '';
  document.getElementById('dishPriceInput').value = '';
  const imageInput = document.getElementById('dishImageInput');
  if (imageInput) imageInput.value = '';
  const nameSpan = document.getElementById('dishImageName');
  if (nameSpan) nameSpan.textContent = '未选择图片';
  const urlInput = document.getElementById('dishImageUrlInput');
  if (urlInput) urlInput.value = '';
  addDishImageDataUrl = '';
  renderManagerPanels();
  renderDishes();
  alert('菜品新增成功');
}

function toggleDishAvailability(id) {
  const dish = dishes.find(item => item.id === id);
  if (!dish) return;
  dish.available = !dish.available;
  renderManagerPanels();
  renderDishes();
  alert(dish.available ? '菜品已上架' : '菜品已下架');
}

function deleteDish(id) {
  const index = dishes.findIndex(item => item.id === id);
  if (index >= 0) {
    dishes.splice(index, 1);
    // 从订单中移除该菜品的所有条目（包括不同选项）
    order = order.filter(item => item.dishId !== id && item.id !== id);
    renderManagerPanels();
    renderDishes();
    renderOrder();
    alert('菜品删除成功');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const roomSelect = document.getElementById('ktvRoomSelect');
  const durationSelect = document.getElementById('entertainmentDurationSelect');
  const karaokeSwitch = document.getElementById('karaokeSwitch');
  const deliveryRadios = document.querySelectorAll('input[name="deliveryMode"]');
  const tableInput = document.getElementById('tableInput');
  document.querySelectorAll('.feature-btn').forEach(btn => {
    btn.addEventListener('click', () => setActiveFeatureSection(btn.getAttribute('data-section')));
  });
  if (roomSelect) {
    roomSelect.addEventListener('change', updateEntertainmentSelection);
  }
  if (durationSelect) {
    durationSelect.addEventListener('change', updateEntertainmentSelection);
  }
  if (karaokeSwitch) {
    karaokeSwitch.addEventListener('change', updateEntertainmentSelection);
  }
  deliveryRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      updateDestinationInput();
      updateEntertainmentSelection();
    });
  });
  if (tableInput) {
    tableInput.addEventListener('input', updateEntertainmentSelection);
  }
  updateDestinationInput();
  setActiveFeatureSection('');
  updateEntertainmentSelection();
});

function renderDishes() {
  renderCategoryBar();
  renderServices();

  const grid = document.getElementById('dishGrid');
  const visible = !currentCategory || currentCategory === '全部'
    ? dishes
    : dishes.filter(d => d.category === currentCategory);

  grid.innerHTML = '';

  if (currentCategory === '甜品') {
    const visibleDesserts = visible;
    renderDessertSubBar(visibleDesserts);

    if (!currentDessertSub) {
      const tip = document.createElement('div');
      tip.className = 'empty-state';
      tip.textContent = '请选择甜品小类';
      grid.appendChild(tip);
      return;
    }

    var visibleToRender = visibleDesserts.filter(d => d.subcategory === currentDessertSub);
  } else {
    const existingBar = document.getElementById('dessertSubBar');
    if (existingBar) existingBar.remove();
    var visibleToRender = visible;
  }

  visibleToRender.forEach(dish => {
    const card = document.createElement('div');
    card.className = `dish-card${dish.available ? '' : ' sold-out'}`;

    const currentOption = dish.promptOnAdd
      ? (selectedOptions[dish.id] || dish.promptOnAdd.options[0])
      : (dish.choices ? (selectedOptions[dish.id] || dish.choices[0]) : null);

    const matchingItems = order.filter(item => item.dishId === dish.id);
    const qty = matchingItems.reduce((sum, item) => sum + item.qty, 0);

    let optionHtml = '';
    if (dish.promptOnAdd) {
      optionHtml = `
        <div class="option-row">
          ${dish.promptOnAdd.options.map(opt => `
            <button class="option-btn ${opt === currentOption ? 'active' : ''}" onclick="event.stopPropagation(); selectDishOption(${dish.id}, '${opt}');">${opt}</button>
          `).join('')}
        </div>
      `;
    } else if (dish.choices) {
      optionHtml = `<select class="dish-choice" onchange="(function(e){ selectedOptions[${dish.id}] = e.target.value; renderDishes(); renderOrder(); })(event)">` +
        dish.choices.map(c => `<option value="${c}" ${c === currentOption ? 'selected' : ''}>${c}</option>`).join('') +
        `</select>`;
    }

    card.innerHTML = `
      <div class="dish-media">
        <img src="${dish.image || 'https://via.placeholder.com/320x220?text=%E6%9C%AA%E5%85%A5%E5%8F%A3%E5%9B%BE%E7%89%87'}" alt="${dish.name}" />
      </div>
      <div class="dish-name">${dish.name}${currentOption ? '（' + currentOption + '）' : ''}</div>
      <div class="dish-price">￥${dish.price.toFixed(2)}</div>
      <span class="dish-tag">${dish.category}</span>
      ${dish.available ? optionHtml : '<div class="soldout-badge">已售罄</div>'}
      <div class="counter-row">
        <button class="counter-btn" onclick="event.stopPropagation(); changeQty(${dish.id}, -1)" ${dish.available ? '' : 'disabled'}>-</button>
        <span class="counter-value">${qty}</span>
        <button class="counter-btn" onclick="event.stopPropagation(); changeQty(${dish.id}, 1)" ${dish.available ? '' : 'disabled'}>+</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

function changeServiceQty(serviceId, delta) {
  const svc = services.find(s => s.id === serviceId);
  if (!svc) return;
  const existing = order.find(item => item.serviceId === serviceId);
  if (existing) {
    existing.qty += delta;
    if (existing.qty <= 0) {
      order = order.filter(item => item.serviceId !== serviceId);
    }
  } else if (delta > 0) {
    order.push({
      id: `svc_${serviceId}_${Date.now()}`,
      serviceId: serviceId,
      name: svc.name,
      price: svc.price,
      qty: 1,
      option: null,
      category: '服务'
    });
  }
  renderServices();
  renderDishes();
  renderOrder();
}
function selectDishOption(dishId, option) {
  selectedOptions[dishId] = option;
  renderDishes();
  renderOrder();
}

function changeQty(dishId, delta) {
  const dish = dishes.find(item => item.id === dishId);
  if (!dish) return;
  if (!dish.available) {
    alert('该菜品已售罄');
    return;
  }

  const currentOption = dish.promptOnAdd
    ? (selectedOptions[dishId] || dish.promptOnAdd.options[0])
    : (dish.choices ? (selectedOptions[dishId] || dish.choices[0]) : null);

  let existing;
  if (dish.promptOnAdd) {
    existing = order.find(item => item.dishId === dishId && item.option === currentOption);
  } else if (dish.choices) {
    existing = order.find(item => item.dishId === dishId && item.option === currentOption);
  } else {
    existing = order.find(item => item.dishId === dishId || item.id === dishId);
  }

  if (existing) {
    existing.qty += delta;
    if (existing.qty <= 0) {
      if (dish.promptOnAdd || dish.choices) {
        order = order.filter(item => !(item.dishId === dishId && item.option === existing.option));
      } else {
        order = order.filter(item => !(item.dishId === dishId || item.id === dishId));
      }
    }
  } else if (delta > 0) {
    const option = currentOption;

    const newItem = {
      id: `${dishId}_${option || 'noopt'}_${Date.now()}`,
      dishId: dishId,
      name: dish.name,
      price: dish.price,
      qty: 1,
      option: option || null,
      category: dish.category
    };
    order.push(newItem);
  }

  renderDishes();
  renderOrder();
}

function setMemberRecharge(amount) {
  currentRechargeAmount = amount;
  document.querySelectorAll('.recharge-btn').forEach(btn => {
    btn.classList.toggle('active', Number(btn.textContent) === amount || btn.textContent.includes(`${amount}元`));
  });
}

function saveMembers() {
  try {
    localStorage.setItem('restaurant_members', JSON.stringify(members));
  } catch (err) {
    console.warn('保存会员信息失败', err);
  }
}

function loadMembers() {
  try {
    const saved = localStorage.getItem('restaurant_members');
    if (saved) {
      members = JSON.parse(saved);
      if (members.length > 0) {
        currentMember = members[members.length - 1];
        memberBalance = currentMember.balance || 0;
      }
    }
  } catch (err) {
    console.warn('读取会员信息失败', err);
  }
}

function startCheckoutMode(mode) {
  checkoutFlow.mode = mode;
  checkoutFlow.feedback = { type: '', message: '' };
  checkoutFlow.lastResult = null;
  renderCheckoutPanel();
}

function setCheckoutFeedback(type, message) {
  checkoutFlow.feedback = { type, message };
  renderCheckoutPanel();
}

function registerMember() {
  const name = document.getElementById('memberNameInput').value.trim();
  const gender = document.getElementById('memberGenderInput').value;
  const month = document.getElementById('memberBirthdayMonth').value.trim();
  const day = document.getElementById('memberBirthdayDay').value.trim();
  const phone = document.getElementById('memberPhoneInput').value.trim();
  const resultEl = document.getElementById('memberRegisterResult');

  if (!name || !month || !day || !phone) {
    alert('请完整填写会员信息');
    return;
  }

  const existing = members.find(member => member.phone === phone);
  if (existing) {
    alert('该手机号已注册会员，请直接在结账时输入手机号使用余额');
    return;
  }

  const bonus = currentRechargeAmount === 200 ? 20 : currentRechargeAmount === 300 ? 50 : currentRechargeAmount === 500 ? 150 : 0;
  const balance = currentRechargeAmount + bonus;
  if (currentRechargeAmount <= 0) {
    alert('请选择充值金额');
    return;
  }

  const member = {
    id: Date.now(),
    name,
    gender,
    birthday: `${month}/${day}`,
    phone,
    balance,
    createdAt: new Date().toLocaleString('zh-CN')
  };

  members.push(member);
  currentMember = member;
  memberBalance = member.balance;
  saveMembers();
  renderMemberPage();
  renderCheckoutPanel();

  resultEl.textContent = `注册成功，已充值 ${currentRechargeAmount} 元，赠送 ${bonus} 元，当前余额 ${member.balance.toFixed(2)} 元`;

  if (pendingCheckout) {
    pendingCheckout = false;
    showApp();
    setTimeout(() => {
      processMemberCheckout(member.phone);
    }, 0);
  }
}

function processMemberCheckout(phone) {
  const tableNum = document.getElementById('tableInput').value.trim();
  if (!tableNum) {
    setCheckoutFeedback('error', '请输入桌号后再完成结账');
    return;
  }

  const member = members.find(item => item.phone === phone);
  if (!member) {
    setCheckoutFeedback('error', '未找到该手机号会员，请先注册或确认手机号');
    return;
  }

  const total = calculateOrderTotal(true);
  if (member.balance < total) {
    setCheckoutFeedback('error', '会员余额不足，请先充值');
    return;
  }

  member.balance -= total;
  memberBalance = member.balance;
  currentMember = member;
  saveMembers();
  renderMemberPage();

  const orderPayload = {
    table: tableNum,
    items: order.map(item => ({ name: item.option ? `${item.name}（${item.option}）` : item.name, qty: item.qty, price: item.price, category: item.category })),
    total,
    memberPhone: phone,
    time: new Date().toLocaleString('zh-CN')
  };

  historyOrders.unshift(orderPayload);
  checkoutFlow.lastResult = {
    type: 'success',
    title: '会员结账成功',
    memberName: member.name,
    total,
    balance: member.balance
  };
  order = [];
  renderOrder();
  renderMemberPage();
  renderCheckoutPanel();
  document.getElementById('tableInput').value = '';
}

function calculateOrderTotal(useMemberDiscount = false) {
  return Number(order.reduce((sum, item) => {
    const base = item.price * item.qty;
    const discounted = useMemberDiscount && item.category === '主食';
    return sum + (discounted ? base * 0.88 : base);
  }, 0).toFixed(2));
}

function renderOrder() {
  const orderList = document.getElementById('orderList');
  updateEntertainmentSelection();
  if (order.length === 0) {
    orderList.innerHTML = '<p style="color:#888;">当前订单为空</p>';
    document.getElementById('totalBox').textContent = '合计：0.00 元';
    return;
  }

  let total = 0;
  orderList.innerHTML = '';
  order.forEach(item => {
    const subtotal = item.price * item.qty;
    total += subtotal;
    const row = document.createElement('div');
    row.className = 'order-item';
    const displayName = item.option ? `${item.name}（${item.option}）` : item.name;
    row.innerHTML = `
      <span>${displayName} × ${item.qty}</span>
      <strong>￥${subtotal.toFixed(2)}</strong>
    `;
    orderList.appendChild(row);
  });
  document.getElementById('totalBox').textContent = `合计：${total.toFixed(2)} 元`;
}

function submitGuestCheckout() {
  const tableNum = document.getElementById('tableInput').value.trim();
  if (!tableNum) {
    setCheckoutFeedback('error', '请输入桌号后再完成结账');
    return;
  }
  if (order.length === 0) {
    setCheckoutFeedback('error', '当前订单为空，请先点餐');
    return;
  }

  const total = calculateOrderTotal(false);
  const orderPayload = {
    table: tableNum,
    items: order.map(item => ({ name: item.option ? `${item.name}（${item.option}）` : item.name, qty: item.qty, price: item.price, category: item.category })),
    total,
    time: new Date().toLocaleString('zh-CN')
  };

  fetch('http://127.0.0.1:5000/save_order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderPayload)
  }).then(resp => {
    if (!resp.ok) throw new Error('保存失败');
    return resp.json();
  }).catch(err => {
    console.warn('无法保存到后端，已保存在本地历史：', err);
  });

  historyOrders.unshift(orderPayload);
  checkoutFlow.lastResult = {
    type: 'success',
    title: '非会员结账成功',
    memberName: '非会员顾客',
    total,
    balance: 0
  };
  order = [];
  renderOrder();
  renderMemberPage();
  renderCheckoutPanel();
  document.getElementById('tableInput').value = '';
}

function submitCheckout() {
  if (checkoutFlow.mode === 'member') {
    const phoneInput = document.getElementById('checkoutMemberPhoneInput');
    const phone = phoneInput ? phoneInput.value.trim() : '';
    if (phone) {
      processMemberCheckout(phone);
      return;
    }
    if (currentMember) {
      processMemberCheckout(currentMember.phone);
      return;
    }
    setCheckoutFeedback('error', '请输入会员手机号，或先注册会员');
    return;
  }

  submitGuestCheckout();
}

function checkout() {
  if (order.length === 0) {
    setCheckoutFeedback('error', '当前订单为空，请先点餐');
    return;
  }
  startCheckoutMode('member');
}

function submitReservation() {
  const party = parseInt(document.getElementById('resPartySize').value, 10);
  const time = document.getElementById('resTime').value;
  const spice = document.getElementById('resSpice').value;
  const onion = document.getElementById('resOnion').checked;
  const cilantro = document.getElementById('resCilantro').checked;
  const garlic = document.getElementById('resGarlic').checked;
  const resultEl = document.getElementById('reservationResult');
  if (!party || party <= 0) {
    alert('请输入用餐人数');
    return;
  }
  if (!time) {
    alert('请选择预计到店时间');
    return;
  }
  // 简单保存到历史记录（可扩展为单独的 reservations 数组）
  const res = {
    party,
    time,
    spice,
    prefs: { onion, cilantro, garlic },
    created: new Date().toLocaleString('zh-CN')
  };
  // 发送到后端保存预约（若本地 API 可用）
  fetch('http://127.0.0.1:5000/save_reservation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(res)
  }).then(resp => {
    if (!resp.ok) throw new Error('保存失败');
    return resp.json();
  }).catch(err => {
    console.warn('无法保存预约到后端，本地保留：', err);
  });

  // 可选：把预约加入前端历史（简易保存）
  historyOrders.unshift({ table: `预约 ${party} 人`, items: [], total: 0, time: res.time });
  // 显示期待用餐提示
  resultEl.textContent = '预约成功，期待您的用餐';
  // 可选：清空表单
  document.getElementById('resPartySize').value = '';
  document.getElementById('resTime').value = '';
  document.getElementById('resSpice').value = '不加辣';
  document.getElementById('resOnion').checked = false;
  document.getElementById('resCilantro').checked = false;
  document.getElementById('resGarlic').checked = false;
  // 2秒后淡出提示
  setTimeout(() => { resultEl.textContent = ''; }, 4000);
}

document.addEventListener('DOMContentLoaded', () => {
  loadMembers();
  renderDishes();
  renderOrder();
  renderManagerPanels();
  renderMemberPage();
  renderCheckoutPanel();
});

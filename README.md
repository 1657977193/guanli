# 餐饮娱乐管理系统

这是一个基于 Python + PyQt5 + MySQL 的餐饮娱乐管理系统课程设计示例，包含以下核心功能：

- 菜品管理：查看、添加、修改、删除菜品
- 点餐功能：选择桌号，双击菜品加入当前订单，并实时显示合计金额
- 结账功能：将订单保存到数据库，并清空当前订单

## 1. 环境准备

### 安装 Python 依赖
在终端中执行：

```bash
pip install PyQt5 mysql-connector-python
```

### 安装并启动 MySQL
请确保本机已安装 MySQL，并且服务已启动。

默认数据库配置如下（可在代码顶部修改）：

```python
DB_CONFIG = {
    "host": "127.0.0.1",
    "port": 3306,
    "user": "root",
    "password": "123456",
    "database": "restaurant_db",
}
```

如果你的 MySQL 用户名密码不同，请修改代码中的 `DB_CONFIG`。

## 2. 运行程序

在项目目录中运行：

```bash
python restaurant_management.py
```

## 3. 数据库初始化说明

程序启动后会自动：

- 创建数据库 `restaurant_db`
- 创建表 `dishes` 和 `orders`
- 插入 5 条初始测试菜品数据

## 4. 测试 SQL

你可以直接执行下面的 SQL，快速插入测试数据：

```sql
CREATE DATABASE IF NOT EXISTS restaurant_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE restaurant_db;

CREATE TABLE IF NOT EXISTS dishes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    category VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    table_num VARCHAR(20) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    create_time DATETIME NOT NULL,
    status VARCHAR(20) NOT NULL
);

INSERT INTO dishes (name, price, category) VALUES
('红烧肉', 38.50, '热菜'),
('宫保鸡丁', 28.00, '热菜'),
('鱼香肉丝', 26.00, '热菜'),
('酸梅汤', 8.00, '饮品'),
('炸鸡腿', 22.00, '小吃');
```

## 5. VS Code 调试方法

1. 打开项目文件夹
2. 在 VS Code 中安装 Python 扩展
3. 打开 [restaurant_management.py](restaurant_management.py)
4. 点击左侧“运行和调试”，选择“Python 文件”
5. 如需断点调试，可在代码中点击左侧行号设置断点，然后按 F5 启动

## 6. 代码说明

- `DB_CONFIG`：数据库连接配置，方便你后期修改
- `DishDialog`：新增/修改菜品的弹窗界面
- `RestaurantManagementSystem`：主窗口，包含菜品列表、订单列表、合计金额和结账按钮
- `connect_database()`：连接 MySQL 并创建数据库
- `init_database()`：创建表结构并插入初始菜品数据
- `load_dishes()`：加载菜品数据到界面
- `checkout_order()`：保存订单并清空当前订单

如果你需要，我也可以继续帮你把这个项目改成“带登录界面”或“支持订单详情表”的版本。
import os
import sys
import datetime
from decimal import Decimal

import PyQt5
from PyQt5.QtCore import Qt
from PyQt5.QtWidgets import (
    QApplication,
    QComboBox,
    QDialog,
    QDoubleSpinBox,
    QFormLayout,
    QHBoxLayout,
    QHeaderView,
    QLabel,
    QLineEdit,
    QMainWindow,
    QMessageBox,
    QPushButton,
    QTableWidget,
    QTableWidgetItem,
    QVBoxLayout,
    QWidget,
)
import mysql.connector
from mysql.connector import Error
import threading
import json
from http.server import BaseHTTPRequestHandler, HTTPServer
from socketserver import ThreadingMixIn


# ========== 数据库配置 ==========
DB_CONFIG = {
    "host": "127.0.0.1",
    "port": 3306,
    "user": "root",
    "password": "123456",
    "database": "restaurant_db",
    "charset": "utf8mb4",
    "autocommit": True,
}


class DishDialog(QDialog):
    """新增/编辑菜品的弹窗。"""

    def __init__(self, parent=None, title="新增菜品"):
        super().__init__(parent)
        self.setWindowTitle(title)
        self.resize(320, 220)

        self.name_edit = QLineEdit()
        self.price_edit = QDoubleSpinBox()
        self.price_edit.setRange(0, 10000)
        self.price_edit.setDecimals(2)
        self.price_edit.setSingleStep(0.5)
        self.category_combo = QComboBox()
        self.category_combo.addItems(["主食", "饮品"])

        layout = QVBoxLayout(self)
        form = QFormLayout()
        form.addRow("菜品名称：", self.name_edit)
        form.addRow("价格：", self.price_edit)
        form.addRow("分类：", self.category_combo)
        layout.addLayout(form)

        btn_layout = QHBoxLayout()
        self.ok_btn = QPushButton("确定")
        self.cancel_btn = QPushButton("取消")
        self.ok_btn.clicked.connect(self.accept)
        self.cancel_btn.clicked.connect(self.reject)
        btn_layout.addStretch()
        btn_layout.addWidget(self.ok_btn)
        btn_layout.addWidget(self.cancel_btn)
        layout.addLayout(btn_layout)

    def set_data(self, name, price, category):
        self.name_edit.setText(name)
        self.price_edit.setValue(float(price))
        idx = self.category_combo.findText(category)
        if idx >= 0:
            self.category_combo.setCurrentIndex(idx)

    def get_data(self):
        return self.name_edit.text().strip(), float(self.price_edit.value()), self.category_combo.currentText().strip()


class MyPageWindow(QDialog):
    """个人主页，显示会员信息。"""

    def __init__(self, parent=None):
        super().__init__(parent)
        self.setWindowTitle("我的")
        self.resize(420, 320)
        self.init_ui()

    def init_ui(self):
        layout = QVBoxLayout(self)
        layout.setSpacing(15)

        title = QLabel("我的主页")
        title.setStyleSheet("font-size: 24px; font-weight: bold;")
        title.setAlignment(Qt.AlignCenter)

        self.member_label = QLabel("会员状态：已是会员")
        self.member_label.setStyleSheet("font-size: 16px; color: #1f8f53;")
        self.member_label.setAlignment(Qt.AlignCenter)

        info_label = QLabel("用户名：张三\n积分：1280\n优惠券：2 张")
        info_label.setStyleSheet("font-size: 15px; color: #444;")
        info_label.setAlignment(Qt.AlignCenter)

        btn_layout = QHBoxLayout()
        back_btn = QPushButton("返回")
        back_btn.clicked.connect(self.close)
        btn_layout.addStretch()
        btn_layout.addWidget(back_btn)
        btn_layout.addStretch()

        layout.addWidget(title)
        layout.addWidget(self.member_label)
        layout.addWidget(info_label)
        layout.addLayout(btn_layout)


class WelcomeWindow(QMainWindow):
    """简单的开始界面，进入主系统。"""

    def __init__(self):
        super().__init__()
        self.setWindowTitle("欢迎使用餐饮娱乐管理系统")
        self.resize(900, 600)
        self.init_ui()

    def init_ui(self):
        widget = QWidget(self)
        self.setCentralWidget(widget)

        layout = QVBoxLayout(widget)
        layout.setSpacing(20)
        layout.setContentsMargins(60, 80, 60, 80)

        title = QLabel("餐饮娱乐管理系统")
        title.setStyleSheet("font-size: 28px; font-weight: bold;")
        title.setAlignment(Qt.AlignCenter)

        subtitle = QLabel("无密码登录 · 支持主食和饮品分类 · 轻松点餐结账")
        subtitle.setStyleSheet("font-size: 16px; color: #666;")
        subtitle.setAlignment(Qt.AlignCenter)

        btn_layout = QHBoxLayout()
        self.start_btn = QPushButton("开始点餐")
        self.start_btn.setFixedSize(220, 60)
        self.start_btn.setStyleSheet("font-size: 18px; background-color: #ff7f50; color: white;")
        self.start_btn.clicked.connect(self.open_main_window)

        self.my_btn = QPushButton("我的")
        self.my_btn.setFixedSize(220, 60)
        self.my_btn.setStyleSheet("font-size: 18px; background-color: #4e79a7; color: white;")
        self.my_btn.clicked.connect(self.open_my_page)

        btn_layout.addWidget(self.start_btn)
        btn_layout.addWidget(self.my_btn)

        layout.addStretch()
        layout.addWidget(title)
        layout.addWidget(subtitle)
        layout.addLayout(btn_layout)
        layout.addStretch()

    def open_main_window(self):
        self.main_window = RestaurantManagementSystem()
        self.main_window.show()
        self.close()

    def open_my_page(self):
        self.my_page = MyPageWindow(self)
        self.my_page.show()


class RestaurantManagementSystem(QMainWindow):
    """餐饮娱乐管理系统主窗口。"""

    def __init__(self):
        super().__init__()
        self.setWindowTitle("餐饮娱乐管理系统")
        self.resize(1200, 700)
        self.db_conn = None
        self.current_order = []
        self.category_filter = "全部"
        self.init_ui()
        self.connect_database()
        self.init_database()
        self.load_dishes()
        # 启动本地 API 服务器用于接收前端保存请求
        try:
            start_api_server(5000)
        except Exception:
            pass

    def init_ui(self):
        central_widget = QWidget(self)
        self.setCentralWidget(central_widget)

        main_layout = QHBoxLayout(central_widget)
        main_layout.setSpacing(15)

        left_widget = QWidget(self)
        left_layout = QVBoxLayout(left_widget)
        title_label = QLabel("菜品管理")
        title_label.setStyleSheet("font-size: 20px; font-weight: bold;")
        left_layout.addWidget(title_label)

        top_btn_row = QHBoxLayout()
        self.my_btn = QPushButton("我的")
        self.my_btn.clicked.connect(self.open_my_page)
        self.checkout_top_btn = QPushButton("结账")
        self.checkout_top_btn.clicked.connect(self.checkout_order)
        top_btn_row.addWidget(self.my_btn)
        top_btn_row.addStretch()
        top_btn_row.addWidget(self.checkout_top_btn)
        left_layout.addLayout(top_btn_row)

        filter_row = QHBoxLayout()
        filter_label = QLabel("菜单分类：")
        self.category_filter_combo = QComboBox()
        self.category_filter_combo.addItems(["全部", "主食", "饮品"])
        self.category_filter_combo.currentTextChanged.connect(self.on_category_changed)
        filter_row.addWidget(filter_label)
        filter_row.addWidget(self.category_filter_combo)
        filter_row.addStretch()
        left_layout.addLayout(filter_row)

        btn_layout = QHBoxLayout()
        self.add_btn = QPushButton("新增菜品")
        self.edit_btn = QPushButton("修改菜品")
        self.delete_btn = QPushButton("删除菜品")
        self.add_btn.clicked.connect(self.add_dish)
        self.edit_btn.clicked.connect(self.edit_dish)
        self.delete_btn.clicked.connect(self.delete_dish)
        btn_layout.addWidget(self.add_btn)
        btn_layout.addWidget(self.edit_btn)
        btn_layout.addWidget(self.delete_btn)
        left_layout.addLayout(btn_layout)

        self.dish_table = QTableWidget(0, 4)
        self.dish_table.setColumnHidden(0, True)
        self.dish_table.setHorizontalHeaderLabels(["ID", "菜品名称", "价格", "分类"])
        self.dish_table.setSelectionBehavior(QTableWidget.SelectRows)
        self.dish_table.setEditTriggers(QTableWidget.NoEditTriggers)
        self.dish_table.setAlternatingRowColors(True)
        self.dish_table.cellDoubleClicked.connect(self.on_dish_double_clicked)
        header = self.dish_table.horizontalHeader()
        header.setSectionResizeMode(1, QHeaderView.Stretch)
        header.setSectionResizeMode(2, QHeaderView.ResizeToContents)
        header.setSectionResizeMode(3, QHeaderView.ResizeToContents)
        left_layout.addWidget(self.dish_table)

        right_widget = QWidget(self)
        right_layout = QVBoxLayout(right_widget)
        right_title = QLabel("当前订单")
        right_title.setStyleSheet("font-size: 20px; font-weight: bold;")
        right_layout.addWidget(right_title)

        table_row = QHBoxLayout()
        table_label = QLabel("桌号：")
        self.table_num_input = QLineEdit()
        self.table_num_input.setPlaceholderText("请输入桌号")
        table_row.addWidget(table_label)
        table_row.addWidget(self.table_num_input)
        right_layout.addLayout(table_row)

        self.order_table = QTableWidget(0, 4)
        self.order_table.setHorizontalHeaderLabels(["菜品", "数量", "单价", "小计"])
        self.order_table.setSelectionBehavior(QTableWidget.SelectRows)
        self.order_table.setEditTriggers(QTableWidget.NoEditTriggers)
        self.order_table.setAlternatingRowColors(True)
        order_header = self.order_table.horizontalHeader()
        order_header.setSectionResizeMode(0, QHeaderView.Stretch)
        order_header.setSectionResizeMode(1, QHeaderView.ResizeToContents)
        order_header.setSectionResizeMode(2, QHeaderView.ResizeToContents)
        order_header.setSectionResizeMode(3, QHeaderView.ResizeToContents)
        right_layout.addWidget(self.order_table)

        total_row = QHBoxLayout()
        total_label = QLabel("合计金额：")
        total_label.setStyleSheet("font-size: 16px; font-weight: bold;")
        self.total_label = QLabel("0.00 元")
        self.total_label.setStyleSheet("font-size: 16px; color: #d9534f; font-weight: bold;")
        total_row.addWidget(total_label)
        total_row.addWidget(self.total_label)
        total_row.addStretch()
        right_layout.addLayout(total_row)

        self.checkout_btn = QPushButton("结账")
        self.checkout_btn.setStyleSheet("background-color: #5cb85c; color: white; font-size: 16px; padding: 8px;")
        self.checkout_btn.clicked.connect(self.checkout_order)
        right_layout.addWidget(self.checkout_btn)

        main_layout.addWidget(left_widget, 3)
        main_layout.addWidget(right_widget, 2)

    def on_category_changed(self, category):
        self.category_filter = category
        self.load_dishes()

    def open_my_page(self):
        self.my_page = MyPageWindow(self)
        self.my_page.show()

    def connect_database(self):
        """连接 MySQL 并创建数据库。"""
        try:
            base_conn = mysql.connector.connect(
                host=DB_CONFIG["host"],
                port=DB_CONFIG["port"],
                user=DB_CONFIG["user"],
                password=DB_CONFIG["password"],
                charset="utf8mb4",
            )
            cursor = base_conn.cursor()
            cursor.execute(f"CREATE DATABASE IF NOT EXISTS `{DB_CONFIG['database']}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
            cursor.close()
            base_conn.close()

            self.db_conn = mysql.connector.connect(**DB_CONFIG)
            self.db_conn.autocommit = True
        except Error as e:
            QMessageBox.critical(self, "数据库连接失败", f"无法连接到 MySQL：{e}\n请检查数据库服务是否启动，并确认配置是否正确。")
            sys.exit(1)

    def init_database(self):
        """创建数据表，并插入初始测试数据。"""
        cursor = self.db_conn.cursor()
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS dishes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                price DECIMAL(10,2) NOT NULL,
                category VARCHAR(50) NOT NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
            """
        )
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS orders (
                id INT AUTO_INCREMENT PRIMARY KEY,
                table_num VARCHAR(20) NOT NULL,
                total_price DECIMAL(10,2) NOT NULL,
                create_time DATETIME NOT NULL,
                status VARCHAR(20) NOT NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
            """
        )
        cursor.execute("SELECT COUNT(*) FROM dishes")
        if cursor.fetchone()[0] == 0:
            sample_dishes = [
                ("鸡肉饭", 24.00, "主食"),
                ("牛肉面", 22.00, "主食"),
                ("可乐", 6.00, "饮品"),
                ("奶茶", 10.00, "饮品"),
                ("炒河粉", 20.00, "主食"),
            ]
            cursor.executemany(
                "INSERT INTO dishes (name, price, category) VALUES (%s, %s, %s)",
                sample_dishes,
            )
        cursor.close()

    def load_dishes(self):
        """从数据库读取菜品并显示在表格中。"""
        cursor = self.db_conn.cursor()
        if self.category_filter == "全部":
            cursor.execute("SELECT id, name, price, category FROM dishes ORDER BY id")
        else:
            cursor.execute("SELECT id, name, price, category FROM dishes WHERE category=%s ORDER BY id", (self.category_filter,))
        rows = cursor.fetchall()
        cursor.close()

        self.dish_table.setRowCount(len(rows))
        for row_idx, row in enumerate(rows):
            dish_id, name, price, category = row
            self.dish_table.setItem(row_idx, 0, QTableWidgetItem(str(dish_id)))
            self.dish_table.setItem(row_idx, 1, QTableWidgetItem(name))
            self.dish_table.setItem(row_idx, 2, QTableWidgetItem(f"{float(price):.2f}"))
            self.dish_table.setItem(row_idx, 3, QTableWidgetItem(category))


def append_json_file(path, obj):
    data = []
    if os.path.exists(path):
        try:
            with open(path, 'r', encoding='utf-8') as f:
                data = json.load(f)
        except Exception:
            data = []
    data.insert(0, obj)
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


class ThreadingHTTPServer(ThreadingMixIn, HTTPServer):
    daemon_threads = True


class SimpleAPIHandler(BaseHTTPRequestHandler):
    def _send_json(self, code=200, payload=None):
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.end_headers()
        if payload is None:
            payload = { 'ok': True }
        self.wfile.write(json.dumps(payload, ensure_ascii=False).encode('utf-8'))

    def do_POST(self):
        length = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(length)
        try:
            data = json.loads(body.decode('utf-8'))
        except Exception as e:
            self._send_json(400, { 'error': 'invalid_json' })
            return

        if self.path == '/save_order':
            try:
                append_json_file('orders.json', data)
                self._send_json(200, { 'ok': True })
            except Exception as e:
                self._send_json(500, { 'error': str(e) })
        elif self.path == '/save_reservation':
            try:
                append_json_file('reservations.json', data)
                self._send_json(200, { 'ok': True })
            except Exception as e:
                self._send_json(500, { 'error': str(e) })
        else:
            self._send_json(404, { 'error': 'not_found' })


def start_api_server(port=5000):
    def run():
        server = ThreadingHTTPServer(('127.0.0.1', port), SimpleAPIHandler)
        server.serve_forever()
    t = threading.Thread(target=run, daemon=True)
    t.start()

    def add_dish(self):
        """新增菜品。"""
        dialog = DishDialog(self, "新增菜品")
        if dialog.exec_() == QDialog.Accepted:
            name, price, category = dialog.get_data()
            if not name or not category:
                QMessageBox.warning(self, "输入错误", "菜品名称和分类不能为空。")
                return
            try:
                cursor = self.db_conn.cursor()
                cursor.execute(
                    "INSERT INTO dishes (name, price, category) VALUES (%s, %s, %s)",
                    (name, price, category),
                )
                cursor.close()
                self.load_dishes()
                QMessageBox.information(self, "成功", "菜品添加成功。")
            except Error as e:
                QMessageBox.critical(self, "添加失败", f"添加菜品时出错：{e}")

    def edit_dish(self):
        """修改当前选中的菜品。"""
        row = self.dish_table.currentRow()
        if row < 0:
            QMessageBox.information(self, "提示", "请先选择一个菜品。")
            return
        dish_id = int(self.dish_table.item(row, 0).text())
        name = self.dish_table.item(row, 1).text()
        price = self.dish_table.item(row, 2).text()
        category = self.dish_table.item(row, 3).text()

        dialog = DishDialog(self, "修改菜品")
        dialog.set_data(name, price, category)
        if dialog.exec_() == QDialog.Accepted:
            new_name, new_price, new_category = dialog.get_data()
            if not new_name or not new_category:
                QMessageBox.warning(self, "输入错误", "菜品名称和分类不能为空。")
                return
            try:
                cursor = self.db_conn.cursor()
                cursor.execute(
                    "UPDATE dishes SET name=%s, price=%s, category=%s WHERE id=%s",
                    (new_name, new_price, new_category, dish_id),
                )
                cursor.close()
                self.load_dishes()
                QMessageBox.information(self, "成功", "菜品修改成功。")
            except Error as e:
                QMessageBox.critical(self, "修改失败", f"修改菜品时出错：{e}")

    def delete_dish(self):
        """删除当前选中的菜品。"""
        row = self.dish_table.currentRow()
        if row < 0:
            QMessageBox.information(self, "提示", "请先选择一个菜品。")
            return
        dish_id = int(self.dish_table.item(row, 0).text())
        name = self.dish_table.item(row, 1).text()
        reply = QMessageBox.question(self, "确认删除", f"确定删除菜品【{name}】吗？")
        if reply == QMessageBox.Yes:
            try:
                cursor = self.db_conn.cursor()
                cursor.execute("DELETE FROM dishes WHERE id=%s", (dish_id,))
                cursor.close()
                self.load_dishes()
                QMessageBox.information(self, "成功", "菜品删除成功。")
            except Error as e:
                QMessageBox.critical(self, "删除失败", f"删除菜品时出错：{e}")

    def on_dish_double_clicked(self, row, column):
        """双击菜品表格时，将菜品加入当前订单。"""
        dish_id = int(self.dish_table.item(row, 0).text())
        name = self.dish_table.item(row, 1).text()
        price = float(self.dish_table.item(row, 2).text())
        self.add_to_order(dish_id, name, price)

    def add_to_order(self, dish_id, name, price):
        """把选中的菜品加入当前订单。"""
        for item in self.current_order:
            if item["dish_id"] == dish_id:
                item["quantity"] += 1
                self.refresh_order_view()
                return
        self.current_order.append({"dish_id": dish_id, "name": name, "price": price, "quantity": 1})
        self.refresh_order_view()

    def refresh_order_view(self):
        """刷新当前订单显示以及总金额。"""
        self.order_table.setRowCount(len(self.current_order))
        total_price = Decimal("0.00")

        for row_idx, item in enumerate(self.current_order):
            subtotal = Decimal(str(item["price"])) * item["quantity"]
            total_price += subtotal

            self.order_table.setItem(row_idx, 0, QTableWidgetItem(item["name"]))
            self.order_table.setItem(row_idx, 1, QTableWidgetItem(str(item["quantity"])))
            self.order_table.setItem(row_idx, 2, QTableWidgetItem(f"{item['price']:.2f}"))
            self.order_table.setItem(row_idx, 3, QTableWidgetItem(f"{subtotal:.2f}"))

        self.total_label.setText(f"{total_price:.2f} 元")

    def checkout_order(self):
        """结账：保存订单到数据库并清空当前订单。"""
        if not self.current_order:
            QMessageBox.warning(self, "提示", "当前订单为空，无法结账。")
            return

        table_num = self.table_num_input.text().strip()
        if not table_num:
            QMessageBox.warning(self, "提示", "请输入桌号。")
            return

        total_price = Decimal(self.total_label.text().replace("元", "").strip())
        create_time = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        try:
            cursor = self.db_conn.cursor()
            cursor.execute(
                "INSERT INTO orders (table_num, total_price, create_time, status) VALUES (%s, %s, %s, %s)",
                (table_num, float(total_price), create_time, "已结账"),
            )
            cursor.close()
            self.current_order.clear()
            self.refresh_order_view()
            self.table_num_input.clear()
            QMessageBox.information(self, "成功", f"订单已保存，桌号 {table_num} 结账成功。")
        except Error as e:
            QMessageBox.critical(self, "结账失败", f"保存订单时出错：{e}")

    def closeEvent(self, event):
        if self.db_conn is not None:
            self.db_conn.close()
        event.accept()


def main():
    os.environ["QT_QPA_PLATFORM"] = "windows"
    os.environ["PYQTGRAPH_DEFAULT_BACKEND"] = "PyQt5"

    app = QApplication(sys.argv)
    app.setStyle("Fusion")
    window = WelcomeWindow()
    window.show()
    sys.exit(app.exec_())


if __name__ == "__main__":
    main()

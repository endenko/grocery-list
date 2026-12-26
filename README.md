# 🛒 GroceryList

**Danh sách mua sắm** — phân loại theo danh mục, tích chọn, tiến độ, reset/clear.

## Tính năng

### 📋 Danh sách
- Danh mục: Trái cây, Rau, Sữa/Trứng, Thịt, Đồ ăn vặt, Gia dụng, Khác
- Tích chọn món đã mua (✓)
- Tiến độ % mua sắm (progress bar)
- Lọc theo danh mục
- Xóa các món đã mua / Reset tất cả

### ➕ Thêm món
- Tên, số lượng, đơn vị
- Chọn danh mục

## Cấu trúc
```
grocery-list/
├── index.html        # SPA 2 views (List / Add)
├── style.css         # Design system (green market theme)
├── app.js            # State, render, toggle/delete/add
├── js/
│   ├── utils.js      # Pure helpers (parse, validate, progress)
│   └── data.js       # Seed items
├── tests/            # 16 tests (node:test)
├── package.json
├── LICENSE
├── .gitignore
└── README.md
```

## Chạy test
```bash
npm test
```

**16 tests pass** ✓

## Dữ liệu localStorage
Key `grocery-list:state:v1` — JSON: `{ version, items[] }`.

## License
MIT — xem file [LICENSE](./LICENSE).

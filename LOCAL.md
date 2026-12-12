# 本地项目说明

## 存到 H 盘（Windows）

云环境里**无法直接写入你电脑的 H:**，请在本机任选一种方式：

### 方式 1：一键克隆到 `H:\drawer-cabinet-calculator`（推荐）

1. 安装 [Node.js](https://nodejs.org/)（LTS）和 Git。
2. 打开 PowerShell，进入本仓库的 `scripts` 目录后执行：

```powershell
Set-ExecutionPolicy -Scope Process Bypass
cd path\to\drawer-cabinet-calculator\scripts
.\setup-H-drive.ps1
```

脚本会克隆代码到 **H:\drawer-cabinet-calculator**，并 **`git remote remove origin`**，避免误推到 Cursor 临时仓。

### 方式 2：已有源码文件夹，整包复制到 H 盘

```powershell
Set-ExecutionPolicy -Scope Process Bypass
cd path\to\drawer-cabinet-calculator\scripts
.\copy-to-H-drive.ps1
```

目标目录同样是 **H:\drawer-cabinet-calculator**。

### 方式 3：手动

```powershell
git clone https://origin.cursor.com/zhengyuxin75/tmp-768304e4d609b2cf.git H:\drawer-cabinet-calculator
cd H:\drawer-cabinet-calculator
git remote remove origin
npm install
npm run dev -- -H 127.0.0.1 -p 3456
```

浏览器打开：`http://127.0.0.1:3456`

---

## 常用命令（在 `H:\drawer-cabinet-calculator` 下）

| 命令 | 说明 |
|------|------|
| `npm run dev` | 开发服务器 |
| `npm run build` | 生产构建 |
| `npm run test:calc` | 校验图纸示例 BOM |

## Git 与推送

- 建议在 H 盘目录里 `git init` 或保留本地历史，**不要**把 `origin` 指回临时仓，除非你确认要同步。
- **未经你同意不会往远程 push。** 要备份到自己的 GitHub 时，你自己 `git remote add` 再推送即可。
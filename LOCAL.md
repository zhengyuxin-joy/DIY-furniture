# 本地项目：旅行材工具 (`lvxingcaigongju`)

## H 盘路径

**`H:\lvxingcaigongju`**

### 最快：从你当前的文件夹复制（不克隆网络）

在 PowerShell 里进入**已打开的本项目**的 `scripts` 目录：

```powershell
Set-ExecutionPolicy -Scope Process Bypass
cd H:\lvxingcaigongju\scripts   # 若已在 H 盘建好空文件夹，先把本仓库拷进去再运行
.\copy-to-H-drive.ps1
```

若项目还在别的盘，先：

```powershell
cd <项目路径>\scripts
.\copy-to-H-drive.ps1
```

会把整个算料器复制到 **`H:\lvxingcaigongju`** 并执行 `npm install`。

### 等 Origin 仓库 `lvxingcaigongju` 可用后克隆

```powershell
git clone https://origin.cursor.com/zhengyuxin75/lvxingcaigongju.git H:\lvxingcaigongju
cd H:\lvxingcaigongju
npm install
npm run dev -- -H 127.0.0.1 -p 3456
```

## 日常开发

```powershell
cd H:\lvxingcaigongju
npm run dev -- -H 127.0.0.1 -p 3456
```

## 说明

- 云 Agent 无法直接写入你电脑的 H 盘，需在本机执行上述脚本或手动复制。
- 未经你同意不会向远程 push。
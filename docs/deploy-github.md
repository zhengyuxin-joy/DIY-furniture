# 把代码放到 GitHub（DIY-furniture）

算料工具**已经完整在 Cursor 仓库**里，不在你电脑硬盘上：

- **浏览 / 看代码**：https://cursor.com/origin/zhengyuxin75/github  
- **要用的 GitHub 空仓库**：https://github.com/zhengyuxin-joy/DIY-furniture  

云端 Agent **不能代你登录 github.com 推送**，需要你在自己电脑上操作一次（下面任选一种）。

---

## 方式一：GitHub Desktop（Windows 最省事，推荐）

1. 安装 [GitHub Desktop](https://desktop.github.com/)，用 **zhengyuxin-joy** 登录。  
2. 菜单 **File → Clone repository → URL**，粘贴：  
   `https://origin.cursor.com/zhengyuxin75/github.git`  
   - 若要求登录，用 Cursor / Origin 提示的方式完成（与 `origin auth login` 相同账号）。  
3. 选本机文件夹（例如 `Documents\DIY-furniture`）→ **Clone**。  
4. 菜单 **Repository → Repository settings**，或首次会提示 **Publish repository**：  
   - 选已有仓库 **DIY-furniture**，或 Name 填 `DIY-furniture`，勾选 **Public**。  
5. 点 **Push origin** / **Publish**。  
6. 打开 https://github.com/zhengyuxin-joy/DIY-furniture 应能看到 `package.json`、`components` 等。

---

## 方式二：WSL + Origin CLI（你之前 Create Repo 时文档里的路线）

在 **WSL** 终端（不是 PowerShell）：

```bash
curl -fsSL https://downloads.cursor.com/origin/install.sh | sh
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc

origin auth login

git clone https://origin.cursor.com/zhengyuxin75/github.git DIY-furniture
cd DIY-furniture

gh auth login
git remote add github https://github.com/zhengyuxin-joy/DIY-furniture.git
git push -u github main
```

若 `git push` 说远程已有内容且冲突，在确认可以覆盖空仓库后：

```bash
git push -u github main --force
```

---

## 方式三：网页上传（不用装 Git，文件多时要耐心）

1. 在浏览器打开：https://cursor.com/origin/zhengyuxin75/github  
2. 找到 **Download ZIP** / 下载源码（若无按钮，用方式一或二）。  
3. 解压，**不要**包含 `node_modules`、`.next`（有就删掉再传）。  
4. 打开 https://github.com/zhengyuxin-joy/DIY-furniture → **Add file → Upload files**，拖入解压后的全部文件 → **Commit changes**。

---

## 上传成功后：免费网站（Cloudflare Pages）

1. https://dash.cloudflare.com/ → **Workers & Pages** → **Create** → **Connect to Git**。  
2. 选 **zhengyuxin-joy/DIY-furniture**。  
3. Build command：`npm ci && npm run build`  
4. Output directory：`out`  
5. 环境变量：`NODE_VERSION` = `20`  
6. Deploy 后得到 `https://xxx.pages.dev`，贴小红书简介。

详见 [deploy-cloudflare-pages.md](./deploy-cloudflare-pages.md)。
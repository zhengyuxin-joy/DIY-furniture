# Cloudflare Pages 部署（免费）

本项目的算料与 3D 均在**浏览器**完成，构建产物为纯静态文件（`out/`），适合 Cloudflare Pages。

## 1. 代码放到 GitHub

1. 在 [GitHub](https://github.com/new) 新建仓库（例如 `drawer-cabinet-calc`），**不要**勾选 “Add a README”（避免冲突）。
2. 在本机项目根目录执行（把地址换成你的仓库）：

```bash
git remote add github https://github.com/<你的用户名>/drawer-cabinet-calc.git
git push -u github main
```

若 Grok Build 已 **Create repo**，也可以把同一仓库在 Cloudflare 里连 GitHub 镜像，或直接在 Cloudflare 用 “Upload assets” 上传 `out` 目录（见文末）。

## 2. 在 Cloudflare 创建 Pages 项目

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**。
2. 授权 GitHub，选中上一步的仓库。
3. **Build settings**（重要）：

| 项 | 值 |
|----|-----|
| Framework preset | None |
| Build command | `npm ci && npm run build` |
| Build output directory | `out` |
| Root directory | `/`（默认） |

4. **Environment variables** → 添加：

| Name | Value |
|------|--------|
| `NODE_VERSION` | `20` |

5. 保存并 **Deploy**。首部署约 2～5 分钟。

成功后你会得到地址：`https://<项目名>.pages.dev`。

## 3. 自测（大陆网络）

用手机 **4G / 家里 Wi‑Fi（不挂代理）** 打开上述链接，试：

- 改 L/W/H → 点 **确定** → 剖面、3D、采购单是否更新  
- **导出采购单 CSV**

若部分粉丝打不开，属境外 CDN 常态，长期请考虑备案 + 国内静态托管（见 README）。

## 4. 小红书简介

简介可写：

> 铝型材抽屉柜算料｜输入尺寸生成图纸与采购单  
> 链接：https://\<你的\>.pages.dev

## 5. 更新网站

以后每次 `git push` 到 `main`，Cloudflare 会自动重新构建。

本地先确认能构建通过：

```bash
npm ci
npm run build
npm run test:calc
```

## 6. 不用 GitHub：直接上传 `out`（备用）

1. 本地执行 `npm run build`，得到 `out/` 文件夹。  
2. Cloudflare Pages → **Create** → **Upload assets**，拖入 `out` 内所有文件。  
3. 每次改代码需重新构建并手动上传（不如 Git 自动部署省事）。

## 说明

- `next.config.ts` 已设置 `output: "export"`，**不要**在 Pages 里选 “Next.js” 服务端模式。  
- `out/` 已加入 `.gitignore`，勿提交到 Git；由 Cloudflare 在云端执行 `npm run build` 生成。
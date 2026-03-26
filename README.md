# 恩典笔记 · GitHub OAuth 中间件

解决 Netlify Identity + Decap CMS 的 OAuth state 传递 Bug。

## 部署到 Vercel

### 第一步：上传代码到 GitHub

把这个 oauth-middleware 目录推送到 GitHub，新建一个仓库如 `yinuo7/blog-oauth`。

### 第二步：在 Vercel 导入

1. 打开 https://vercel.com
2. 用 GitHub 账号登录
3. New Project → Import `yinuo7/blog-oauth`
4. 添加环境变量（Environment Variables）：

| 变量名 | 值 |
|--------|-----|
| `GITHUB_CLIENT_ID` | `Ov23lilNUpphEv9XaPiY` |
| `GITHUB_CLIENT_SECRET` | `3a52a88c84424069d4b7d63015d1df2653e4c36d` |
| `REDIRECT_URI` | `https://yinuo-oauth.vercel.app/callback` |
| `BLOG_ADMIN_URL` | `https://yinuo.netlify.app/admin/` |

5. Deploy

### 第三步：记录 Vercel 域名

部署后会得到域名，如 `yinuo-oauth.vercel.app`。

### 第四步：回到 GitHub OAuth App 更新回调地址

Settings → Developer Settings → OAuth Apps → 恩典笔记 CMS
把 Authorization callback URL 改为：
`https://yinuo-oauth.vercel.app/callback`

### 第五步：修改博客 CMS 配置

static/admin/config.yml 的 backend 改为：
```yaml
backend:
  name: github
  repo: yinuo7/myblog
  branch: main
  base_url: https://yinuo-oauth.vercel.app
  auth_endpoint: /auth
```

然后 git push，Netlify 自动重新部署。

## 测试

访问 https://yinuo.netlify.app/admin/
点击「Login with GitHub」
应该正常跳转授权，授权后进入 CMS 后台，可以写文章、保存、发布。

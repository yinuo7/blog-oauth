// Decap CMS GitHub OAuth 中间件
// 部署到 Vercel，解决 Netlify Identity 的 state 传递问题

const { createOAuthAppAuth } = require('@octokit/auth-oauth-app');

const CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;
const REDIRECT_URI = process.env.REDIRECT_URI || 'https://yinuo-oauth.vercel.app/callback';

module.exports = async (req, res) => {
  const { code, state, provider } = req.query;

  // 设置 CORS
  res.setHeader('Access-Control-Allow-Origin', 'https://yinuo.netlify.app');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Step 1：重定向到 GitHub OAuth
  if (!code) {
    const authUrl = `https://github.com/login/oauth/authorize?client_id=${CLIENT_ID}&scope=repo,user&state=${state || 'netlify'}&redirect_uri=${encodeURIComponent(REDIRECT_URI)}`;
    return res.redirect(authUrl);
  }

  // Step 2：用 code 换取 access_token
  try {
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        code,
        redirect_uri: REDIRECT_URI,
      }),
    });

    const tokenData = await tokenRes.json();

    if (tokenData.error) {
      return res.status(400).send(`OAuth Error: ${tokenData.error_description}`);
    }

    const token = tokenData.access_token;

    // Step 3：返回给 Decap CMS（通过 postMessage）
    const html = `
<!DOCTYPE html>
<html>
<head><title>授权成功</title></head>
<body>
<script>
  // 通知 Decap CMS 登录成功
  const receiveMessage = (message) => {
    window.opener.postMessage(
      'authorization:github:success:{"token":"${token}","provider":"github"}',
      message.origin
    );
  };
  window.addEventListener('message', receiveMessage, false);
  window.opener.postMessage('authorizing:github', '*');
</script>
<p style="font-family:sans-serif;text-align:center;padding:40px;color:#9B6E4E">授权成功，正在返回后台...</p>
</body>
</html>`;

    return res.send(html);
  } catch (err) {
    return res.status(500).send(`Server Error: ${err.message}`);
  }
};

// OAuth 回调处理
module.exports = async (req, res) => {
  const { code, state } = req.query;

  const CLIENT_ID = process.env.GITHUB_CLIENT_ID;
  const CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;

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
      }),
    });

    const tokenData = await tokenRes.json();

    if (tokenData.error) {
      return res.status(400).send(`
        <script>
          window.opener && window.opener.postMessage(
            'authorization:github:error:${tokenData.error_description}',
            '*'
          );
          window.close();
        </script>
        <p>授权失败：${tokenData.error_description}</p>
      `);
    }

    const token = tokenData.access_token;

    // 返回成功消息给 Decap CMS
    return res.send(`
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>GitHub 授权成功</title></head>
<body style="font-family:sans-serif;text-align:center;padding:60px;background:#F9F5EE;color:#3D2E22">
  <h2 style="color:#9B6E4E">✝ 授权成功</h2>
  <p>正在返回恩典笔记后台...</p>
  <script>
    (function() {
      function receiveMsg(e) {
        window.opener.postMessage(
          'authorization:github:success:{"token":"${token}","provider":"github"}',
          e.origin
        );
        window.removeEventListener('message', receiveMsg, false);
        setTimeout(function(){ window.close(); }, 1000);
      }
      window.addEventListener('message', receiveMsg, false);
      window.opener.postMessage('authorizing:github', '*');
    })();
  </script>
</body>
</html>`);
  } catch (err) {
    return res.status(500).send(`Error: ${err.message}`);
  }
};

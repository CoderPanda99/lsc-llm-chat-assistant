const apiKeyInput = document.getElementById('apiKey');
const userMsg = document.getElementById('userMsg');
const sendBtn = document.getElementById('sendBtn');
const clearBtn = document.getElementById('clearBtn');
const chatBox = document.getElementById('chatBox');
const loading = document.getElementById('loading');
const errorBox = document.getElementById('errorBox');

// 阿里云百炼配置（作业固定）
const BASE_URL = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';
const MODEL = 'qwen3.6-plus';

// 对话历史（多轮关键）
let messages = [];

// 发送
sendBtn.onclick = async () => {
  const key = apiKeyInput.value.trim();
  const msg = userMsg.value.trim();

  if (!key) {
    showError('请输入 API Key');
    return;
  }
  if (!msg) {
    showError('请输入内容');
    return;
  }

  // 加入历史
  messages.push({ role: 'user', content: msg });
  renderChat();
  userMsg.value = '';
  showLoading(true);
  hideError();

  try {
    const res = await fetch(BASE_URL, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + key,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: MODEL,
        messages: messages
      })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error?.message || '请求失败');
    }

    const reply = data.choices[0].message.content;
    messages.push({ role: 'assistant', content: reply });
    renderChat();
  } catch (err) {
    showError(err.message);
  } finally {
    showLoading(false);
  }
};

// 清空
clearBtn.onclick = () => {
  messages = [];
  chatBox.textContent = '';
};

// 渲染对话
function renderChat() {
  let text = '';
  messages.forEach(item => {
    const role = item.role === 'user' ? '我' : '助手';
    text += `【${role}】\n${item.content}\n\n`;
  });
  chatBox.textContent = text;
  chatBox.scrollTop = chatBox.scrollHeight;
}

// 加载
function showLoading(show) {
  loading.style.display = show ? 'block' : 'none';
}

// 错误
function showError(text) {
  errorBox.textContent = text;
  errorBox.style.display = 'block';
}

function hideError() {
  errorBox.style.display = 'none';
}
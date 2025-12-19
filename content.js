function createFloatingButton() {
  const button = document.createElement('button');
  button.textContent = '▶';
  button.id = 'page-agent-play-btn';
  button.style.cssText = `
    position: fixed;
    top: 80px;
    right: 15px;
    z-index: 999999;
    width: 40px;
    height: 40px;
    padding: 0;
    margin: 0;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    border-radius: 50%;
    cursor: move;
    font-size: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 3px 12px rgba(102, 126, 234, 0.4);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    user-select: none;
  `;

  let isDragging = false;
  let offsetX, offsetY;

  button.addEventListener('mousedown', (e) => {
    isDragging = true;
    offsetX = e.clientX - button.offsetLeft;
    offsetY = e.clientY - button.offsetTop;
    button.style.cursor = 'grabbing';
    button.style.transform = 'scale(0.95)';
  });

  document.addEventListener('mousemove', (e) => {
    if (isDragging) {
      button.style.left = (e.clientX - offsetX) + 'px';
      button.style.top = (e.clientY - offsetY) + 'px';
      button.style.right = 'auto';
    }
  });

  document.addEventListener('mouseup', () => {
    if (isDragging) {
      isDragging = false;
      button.style.cursor = 'move';
      button.style.transform = 'scale(1)';
    }
  });

  button.addEventListener('mouseenter', () => {
    if (!isDragging) {
      button.style.transform = 'scale(1.15) rotate(90deg)';
      button.style.boxShadow = '0 6px 25px rgba(102, 126, 234, 0.8), 0 0 20px rgba(102, 126, 234, 0.4)';
      button.style.filter = 'brightness(1.2)';
    }
  });

  button.addEventListener('mouseleave', () => {
    if (!isDragging) {
      button.style.transform = 'scale(1) rotate(0deg)';
      button.style.boxShadow = '0 3px 12px rgba(102, 126, 234, 0.4)';
      button.style.filter = 'brightness(1)';
    }
  });

  button.addEventListener('click', (e) => {
    if (!isDragging) {
      // 浮动按钮使用自定义配置注入
      injectPageAgent();
      button.style.background = 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)';
      setTimeout(() => {
        button.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
      }, 500);
    }
  });

  document.body.appendChild(button);
}

// 默认自动注入函数（优先使用远程 page-agent.js，失败则回退到本地）
function injectPageAgentDefault() {
  if (window.__pageAgentInjected__) {
    console.log('Page Agent 已注入');
    return;
  }

  // 标记已注入
  window.__pageAgentInjected__ = true;
  
  // 先尝试加载远程 page-agent.js（支持默认模型）
  const script = document.createElement('script');
  script.src = `https://registry.npmmirror.com/page-agent/latest/files/dist/umd/page-agent.js?t=${Math.random()}`;
  script.setAttribute('crossorigin', 'true');
  
  script.onload = () => {
    console.log('PageAgent 脚本已从远程加载！');
  };
  
  script.onerror = (e) => {
    console.warn('远程 PageAgent 加载失败（CSP 阻止），回退到本地...', e);
    // 远程加载失败，回退到本地资源
    const localScript = document.createElement('script');
    localScript.src = chrome.runtime.getURL('page-agent.js');
    localScript.onload = () => {
      console.log('PageAgent 脚本已从本地加载！');
    };
    localScript.onerror = (e) => {
      console.error('本地 PageAgent 加载失败:', e);
      window.__pageAgentInjected__ = false;
    };
    (document.head || document.documentElement).appendChild(localScript);
  };
  
  (document.head || document.documentElement).appendChild(script);
}

// 自定义配置注入函数（优先远程，CSP 限制时用本地）
function injectPageAgent() {
  if (window.__pageAgentInjected__) {
    console.log('Page Agent 已注入');
    return;
  }

  chrome.storage.local.get(['modelName', 'baseURL', 'apiKey'], (config) => {
    if (!config.modelName || !config.baseURL || !config.apiKey) {
      alert('请先配置 Page Agent 参数！\n\n请点击扩展图标进行配置：\n- Model Name\n- Base URL\n- API Key');
      return;
    }

    // 标记已注入
    window.__pageAgentInjected__ = true;

    // 初始化 PageAgent 的函数
    const initPageAgent = () => {
      const initScript = document.createElement('script');
      initScript.textContent = `
        (function() {
          if (typeof PageAgent !== 'undefined') {
            try {
              const agent = new PageAgent({
                modelName: '${config.modelName}',
                baseURL: '${config.baseURL}',
                apiKey: '${config.apiKey}',
                language: 'zh-CN'
              });
              console.log('Page Agent 已使用自定义配置初始化:', agent);
              window.pageAgent = agent;
            } catch(e) {
              console.error('PageAgent 初始化失败:', e);
            }
          }
        })();
      `;
      (document.head || document.documentElement).appendChild(initScript);
    };

    // 先尝试加载远程 page-agent.js
    const script = document.createElement('script');
    script.src = `https://registry.npmmirror.com/page-agent/latest/files/dist/umd/page-agent.js?t=${Math.random()}`;
    script.setAttribute('crossorigin', 'true');
    
    script.onload = () => {
      console.log('PageAgent 脚本已从远程加载！');
      initPageAgent();
    };
    
    script.onerror = (e) => {
      console.warn('远程 PageAgent 加载失败（CSP 阻止），回退到本地...', e);
      // 远程加载失败，回退到本地资源
      const localScript = document.createElement('script');
      localScript.src = chrome.runtime.getURL('page-agent.js');
      localScript.onload = () => {
        console.log('PageAgent 脚本已从本地加载！');
        initPageAgent();
      };
      localScript.onerror = (e) => {
        console.error('本地 PageAgent 加载失败:', e);
        window.__pageAgentInjected__ = false;
      };
      (document.head || document.documentElement).appendChild(localScript);
    };
    
    (document.head || document.documentElement).appendChild(script);
  });
}

// 检查是否需要自动注入
function checkAutoInject() {
  chrome.storage.local.get(['autoInject'], (config) => {
    if (config.autoInject === true) {
      console.log('自动注入已启用，正在注入 Page Agent...');
      injectPageAgentDefault();
    }
  });
}

// 页面加载时创建浮动按钮并检查自动注入
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    createFloatingButton();
    checkAutoInject();
  });
} else {
  createFloatingButton();
  checkAutoInject();
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'execute') {
    injectPageAgent();
    sendResponse({ success: true });
  } else if (request.action === 'executeDefault') {
    injectPageAgentDefault();
    sendResponse({ success: true });
  }
  return true;
});

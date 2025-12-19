document.addEventListener('DOMContentLoaded', () => {
  const modelNameInput = document.getElementById('modelName');
  const baseURLInput = document.getElementById('baseURL');
  const apiKeyInput = document.getElementById('apiKey');
  const autoInjectCheckbox = document.getElementById('autoInject');
  const saveBtn = document.getElementById('saveBtn');
  const useDefaultBtn = document.getElementById('useDefaultBtn');
  const actionBtn = document.getElementById('actionBtn');
  const status = document.getElementById('status');

  // 加载配置
  chrome.storage.local.get(['modelName', 'baseURL', 'apiKey', 'autoInject'], (config) => {
    if (config.modelName) modelNameInput.value = config.modelName;
    if (config.baseURL) baseURLInput.value = config.baseURL;
    if (config.apiKey) apiKeyInput.value = config.apiKey;
    if (config.autoInject !== undefined) autoInjectCheckbox.checked = config.autoInject;

    if (config.modelName && config.baseURL && config.apiKey) {
      status.textContent = config.autoInject ? '配置已加载。自动注入已启用。' : '配置已加载。准备就绪。';
    } else {
      status.textContent = '请配置或使用演示配置。';
    }
  });

  saveBtn.addEventListener('click', () => {
    const config = {
      modelName: modelNameInput.value.trim(),
      baseURL: baseURLInput.value.trim(),
      apiKey: apiKeyInput.value.trim(),
      autoInject: autoInjectCheckbox.checked
    };

    if (!config.modelName || !config.baseURL || !config.apiKey) {
      status.textContent = '所有字段都是必填的！';
      return;
    }

    chrome.storage.local.set(config, () => {
      status.textContent = config.autoInject ? '配置已保存！自动注入已启用。' : '配置保存成功！';
    });
  });

  useDefaultBtn.addEventListener('click', () => {
    const defaultConfig = {
      modelName: 'PAGE-AGENT-FREE-TESTING-RANDOM',
      baseURL: 'https://hwcxiuzfylggtcktqgij.supabase.co/functions/v1/llm-testing-proxy',
      apiKey: 'PAGE-AGENT-FREE-TESTING-RANDOM',
      autoInject: autoInjectCheckbox.checked
    };

    modelNameInput.value = defaultConfig.modelName;
    baseURLInput.value = defaultConfig.baseURL;
    apiKeyInput.value = defaultConfig.apiKey;

    chrome.storage.local.set(defaultConfig, () => {
      status.textContent = '演示配置已应用！';
    });
  });

  actionBtn.addEventListener('click', async () => {
    status.textContent = '正在使用自定义配置注入 Page Agent...';

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      await chrome.tabs.sendMessage(tab.id, { action: 'execute' });
      status.textContent = 'Page Agent 注入成功！';
    } catch (error) {
      status.textContent = `错误: ${error.message}`;
    }
  });

  // 手动使用默认配置注入
  const defaultInjectBtn = document.getElementById('defaultInjectBtn');
  defaultInjectBtn.addEventListener('click', async () => {
    status.textContent = '正在使用默认配置注入 Page Agent...';

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      await chrome.tabs.sendMessage(tab.id, { action: 'executeDefault' });
      status.textContent = 'Page Agent 已使用默认配置注入！';
    } catch (error) {
      status.textContent = `错误: ${error.message}`;
    }
  });
});

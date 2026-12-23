import React from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.jsx';
import './index.css';

// ホーム画面PWAでも最新版が届くよう、起動時・復帰時・定期的に
// service worker の更新を明示的にチェックする。
// 新しいSWが見つかったら即座に有効化し、1回だけ再読み込みして最新版を表示する。
let refreshing = false;
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });
}
const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    // 待たずに新しいSWへ切り替える（controllerchange で再読み込みされる）
    updateSW(true);
  },
  onRegisteredSW(_swUrl, registration) {
    if (!registration) return;
    const checkForUpdate = () => registration.update().catch(() => {});
    checkForUpdate();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') checkForUpdate();
    });
    window.addEventListener('focus', checkForUpdate);
    window.addEventListener('pageshow', checkForUpdate);
    setInterval(checkForUpdate, 15 * 60 * 1000);
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

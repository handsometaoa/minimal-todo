// 独立提醒窗口：单卡片承载到期待办，完成/关闭操作回传父窗口
(function () {
    const listEl = document.getElementById('reminderList');
    const cardEl = document.querySelector('.reminder-card');
    const countEl = document.getElementById('reminderCount');
    const closeAllBtn = document.getElementById('closeAll');

    const CHANNEL = {
        COMPLETE: 'todo-reminder:complete',
        DISMISS: 'todo-reminder:dismiss',
        EMPTY: 'todo-reminder:empty',
        READY: 'todo-reminder:ready',
        RESIZE: 'todo-reminder:resize'
    };
    // 与主进程/页面内边距保持一致：body padding 20px * 2
    const CARD_WINDOW_MARGIN = 40;

    let currentList = [];

    function send(channel, data) {
        try {
            if (window.sidebarHost && typeof window.sidebarHost.sendReminderMessage === 'function') {
                window.sidebarHost.sendReminderMessage(channel, data == null ? null : data);
            }
        } catch (error) {
            console.error('Failed to send reminder message:', error);
        }
    }

    function hideWindow() {
        send(CHANNEL.EMPTY);
    }

    function escapeHtml(text) {
        return String(text == null ? '' : text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function normalizeItem(item) {
        if (!item || typeof item !== 'object') return null;
        const id = item.id == null ? '' : String(item.id);
        if (!id) return null;
        return {
            id,
            text: item.text == null || String(item.text).trim() === '' ? '未命名待办' : String(item.text),
            dueAt: Number(item.dueAt)
        };
    }

    function getDueMeta(ts) {
        if (!Number.isFinite(ts)) {
            return { status: '待办提醒', time: '', overdue: false };
        }
        const date = new Date(ts);
        const pad = (value) => String(value).padStart(2, '0');
        const time = `${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const startOfDueDay = new Date(ts);
        startOfDueDay.setHours(0, 0, 0, 0);
        const dayOffset = Math.round((startOfDueDay.getTime() - startOfToday.getTime()) / 86400000);
        let status = '到期提醒';
        if (dayOffset < 0) status = '已逾期';
        else if (dayOffset === 0) status = '今天到期';
        else if (dayOffset === 1) status = '明天到期';
        return { status, time, overdue: dayOffset < 0 };
    }

    function buildItemHtml(item) {
        const meta = getDueMeta(item.dueAt);
        const overdueClass = meta.overdue ? ' reminder-card__meta--overdue' : '';
        const dot = meta.overdue ? '<span class="reminder-card__dot" aria-hidden="true"></span>' : '';
        const timeHtml = meta.time
            ? `<span class="reminder-card__sep">·</span><time class="reminder-card__time">${escapeHtml(meta.time)}</time>`
            : '';
        return `
            <li class="reminder-card__item">
                <div class="reminder-card__meta${overdueClass}">
                    ${dot}
                    <span class="reminder-card__status">${escapeHtml(meta.status)}</span>
                    ${timeHtml}
                </div>
                <div class="reminder-card__body">
                    <p class="reminder-card__text" title="${escapeHtml(item.text)}">${escapeHtml(item.text)}</p>
                    <div class="reminder-card__actions">
                        <button class="reminder-card__btn reminder-card__btn--done" type="button" data-action="complete" data-id="${escapeHtml(item.id)}">完成</button>
                        <button class="reminder-card__btn reminder-card__btn--dismiss" type="button" data-action="dismiss" data-id="${escapeHtml(item.id)}">关闭</button>
                    </div>
                </div>
            </li>`;
    }

    // 渲染后把卡片实际高度同步给主进程，让无边框窗口贴合内容。
    // 用 offsetHeight 而非 getBoundingClientRect：入场动画的 scale/translate 会影响后者
    function syncWindowSize() {
        window.requestAnimationFrame(() => {
            if (!cardEl) return;
            const height = Math.max(120, Math.ceil(cardEl.offsetHeight + CARD_WINDOW_MARGIN));
            send(CHANNEL.RESIZE, height);
        });
    }

    function render() {
        if (currentList.length === 0) {
            listEl.innerHTML = '';
            countEl.textContent = '';
            closeAllBtn.hidden = true;
            hideWindow();
            return;
        }
        countEl.textContent = currentList.length > 1 ? `${currentList.length} 条` : '';
        closeAllBtn.hidden = currentList.length <= 1;
        listEl.innerHTML = currentList.map(buildItemHtml).join('');
        syncWindowSize();
    }

    function removeItem(id) {
        const next = currentList.filter((item) => item.id !== id);
        if (next.length === currentList.length) return;
        currentList = next;
        render();
    }

    listEl.addEventListener('click', (event) => {
        const button = event.target.closest('button[data-action]');
        if (!button) return;
        const id = button.dataset.id;
        if (!id) return;
        if (button.dataset.action === 'complete') {
            send(CHANNEL.COMPLETE, id);
            removeItem(id);
            return;
        }
        send(CHANNEL.DISMISS, id);
        removeItem(id);
    });

    closeAllBtn.addEventListener('click', () => {
        currentList = [];
        listEl.innerHTML = '';
        hideWindow();
    });

    // 跟随应用主题：深浅色 + 品牌主色；无主题信息时回退系统深浅色
    function applyTheme(theme) {
        const root = document.documentElement;
        let appearance = 'dark';
        if (theme && (theme.appearance === 'light' || theme.appearance === 'dark')) {
            appearance = theme.appearance;
        } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
            appearance = 'light';
        }
        root.dataset.appearance = appearance;
        if (theme?.primary) root.style.setProperty('--primary', theme.primary);
        if (theme?.primaryHover) root.style.setProperty('--primary-hover', theme.primaryHover);
        if (theme?.primaryOn) root.style.setProperty('--primary-on', theme.primaryOn);
    }

    function handleData(payload) {
        const isBareList = Array.isArray(payload);
        const list = isBareList ? payload : Array.isArray(payload?.list) ? payload.list : [];
        const theme = isBareList ? null : payload?.theme || null;
        applyTheme(theme);
        currentList = list.map(normalizeItem).filter(Boolean);
        render();
    }

    applyTheme(null);
    // contextIsolation 下 CustomEvent 收不到 detail，统一走 contextBridge 回调
    window.sidebarHost?.onReminderEvent?.('data', handleData);
    window.sidebarHost?.onReminderEvent?.('dismissed', (id) => {
        removeItem(String(id || ''));
    });

    // 页面就绪后主动拉一次数据，避免窗口刚创建时数据未达导致白屏
    send(CHANNEL.READY);
})();

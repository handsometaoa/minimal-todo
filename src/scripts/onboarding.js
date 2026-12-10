// 首次启动引导：聚光灯式功能指引（仅首次展示，标记存 localStorage 设备态）
// 触发时机：init 完成后。贴边模式下会先自动展开面板，再淡入引导。
// 每一步把真实控件镂空高亮，卡片贴着控件解释作用；任意步骤都可跳过。
import { state } from './core.js';
import { openPanelWithLatestData, setFeatureMenuOpen, switchView } from './ui.js';

const ONBOARDING_KEY = 'todo/onboarding-completed-at';

// target: 需要高亮的控件选择器；placement: 卡片相对控件的位置（center 表示居中）
// prepare/cleanup: 进入/离开该步时的界面准备与恢复
const STEPS = [
    {
        eyebrow: '快速上手',
        title: '30 秒认识主要入口',
        text: '接下来会用高亮标出几个常用按钮，随时可以点「跳过引导」或按 Esc 退出。',
        placement: 'center'
    },
    {
        eyebrow: '添加待办',
        title: '输入内容，回车即添加',
        text: '在输入框写下待办，按 Enter 加入列表；列表左侧的圆点用来勾选完成。',
        target: '.composer',
        placement: 'bottom'
    },
    {
        eyebrow: '到期提醒',
        title: '时钟按钮 = 到期时间',
        text: '点这里给待办设置到期时间：可选今天、明天、后天、下周一的快捷时间，也能自定义；到点会自动弹出置顶提醒窗。',
        target: '#dueToggleBtn',
        placement: 'bottom'
    },
    {
        eyebrow: '快速筛选',
        title: '按到期时间过滤',
        text: '全部、过期、今天、明天、本周，一眼找到当前要处理的事。',
        target: '#todoFilterBar',
        placement: 'bottom'
    },
    {
        eyebrow: '更多功能',
        title: '已完成、设置都在这里',
        text: '右上角「⋮」里有已完成历史、界面设置、个人中心，以及数据导入导出。',
        target: '#featureMenu',
        placement: 'bottom',
        prepare() {
            setFeatureMenuOpen(true);
        },
        cleanup() {
            setFeatureMenuOpen(false);
        }
    },
    {
        eyebrow: '准备就绪',
        title: '开始使用吧',
        text: '收起后应用会贴边待命，不打扰桌面；想再看一遍，可在「设置 → 通用 → 重新观看」。',
        placement: 'center'
    }
];

const SPOT_PADDING = 6;
const CARD_MARGIN = 12;
const CARD_GAP = 14;

function hasCompleted() {
    try {
        return Boolean(window.localStorage.getItem(ONBOARDING_KEY));
    } catch {
        return true; // 环境异常时不打扰用户
    }
}

function markCompleted() {
    try {
        window.localStorage.setItem(ONBOARDING_KEY, String(Date.now()));
    } catch {
        /* ignore */
    }
}

function $(id) {
    return document.getElementById(id);
}

const dom = {
    overlay: null,
    dim: null,
    spotlight: null,
    card: null,
    eyebrow: null,
    progress: null,
    title: null,
    text: null,
    dots: null,
    skip: null,
    skipText: null,
    back: null,
    next: null
};

function ensureDom() {
    if (dom.overlay) return true;
    dom.overlay = $('onboardingOverlay');
    if (!dom.overlay) return false;
    dom.dim = $('onboardingDim');
    dom.spotlight = $('onboardingSpotlight');
    dom.card = $('onboardingCard');
    dom.eyebrow = $('onboardingEyebrow');
    dom.progress = $('onboardingProgress');
    dom.title = $('onboardingTitle');
    dom.text = $('onboardingText');
    dom.dots = $('onboardingDots');
    dom.skip = $('onboardingSkip');
    dom.skipText = $('onboardingSkipText');
    dom.back = $('onboardingBack');
    dom.next = $('onboardingNext');
    return Boolean(
        dom.dim &&
        dom.spotlight &&
        dom.card &&
        dom.eyebrow &&
        dom.progress &&
        dom.title &&
        dom.text &&
        dom.dots &&
        dom.skip &&
        dom.skipText &&
        dom.back &&
        dom.next
    );
}

let current = 0;
let isOpen = false;
let armed = false;
let listenersBound = false;
let showTimer = null;
let placeRaf = 0;
let keyHandler = null;
let viewportHandler = null;

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), Math.max(min, max));
}

function getPanelRect() {
    const panel = $('todoPanel');
    return panel ? panel.getBoundingClientRect() : null;
}

function renderDots() {
    dom.dots.innerHTML = STEPS.map(() => '<span class="onboarding__dot"></span>').join('');
}

function renderStep(index) {
    const step = STEPS[index];
    const isLast = index === STEPS.length - 1;
    dom.eyebrow.textContent = step.eyebrow;
    dom.title.textContent = step.title;
    dom.text.textContent = step.text;
    dom.progress.textContent = `${index + 1} / ${STEPS.length}`;
    dom.next.textContent = isLast ? '开始使用' : '下一步';
    dom.back.hidden = index === 0;
    dom.skipText.hidden = isLast;

    Array.from(dom.dots.children).forEach((dot, i) => {
        dot.classList.toggle('is-active', i === index);
        dot.classList.toggle('is-done', i < index);
    });

    // 重触发文字入场动画
    for (const el of [dom.eyebrow, dom.title, dom.text]) {
        el.classList.remove('is-entering');
    }
    void dom.card.offsetWidth;
    for (const el of [dom.eyebrow, dom.title, dom.text]) {
        el.classList.add('is-entering');
    }
}

// 按面板可视范围摆放镂空与卡片，保证卡片不越界、不被裁切
function placeStep() {
    if (!isOpen) return;
    const panelRect = getPanelRect();
    if (!panelRect) return;

    dom.dim.style.left = `${Math.round(panelRect.left)}px`;
    dom.dim.style.top = `${Math.round(panelRect.top)}px`;
    dom.dim.style.width = `${Math.round(panelRect.width)}px`;
    dom.dim.style.height = `${Math.round(panelRect.height)}px`;

    const step = STEPS[current];
    const target = step.target ? document.querySelector(step.target) : null;
    const rect = target && target.getClientRects().length ? target.getBoundingClientRect() : null;

    if (rect) {
        dom.spotlight.hidden = false;
        dom.dim.classList.remove('is-full');
        dom.spotlight.style.left = `${Math.round(rect.left - panelRect.left - SPOT_PADDING)}px`;
        dom.spotlight.style.top = `${Math.round(rect.top - panelRect.top - SPOT_PADDING)}px`;
        dom.spotlight.style.width = `${Math.round(rect.width + SPOT_PADDING * 2)}px`;
        dom.spotlight.style.height = `${Math.round(rect.height + SPOT_PADDING * 2)}px`;
    } else {
        // 居中步骤没有高亮目标，整块面板压暗，让卡片成为唯一焦点
        dom.spotlight.hidden = true;
        dom.dim.classList.add('is-full');
    }

    const cardW = dom.card.offsetWidth;
    const cardH = dom.card.offsetHeight;
    const minX = panelRect.left + CARD_MARGIN;
    const maxX = panelRect.right - cardW - CARD_MARGIN;
    const minY = panelRect.top + CARD_MARGIN;
    const maxY = panelRect.bottom - cardH - CARD_MARGIN;

    let placement = rect ? step.placement || 'bottom' : 'center';
    let left;
    let top;

    if (placement === 'center') {
        left = clamp(panelRect.left + (panelRect.width - cardW) / 2, minX, maxX);
        top = clamp(panelRect.top + (panelRect.height - cardH) / 2, minY, maxY);
        dom.card.dataset.placement = 'center';
    } else {
        const centerX = rect.left + rect.width / 2;
        const below = rect.bottom + CARD_GAP;
        const above = rect.top - CARD_GAP - cardH;

        // 优先用 step 指定的方位，放不下时上下翻转，再不行就夹在面板内
        if (placement === 'top' && above >= minY) {
            top = above;
        } else if (below + cardH <= panelRect.bottom - CARD_MARGIN) {
            placement = 'bottom';
            top = below;
        } else if (above >= minY) {
            placement = 'top';
            top = above;
        } else {
            top = clamp(below, minY, maxY);
        }

        left = clamp(centerX - cardW / 2, minX, maxX);
        dom.card.dataset.placement = placement;
        dom.card.style.setProperty('--arrow-x', `${Math.round(clamp(centerX - left, 22, cardW - 22))}px`);
    }

    dom.card.style.left = `${Math.round(left)}px`;
    dom.card.style.top = `${Math.round(top)}px`;
}

function schedulePlace() {
    if (!isOpen || placeRaf) return;
    placeRaf = window.requestAnimationFrame(() => {
        placeRaf = 0;
        placeStep();
    });
}

function cleanupStep(step) {
    if (step && step.cleanup) step.cleanup();
}

function goTo(index) {
    if (!isOpen || index < 0 || index >= STEPS.length) return;
    if (index !== current) cleanupStep(STEPS[current]);
    current = index;
    const step = STEPS[current];
    if (step.prepare) step.prepare();
    renderStep(current);
    window.requestAnimationFrame(() => {
        placeStep();
        dom.next.focus({ preventScroll: true });
    });
}

function next() {
    if (current >= STEPS.length - 1) {
        finish();
        return;
    }
    goTo(current + 1);
}

function back() {
    if (current > 0) goTo(current - 1);
}

function removeListeners() {
    if (keyHandler) {
        document.removeEventListener('keydown', keyHandler, true);
        keyHandler = null;
    }
    if (viewportHandler) {
        window.removeEventListener('resize', viewportHandler);
        document.removeEventListener('scroll', viewportHandler, true);
        viewportHandler = null;
    }
    if (placeRaf) {
        window.cancelAnimationFrame(placeRaf);
        placeRaf = 0;
    }
}

function finish() {
    if (!isOpen) return;
    isOpen = false;
    armed = false; // 引导只出现一次：任何形式的关闭（完成/跳过/Esc/关面板）都视为已读
    markCompleted();
    cleanupStep(STEPS[current]);
    removeListeners();
    dom.overlay.classList.remove('is-open');
    dom.overlay.classList.remove('is-ready');
    window.setTimeout(() => {
        if (!isOpen) dom.overlay.hidden = true;
    }, 220);
}

function onKeydown(event) {
    if (!isOpen) return;
    if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        finish();
        return;
    }
    if (event.key === 'ArrowRight') {
        event.preventDefault();
        event.stopPropagation();
        next();
        return;
    }
    if (event.key === 'ArrowLeft') {
        event.preventDefault();
        event.stopPropagation();
        back();
        return;
    }
    if (event.key !== 'Tab') return;
    // 引导是模态层：把 Tab 焦点限制在卡片内
    const focusables = Array.from(dom.card.querySelectorAll('button')).filter(
        (el) => !el.hidden && el.getClientRects().length
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    if (event.shiftKey) {
        if (active === first || !dom.card.contains(active)) {
            event.preventDefault();
            last.focus();
        }
    } else if (active === last || !dom.card.contains(active)) {
        event.preventDefault();
        first.focus();
    }
}

function show() {
    if (showTimer == null) return; // 只允许由 scheduleShow 的定时器触发
    showTimer = null;
    if (!armed || isOpen || hasCompleted() || !state.ui.isPanelOpen) return;
    current = 0;
    isOpen = true;
    // 引导从主列表讲起：重播时可能停在设置/已完成等子视图，先切回并收起菜单
    switchView('active');
    setFeatureMenuOpen(false);

    dom.overlay.hidden = false;
    dom.overlay.classList.remove('is-ready');
    renderDots();
    renderStep(0);
    placeStep();

    // 下一帧再开启过渡与淡入，避免首帧从默认位置滑过来
    window.requestAnimationFrame(() => {
        dom.overlay.classList.add('is-ready');
        dom.overlay.classList.add('is-open');
        dom.next.focus({ preventScroll: true });
    });
    // 面板滑动动画结束后再校准一次
    window.setTimeout(() => {
        if (isOpen) placeStep();
    }, 220);

    keyHandler = onKeydown;
    document.addEventListener('keydown', keyHandler, true);
    viewportHandler = schedulePlace;
    window.addEventListener('resize', viewportHandler);
    document.addEventListener('scroll', viewportHandler, true);
}

// 引导仅在首次出现：由 ui.js 在面板展开/收起后派发事件驱动（解耦，避免循环 import）
function scheduleShow() {
    if (!armed || isOpen || showTimer != null) return;
    showTimer = window.setTimeout(show, 260);
}

// 面板收起时若引导还开着，视为已读并一并关闭，避免「每次点开都引导」
function onPanelClosed() {
    if (isOpen) finish();
}

// 武装引导：绑定一次性监听并在面板展开后调度显示（maybeRunOnboarding 与重播共用）
function armOnboarding() {
    if (!ensureDom()) return;
    armed = true;

    if (!listenersBound) {
        // 引导期间不把点击冒泡给应用层：document 上的 click 监听会关闭「更多」菜单/到期弹窗，
        // 而第 5 步刚通过 prepare 打开菜单，冒泡会让它立刻被关掉
        dom.overlay.addEventListener('click', (event) => event.stopPropagation());
        dom.skip.addEventListener('click', finish);
        dom.skipText.addEventListener('click', finish);
        dom.next.addEventListener('click', next);
        dom.back.addEventListener('click', back);
        window.addEventListener('todo:panel-opened', scheduleShow);
        window.addEventListener('todo:panel-closed', onPanelClosed);
        listenersBound = true;
    }

    if (state.ui.isPanelOpen) {
        scheduleShow();
        return;
    }
    // 贴边模式：先自动展开面板，展开事件会触发引导显示
    openPanelWithLatestData();
}

export function maybeRunOnboarding() {
    if (hasCompleted()) return;
    armOnboarding();
}

// 重新观看引导：清除完成标记后原地重置引导层（整页 reload 会先闪一下主界面）
export function replayOnboarding() {
    try {
        window.localStorage.removeItem(ONBOARDING_KEY);
    } catch {
        /* ignore */
    }
    if (isOpen) cleanupStep(STEPS[current]);
    isOpen = false;
    removeListeners();
    if (dom.overlay) {
        dom.overlay.classList.remove('is-open');
        dom.overlay.classList.remove('is-ready');
        dom.overlay.hidden = true;
    }
    armOnboarding();
}

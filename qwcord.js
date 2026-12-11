 ==========================================
 QWCORD — Discord Visual & Profile Module
 Client-side visual customization only
 ==========================================

(() = {
    const STORAGE_KEY = 'QWCORD_CONFIG_V1';
    const STYLE_ID = 'qwcord-custom-theme';

    const DEFAULT_CONFIG = {
        customDisplayName '',
        accentColor '#3b82f6',
        secondaryBg '#101524',
        primaryBg '#0b0e17',
        enableCustomTheme true,
        enableVisualNitro true
    };

    function loadConfig() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return { ...DEFAULT_CONFIG };
            return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
        } catch {
            return { ...DEFAULT_CONFIG };
        }
    }

    function saveConfig(cfg) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
        } catch (err) {
            console.warn('[QWCORD] Failed to save config', err);
        }
    }

    let config = loadConfig();

    function isValidHex(color) {
        return typeof color === 'string' && ^#([0-9a-fA-F]{3}[0-9a-fA-F]{6})$.test(color.trim());
    }

    function applyTheme() {
        const existing = document.getElementById(STYLE_ID);
        if (existing) existing.remove();

        if (!config.enableCustomTheme) return;

        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = `
            root {
                --qwcord-accent ${config.accentColor};
                --brand-experiment ${config.accentColor} !important;
                --brand-experiment-560 ${config.accentColor} !important;
                --brand-500 ${config.accentColor} !important;
                --background-primary ${config.primaryBg} !important;
                --background-secondary ${config.secondaryBg} !important;
                --channeltextarea-background ${config.secondaryBg} !important;
            }

            [class=userPopoutOuter],
            [class=userProfileModalOuter],
            [class=profileBanner] {
                transition box-shadow 0.2s ease, border-color 0.2s ease;
            }

            [class=userPopoutOuter],
            [class=userProfileModalOuter] {
                border 1px solid color-mix(in srgb, ${config.accentColor} 55%, transparent) !important;
                box-shadow 0 8px 28px color-mix(in srgb, ${config.accentColor} 22%, transparent) !important;
            }
        `;
        (document.head  document.documentElement).appendChild(style);
    }

    function getWebpackRequire() {
        try {
            const chunk = window.webpackChunkdiscord_app;
            if (!Array.isArray(chunk)) return null;

            let wpRequire = null;
            chunk.push([
                [Symbol('qwcord_probe')],
                {},
                (req) = {
                    wpRequire = req;
                }
            ]);
            chunk.pop();
            return wpRequire;
        } catch {
            return null;
        }
    }

    function findUserStore() {
        const wpRequire = getWebpackRequire();
        if (!wpRequire  !wpRequire.c) return null;

        for (const moduleId of Object.keys(wpRequire.c)) {
            const mod = wpRequire.c[moduleId].exports;
            if (!mod) continue;

            const candidates = [mod, mod.default, mod.Z, mod.A].filter(Boolean);
            for (const cand of candidates) {
                if (
                    typeof cand.getCurrentUser === 'function' &&
                    typeof cand.getUser === 'function'
                ) {
                    return cand;
                }
            }
        }
        return null;
    }

    function applyVisualProfileTweaks() {
        try {
            const userStore = findUserStore();
            if (!userStore) return;

            const currentUser = userStore.getCurrentUser();
            if (!currentUser) return;

            if (config.enableVisualNitro) {
                if (typeof currentUser.premiumType === 'number' && currentUser.premiumType  2) {
                    currentUser.premiumType = 2;
                }
            }

            if (config.customDisplayName && config.customDisplayName.trim().length  0) {
                currentUser.globalName = config.customDisplayName.trim();
            }
        } catch {
             Безопасно игнорируем расхождения структуры при обновлениях клиента
        }
    }

    function openQuickMenu() {
        const nameInput = prompt(
            'QWCORD — Custom Display Name (leave empty to keep default)',
            config.customDisplayName
        );
        if (nameInput === null) return;

        const colorInput = prompt(
            'QWCORD — Accent HEX Color (e.g. #3b82f6, #a855f7, #10b981)',
            config.accentColor
        );
        if (colorInput === null) return;

        const nitroInput = prompt(
            'QWCORD — Enable Visual Nitro UI state (yes  no)',
            config.enableVisualNitro  'yes'  'no'
        );
        if (nitroInput === null) return;

        const themeInput = prompt(
            'QWCORD — Enable QWCORD Theme (yes  no)',
            config.enableCustomTheme  'yes'  'no'
        );
        if (themeInput === null) return;

        config.customDisplayName = nameInput.trim();
        if (isValidHex(colorInput)) {
            config.accentColor = colorInput.trim();
        }
        config.enableVisualNitro = nitroInput.trim().toLowerCase() !== 'no';
        config.enableCustomTheme = themeInput.trim().toLowerCase() !== 'no';

        saveConfig(config);
        applyTheme();
        applyVisualProfileTweaks();

        console.log('%c[QWCORD] Settings updated and saved.', 'color #3b82f6; font-weight bold;');
    }

    function bindHotkeys() {
        if (window.__QWCORD_HOTKEY_BOUND__) return;
        window.__QWCORD_HOTKEY_BOUND__ = true;

        window.addEventListener('keydown', (event) = {
            if (event.key === 'F8' && !event.repeat) {
                event.preventDefault();
                openQuickMenu();
            }
        });
    }

    function init() {
        applyTheme();
        applyVisualProfileTweaks();
        bindHotkeys();

        setInterval(() = {
            if (!document.getElementById(STYLE_ID) && config.enableCustomTheme) {
                applyTheme();
            }
            applyVisualProfileTweaks();
        }, 4000);

        console.log(
            '%c[QWCORD] Loaded. Press F8 inside Discord to configure.',
            'color #3b82f6; font-weight bold; font-size 13px;'
        );
    }

    const waitReady = setInterval(() = {
        if (document.body && window.webpackChunkdiscord_app) {
            clearInterval(waitReady);
            init();
        }
    }, 500);
})();
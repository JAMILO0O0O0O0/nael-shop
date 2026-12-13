<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="active" class="settings-overlay" @click.self="$emit('close')">
        <div class="settings-dialog">
          <div class="dialog-header">
            <h2><i class="fas fa-sliders-h"></i> {{ t('settings') }}</h2>
            <button class="close-btn" @click="$emit('close')"><i class="fas fa-times"></i></button>
          </div>

          <div class="dialog-body">
            <!-- Theme Section -->
            <div class="setting-group">
              <div class="setting-info">
                <i class="fas fa-moon"></i>
                <div>
                  <h4>{{ t('themeLabel') }}</h4>
                  <p>{{ t('themeDesc') }}</p>
                </div>
              </div>
              <button class="theme-toggle-btn" @click="$emit('toggle-theme')">
                <span :class="{ active: !isDark }">{{ t('light') }}</span>
                <span :class="{ active: isDark }">{{ t('dark') }}</span>
              </button>
            </div>

            <div class="divider"></div>

            <!-- Language Section -->
            <div class="setting-group">
              <div class="setting-info">
                <i class="fas fa-globe"></i>
                <div>
                  <h4>{{ t('languageLabel') }}</h4>
                  <p>{{ t('languageDesc') }}</p>
                </div>
              </div>
              <div class="lang-buttons">
                <button :class="{ active: lang === 'en' }" @click="$emit('change-lang', 'en')">English</button>
                <button :class="{ active: lang === 'ar' }" @click="$emit('change-lang', 'ar')">العربية</button>
              </div>
            </div>

            <div class="divider"></div>

            <!-- Admin Section -->
            <div class="setting-group">
              <div class="setting-info">
                <i class="fas fa-user-shield"></i>
                <div>
                  <h4>{{ t('adminAccessLabel') }}</h4>
                  <p v-if="!isAdminLoggedIn">{{ t('adminAccessDesc') }}</p>
                  <p v-else style="color: #10b981; font-weight: 600">{{ t('loggedInAsAdmin') }}</p>
                </div>
              </div>
              <div class="admin-btn-stack">
                <button v-if="!isAdminLoggedIn" class="admin-login-btn" @click="$emit('open-admin')">
                  {{ t('signInBtn') }}
                </button>
                <button v-else class="admin-login-btn logged-in" @click="$emit('open-admin')">
                  {{ t('openPanelBtn') }}
                </button>
                <button
                  v-if="isAdminLoggedIn"
                  class="admin-logout-btn"
                  @click="$emit('logout')"
                >
                  <i class="fas fa-sign-out-alt"></i> {{ t('logoutBtn') }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
defineProps({
  active: Boolean,
  lang: { type: String, required: true },
  isDark: { type: Boolean, required: true },
  isAdminLoggedIn: { type: Boolean, required: true },
  t: { type: Function, required: true }
})
defineEmits(['close', 'toggle-theme', 'change-lang', 'open-admin', 'logout'])
</script>

<style scoped>
.settings-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.settings-dialog {
  background: var(--card-bg, #ffffff);
  width: 100%;
  max-width: 420px;
  border-radius: 20px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
  overflow: hidden;
  transform-origin: center;
  border: 1px solid var(--border-color, #e2e8f0);
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--border-color, #e2e8f0);
}

.dialog-header h2 {
  font-size: 1.25rem;
  margin: 0;
  color: var(--text-main, #0f172a);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.close-btn {
  background: transparent;
  border: none;
  font-size: 1.2rem;
  color: var(--text-muted, #64748b);
  cursor: pointer;
  transition: color 0.2s ease;
}

.close-btn:hover {
  color: #ef4444;
}

.dialog-body {
  padding: 1rem 1.5rem 1.5rem;
}

.setting-group {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 0;
}

.setting-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.setting-info > i {
  font-size: 1.25rem;
  color: var(--primary, #2563eb);
  background: rgba(37, 99, 235, 0.1);
  padding: 0.6rem;
  border-radius: 12px;
}

.setting-info h4 {
  margin: 0 0 0.2rem 0;
  color: var(--text-main, #0f172a);
  font-size: 1rem;
}

.setting-info p {
  margin: 0;
  font-size: 0.85rem;
  color: var(--text-muted, #64748b);
}

.divider {
  height: 1px;
  background: var(--border-color, #e2e8f0);
  margin: 0.5rem 0;
}

/* ============================================
   THEME TOGGLE — clear in both light & dark
   ============================================ */
.theme-toggle-btn {
  display: flex;
  background: var(--toggle-hover, #e2e8f0); /* darker track so active pill pops */
  border-radius: 20px;
  padding: 0.2rem;
  border: 1px solid var(--border-color, #e2e8f0);
  cursor: pointer;
  transition: background 0.25s ease, border-color 0.25s ease;
}

html.dark-mode .theme-toggle-btn {
  background: #0f172a;              /* deep slate track */
  border-color: #475569;
}

.theme-toggle-btn span {
  padding: 0.4rem 0.8rem;
  border-radius: 16px;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-muted, #64748b);
  transition: all 0.3s ease;
  user-select: none;
}

html.dark-mode .theme-toggle-btn span {
  color: #94a3b8;
}

/* Active pill: solid primary so it's always visible */
.theme-toggle-btn span.active {
  background: var(--primary, #2563eb);
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.35);
}

html.dark-mode .theme-toggle-btn span.active {
  background: #3b82f6;              /* brighter blue in dark mode */
  color: #ffffff;
  box-shadow: 0 2px 10px rgba(59, 130, 246, 0.55);
}

/* Language Toggle */
.lang-buttons {
  display: flex;
  gap: 0.5rem;
}

.lang-buttons button {
  background: var(--toggle-bg, #f1f5f9);
  border: 1px solid var(--border-color, #e2e8f0);
  padding: 0.5rem 1rem;
  border-radius: 12px;
  font-weight: 600;
  font-size: 0.85rem;
  color: var(--text-muted, #64748b);
  cursor: pointer;
  transition: all 0.2s ease;
}

.lang-buttons button.active {
  background: var(--primary, #2563eb);
  color: white;
  border-color: var(--primary, #2563eb);
}

/* Admin Buttons Stack */
.admin-btn-stack {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  align-items: stretch;
  min-width: 120px;
}

/* Admin Button */
.admin-login-btn {
  background: var(--primary, #2563eb);
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 12px;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  transition: opacity 0.2s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
}

.admin-login-btn:hover {
  opacity: 0.9;
}

.admin-login-btn.logged-in {
  background: #10b981;
}

/* Logout Button - Red, beautiful design */
.admin-logout-btn {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 12px;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.25s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  box-shadow: 0 4px 10px -2px rgba(239, 68, 68, 0.35);
  position: relative;
  overflow: hidden;
}

.admin-logout-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.25), transparent);
  transition: left 0.5s ease;
}

.admin-logout-btn:hover {
  background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
  transform: translateY(-1px);
  box-shadow: 0 6px 14px -2px rgba(239, 68, 68, 0.5);
}

.admin-logout-btn:hover::before {
  left: 100%;
}

.admin-logout-btn:active {
  transform: translateY(0);
  box-shadow: 0 3px 8px -2px rgba(239, 68, 68, 0.4);
}

.admin-logout-btn i {
  font-size: 0.85rem;
}

/* Transitions */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>
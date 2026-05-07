<template>
  <div class="app-container" :class="{ 'light-theme': isLightTheme }">
    <div v-if="appStore.notification.show" class="notification" :class="appStore.notification.type">
      {{ appStore.notification.message }}
    </div>
    <nav class="main-nav" v-if="showNav">
      <div class="nav-left">
        <router-link to="/" class="logo">
          <img src="/src/image/TiGER.png" alt="TiGER" class="tiger-logo" />
        </router-link>
      </div>
      <div v-if="!isMobileMenuClosed" class="mobile-overlay" @click="toggleMobileMenu"></div>
      <div class="nav-center" :class="{ 'mobile-hidden': isMobileMenuClosed }">
        <router-link
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          @click="handleNavClick"
        >
          {{ item.name }}
        </router-link>
      </div>
      <button
        class="mobile-menu-btn"
        @click="toggleMobileMenu"
        :class="{ active: !isMobileMenuClosed }"
      >
        <span class="menu-icon"></span>
      </button>
      <div class="nav-right">
        <!-- 主题切换与调色盘入口：由于需要统一公司 TiGER 风格，暂时隐藏 -->
        <!-- <div class="theme-selector">
          <button class="theme-toggle" @click="cycleTheme">
            <span v-if="currentTheme === 'dark'">🌞</span>
            <span v-else-if="currentTheme === 'light'">🌙</span>
            <span v-else>🎨</span>
          </button>
          <div v-if="showColorPicker" class="color-picker-dropdown">
            <input type="color" v-model="customColor" @input="applyCustomTheme" />
          </div>
        </div> -->

        <template v-if="!userStore.isAuthenticated">
          <router-link to="/sign-in" class="sign-in">登录</router-link>
          <!-- [Disabled] 禁用公开注册 -->
          <!-- <router-link to="/sign-up" class="sign-up">注册</router-link> -->
        </template>
        <div v-else class="user-menu" @click="toggleUserMenu" ref="userMenuRef">
          <span class="username-display">{{ userStore.userInfo?.username }}</span>
          <div v-show="showUserMenu" class="user-dropdown">
            <router-link to="/profile" class="dropdown-item">个人信息</router-link>
            <router-link to="/change-password" class="dropdown-item">修改密码</router-link>
            <router-link
              v-if="userStore.userInfo?.role === 'admin'"
              to="/admin"
              class="dropdown-item admin-item"
            >
              后台管理
            </router-link>
            <button @click="handleLogout" class="dropdown-item">退出登录</button>
          </div>
        </div>
      </div>
    </nav>
    <main class="main-content" :class="{ 'no-nav': !showNav }">
      <router-view />
    </main>
    <FooterComponent v-if="showFooter" />
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, watch, onMounted, onUnmounted, computed, provide } from 'vue'
import FooterComponent from './components/FooterComponent.vue'
import { useUserStore } from './stores/modules/user'
import { useAppStore } from './stores/modules/app'
import { useRouter, useRoute } from 'vue-router'
import { markdownStyles } from './utils/markdown'
import mitt from 'mitt'

export default defineComponent({
  components: {
    FooterComponent,
  },
  setup() {
    const appStore = useAppStore()
    // [Mod] 强制默认为浅色主题，不再读取本地存储的 'dark'
    // const isLightTheme = ref(localStorage.getItem('theme') === 'light')
    const isLightTheme = ref(true)
    const userStore = useUserStore()
    const router = useRouter()
    const showUserMenu = ref(false)
    const userMenuRef = ref<HTMLElement | null>(null)
    const isMobileMenuClosed = ref(true)
    const isMobile = ref(false)
    const route = useRoute()
    const emitter = mitt()
    // [Mod] 默认当前主题为 light
    // const currentTheme = ref(localStorage.getItem('theme') || 'dark')
    const currentTheme = ref('light')
    const customColor = ref('#00ADD8')
    const showColorPicker = ref(false)

    const toggleTheme = () => {
      // [Mod] 禁用主题切换，保持浅色
      // isLightTheme.value = !isLightTheme.value
      // localStorage.setItem('theme', isLightTheme.value ? 'light' : 'dark')
      // emitter.emit('theme-change', isLightTheme.value)
    }

    const toggleUserMenu = () => {
      showUserMenu.value = !showUserMenu.value
    }
    const handleLogout = () => {
      userStore.$reset()
      showUserMenu.value = false
      router.push('/')
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.value && !userMenuRef.value.contains(event.target as Node)) {
        showUserMenu.value = false
      }
    }

    const checkMobile = () => {
      isMobile.value = window.innerWidth <= 768
      if (!isMobile.value) {
        isMobileMenuClosed.value = true
      }
    }

    const toggleMobileMenu = () => {
      isMobileMenuClosed.value = !isMobileMenuClosed.value
    }

    watch(
      isLightTheme,
      (newValue: boolean) => {
        document.body.className = newValue ? 'light-theme' : ''
      },
      { immediate: true },
    )

    onMounted(async () => {
      document.addEventListener('click', handleClickOutside)
      if (userStore.isAuthenticated) {
        try {
          await userStore.fetchUserProfile()
        } catch (error) {
          console.error('Failed to fetch user profile:', error)
        }
      }
      checkMobile()
      window.addEventListener('resize', checkMobile)
      const styleEl = document.createElement('style')
      styleEl.innerHTML = markdownStyles
      document.head.appendChild(styleEl)
      applyTheme(currentTheme.value)
    })

    onUnmounted(() => {
      document.removeEventListener('click', handleClickOutside)
    })

    // 根据用户角色显示不同的导航项
    const navItems = computed(() => {
      const items = [{ path: '/contests', name: '考试' }]
      // 只有管理员可以看到测评
      if (userStore.userInfo?.role === 'admin') {
        items.push({ path: '/submissions', name: '测评' })
      }
      return items
    })

    const handleNavClick = () => {
      if (isMobile.value) {
        isMobileMenuClosed.value = true
      }
    }

    const showFooter = computed(() => {
      return route.path === '/'
    })

    const showNav = computed(() => {
      // 隐藏做题页面的导航栏
      return !route.path.match(/^\/contest\/[^\/]+\/problem\/[^\/]+$/)
    })

    provide('isLightTheme', isLightTheme)

    const cycleTheme = () => {
      const themes = ['dark', 'light', 'custom']
      const currentIndex = themes.indexOf(currentTheme.value)
      const nextIndex = (currentIndex + 1) % themes.length
      currentTheme.value = themes[nextIndex]

      if (currentTheme.value === 'custom') {
        showColorPicker.value = true
      } else {
        showColorPicker.value = false
        localStorage.setItem('theme', currentTheme.value)
        applyTheme(currentTheme.value)
      }
    }

    const applyCustomTheme = () => {
      // document.body.style.background = `linear-gradient(135deg, ${customColor.value} 0%, #2f495e 100%)`
      // document.body.style.setProperty('--primary-color', customColor.value)
      localStorage.setItem('customColor', customColor.value)
    }

    const applyTheme = (theme: string) => {
      if (theme === 'custom') {
        const savedColor = localStorage.getItem('customColor')
        if (savedColor) {
          customColor.value = savedColor
          applyCustomTheme()
        }
      } else {
        document.body.style.background = ''
        // document.body.style.setProperty('--primary-color', '#42b983')
        document.body.style.removeProperty('--primary-color') // 移除 JS 强制覆盖，让 CSS 变量生效
        document.body.className = theme === 'light' ? 'light-theme' : ''
      }
    }

    return {
      appStore,
      isLightTheme,
      toggleTheme,
      userStore,
      showUserMenu,
      userMenuRef,
      toggleUserMenu,
      handleLogout,
      isMobileMenuClosed,
      toggleMobileMenu,
      navItems,
      handleNavClick,
      showFooter,
      showNav,
      cycleTheme,
      showColorPicker,
      customColor,
      applyCustomTheme,
      applyTheme,
      currentTheme,
    }
  },
})
</script>

<style>
:root {
    /* 1. 核心品牌色 (Brand Blue) - 用于 Logo、按钮、高亮 */
    --c50: #f0f7ff;/* 最浅蓝，用于极淡背景 */
    --c100: #e0f0fe;
    --c200: #bae2fd;
    --c300: #7ccbfd;
    --c400: #36b2fa;
    --c500: #0ea5e9;
    --c600: #0284c7;/* [PRIMARY] 核心主色 */
    --c700: #0369a1;
    --c800: #075985;
    --c900: #0c4a6e;/* [DARK BG] 深色背景 */
    --c950: #082f49;/* [DARK TEXT] 最深文字 */
    /* 2. 背景中性色 (Slate) - 用于网页整体背景 */
    --slate-50:  #F8FAFC; 
    --slate-100: #F1F5F9;
    --slate-200: #E2E8F0;
    --slate-300: #CBD5E1; /* 滚动条颜色 */
    --slate-900: #0F172A;
    --primary-color-rgb: 2, 132, 199;

  /* [主色调] Keybase Green: 核心品牌色，用于主要按钮、选中状态和重要强调 */
  /* 对应 UI: 登录/注册按钮背景、导航栏链接悬停、Switch 开关激活状态 */
  /* --primary-color: #42b983; */
  --primary-color: #0284c7;

  /* [深色背景] 用于 Dark Mode 下的全局页面背景 */
  /* --bg-dark: #1a1a1a; */
  --bg-dark: #0c4a6e;

  /* [浅色背景变量] 注意：此处原定义为绿色(#42b983)，在实际使用中可能作为强调背景 */
  /* 若需纯白背景通常使用内联或 base.css 中的 var(--white) */
  /* --bg-light: #42b983; */
  --bg-light: #f0f7ff;

  /* [浅色文字] 纯白: 用于深色背景上的主要文本 */
  /* 对应 UI: 深色模式下的正文、导航栏链接默认颜色 */
  /* --text-light: #ffffff; */
  --text-light: #ffffff;

  /* [深色文字] 深蓝灰: 用于浅色背景上的主要文本 */
  /* 对应 UI: 浅色模式下的正文、代码块文本 */
  /* --text-dark: #2c3e50; */
  --text-dark: #082f49;
  --text-primary: #082f49;
  --text-secondary: #475569;

  /* [灰色文字] 次要文本颜色 */
  /* 对应 UI: 辅助说明、未选中状态、Placeholders */
  /* --text-gray: #8a8a8a; */
  --text-gray: #94a3b8;

  /* [导航栏背景-深色] 黑色半透明 */
  /* 对应 UI: 顶部导航栏在深色模式下的玻璃拟态背景 */
  /* --nav-bg-dark: rgba(0, 0, 0, 0.2); */
  --nav-bg-dark: rgba(12, 74, 110, 0.8);

  /* [导航栏背景-浅色] 白色半透明 */
  /* 对应 UI: 顶部导航栏在浅色模式下的玻璃拟态背景 */
  /* --nav-bg-light: rgba(255, 255, 255, 0.1); */
  --nav-bg-light: rgba(255, 255, 255, 0.95);
}

body {
  
  margin: 0;
  /* [Deep Dark Background - Deprecated] */
  /* background: linear-gradient(135deg, #1a1a1a 0%, #2f495e 100%); */
  
  /* [TiGER Light Background - Default] */
  /* 使用浅色背景作为默认值 (源自 TiGER Web "八大核心模块" 部分的背景色) */
  /* 颜色: bg-slate-50, 即 #F8FAFC */
  background: var(--slate-50);
  
  /* [Dark Text - Default] */
  /* color: var(--text-light); */
  color: var(--text-dark);
  
  transition: all 0.3s ease;
}

/* [Light Theme Class - Deprecated/Merged] */
/* 现在的默认 body 已经是浅色样式，因此不再需要单独的 light-theme 类覆盖 */
/* body.light-theme {
  background: linear-gradient(135deg, #42b983 0%, #2f495e 100%);
  color: var(--text-dark);
} */

.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.main-nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 2rem;
  background-color: var(--nav-bg-dark);
  backdrop-filter: blur(10px);
  position: fixed;
  width: 100%;
  box-sizing: border-box;
  top: 0;
  z-index: 1000;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.light-theme .main-nav {
  background-color: var(--nav-bg-light);
  border-bottom: 1px solid var(--slate-200);
}

.nav-left .logo {
  display: flex;
  align-items: center;
}

.tiger-logo {
  height: 3rem;
  width: auto;
}

.nav-center {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 2rem;
}

.nav-center a {
  color: var(--text-light);
  text-decoration: none;
  font-weight: 500;
  font-size: 1.125rem;
  transition: color 0.3s;
  padding: 0.5rem 0;
  border-bottom: 2px solid transparent;
}

.nav-center a:hover {
  color: var(--primary-color);
  border-bottom-color: var(--primary-color);
}

.nav-right {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.theme-toggle {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.2rem;
  padding: 0.5rem;
  color: var(--text-light);
  transition: transform 0.3s;
}

.theme-toggle:hover {
  transform: rotate(30deg);
}

.nav-right a {
  padding: 0.5rem 1rem;
  border-radius: 4px;
  text-decoration: none;
  transition: all 0.3s;
}

.sign-in {
  color: var(--text-light);
}

.sign-up {
  background-color: var(--primary-color);
  color: var(--bg-dark);
}

.sign-up:hover {
  opacity: 0.9;
}

.light-theme .nav-center a,
.light-theme .sign-in,
.light-theme .theme-toggle {
  /* [Fix] 浅色模式下导航栏背景变白，文字必须变黑 */
  /* color: var(--text-light); */
  color: var(--text-dark);
}

.main-content {
  flex: 1;
}

.main-content.no-nav {
  margin-top: 0;
  padding-top: 0;
}

.user-menu {
  position: relative;
  cursor: pointer;
}

.username-display {
  padding: 0.5rem 1rem;
  color: var(--text-light);
  font-weight: 500;
  border-radius: 4px;
  transition: all 0.3s;
}

.username-display:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.light-theme .username-display {
  color: var(--text-dark);
}

.light-theme .username-display:hover {
  background-color: var(--slate-100);
}

.user-dropdown {
  position: absolute;
  top: 100%;
  right: 0;
  background: white;
  backdrop-filter: blur(10px);
  border-radius: 8px;
  padding: 0.5rem 0;
  min-width: 150px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border: 1px solid var(--slate-200);
}

.dropdown-item {
  display: block;
  padding: 0.5rem 1rem;
  color: var(--text-dark);
  text-decoration: none;
  transition: background-color 0.3s;
}

.dropdown-item:hover {
  background-color: var(--slate-100);
}

button.dropdown-item {
  width: 100%;
  text-align: left;
  background: none;
  border: none;
  font: inherit;
  cursor: pointer;
}

.nav-left,
.nav-right {
  z-index: 1;
}

.notification {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  padding: 1rem 2rem;
  border-radius: 4px;
  z-index: 1001;
  animation: slideUp 0.3s ease-out;
  color: white;
  min-width: 200px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

@keyframes slideUp {
  from {
    transform: translate(-50%, 100%);
    opacity: 0;
  }
  to {
    transform: translate(-50%, 0);
    opacity: 1;
  }
}

.notification.success {
  background-color: #00ADD8;
}

.notification.error {
  background-color: #ff4d4f;
}

.notification.info {
  background-color: #1890ff;
}

.notification.warning {
  background-color: #faad14;
}

.mobile-menu-btn {
  display: none;
  background: none;
  border: none;
  color: var(--text-light);
  font-size: 1.5rem;
  padding: 0.5rem;
  cursor: pointer;
  z-index: 1000;
}

@media (max-width: 768px) {
  .nav-center {
    position: fixed;
    left: 50%;
    top: 64px;
    transform: translateX(-50%) translateY(-100%);
    width: 200px;
    background: #2c3e50;
    border-radius: 0 0 12px 12px;
    flex-direction: column;
    padding: 8px;
    gap: 4px;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    z-index: 100;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    pointer-events: none;
  }

  .light-theme .nav-center {
    background: white;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  }

  .nav-center:not(.mobile-hidden) {
    transform: translateX(-50%) translateY(0);
    pointer-events: auto;
  }

  .mobile-hidden {
    transform: translateX(-50%) translateY(-100%);
    opacity: 0;
    pointer-events: none;
  }

  .nav-center a {
    color: var(--text-light);
    text-decoration: none;
    padding: 10px 16px;
    text-align: center;
    border-radius: 6px;
    transition: all 0.2s;
    font-size: 0.95rem;
    width: 100%;
    box-sizing: border-box;
  }

  .light-theme .nav-center a {
    color: var(--text-dark);
  }

  .nav-center a:hover,
  .nav-center a.router-link-active {
    background: var(--primary-color);
    color: white;
  }

  .mobile-overlay {
    position: fixed;
    top: 64px;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.3);
    z-index: 99;
    opacity: 0;
    animation: fadeIn 0.2s forwards;
  }

  .mobile-menu-btn {
    display: block;
    position: absolute;
    right: 1rem;
    width: 40px;
    height: 40px;
    padding: 8px;
    z-index: 101;
    border-radius: 8px;
    /* [Add] 移动端菜单按钮在浅色模式下的颜色适配 */
    color: var(--text-light);
  }

  .light-theme .mobile-menu-btn {
    color: var(--text-dark);
  }

  .mobile-menu-btn:hover {
    background: rgba(255, 255, 255, 0.1);
  }

  .menu-icon {
    position: relative;
    display: block;
    width: 20px;
    height: 2px;
    background: var(--text-light);
    margin: 10px auto;
    transition: all 0.3s;
  }

  .menu-icon::before,
  .menu-icon::after {
    content: '';
    position: absolute;
    width: 20px;
    height: 2px;
    background: var(--text-light);
    transition: all 0.3s;
  }

  .menu-icon::before {
    top: -6px;
  }

  .menu-icon::after {
    top: 6px;
  }

  .mobile-menu-btn.active .menu-icon {
    background: transparent;
  }

  .mobile-menu-btn.active .menu-icon::before {
    transform: rotate(45deg);
    top: 0;
  }

  .mobile-menu-btn.active .menu-icon::after {
    transform: rotate(-45deg);
    top: 0;
  }

  .nav-right {
    margin-right: 3.5rem;
  }
}

.admin-item {
  color: var(--primary-color) !important;
  font-weight: 500;
}

.light-theme .admin-item {
  color: var(--primary-color) !important;
}

.admin-item:hover {
  background: rgba(var(--primary-color-rgb), 0.1) !important;
}

.theme-selector {
  position: relative;
}

.color-picker-dropdown {
  position: absolute;
  top: 50%;
  right: 100%;
  padding: 10px;
  background: var(--nav-bg-dark);
  border-radius: 4px;
  margin-right: 5px;
  transform: translateY(-50%);
}

.color-picker-dropdown input[type='color'] {
  width: 40px;
  height: 40px;
  padding: 0;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
</style>

<template>
  <footer class="footer">
    <div class="footer-content">
      <div class="footer-top">
        <div class="brand-info">
          <img src="/images/logo/GOJ_LOGO.png" alt="Logo" class="footer-logo">
          <div class="brand-text">
            <h3>{{ settings.title }}</h3>
            <p>{{ settings.subtitle }}</p>
          </div>
        </div>
        <div class="footer-nav">
          <div class="nav-group">
            <h4>平台</h4>
            <router-link to="/problems">题目列表</router-link>
            <router-link to="/contests">比赛中心</router-link>
            <router-link to="/rank">排名榜</router-link>
          </div>
          <div class="nav-group">
            <h4>支持</h4>
            <router-link to="/about">关于我们</router-link>
            <a :href="'mailto:' + settings.email">联系我们</a>
            <a :href="settings.github" target="_blank">GitHub</a>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <div class="copyright">
          <p>Copyright © {{ new Date().getFullYear() }} {{ settings.subtitle }} & {{ settings.github.split('/').pop() }}. All rights reserved.</p>
        </div>
        <div class="legal" v-if="settings.icp">
          <a :href="settings.icpLink" target="_blank">{{ settings.icp }}</a>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  width: 100%;
  background: linear-gradient(to bottom, transparent, rgba(0, 0, 0, 0.2));
  background-color: var(--nav-bg-dark);
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  padding: 3rem 1.5rem 1.5rem;
  margin-top: auto;
  color: var(--text-light);
}

.footer-content {
  max-width: 1200px;
  margin: 0 auto;
}

.footer-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 3rem;
  gap: 2rem;
}

.brand-info {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.footer-logo {
  height: 50px;
  width: auto;
  filter: drop-shadow(0 0 8px rgba(var(--primary-color-rgb), 0.3));
}

.brand-text h3 {
  margin: 0;
  font-size: 1.4rem;
  font-weight: 600;
  background: linear-gradient(120deg, var(--primary-color), #00d2ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.brand-text p {
  margin: 0.5rem 0 0;
  font-size: 0.9rem;
  opacity: 0.6;
}

.footer-nav {
  display: flex;
  gap: 4rem;
}

.nav-group h4 {
  margin: 0 0 1.2rem;
  font-size: 1rem;
  font-weight: 600;
  color: var(--primary-color);
}

.nav-group a {
  display: block;
  color: var(--text-light);
  text-decoration: none;
  font-size: 0.9rem;
  margin-bottom: 0.8rem;
  opacity: 0.6;
  transition: all 0.3s ease;
}

.nav-group a:hover {
  opacity: 1;
  color: var(--primary-color);
  transform: translateX(4px);
}

.footer-bottom {
  padding-top: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
  opacity: 0.5;
}

.footer-bottom p {
  margin: 0;
}

.legal a {
  color: inherit;
  text-decoration: none;
}

.legal a:hover {
  text-decoration: underline;
}

@media (max-width: 768px) {
  .footer {
    padding: 2rem 1rem 1.5rem;
  }

  .footer-top {
    flex-direction: column;
    gap: 2.5rem;
    margin-bottom: 2rem;
  }

  .footer-nav {
    gap: 2rem;
    width: 100%;
    justify-content: space-between;
  }

  .footer-bottom {
    flex-direction: column;
    text-align: center;
    gap: 1rem;
  }
}
</style>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { http } from '@/utils/http'
import type { WebsiteSettings } from '@/api/website'

const settings = ref<WebsiteSettings>({
  title: '全析智算笔试系统',
  subtitle: '杭州全析智算科技有限公司',
  icp: '',
  icpLink: '',
  about: '提供考试评测服务。',
  email: '2608789424@qq.com',
  github: 'https://github.com/langXzym',
  feature1: '',
  feature2: '',
  feature3: ''
})

onMounted(async () => {
  try {
    const response = await http.get('/website/settings')
    if (response.code === 200) {
      settings.value = response.data
      localStorage.setItem('websiteSettings', JSON.stringify(response.data))
    }
  } catch (error) {
    console.error('获取网站设置失败:', error)
    const savedSettings = localStorage.getItem('websiteSettings')
    if (savedSettings) {
      settings.value = JSON.parse(savedSettings)
    }
  }
})
</script>

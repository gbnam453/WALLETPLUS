// 다크모드 초기화 유틸리티
export function initTheme() {
  const savedTheme = localStorage.getItem('theme')
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  
  const root = document.documentElement
  root.classList.remove('dark', 'light')
  
  // theme-color 메타 태그 업데이트
  const updateThemeColor = (color, statusBarStyle) => {
    let themeColorMeta = document.querySelector('meta[name="theme-color"]')
    if (!themeColorMeta) {
      themeColorMeta = document.createElement('meta')
      themeColorMeta.name = 'theme-color'
      document.head.appendChild(themeColorMeta)
    }
    themeColorMeta.content = color

    let appleStatusBarStyleMeta = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')
    if (!appleStatusBarStyleMeta) {
      appleStatusBarStyleMeta = document.createElement('meta')
      appleStatusBarStyleMeta.name = 'apple-mobile-web-app-status-bar-style'
      document.head.appendChild(appleStatusBarStyleMeta)
    }
    appleStatusBarStyleMeta.content = statusBarStyle
  }
  
  if (savedTheme) {
    if (savedTheme === 'dark') {
      root.classList.add('dark')
      updateThemeColor('#000000', 'black-translucent')
    } else {
      root.classList.add('light')
      updateThemeColor('#0097FF', 'default')
    }
  } else {
    if (prefersDark) {
      root.classList.add('dark')
      updateThemeColor('#000000', 'black-translucent')
    } else {
      updateThemeColor('#0097FF', 'default')
    }
  }
}


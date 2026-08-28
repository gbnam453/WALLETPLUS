import { useState, useEffect } from 'react'
import { Moon, Sun } from 'lucide-react'
import '../styles/DarkModeToggle.css'

function DarkModeToggle() {
  const [isDark, setIsDark] = useState(false)

  const updateThemeColor = (color) => {
    // theme-color 메타 태그 업데이트 (사파리 최적화)
    // 모든 theme-color 메타 태그 찾기
    const existingMetas = document.querySelectorAll('meta[name="theme-color"]')
    
    if (existingMetas.length > 0) {
      // 기존 메타 태그 업데이트
      existingMetas.forEach(meta => {
        meta.setAttribute('content', color)
      })
    } else {
      // 메타 태그가 없으면 새로 생성
      const themeColorMeta = document.createElement('meta')
      themeColorMeta.name = 'theme-color'
      themeColorMeta.content = color
      document.head.appendChild(themeColorMeta)
    }
    
    // iOS Safari를 위한 apple-mobile-web-app-status-bar-style 업데이트
    const statusBarStyle = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')
    if (statusBarStyle) {
      // 다크모드일 때는 black-translucent, 라이트 모드일 때는 default (흰색 배경)
      statusBarStyle.content = color === '#000000' ? 'black-translucent' : 'default'
    } else {
      // 메타 태그가 없으면 생성
      const statusBarMeta = document.createElement('meta')
      statusBarMeta.name = 'apple-mobile-web-app-status-bar-style'
      statusBarMeta.content = color === '#000000' ? 'black-translucent' : 'default'
      document.head.appendChild(statusBarMeta)
    }
  }

  useEffect(() => {
    // localStorage에서 저장된 설정 확인
    const savedTheme = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    
    // 저장된 설정이 있으면 사용, 없으면 시스템 설정 사용
    const shouldBeDark = savedTheme === 'dark' || (!savedTheme && prefersDark)
    
    setIsDark(shouldBeDark)
    
    // HTML 요소에 클래스 추가/제거
    const root = document.documentElement
    root.classList.remove('dark', 'light')
    
    if (savedTheme) {
      // 저장된 설정이 있으면 명시적으로 클래스 추가
      if (savedTheme === 'dark') {
        root.classList.add('dark')
        updateThemeColor('#000000')
      } else {
        root.classList.add('light')
        updateThemeColor('#FFFFFF')
      }
    } else {
      // 저장된 설정이 없으면 시스템 설정 사용
      if (prefersDark) {
        root.classList.add('dark')
        updateThemeColor('#000000')
      } else {
        updateThemeColor('#FFFFFF')
      }
    }
    
    // 시스템 설정 변경 감지 (저장된 설정이 없을 때만)
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (e) => {
      if (!localStorage.getItem('theme')) {
        setIsDark(e.matches)
        const root = document.documentElement
        root.classList.remove('dark', 'light')
        if (e.matches) {
          root.classList.add('dark')
          updateThemeColor('#000000')
        } else {
          updateThemeColor('#FFFFFF')
        }
      }
    }
    
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  const toggleDarkMode = () => {
    const newIsDark = !isDark
    setIsDark(newIsDark)
    
    // localStorage에 저장
    localStorage.setItem('theme', newIsDark ? 'dark' : 'light')
    
    // HTML 요소에 클래스 추가/제거
    const root = document.documentElement
    root.classList.remove('dark', 'light')
    if (newIsDark) {
      root.classList.add('dark')
      updateThemeColor('#000000')
    } else {
      root.classList.add('light')
      updateThemeColor('#FFFFFF')
    }
  }

  return (
    <button
      className="dark-mode-toggle"
      onClick={toggleDarkMode}
      aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}

export default DarkModeToggle


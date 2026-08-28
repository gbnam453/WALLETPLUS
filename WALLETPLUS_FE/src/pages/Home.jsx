import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Instagram } from 'lucide-react'
import MembershipCard from '../components/MembershipCard'
import DarkModeToggle from '../components/DarkModeToggle'
import packageJson from '../../package.json'
import '../styles/Home.css'

const memberships = [
  { brand: 'KT', type: 'kt', bgColor: '#2cbbb6', fgColor: '#ffffff' },
  { brand: 'SKT', type: 'skt', bgColor: '#3718CD', fgColor: '#ffffff' },
  { brand: 'LG U+', type: 'uplus', bgColor: '#E9047C', fgColor: '#ffffff' },
  { brand: 'GS25', type: 'gs25', bgColor: '#007CFF', fgColor: '#ffffff' },
  { brand: 'CU', type: 'cu', bgColor: '#592681', fgColor: '#ffffff' },
  { brand: '세븐일레븐', type: '7eleven', bgColor: '#168633', fgColor: '#ffffff' },
  { brand: '이마트24', type: 'emart24', bgColor: '#4E5051', fgColor: '#ffffff' },
  { brand: '메가박스', type: 'megabox', bgColor: '#342567', fgColor: '#ffffff' },
  { brand: 'CGV', type: 'cgv', bgColor: '#ED3124', fgColor: '#ffffff' },
  { brand: '롯데시네마', type: 'lottecinema', bgColor: '#FFFFFF', fgColor: '#000000' },
  { brand: '빽다방', type: 'paik', bgColor: '#001F60', fgColor: '#ffffff' },
  { brand: '메가MGC커피', type: 'megacoffee', bgColor: '#FED700', fgColor: '#000000' },
  { brand: '코스트코', type: 'costco', bgColor: '#2A669F', fgColor: '#ffffff' },
  { brand: 'L.POINT', type: 'lpoint', bgColor: '#0091FF', fgColor: '#ffffff' },
  { brand: '해피포인트', type: 'happypoint', bgColor: '#0D0F85', fgColor: '#ffffff' },
  { brand: 'CJ ONE', type: 'cjone', bgColor: '#1C1825', fgColor: '#ffffff' },
  { brand: 'OK캐쉬백', type: 'okcashbag', bgColor: '#FFFFFF', fgColor: '#000000' },
  { brand: '월렛플러스', type: 'customblue', bgColor: '#0097FF', fgColor: '#ffffff' },
  { brand: '월렛플러스', type: 'customwhite', bgColor: '#FFFFFF', fgColor: '#000000' }
]

function Home() {
  const navigate = useNavigate()
  const location = useLocation()
  const [isDark, setIsDark] = useState(false)
  const [showMemberships, setShowMemberships] = useState(location.state?.showMemberships || false)

  useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains('dark'))
    }
    
    checkDarkMode()
    
    const observer = new MutationObserver(() => {
      checkDarkMode()
    })
    
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    })
    
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (location.state?.showMemberships) {
      setShowMemberships(true)
      // state를 초기화하여 뒤로가기 시 스플래시가 표시되지 않도록
      window.history.replaceState({}, '', '/')
      // 홈으로 돌아올 때 항상 카드 리스트를 맨 위부터 보여주기
      window.scrollTo(0, 0)
    }
  }, [location.state])

  useEffect(() => {
    // 스플래시 화면일 때 스크롤 방지
    if (!showMemberships) {
      document.body.style.overflow = 'hidden'
      window.scrollTo(0, 0)
    } else {
      // 멤버십 리스트가 보일 때 스크롤 허용
      document.body.style.overflow = ''
      window.scrollTo(0, 0)
    }

    // 컴포넌트 언마운트 시 스크롤 복원
    return () => {
      document.body.style.overflow = ''
    }
  }, [showMemberships])

  const handleShowMemberships = () => {
    setShowMemberships(true)
  }

  const handleLogoClick = () => {
    setShowMemberships(false)
  }

  const handleCardClick = (membership) => {
    if (membership.type === 'customblue' || membership.type === 'customwhite') {
      navigate(`/add/custom/${membership.type}`)
    } else {
      navigate(`/add/${membership.type}`, { state: { brand: membership.brand } })
    }
  }

  return (
    <div className="home">
      {/* 헤더 */}
      <motion.header 
        className="home-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15 }}
      >
        <div className="header-content">
          <div className="header-title">
            <button 
              className="logo-link"
              onClick={handleLogoClick}
              type="button"
            >
              <img 
                src={isDark ? "/images/icons/dark.png" : "/images/icons/light.png"}
                alt="월렛플러스"
                className="logo-icon-img"
                onError={(e) => {
                  e.target.style.display = 'none'
                }}
              />
            </button>
          </div>
          <div className="header-actions">
            <a
              className="social-link"
              href="https://www.instagram.com/walletplus.official?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WalletPlus 인스타그램"
            >
              <Instagram className="social-icon" size={16} />
            </a>
            <DarkModeToggle />
          </div>
        </div>
      </motion.header>

      {/* 스플래시 섹션 */}
      <AnimatePresence mode="wait">
        {!showMemberships && (
          <motion.section 
            className="splash-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30, scale: 0.95 }}
            transition={{ 
              delay: 0, 
              duration: 0.25,
              ease: [0.25, 0.46, 0.45, 0.94]
            }}
          >
            <div className="splash-content">
              <h2 className="splash-title">추가는 간편하게.</h2>
              <h2 className="splash-title">적립은 더 빠르게.</h2>
              
              <p className="splash-subtitle">
                월렛플러스에서 제공하는 멤버십은 각 브랜드에서 공식적으로 제공하는 멤버십이 아니기 때문에 인식에 문제가 생기거나 이용에 제한이 있을 수 있어요.
              </p>
              
              <motion.button
                className="splash-add-button"
                onClick={handleShowMemberships}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.3 }}
              >
                시작하기
              </motion.button>
            </div>
            
            <div className="splash-copyright">
              Copyright 2025 gbnam. All rights reserved.
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* 멤버십 목록 */}
      <AnimatePresence>
        {showMemberships && (
          <motion.div 
            className="membership-list"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ 
              duration: 0.3, 
              ease: [0.25, 0.46, 0.45, 0.94],
              delay: 0.05
            }}
            layout
          >
          {memberships.map((membership, index) => (
            <motion.div
              key={membership.type}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ 
                delay: 0.05 + index * 0.02,
                duration: 0.25,
                ease: [0.25, 0.46, 0.45, 0.94]
              }}
            >
              <MembershipCard
                brand={membership.brand}
                type={membership.type}
                bgColor={membership.bgColor}
                fgColor={membership.fgColor}
                onClick={() => handleCardClick(membership)}
              />
            </motion.div>
          ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 버전 정보 */}
      {showMemberships && (
        <div className="version-info">
          {packageJson.version} gbnam
        </div>
      )}

      {/* 하단 여백 */}
      <div className="home-bottom-spacer" />
    </div>
  )
}

export default Home


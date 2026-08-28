import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import '../styles/MembershipCard.css'

function MembershipCard({ brand, type, bgColor, fgColor, onClick }) {
  const logoPath = `/images/logos/logo_${type}.png`
  const stripPath = `/images/strips/strip_${type}.png`
  
  // 배경색을 RGB로 변환하여 투톤 그라데이션 생성
  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null
  }

  const rgb = hexToRgb(bgColor)
  // 상단을 밝게 만들기 위해 RGB 값 증가
  const lighterRgb = rgb ? {
    r: Math.min(255, rgb.r + 40),
    g: Math.min(255, rgb.g + 40),
    b: Math.min(255, rgb.b + 40)
  } : null

  const topColor = lighterRgb ? `rgb(${lighterRgb.r}, ${lighterRgb.g}, ${lighterRgb.b})` : bgColor
  const bottomColor = bgColor

  return (
    <motion.div
      className="membership-card"
      style={{
        '--bg-color': bgColor,
        '--fg-color': fgColor,
        '--top-color': topColor,
        '--bottom-color': bottomColor,
        willChange: 'transform'
      }}
      onClick={onClick}
    >
      <div className="card-inner">
        {/* 왼쪽 상단: 로고 */}
        <div className="card-logo-container">
          {logoPath && (
            <img 
              src={logoPath} 
              alt={brand}
              className="card-logo"
              onError={(e) => {
                e.target.style.display = 'none'
              }}
            />
          )}
        </div>
        
        {/* 우측 상단: 추가하기 버튼 */}
        <div className="card-add-container">
          <span className="card-add-text">추가하기</span>
          <ChevronRight size={18} className="card-add-arrow" />
        </div>
      </div>
      
      {/* 하단 중앙: 스트립 이미지 */}
      <div className="card-strip-container">
        {stripPath && (
          <img 
            src={stripPath} 
            alt=""
            className="card-strip"
            onError={(e) => {
              e.target.style.display = 'none'
            }}
          />
        )}
      </div>
    </motion.div>
  )
}

export default MembershipCard

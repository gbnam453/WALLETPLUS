import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Download, AlertCircle } from 'lucide-react'
import BarcodePreview from '../components/BarcodePreview'
import { getPassUrl } from '../config/api'
import '../styles/MembershipAdd.css'

const PASS_COLORS = {
  kt: { bg: '#2cbbb6', text: '#ffffff' },
  skt: { bg: '#3718CD', text: '#ffffff' },
  uplus: { bg: '#E9047C', text: '#ffffff' },
  gs25: { bg: '#007CFF', text: '#ffffff' },
  cu: { bg: '#592681', text: '#ffffff' },
  '7eleven': { bg: '#168633', text: '#ffffff' },
  emart24: { bg: '#4E5051', text: '#ffffff' },
  megabox: { bg: '#342567', text: '#ffffff' },
  cgv: { bg: '#ED3124', text: '#ffffff' },
  lottecinema: { bg: '#FFFFFF', text: '#000000' },
  paik: { bg: '#001F60', text: '#ffffff' },
  megacoffee: { bg: '#FED700', text: '#000000' },
  costco: { bg: '#2A669F', text: '#ffffff' },
  lpoint: { bg: '#0091FF', text: '#ffffff' },
  happypoint: { bg: '#0D0F85', text: '#ffffff' },
  cjone: { bg: '#1C1825', text: '#ffffff' },
  okcashbag: { bg: '#FFFFFF', text: '#000000' },
  customblue: { bg: '#0097FF', text: '#ffffff' },
  customwhite: { bg: '#FFFFFF', text: '#000000' }
}

function CustomMembershipAdd() {
  const { type } = useParams()
  const navigate = useNavigate()

  const [brandName, setBrandName] = useState('')
  const [name, setName] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [format, setFormat] = useState('code128')
  const [displayFormat, setDisplayFormat] = useState('group4')
  const [customDisplay, setCustomDisplay] = useState('')
  const [error, setError] = useState('')

  // 화면 진입 시 항상 맨 위에서 시작
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const displayCardNumber = () => {
    if (displayFormat === 'plain') return cardNumber
    if (displayFormat === 'group8') {
      return cardNumber.replace(/(.{8})(?!$)/g, '$1 ')
    }
    if (displayFormat === 'custom') return customDisplay
    return cardNumber.replace(/(.{4})(?!$)/g, '$1 ')
  }

  const isFormValid = brandName.trim() && name.trim() && cardNumber.trim()

  const handleBackToHome = () => {
    // 모든 상태 초기화 후 홈으로 이동
    setBrandName('')
    setName('')
    setCardNumber('')
    setFormat('code128')
    setDisplayFormat('group4')
    setCustomDisplay('')
    setError('')
    navigate('/', { state: { showMemberships: true } })
  }

  const handleSubmit = () => {
    if (!isFormValid) {
      setError('모든 정보를 입력해주세요.')
      return
    }

    setError('')

    const viewQRFormat = displayFormat === 'custom' ? customDisplay : displayFormat
    const params = {
      passtype: type,
      username: name.trim(),
      cardnumber: cardNumber.trim(),
      qrformat: format,
      viewqrformat: viewQRFormat,
      brandName: brandName.trim()
    }

    const url = getPassUrl(params)
    window.location.href = url
  }

  return (
    <motion.div 
      className="membership-add"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.15 }}
    >
      {/* 헤더 */}
      <motion.header 
        className="add-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15 }}
      >
        <div className="add-header-content">
          <button className="back-btn" onClick={handleBackToHome}>
            <ArrowLeft size={16} />
          </button>
          <h1>커스텀 멤버십</h1>
          <div style={{ width: 38 }} />
        </div>
      </motion.header>

      <div className="add-content-wrapper">
        <div className="add-content">
          <div className="step-content step-content-single">
            {/* 멤버십 이름 입력 */}
            <div className="input-group">
              <label className="step-label">멤버십 이름</label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => {
                  const value = e.target.value
                  if (value.length <= 30) {
                    setBrandName(value)
                    setError('')
                  }
                }}
                placeholder="멤버십 이름을 입력하세요"
                className="form-input step-input"
                maxLength={30}
              />
            </div>

            {/* 이름 입력 */}
            <div className="input-group">
              <label className="step-label">이름</label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  const value = e.target.value
                  if (value.length <= 50) {
                    setName(value)
                    setError('')
                  }
                }}
                placeholder="홍길동"
                className="form-input step-input"
                maxLength={50}
              />
            </div>

            {/* 카드번호 입력 */}
            <div className="input-group">
              <label className="step-label">카드번호</label>
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '')
                  if (value.length <= 20) {
                    setCardNumber(value)
                    setError('')
                  }
                }}
                placeholder="1234567812345678"
                className="form-input step-input"
                inputMode="numeric"
                maxLength={20}
              />
              <p className="card-number-warning">카드번호는 변하지 않는 고정된 번호로 입력해주세요</p>
            </div>

            {/* 바코드 형식 섹션 */}
            <div className="form-section">
              <div className="input-group">
                <label className="step-label">바코드 형식</label>
                <div className="picker-group step-picker">
                  {['code128', 'qr', 'pdf417', 'aztec'].map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      className={`picker-btn ${format === fmt ? 'active' : ''}`}
                      onClick={() => setFormat(fmt)}
                    >
                      {fmt === 'code128' ? 'Code128' : fmt.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
              {/* 바코드 미리보기 */}
              {cardNumber && (
                <div className="barcode-preview-section">
                  <h3 className="step-subtitle">바코드 미리보기</h3>
                  <div className="barcode-preview-container step-preview">
                    <BarcodePreview
                      value={cardNumber}
                      format={format}
                      displayValue={null}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 카드번호 표시 방식 섹션 */}
            <div>
              <label className="step-label">카드번호 표시 방식</label>
              <motion.div 
                className="form-section"
                layout
                transition={{ 
                  duration: 0.3, 
                  ease: [0.4, 0, 0.2, 1],
                  layout: { duration: 0.3 }
                }}
              >
                <div className="input-group">
                <div className="picker-group step-picker">
                  {[
                    { value: 'group4', label: '4자리씩' },
                    { value: 'group8', label: '8자리씩' },
                    { value: 'plain', label: '붙여쓰기' },
                    { value: 'custom', label: '사용자 정의' }
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      className={`picker-btn ${displayFormat === opt.value ? 'active' : ''}`}
                      onClick={() => {
                        setDisplayFormat(opt.value)
                        if (opt.value === 'custom' && !customDisplay) {
                          setCustomDisplay(cardNumber)
                        }
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              {/* 카드번호 미리보기 */}
              {cardNumber && (
                <>
                  {displayFormat === 'custom' ? (
                    <input
                      type="text"
                      value={customDisplay || cardNumber}
                      onChange={(e) => setCustomDisplay(e.target.value)}
                      className="card-number-preview card-number-preview-editable"
                    />
                  ) : (
                    <div className="card-number-preview">
                      {displayCardNumber()}
                    </div>
                  )}
                  <AnimatePresence>
                    {displayFormat === 'custom' && (
                      <motion.div
                        key="custom-hint"
                        initial={{ height: 0, marginTop: 0 }}
                        animate={{ height: 'auto', marginTop: 8 }}
                        exit={{ height: 0, marginTop: 0 }}
                        transition={{ 
                          height: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
                          marginTop: { duration: 0.3, ease: [0.4, 0, 0.2, 1] }
                        }}
                        style={{ overflow: 'hidden' }}
                      >
                        <motion.p
                          className="card-number-custom-hint"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ 
                            opacity: { duration: 0.2, delay: 0.1, ease: [0.4, 0, 0.2, 1] }
                          }}
                        >
                          원하는 카드번호를 직접 입력하세요
                        </motion.p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              )}
              </motion.div>
            </div>

            {error && (
              <motion.div
                className="error-box"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <AlertCircle size={16} />
                <p>{error}</p>
              </motion.div>
            )}
          </div>

          {/* 하단 버튼 영역 */}
          <div className="step-complete-buttons-fixed">
            <p className="safari-notice"><strong>Safari</strong>에서만 패스를 정상적으로 추가할 수 있어요</p>
            <motion.button
              className="step-submit-btn-complete"
              onClick={handleSubmit}
              disabled={!isFormValid}
              whileTap={{ scale: 0.98 }}
            >
              <Download size={20} />
              Apple 지갑에 추가
            </motion.button>
            <button
              className="step-complete-btn"
              onClick={handleBackToHome}
              type="button"
            >
              취소
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default CustomMembershipAdd


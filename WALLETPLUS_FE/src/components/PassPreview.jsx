import { useMemo, useEffect, useRef } from 'react'
import JsBarcode from 'jsbarcode'
import QRCode from 'qrcode'
import '../styles/PassPreview.css'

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

function PassPreview({ type, brandName, name, cardNumber, displayCardNumber, stripPath, logoPath, format }) {
  const colors = PASS_COLORS[type] || { bg: '#6366f1', text: '#ffffff' }
  const displayName = brandName || (type === 'customblue' || type === 'customwhite' ? '월렛플러스' : '')
  const barcodeCanvasRef = useRef(null)
  
  const formattedCardNumber = useMemo(() => {
    if (!cardNumber) return ''
    return displayCardNumber || cardNumber.replace(/(.{4})(?!$)/g, '$1 ')
  }, [cardNumber, displayCardNumber])

  const hasStrip = stripPath && type !== 'customblue' && type !== 'customwhite'

  // 바코드 생성
  useEffect(() => {
    if (!cardNumber || !barcodeCanvasRef.current) return

    const canvas = barcodeCanvasRef.current
    const ctx = canvas.getContext('2d')
    
    // 캔버스 초기화
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // 바코드는 항상 흰색 배경에 검정색으로 표시
    const lineColor = '#000000'
    const bgColor = '#ffffff'

    try {
      if (format === 'qr') {
        // QR 코드 생성
        QRCode.toCanvas(canvas, cardNumber, {
          width: 200,
          margin: 1,
          color: {
            dark: lineColor,
            light: bgColor
          }
        })
      } else if (format === 'pdf417') {
        // PDF417 생성
        try {
          JsBarcode(canvas, cardNumber, {
            format: 'PDF417',
            width: 2,
            height: 60,
            displayValue: false,
            margin: 10,
            background: bgColor,
            lineColor: lineColor
          })
        } catch (barcodeErr) {
          // PDF417이 지원되지 않으면 Code128로 대체
          if (!import.meta.env.PROD) {
            console.warn('PDF417 생성 실패, Code128로 대체:', barcodeErr)
          }
          JsBarcode(canvas, cardNumber, {
            format: 'CODE128',
            width: 2,
            height: 60,
            displayValue: false,
            background: bgColor,
            lineColor: lineColor,
            margin: 10
          })
        }
      } else if (format === 'aztec') {
        // Aztec는 JsBarcode에서 지원하지 않으므로 QR 코드로 대체
        QRCode.toCanvas(canvas, cardNumber, {
          width: 200,
          margin: 1,
          color: {
            dark: lineColor,
            light: bgColor
          }
        })
      } else {
        // Code128 등 다른 바코드 생성
        JsBarcode(canvas, cardNumber, {
          format: format === 'code128' ? 'CODE128' : format.toUpperCase(),
          width: 2,
          height: 60,
          displayValue: false,
          background: bgColor,
          lineColor: lineColor,
          margin: 10
        })
      }
    } catch (error) {
      if (!import.meta.env.PROD) {
        console.error('바코드 생성 오류:', error)
      }
    }
  }, [cardNumber, format])

  return (
    <div 
      className="pass-preview" 
      style={{ 
        '--bg-color': colors.bg, 
        '--text-color': colors.text
      }}
    >
      {/* 로고 - 왼쪽 상단 */}
      {logoPath && (
        <div className="pass-logo-section">
          <img 
            src={logoPath} 
            alt={displayName}
            className="pass-logo"
            onError={(e) => {
              e.target.style.display = 'none'
            }}
          />
        </div>
      )}
      
      {/* 스트립 이미지 - 중앙 */}
      {hasStrip && (
        <div className="pass-strip-section">
          <img 
            src={stripPath} 
            alt=""
            className="pass-strip-image"
            onError={(e) => {
              e.target.style.display = 'none'
            }}
          />
        </div>
      )}
      
      {/* 이름과 카드번호 - 좌우 배치 */}
      <div className="pass-info-section">
        {name && (
          <div className="pass-name">
            <span className="pass-label">이름</span>
            <span className="pass-value">{name}</span>
          </div>
        )}
        {formattedCardNumber && (
          <div className="pass-card-number">
            <span className="pass-label">카드번호</span>
            <span className="pass-value">{formattedCardNumber}</span>
          </div>
        )}
      </div>
      
      {/* 바코드 - 하단 중앙 */}
      {cardNumber && (
        <div className="pass-barcode-section">
          <canvas ref={barcodeCanvasRef} className="pass-barcode-canvas" />
        </div>
      )}
    </div>
  )
}

export default PassPreview


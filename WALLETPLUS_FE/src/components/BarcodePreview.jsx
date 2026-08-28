import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import JsBarcode from 'jsbarcode'
import bwipjs from 'bwip-js'
import { isProduction } from '../config/api'
import '../styles/BarcodePreview.css'

function BarcodePreview({ value, format, displayValue }) {
  const canvasRef = useRef(null)
  const containerRef = useRef(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isDark, setIsDark] = useState(false)

  // 다크모드 변경 감지
  useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains('dark'))
    }
    
    checkDarkMode()
    
    const observer = new MutationObserver(checkDarkMode)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    })
    
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!value || !canvasRef.current || !containerRef.current) {
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d')
        const width = canvasRef.current.width
        const height = canvasRef.current.height
        ctx.clearRect(0, 0, width, height)
        const currentIsDark = document.documentElement.classList.contains('dark')
        ctx.fillStyle = currentIsDark ? '#1e293b' : '#ffffff'
        ctx.fillRect(0, 0, width, height)
      }
      return
    }

    let cancelled = false
    const canvas = canvasRef.current
    const container = containerRef.current
    
    const originalHeight = 120
    const bgColor = isDark ? '#1e293b' : '#ffffff'
    const lineColor = isDark ? '#ffffff' : '#000000'

    setIsGenerating(true)

    const generateBarcode = async () => {
      try {
        // 컨테이너 너비 가져오기 (최소 300px)
        const containerWidth = container.offsetWidth || 300
        const width = Math.max(containerWidth, 300)
        const height = originalHeight

        // 캔버스 크기 설정
        canvas.width = width
        canvas.height = height

        // 캔버스 초기화
        const ctx = canvas.getContext('2d')
        ctx.clearRect(0, 0, width, height)
        ctx.fillStyle = bgColor
        ctx.fillRect(0, 0, width, height)

        // 고품질 렌더링 설정
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'

        if (format === 'qr') {
          await generateQRCode(canvas, value, width, height, lineColor, bgColor)
        } else if (format === 'pdf417') {
          await generatePDF417(canvas, value, width, height, lineColor, bgColor)
        } else if (format === 'aztec') {
          await generateAztec(canvas, value, width, height, lineColor, bgColor)
        } else {
          await generateCode128(canvas, value, width, height, lineColor, bgColor)
        }

        if (!cancelled) {
          setIsGenerating(false)
        }
      } catch (err) {
        if (!isProduction) {
          console.error('바코드 생성 오류:', err)
        }
        if (!cancelled) {
          setIsGenerating(false)
          const ctx = canvas.getContext('2d')
          const width = canvas.width
          const height = canvas.height
          drawError(ctx, width, height, '바코드 생성 오류')
        }
      }
    }

    // 초기 렌더링 시 컨테이너가 아직 마운트되지 않았을 수 있으므로 약간의 지연
    const timeoutId = setTimeout(() => {
      generateBarcode()
    }, 0)

    return () => {
      cancelled = true
      clearTimeout(timeoutId)
    }
  }, [value, format, isDark])

  // Code128: jsbarcode 사용, 고정 영역에 맞춰 표시
  const generateCode128 = async (canvas, text, width, height, lineColor, bgColor) => {
    if (!text || text.trim() === '') {
      drawError(canvas.getContext('2d'), width, height, '카드번호를 입력하세요')
      return
    }

    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, width, height)

    try {
      // 고정 영역: 다른 바코드와 동일하게 (여백 10px)
      const targetWidth = width - 20
      const targetHeight = height - 20
      
      // 임시 캔버스에 생성
      const tempCanvas = document.createElement('canvas')
      JsBarcode(tempCanvas, text, {
        format: 'CODE128',
        width: 2,
        height: 60,
        displayValue: false,
        background: bgColor,
        lineColor: lineColor,
        margin: 0
      })

      // 고정 영역에 맞춰 스케일링
      const scale = Math.min(
        targetWidth / tempCanvas.width,
        targetHeight / tempCanvas.height,
        1.0
      )
      const scaledWidth = tempCanvas.width * scale
      const scaledHeight = tempCanvas.height * scale
      const x = 10 + (targetWidth - scaledWidth) / 2
      const y = 10 + (targetHeight - scaledHeight) / 2

      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(tempCanvas, x, y, scaledWidth, scaledHeight)
    } catch (err) {
      if (!isProduction) {
        console.error('Code128 생성 실패:', err)
      }
      drawError(ctx, width, height, '바코드 생성 오류')
    }
  }

  // QR 코드: qrcode 라이브러리 사용 (안정적)
  const generateQRCode = async (canvas, text, width, height, lineColor, bgColor) => {
    if (!text || text.trim() === '') {
      drawError(canvas.getContext('2d'), width, height, '카드번호를 입력하세요')
      return
    }

    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, width, height)

    try {
      // 고정 영역: 다른 바코드와 동일하게 (여백 10px)
      const targetWidth = width - 20
      const targetHeight = height - 20
      const qrSize = Math.min(targetWidth, targetHeight)
      
      const qrDataUrl = await QRCode.toDataURL(text, {
        width: qrSize * 2, // 고해상도로 생성
        margin: 2,
        color: {
          dark: lineColor,
          light: bgColor
        }
      })

      return new Promise((resolve, reject) => {
        const img = new Image()
        img.onload = () => {
          const ctx = canvas.getContext('2d')
          ctx.clearRect(0, 0, width, height)
          ctx.fillStyle = bgColor
          ctx.fillRect(0, 0, width, height)
          ctx.imageSmoothingEnabled = true
          ctx.imageSmoothingQuality = 'high'
          
          // 고정 영역 중앙에 그리기
          const x = 10 + (targetWidth - qrSize) / 2
          const y = 10 + (targetHeight - qrSize) / 2
          ctx.drawImage(img, x, y, qrSize, qrSize)
          resolve()
        }
        img.onerror = () => {
          drawError(canvas.getContext('2d'), width, height, 'QR 코드 생성 오류')
          reject()
        }
        img.src = qrDataUrl
      })
    } catch (err) {
      if (!isProduction) {
        console.error('QR 코드 생성 오류:', err)
      }
      drawError(canvas.getContext('2d'), width, height, 'QR 코드 생성 오류')
    }
  }

  // PDF417: bwip-js 사용, 고해상도 생성 후 적절히 스케일링
  const generatePDF417 = async (canvas, text, width, height, lineColor, bgColor) => {
    if (!text || text.trim() === '') {
      drawError(canvas.getContext('2d'), width, height, '카드번호를 입력하세요')
      return
    }

    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, width, height)

    try {
      // 고해상도 임시 캔버스에 생성
      const tempCanvas = document.createElement('canvas')
      await bwipjs.toCanvas(tempCanvas, {
        bcid: 'pdf417',
        text: text,
        scale: 4, // 고해상도
        paddingwidth: 10,
        paddingheight: 10,
        includetext: false,
        backgroundcolor: bgColor,
        barcolor: lineColor
      })

      // 고정 영역: 다른 바코드와 동일하게 (여백 10px)
      const targetWidth = width - 20
      const targetHeight = height - 20
      const scale = Math.min(
        targetWidth / tempCanvas.width,
        targetHeight / tempCanvas.height,
        1.0
      )
      const scaledWidth = tempCanvas.width * scale
      const scaledHeight = tempCanvas.height * scale
      const x = 10 + (targetWidth - scaledWidth) / 2
      const y = 10 + (targetHeight - scaledHeight) / 2

      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(tempCanvas, x, y, scaledWidth, scaledHeight)
    } catch (err) {
      if (!isProduction) {
        console.error('PDF417 생성 실패:', err)
      }
      drawError(ctx, width, height, '바코드 생성 오류')
    }
  }

  // AZTEC: bwip-js 사용, 고해상도 생성 후 적절히 스케일링
  const generateAztec = async (canvas, text, width, height, lineColor, bgColor) => {
    if (!text || text.trim() === '') {
      drawError(canvas.getContext('2d'), width, height, '카드번호를 입력하세요')
      return
    }

    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, width, height)

    try {
      // 고해상도 임시 캔버스에 생성
      const tempCanvas = document.createElement('canvas')
      await bwipjs.toCanvas(tempCanvas, {
        bcid: 'azteccode',
        text: text,
        scale: 4, // 고해상도
        paddingwidth: 10,
        paddingheight: 10,
        includetext: false,
        backgroundcolor: bgColor,
        barcolor: lineColor
      })

      // 고정 영역: 다른 바코드와 동일하게 (여백 10px)
      const targetWidth = width - 20
      const targetHeight = height - 20
      const scale = Math.min(
        targetWidth / tempCanvas.width,
        targetHeight / tempCanvas.height,
        1.0
      )
      const scaledWidth = tempCanvas.width * scale
      const scaledHeight = tempCanvas.height * scale
      const x = 10 + (targetWidth - scaledWidth) / 2
      const y = 10 + (targetHeight - scaledHeight) / 2

      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(tempCanvas, x, y, scaledWidth, scaledHeight)
    } catch (err) {
      if (!isProduction) {
        console.error('Aztec 생성 실패:', err)
      }
      drawError(ctx, width, height, '바코드 생성 오류')
    }
  }

  const drawError = (ctx, width, height, message = '바코드 생성 오류') => {
    ctx.fillStyle = '#fee2e2'
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = '#dc2626'
    ctx.font = '14px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(message, width / 2, height / 2)
  }

  return (
    <div className="barcode-preview">
      <div className="barcode-canvas-container" ref={containerRef}>
        <canvas
          ref={canvasRef}
          className="barcode-canvas"
        />
        {isGenerating && (
          <div className="barcode-loading">생성 중...</div>
        )}
      </div>
      {displayValue && (
        <div className="barcode-display-value">{displayValue}</div>
      )}
    </div>
  )
}

export default BarcodePreview

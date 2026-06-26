import { useState } from 'react';
import { Sparkles, TrendingUp, AlertCircle, Loader2, ChevronDown, ChevronUp } from 'lucide-react';

interface PriceSuggestResult {
  suggested_price: number | null;
  price_min: number | null;
  price_max: number | null;
  condition_factor: number | null;
  condition_percent: number | null;
  condition_description: string | null;
  comparable_count: number | null;
  market_median: number | null;
  market_avg: number | null;
  market_min: number | null;
  market_max: number | null;
  confidence: string | null;
  confidence_vn: string | null;
  reasoning: string | null;
  error: string | null;
}

interface AiPriceSuggestionProps {
  brand: string;       // tên hãng đã chọn (e.g. "Asus")
  category: string;   // tên danh mục (e.g. "Laptop")
  cpu: string;
  ram: string;
  storage: string;
  onApplyPrice?: (price: number) => void; // callback để fill giá vào form
}

const CONDITION_LABELS: Record<number, string> = {
  100: 'Mới nguyên seal (100%)',
  95: 'Đẹp như mới (95%)',
  90: 'Còn rất tốt (90%)',
  80: 'Đã qua sử dụng ít (80%)',
  70: 'Bình thường (70%)',
  60: 'Đã dùng nhiều (60%)',
  50: 'Cần chú ý (50%)',
  30: 'Cũ / Hỏng nhẹ (30%)',
};

function getConditionLabel(value: number): string {
  const keys = Object.keys(CONDITION_LABELS).map(Number).sort((a, b) => b - a);
  for (const k of keys) {
    if (value >= k) return CONDITION_LABELS[k];
  }
  return `❗ Rất cũ (${value}%)`;
}

function getConfidenceColor(confidence: string | null) {
  if (confidence === 'high') return { bg: '#dcfce7', text: '#166534', border: '#86efac' };
  if (confidence === 'medium') return { bg: '#fef9c3', text: '#854d0e', border: '#fde047' };
  return { bg: '#fee2e2', text: '#991b1b', border: '#fca5a5' };
}

function formatVND(value: number | null): string {
  if (value == null) return '—';
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
}

export default function AiPriceSuggestion({
  brand,
  category,
  cpu,
  ram,
  storage,
  onApplyPrice
}: AiPriceSuggestionProps) {
  const [conditionPercent, setConditionPercent] = useState(80);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PriceSuggestResult | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSuggest = async () => {
    if (!brand && !category) {
      setError('Vui lòng chọn Hãng hoặc Danh mục trước khi gợi ý giá!');
      return;
    }
    setError(null);
    setIsLoading(true);
    setResult(null);

    try {
      const res = await fetch('http://localhost:8080/api/ai/price-suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brand,
          category,
          cpu,
          ram,
          storage,
          conditionPercent
        })
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: PriceSuggestResult = await res.json();
      setResult(data);
      setIsExpanded(true);
    } catch (err) {
      setError('Không thể kết nối đến AI. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const confidenceColors = result ? getConfidenceColor(result.confidence) : null;
  const sliderGradient = `linear-gradient(to right, #ef4444 0%, #f59e0b 50%, #22c55e 100%)`;

  return (
    <div style={{
      background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
      borderRadius: '16px',
      padding: '20px',
      border: '1px solid rgba(139, 92, 246, 0.4)',
      boxShadow: '0 0 30px rgba(139, 92, 246, 0.15)',
      marginTop: '8px'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
        <div style={{
          background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
          borderRadius: '10px',
          padding: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Sparkles size={18} color="#fff" />
        </div>
        <div>
          <h3 style={{ color: '#fff', fontWeight: 700, fontSize: '15px', margin: 0 }}>
            AI Định Giá Thông Minh
          </h3>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', margin: 0 }}>
            Gợi ý giá dựa trên thị trường thực tế
          </p>
        </div>
      </div>

      {/* Condition Slider */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <label style={{ color: 'rgba(255,255,255,0.8)', fontSize: '13px', fontWeight: 600 }}>
            Tình trạng máy
          </label>
          <span style={{
            background: 'rgba(139, 92, 246, 0.3)',
            color: '#c4b5fd',
            fontWeight: 700,
            fontSize: '14px',
            padding: '2px 10px',
            borderRadius: '20px',
            border: '1px solid rgba(139, 92, 246, 0.5)'
          }}>
            {conditionPercent}%
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={conditionPercent}
          onChange={(e) => setConditionPercent(Number(e.target.value))}
          style={{
            width: '100%',
            height: '6px',
            appearance: 'none',
            background: sliderGradient,
            borderRadius: '3px',
            cursor: 'pointer',
            outline: 'none'
          }}
          id="condition-slider"
        />

        <div style={{
          marginTop: '8px',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '8px',
          padding: '8px 12px',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          <span style={{ color: '#e2e8f0', fontSize: '13px' }}>
            {getConditionLabel(conditionPercent)}
          </span>
        </div>

        {/* Scale marks */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
          {['0%', '25%', '50%', '75%', '100%'].map(label => (
            <span key={label} style={{ color: 'rgba(255,255,255,0.3)', fontSize: '10px' }}>{label}</span>
          ))}
        </div>
      </div>

      {/* Context info */}
      {(brand || category || cpu) && (
        <div style={{
          background: 'rgba(255,255,255,0.04)',
          borderRadius: '8px',
          padding: '8px 12px',
          marginBottom: '12px',
          border: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '6px'
        }}>
          {brand && <span style={tagStyle}>{brand}</span>}
          {category && <span style={tagStyle}>{category}</span>}
          {cpu && <span style={tagStyle}>{cpu}</span>}
          {ram && <span style={tagStyle}>{ram}</span>}
          {storage && <span style={tagStyle}>{storage}</span>}
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: '8px',
          padding: '10px 12px',
          marginBottom: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <AlertCircle size={16} color="#f87171" />
          <span style={{ color: '#f87171', fontSize: '13px' }}>{error}</span>
        </div>
      )}

      {/* Suggest Button */}
      <button
        onClick={handleSuggest}
        disabled={isLoading}
        style={{
          width: '100%',
          padding: '12px',
          background: isLoading
            ? 'rgba(139, 92, 246, 0.3)'
            : 'linear-gradient(135deg, #7c3aed, #4f46e5)',
          color: '#fff',
          border: 'none',
          borderRadius: '10px',
          fontWeight: 700,
          fontSize: '14px',
          cursor: isLoading ? 'not-allowed' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          transition: 'all 0.2s',
          boxShadow: isLoading ? 'none' : '0 4px 15px rgba(124, 58, 237, 0.4)'
        }}
      >
        {isLoading ? (
          <>
            <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
            Đang phân tích thị trường...
          </>
        ) : (
          <>
            <Sparkles size={16} />
            Gợi ý giá AI
          </>
        )}
      </button>

      {/* Result */}
      {result && !result.error && result.suggested_price && (
        <div style={{ marginTop: '16px' }}>
          {/* Main price card */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.2), rgba(79, 70, 229, 0.2))',
            border: '1px solid rgba(139, 92, 246, 0.4)',
            borderRadius: '12px',
            padding: '16px',
            textAlign: 'center'
          }}>
            <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '12px', marginBottom: '4px' }}>
              💡 Giá gợi ý
            </div>
            <div style={{
              color: '#a78bfa',
              fontSize: '28px',
              fontWeight: 800,
              letterSpacing: '-0.5px'
            }}>
              {formatVND(result.suggested_price)}
            </div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', marginTop: '4px' }}>
              Khoảng: {formatVND(result.price_min)} – {formatVND(result.price_max)}
            </div>

            {/* Confidence badge */}
            {confidenceColors && (
              <div style={{
                display: 'inline-block',
                marginTop: '10px',
                background: confidenceColors.bg,
                color: confidenceColors.text,
                border: `1px solid ${confidenceColors.border}`,
                borderRadius: '20px',
                padding: '3px 12px',
                fontSize: '12px',
                fontWeight: 600
              }}>
                Độ tin cậy: {result.confidence_vn} ({result.comparable_count} sản phẩm tham khảo)
              </div>
            )}

            {/* Apply button */}
            {onApplyPrice && (
              <button
                onClick={() => onApplyPrice(result.suggested_price!)}
                style={{
                  marginTop: '12px',
                  display: 'block',
                  width: '100%',
                  padding: '10px',
                  background: 'rgba(167, 139, 250, 0.15)',
                  color: '#a78bfa',
                  border: '1px solid rgba(167, 139, 250, 0.4)',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLButtonElement).style.background = 'rgba(167, 139, 250, 0.3)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLButtonElement).style.background = 'rgba(167, 139, 250, 0.15)';
                }}
              >
                Áp dụng giá này
              </button>
            )}
          </div>

          {/* Market stats */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr',
            gap: '8px',
            marginTop: '10px'
          }}>
            {[
              { label: 'Thấp nhất', value: result.market_min },
              { label: 'Trung vị', value: result.market_median },
              { label: 'Cao nhất', value: result.market_max },
            ].map(({ label, value }) => (
              <div key={label} style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '8px',
                padding: '10px 8px',
                textAlign: 'center'
              }}>
                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '10px', marginBottom: '4px' }}>
                  {label}
                </div>
                <div style={{ color: '#e2e8f0', fontSize: '12px', fontWeight: 600 }}>
                  {value ? `${(value / 1e6).toFixed(1)}tr` : '—'}
                </div>
              </div>
            ))}
          </div>

          {/* Reasoning toggle */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              marginTop: '10px',
              background: 'none',
              border: 'none',
              color: 'rgba(167, 139, 250, 0.8)',
              fontSize: '12px',
              cursor: 'pointer',
              padding: '4px 0'
            }}
          >
            <TrendingUp size={13} />
            {isExpanded ? 'Ẩn' : 'Xem'} phân tích chi tiết
            {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>

          {isExpanded && result.reasoning && (
            <div style={{
              marginTop: '8px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '8px',
              padding: '12px',
            }}>
              <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '12px', lineHeight: '1.6', margin: 0 }}>
                📊 {result.reasoning}
              </p>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px', marginTop: '8px', marginBottom: 0 }}>
                Hệ số tình trạng: <strong style={{ color: '#a78bfa' }}>{((result.condition_factor ?? 0) * 100).toFixed(0)}%</strong>
                &nbsp;|&nbsp;{result.condition_description}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Error from AI */}
      {result?.error && (
        <div style={{
          marginTop: '12px',
          background: 'rgba(234, 179, 8, 0.1)',
          border: '1px solid rgba(234, 179, 8, 0.3)',
          borderRadius: '8px',
          padding: '10px 12px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '8px'
        }}>
          <AlertCircle size={16} color="#facc15" style={{ marginTop: '1px', flexShrink: 0 }} />
          <div>
            <p style={{ color: '#facc15', fontSize: '13px', margin: 0, fontWeight: 600 }}>
              Chưa đủ dữ liệu
            </p>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', margin: '4px 0 0 0' }}>
              {result.error}. Hãy thử chọn hãng/danh mục phổ biến hơn hoặc thêm sản phẩm vào hệ thống trước.
            </p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        #condition-slider::-webkit-slider-thumb {
          appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #7c3aed;
          border: 2px solid #fff;
          cursor: pointer;
          box-shadow: 0 0 8px rgba(124, 58, 237, 0.6);
        }
      `}</style>
    </div>
  );
}

const tagStyle: React.CSSProperties = {
  background: 'rgba(139, 92, 246, 0.2)',
  color: '#c4b5fd',
  padding: '2px 8px',
  borderRadius: '12px',
  fontSize: '11px',
  border: '1px solid rgba(139, 92, 246, 0.3)'
};

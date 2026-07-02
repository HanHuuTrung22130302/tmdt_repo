import React, { useState } from 'react';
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
  if (confidence === 'high') return { bg: '#f0fdf4', text: '#15803d', border: '#bbf7d0' };
  if (confidence === 'medium') return { bg: '#fefce8', text: '#a16207', border: '#fef08a' };
  return { bg: '#fef2f2', text: '#b91c1c', border: '#fecaca' };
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
      setError('Không thể kết nối đến AI định giá. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  const confidenceColors = result ? getConfidenceColor(result.confidence) : null;
  const sliderGradient = `linear-gradient(to right, #f87171 0%, #fbbf24 50%, #34d399 100%)`;

  return (
    <div className="bg-gradient-to-br from-white via-slate-50/50 to-blue-50/10 border border-purple-100/80 rounded-2xl p-5 shadow-lg shadow-purple-500/5 mt-2 transition-all">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-2 flex items-center justify-center shadow-sm shadow-blue-500/20">
          <Sparkles className="w-5 h-5 text-white animate-pulse" />
        </div>
        <div>
          <h3 className="text-slate-800 font-bold text-sm leading-tight">
            AI Định Giá Thông Minh
          </h3>
          <p className="text-slate-400 text-[11px] font-medium leading-none mt-0.5">
            Phân tích tự động dựa trên thị trường thực tế
          </p>
        </div>
      </div>

      {/* Condition Slider */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <label className="text-slate-700 text-xs font-bold uppercase tracking-wider">
            Tình trạng máy hiện tại
          </label>
          <span className="bg-blue-50/80 text-blue-600 font-extrabold text-xs px-2.5 py-1 rounded-full border border-blue-100">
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
          className="w-full h-1.5 rounded-lg cursor-pointer outline-none appearance-none"
          style={{
            background: sliderGradient,
          }}
          id="condition-slider"
        />

        <div className="mt-2.5 bg-white border border-slate-100 rounded-xl p-2.5 px-3.5 flex items-center gap-2 shadow-3xs">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
          <span className="text-slate-600 text-[13px] font-semibold">
            {getConditionLabel(conditionPercent)}
          </span>
        </div>

        {/* Scale marks */}
        <div className="flex justify-between mt-1.5 px-0.5">
          {['0%', '25%', '50%', '75%', '100%'].map(label => (
            <span key={label} className="text-slate-400 text-[9px] font-medium">{label}</span>
          ))}
        </div>
      </div>

      {/* Selected Specs Context Preview */}
      {(brand || category || cpu) && (
        <div className="bg-slate-50/50 border border-slate-100 rounded-xl p-2.5 mb-4 flex flex-wrap gap-1.5">
          {brand && <span className="bg-blue-50 text-blue-600 text-[10px] font-bold px-2 py-0.5 rounded-lg border border-blue-100">{brand}</span>}
          {category && <span className="bg-indigo-50 text-indigo-600 text-[10px] font-bold px-2 py-0.5 rounded-lg border border-indigo-100">{category}</span>}
          {cpu && <span className="bg-purple-50 text-purple-600 text-[10px] font-bold px-2 py-0.5 rounded-lg border border-purple-100">{cpu}</span>}
          {ram && <span className="bg-emerald-50 text-emerald-600 text-[10px] font-bold px-2 py-0.5 rounded-lg border border-emerald-100">{ram}</span>}
          {storage && <span className="bg-amber-50 text-amber-600 text-[10px] font-bold px-2 py-0.5 rounded-lg border border-amber-100">{storage}</span>}
        </div>
      )}

      {/* Error Info Box */}
      {error && (
        <div className="bg-rose-50 border border-rose-100 rounded-xl p-3 mb-4 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
          <span className="text-rose-700 text-xs font-semibold leading-relaxed">{error}</span>
        </div>
      )}

      {/* Action Button */}
      <button
        onClick={handleSuggest}
        disabled={isLoading}
        className={`w-full py-3 px-4 text-white border-none rounded-xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shadow-sm shadow-blue-500/10 hover:shadow-md hover:shadow-blue-500/15 transition-all duration-200 ${
          isLoading
            ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
            : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 active:scale-[0.99]'
        }`}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Đang phân tích dữ liệu thị trường...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            <span>Gợi ý giá AI</span>
          </>
        )}
      </button>

      {/* Result presentation */}
      {result && !result.error && result.suggested_price && (
        <div className="mt-4 space-y-3">
          {/* Main suggested price badge */}
          <div className="bg-gradient-to-br from-blue-50/70 via-indigo-50/30 to-purple-50/40 border border-blue-100/70 rounded-xl p-4 text-center shadow-3xs">
            <div className="text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-1">
              💡 Mức giá đề xuất tốt nhất
            </div>
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent text-3xl font-extrabold tracking-tight">
              {formatVND(result.suggested_price)}
            </div>
            <div className="text-slate-500 text-xs font-semibold mt-1">
              Khoảng giá an toàn: <span className="text-slate-700 font-bold">{formatVND(result.price_min)}</span> – <span className="text-slate-700 font-bold">{formatVND(result.price_max)}</span>
            </div>

            {/* Confidence details */}
            {confidenceColors && (
              <div 
                className="mt-3.5 inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold border shadow-3xs" 
                style={{
                  backgroundColor: confidenceColors.bg,
                  color: confidenceColors.text,
                  borderColor: confidenceColors.border
                }}
              >
                <span>Độ tin cậy: {result.confidence_vn}</span>
                <span className="opacity-45 font-normal">|</span>
                <span>{result.comparable_count} tin đăng trùng khớp</span>
              </div>
            )}

            {/* Apply Button to form */}
            {onApplyPrice && (
              <button
                onClick={() => onApplyPrice(result.suggested_price!)}
                className="mt-4 w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg text-xs font-bold shadow-sm hover:shadow active:scale-[0.98] transition-all cursor-pointer"
              >
                Áp dụng mức giá này
              </button>
            )}
          </div>

          {/* Market min/median/max stats grid */}
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { label: 'Thấp nhất', value: result.market_min, styleClass: 'text-rose-600 bg-rose-50/50 border-rose-100/70' },
              { label: 'Trung vị', value: result.market_median, styleClass: 'text-blue-600 bg-blue-50/50 border-blue-100/70' },
              { label: 'Cao nhất', value: result.market_max, styleClass: 'text-emerald-600 bg-emerald-50/50 border-emerald-100/70' },
            ].map(({ label, value, styleClass }) => (
              <div key={label} className={`border rounded-xl p-2.5 text-center flex flex-col justify-center shadow-3xs ${styleClass}`}>
                <div className="text-[9px] font-bold opacity-80 uppercase tracking-wide mb-0.5">
                  {label}
                </div>
                <div className="text-[13px] font-extrabold">
                  {value ? `${(value / 1e6).toFixed(1)} tr` : '—'}
                </div>
              </div>
            ))}
          </div>

          {/* Analysis expander toggle */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 bg-transparent border-none text-indigo-600 hover:text-indigo-700 text-xs font-bold cursor-pointer transition-colors pt-1"
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{isExpanded ? 'Ẩn' : 'Xem'} phân tích chi tiết từ AI</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {/* Reasoning layout */}
          {isExpanded && result.reasoning && (
            <div className="bg-white border border-slate-100 rounded-xl p-3.5 text-xs text-slate-600 leading-relaxed shadow-3xs border-l-4 border-l-indigo-500 animate-in fade-in slide-in-from-top-1">
              <p className="font-bold text-slate-800 mb-1">
                📊 Logic định giá:
              </p>
              <p className="m-0 text-slate-600">{result.reasoning}</p>
              
              <div className="mt-3 pt-2.5 border-t border-slate-50 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400 font-medium">
                <span>Hệ số khấu hao:</span>
                <strong className="text-indigo-600 font-extrabold">{((result.condition_factor ?? 0) * 100).toFixed(0)}%</strong>
                <span>•</span>
                <span>{result.condition_description}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Backend missing data error */}
      {result?.error && (
        <div className="mt-3.5 bg-amber-50/80 border border-amber-100/70 rounded-xl p-3 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5 animate-pulse" />
          <div>
            <p className="text-amber-800 text-xs font-bold">Chưa đủ dữ liệu</p>
            <p className="text-slate-500 text-[11px] leading-relaxed mt-0.5">
              {result.error}. Vui lòng thử chọn các hãng hoặc dòng máy phổ biến hơn để AI hoạt động tốt nhất.
            </p>
          </div>
        </div>
      )}

      <style>{`
        #condition-slider::-webkit-slider-thumb {
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #2563eb;
          border: 2.5px solid #fff;
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(37, 99, 235, 0.4);
          transition: transform 0.15s;
        }
        #condition-slider::-webkit-slider-thumb:hover {
          transform: scale(1.2);
        }
      `}</style>
    </div>
  );
}

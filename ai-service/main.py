import os
import json
import re
import io
import requests
from PIL import Image
import numpy as np
try:
    import onnxruntime as ort
except ImportError:
    ort = None

from flask import Flask, request, jsonify
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Tự động tải mô hình MobileNetV2 ONNX nếu chưa có
MODEL_FILENAME = os.path.join(os.path.dirname(__file__), "mobilenetv2-7.onnx")
MODEL_URL = "https://github.com/onnx/models/raw/main/validated/vision/classification/mobilenet/model/mobilenetv2-7.onnx"

def download_model():
    if os.path.exists(MODEL_FILENAME):
        return
    print(f"Model {MODEL_FILENAME} not found. Downloading from {MODEL_URL}...")
    try:
        r = requests.get(MODEL_URL, stream=True, timeout=30)
        r.raise_for_status()
        with open(MODEL_FILENAME, "wb") as f:
            for chunk in r.iter_content(chunk_size=8192):
                f.write(chunk)
        print("Model downloaded successfully!")
    except Exception as e:
        print(f"Failed to download model: {e}")

try:
    download_model()
except Exception as e:
    print(f"Error during model init: {e}")

# Nhãn ImageNet liên quan đến máy tính/phụ kiện
COMPUTER_CLASSES = {
    620,  # laptop, laptop computer
    681,  # notebook, notebook computer
    527,  # desktop computer
    508,  # computer keyboard, keypad
    656,  # monitor
    782,  # screen, CRT screen
    785,  # mouse, computer mouse
}

def is_image_laptop(image_url):
    """
    Tải ảnh từ URL, tiền xử lý và chạy qua mô hình MobileNetV2 để phân loại.
    Trả về (is_laptop, confidence, class_name)
    """
    if not os.path.exists(MODEL_FILENAME) or ort is None:
        return True, 1.0, "Không có mô hình ONNX hoặc thư viện chưa cài"
    try:
        # 1. Tải ảnh từ URL
        headers = {'User-Agent': 'Mozilla/5.0'}
        response = requests.get(image_url, headers=headers, timeout=5)
        response.raise_for_status()
        img = Image.open(io.BytesIO(response.content)).convert("RGB")
        
        # 2. Tiền xử lý (Preprocess)
        img = img.resize((224, 224), Image.Resampling.BILINEAR)
        img_data = np.array(img).astype(np.float32)
        
        # HWC sang CHW
        img_data = img_data.transpose(2, 0, 1)
        
        # Chuẩn hóa ImageNet
        mean = np.array([0.485, 0.456, 0.406]).reshape(3, 1, 1)
        std = np.array([0.229, 0.224, 0.225]).reshape(3, 1, 1)
        img_data = (img_data / 255.0 - mean) / std
        img_data = np.expand_dims(img_data, axis=0).astype(np.float32)
        
        # 3. Chạy ONNX Session
        session = ort.InferenceSession(MODEL_FILENAME)
        input_name = session.get_inputs()[0].name
        output_name = session.get_outputs()[0].name
        outputs = session.run([output_name], {input_name: img_data})
        
        logits = outputs[0][0]
        # Softmax
        exp_logits = np.exp(logits - np.max(logits))
        probs = exp_logits / np.sum(exp_logits)
        
        # Top-5 predictions
        top5_indices = np.argsort(probs)[-5:][::-1]
        
        matched_class = None
        for idx in top5_indices:
            if idx in COMPUTER_CLASSES:
                if probs[idx] >= 0.15:
                    matched_class = idx
                    break
                
        top1_idx = top5_indices[0]
        top1_prob = probs[top1_idx]
        
        # Tên nhãn tiếng Việt cho các lớp máy tính
        class_names = {
            620: "Laptop",
            681: "Notebook",
            527: "Máy tính để bàn",
            508: "Bàn phím máy tính",
            656: "Màn hình máy tính",
            782: "Màn hình",
            785: "Chuột máy tính"
        }
        pred_label = class_names.get(top1_idx, f"Vật thể khác (Lớp ImageNet: {top1_idx})")
        
        if matched_class is not None:
            return True, float(probs[matched_class]), class_names.get(matched_class)
        else:
            return False, float(top1_prob), pred_label
            
    except Exception as e:
        print(f"Error classifying image {image_url}: {e}")
        return True, 1.0, f"Lỗi: {str(e)}"


sessions_context = {}

def extract_price(message):
    msg = message.lower()
    # Tìm kiếm các mẫu như "dưới 15 triệu", "dưới 15tr", "tầm 15tr", "dưới 15.000.000", etc.
    match_trieu = re.search(r'(?:dưới|khoảng|tầm|khoảng\s+dưới|dưới\s+khoảng|bán\s+kính|<=|<|nhỏ\s+hơn|dưới\s+mức)?\s*(\d+)\s*(?:triệu|tr)', msg)
    if match_trieu:
        val = int(match_trieu.group(1))
        return val * 1000000
        
    match_tram_nghin = re.search(r'(?:dưới|khoảng|tầm|<=|<)?\s*(\d+)\s*k', msg)
    if match_tram_nghin:
        val = int(match_tram_nghin.group(1))
        return val * 1000
        
    # Check số trực tiếp dạng 15.000.000 hoặc 15000000
    match_num = re.search(r'(\d+[\d\.,]*)', msg)
    if match_num:
        num_str = match_num.group(1).replace('.', '').replace(',', '')
        try:
            val = int(num_str)
            if val < 1000: # Ví dụ: "15" -> 15 triệu
                return val * 1000000
            elif val < 100000: # Ví dụ: "15000" -> 15 triệu
                return val * 1000
            return val
        except ValueError:
            pass
            
    if "giá rẻ" in msg or "rẻ" in msg or "ít tiền" in msg:
        return 15000000 # Mức rẻ mặc định dưới 15 triệu
        
    return None

app = Flask(__name__)

chatbot_model = None
try:
    model_path = os.path.join(os.path.dirname(__file__), 'chatbot_model.pkl')
    with open(model_path, 'rb') as f:
        import pickle
        chatbot_model = pickle.load(f)
    print("Chatbot model loaded successfully!")
except Exception as e:
    print(f"Failed to load chatbot model: {e}")

@app.route("/api/recommend", methods=["POST"])
def recommend_similar_products():
    req = request.json
    if not req or "products" not in req or not req["products"]:
        return jsonify({"error": "Danh sách sản phẩm trống"}), 400
    
    target_id = req.get("target_id")
    products = req.get("products")
    top_k = req.get("top_k", 5)
    
    # Tìm index của target_id
    target_idx = -1
    for i, p in enumerate(products):
        if p.get("id") == target_id:
            target_idx = i
            break
            
    if target_idx == -1:
        return jsonify({"error": "Không tìm thấy target_id trong danh sách sản phẩm"}), 404
        
    texts = [p.get("text_content", "") for p in products]
    
    # Tính TF-IDF
    vectorizer = TfidfVectorizer(stop_words=None)
    tfidf_matrix = vectorizer.fit_transform(texts)
    
    # Tính cosine similarity
    cosine_sim = cosine_similarity(tfidf_matrix[target_idx:target_idx+1], tfidf_matrix).flatten()
    
    # Lấy top_k + 1 (bỏ qua chính nó)
    related_docs_indices = cosine_sim.argsort()[::-1]
    
    similar_ids = []
    for idx in related_docs_indices:
        if idx != target_idx:
            similar_ids.append(products[idx].get("id"))
        if len(similar_ids) == top_k:
            break
            
    return jsonify({
        "target_id": target_id,
        "similar_product_ids": similar_ids
    })

CATEGORIES = {
    "laptop": "Laptop",
    "máy tính": "Laptop",
    "điện thoại": "Phone",
    "phone": "Phone",
    "chuột": "Accessory",
    "bàn phím": "Accessory"
}

BRANDS = {
    "asus": "Asus",
    "dell": "Dell",
    "hp": "HP",
    "samsung": "Samsung",
    "apple": "Apple",
    "iphone": "Apple",
    "macbook": "Apple",
    "acer": "Acer",
    "lenovo": "Lenovo"
}

@app.route("/api/chat", methods=["POST"])
def chat_with_bot():
    req = request.json
    message = req.get("message", "")
    # Frontend có thể gửi session_id riêng (uuid), nếu không thì dùng IP
    session_key = req.get("session_id") or request.remote_addr or "default_session"

    intent = "UNKNOWN"
    reply = "Xin lỗi, tôi chưa hiểu ý của bạn. Bạn có thể hỏi về laptop theo hãng (Asus, Dell, HP...) hoặc mức giá không?"
    entities = {}

    if chatbot_model is not None:
        cleaned_msg = message.lower().strip()
        intent = chatbot_model.predict([cleaned_msg])[0]

        print(f"[DEBUG] session_key={session_key}, message={message}, intent={intent}")

        # ── Lấy hoặc tạo context cho session ──
        if session_key not in sessions_context:
            sessions_context[session_key] = {}
        context = sessions_context[session_key]

        # ── Trích xuất thực thể từ tin nhắn hiện tại ──
        extracted_category = None
        extracted_brand = None

        for k, v in CATEGORIES.items():
            if k in cleaned_msg:
                extracted_category = v
                break

        for b, v in BRANDS.items():
            if b in cleaned_msg:
                extracted_brand = v
                break

        price = extract_price(message)

        # ── Reset context khi chào hoặc cảm ơn (bắt đầu cuộc hội thoại mới) ──
        if intent in ["greeting", "thanks"]:
            sessions_context[session_key] = {}
            context = sessions_context[session_key]
            # Nếu tin nhắn vừa chào VỪA có thực thể tìm kiếm → chuyển intent
            if extracted_brand or extracted_category or price is not None:
                intent = "search_product"

        # ── Cập nhật context với thực thể mới tìm thấy ──
        if intent not in ["greeting", "thanks"]:
            if extracted_brand:
                context["brand"] = extracted_brand
            if extracted_category:
                context["category"] = extracted_category
            if price is not None:
                context["max_price"] = price

        # ── Nếu model predict UNKNOWN nhưng có entities → coi như search ──
        if intent == "UNKNOWN":
            if extracted_brand or extracted_category or price is not None:
                intent = "search_product"
                if extracted_brand:
                    context["brand"] = extracted_brand
                if extracted_category:
                    context["category"] = extracted_category
                if price is not None:
                    context["max_price"] = price

        # ── Nạp context vào entities trả về ──
        if "brand" in context:
            entities["brand"] = context["brand"]
        if "category" in context:
            entities["category"] = context["category"]
        if "max_price" in context:
            entities["max_price"] = context["max_price"]

        # ── Sinh reply ──
        if intent == "greeting":
            reply = "Xin chào! Tôi là trợ lý AI của cửa hàng. Tôi có thể giúp bạn tìm laptop theo hãng, danh mục hoặc mức giá. Bạn cần gì ạ?"

        elif intent == "search_product":
            c_brand = context.get("brand")
            c_cat = context.get("category")
            c_price = context.get("max_price")

            if c_brand and c_cat and c_price:
                reply = f"Dạ, tôi đang tìm kiếm các sản phẩm {c_cat} của hãng {c_brand} có giá khoảng dưới {c_price:,} ₫ cho bạn."
            elif c_brand and c_price:
                reply = f"Dạ, tôi đang tìm kiếm các sản phẩm từ thương hiệu {c_brand} có giá khoảng dưới {c_price:,} ₫ cho bạn."
            elif c_cat and c_price:
                reply = f"Dạ, tôi đang tìm kiếm các dòng máy {c_cat} có giá khoảng dưới {c_price:,} ₫ cho bạn."
            elif c_brand and c_cat:
                reply = f"Dạ, tôi đang tìm kiếm các dòng {c_cat} thương hiệu {c_brand} cho bạn."
            elif c_brand:
                reply = f"Dạ, tôi đang tìm kiếm các sản phẩm của thương hiệu {c_brand} cho bạn. Bạn muốn tìm dòng máy giá khoảng bao nhiêu ạ?"
            elif c_cat:
                reply = f"Dạ, tôi đang tìm kiếm các sản phẩm {c_cat} cho bạn. Bạn có muốn chọn hãng cụ thể (Asus, Dell, HP...) hay khoảng giá nào không?"
            elif c_price:
                reply = f"Dạ, tôi đang tìm kiếm các dòng máy có giá khoảng dưới {c_price:,} ₫ cho bạn. Bạn thích thương hiệu nào không?"
            else:
                reply = "Bạn đang muốn tìm sản phẩm? Bạn có thể cho tôi biết thêm về tên sản phẩm, thương hiệu hoặc mức giá không?"

        elif intent == "ask_price":
            reply = "Bạn muốn hỏi giá sản phẩm nào ạ? Bạn vui lòng nhập tên sản phẩm cụ thể nhé."

        elif intent == "thanks":
            reply = "Rất vui được hỗ trợ bạn! Chúc bạn tìm được sản phẩm ưng ý. 😊"

        else:  # UNKNOWN – tin nhắn không liên quan
            reply = "Xin lỗi, tôi chỉ hỗ trợ tìm kiếm laptop. Bạn có thể hỏi theo hãng (Asus, Dell, HP, Apple...) hoặc mức giá nhé!"

    return jsonify({
        "intent": intent,
        "entities": entities,
        "reply": reply
    })


def get_condition_factor(condition_percent):
    """
    Tính hệ số giảm giá dựa trên % độ mới của sản phẩm.
    100% = mới nguyên seal → factor = 1.0
    90-99% = đã qua sử dụng ít → factor = 0.85
    70-89% = qua sử dụng bình thường → factor = 0.70
    50-69% = sử dụng nhiều → factor = 0.55
    < 50% = cũ/hỏng nhẹ → factor = 0.40
    """
    if condition_percent >= 100:
        return 1.0, "Mới nguyên seal, chưa qua sử dụng"
    elif condition_percent >= 90:
        return 0.85, "Đã qua sử dụng ít, còn rất tốt (90-99%)"
    elif condition_percent >= 70:
        return 0.70, "Qua sử dụng bình thường, còn hoạt động tốt (70-89%)"
    elif condition_percent >= 50:
        return 0.55, "Đã sử dụng nhiều, có thể có dấu hiệu mòn (50-69%)"
    else:
        return 0.40, "Cũ hoặc có hỏng nhẹ, giá ưu đãi thấp (dưới 50%)"


@app.route("/api/price-suggest", methods=["POST"])
def suggest_price():
    """
    Nhận danh sách giá sản phẩm tương tự từ Java (comparable_prices)
    + % độ mới (condition_percent) rồi tính giá gợi ý.
    """
    req = request.json
    if not req:
        return jsonify({"error": "Request body rỗng"}), 400

    comparable_prices = req.get("comparable_prices", [])
    condition_percent = req.get("condition_percent", 80)
    brand = req.get("brand", "")
    category = req.get("category", "")
    cpu = req.get("cpu", "")
    ram = req.get("ram", "")
    storage = req.get("storage", "")

    # Validate condition_percent
    try:
        condition_percent = float(condition_percent)
        condition_percent = max(0, min(100, condition_percent))
    except (ValueError, TypeError):
        condition_percent = 80.0

    # Không đủ dữ liệu thị trường
    if not comparable_prices:
        return jsonify({
            "error": "Không đủ dữ liệu sản phẩm tương tự để định giá",
            "suggested_price": None,
            "confidence": "low"
        }), 200

    prices = [float(p) for p in comparable_prices if p and float(p) > 0]

    if not prices:
        return jsonify({
            "error": "Danh sách giá không hợp lệ",
            "suggested_price": None,
            "confidence": "low"
        }), 200

    # Tính median (ổn định hơn mean khi có outlier)
    prices_sorted = sorted(prices)
    n = len(prices_sorted)
    if n % 2 == 1:
        median_price = prices_sorted[n // 2]
    else:
        median_price = (prices_sorted[n // 2 - 1] + prices_sorted[n // 2]) / 2

    avg_price = sum(prices) / len(prices)
    min_market = min(prices)
    max_market = max(prices)

    # Tính hệ số độ mới
    condition_factor, condition_desc = get_condition_factor(condition_percent)

    # Giá gợi ý = median * condition_factor
    suggested_price = round(median_price * condition_factor / 100000) * 100000  # Làm tròn 100k
    
    # Khoảng giá gợi ý (±10%)
    price_min = round(suggested_price * 0.90 / 100000) * 100000
    price_max = round(suggested_price * 1.10 / 100000) * 100000

    # Xác định độ tin cậy
    if n >= 5:
        confidence = "high"
        confidence_vn = "Cao"
    elif n >= 2:
        confidence = "medium"
        confidence_vn = "Trung bình"
    else:
        confidence = "low"
        confidence_vn = "Thấp"

    # Tạo lý giải
    specs_info = []
    if brand:
        specs_info.append(f"thương hiệu {brand}")
    if category:
        specs_info.append(f"danh mục {category}")
    if cpu:
        specs_info.append(f"CPU {cpu}")
    if ram:
        specs_info.append(f"RAM {ram}")
    if storage:
        specs_info.append(f"ổ cứng {storage}")

    specs_str = ", ".join(specs_info) if specs_info else "sản phẩm tương tự"
    
    reasoning = (
        f"Dựa trên {n} sản phẩm {specs_str} trên thị trường "
        f"(giá dao động từ {min_market:,.0f}₫ đến {max_market:,.0f}₫, "
        f"giá trung vị: {median_price:,.0f}₫). "
        f"Tình trạng máy: {condition_desc} → hệ số giảm giá: {condition_factor:.0%}."
    )

    return jsonify({
        "suggested_price": suggested_price,
        "price_min": price_min,
        "price_max": price_max,
        "condition_factor": condition_factor,
        "condition_percent": condition_percent,
        "condition_description": condition_desc,
        "comparable_count": n,
        "market_median": median_price,
        "market_avg": avg_price,
        "market_min": min_market,
        "market_max": max_market,
        "confidence": confidence,
        "confidence_vn": confidence_vn,
        "reasoning": reasoning
    })


@app.route("/api/verify-listing", methods=["POST"])
def verify_listing():
    """
    Kiểm duyệt tự động tin đăng:
    - Giá rẻ bất thường so với giá trung vị thị trường
    - Chứa từ khóa nghi vấn cọc tiền (lừa đảo cọc)
    - Chứa thông tin giao dịch ngoài hệ thống/chuyển tiền trực tiếp
    - Mô tả quá ngắn, thiếu thông tin
    - Tiêu đề viết hoa toàn bộ (Spam/Clickbait)
    - Kiểm tra hình ảnh xem có chứa laptop không (ONNX MobileNetV2)
    """
    req = request.json
    if not req:
        return jsonify({"error": "Request body rỗng"}), 400

    title = req.get("title", "").strip()
    description = req.get("description", "").strip()
    price = float(req.get("price", 0))
    brand = req.get("brand", "").strip()
    category = req.get("category", "").strip()
    comparable_prices = req.get("comparable_prices") or req.get("comparablePrices") or []
    image_urls = req.get("image_urls") or req.get("imageUrls") or []

    suspicion_score = 0.0
    reasons = []

    # 1. Kiểm tra giá rẻ bất thường so với thị trường
    if comparable_prices and price > 0:
        # Lọc các giá hợp lệ (> 0)
        valid_prices = [float(p) for p in comparable_prices if p and float(p) > 0]
        if valid_prices:
            # Tính trung vị (median)
            valid_prices.sort()
            n = len(valid_prices)
            if n % 2 == 1:
                median_price = valid_prices[n // 2]
            else:
                median_price = (valid_prices[n // 2 - 1] + valid_prices[n // 2]) / 2.0

            if median_price > 0:
                price_ratio = price / median_price
                if price_ratio < 0.4:
                    suspicion_score += 0.45
                    reasons.append(f"Giá bán quá rẻ bất thường (chỉ bằng {price_ratio:.0%} so với giá trung vị thị trường {median_price:,.0f} ₫)")
                elif price_ratio < 0.6:
                    suspicion_score += 0.25
                    reasons.append(f"Giá bán thấp hơn đáng kể so với mặt bằng chung (bằng {price_ratio:.0%} so với giá trung vị thị trường {median_price:,.0f} ₫)")

    # 2. Kiểm tra từ khóa cọc tiền (Lừa đảo cọc trước)
    desc_lower = description.lower()
    title_lower = title.lower()
    
    # Từ khóa lừa đảo cọc
    deposit_keywords = [
        "cọc trước", "đặt cọc", "chuyển khoản cọc", "chuyển cọc", 
        "giữ máy", "cọc tiền", "cọc phí", "phí ship trước"
    ]
    has_deposit_scam = False
    for kw in deposit_keywords:
        if kw in desc_lower or kw in title_lower:
            has_deposit_scam = True
            break
            
    if has_deposit_scam:
        suspicion_score += 0.4
        reasons.append("Nội dung chứa từ khóa yêu cầu đặt cọc trước (Rủi ro lừa đảo cao)")

    # 3. Kiểm tra giao dịch ngoài hệ thống / Zalo lách luật
    offplatform_keywords = [
        "giao dịch ngoài", "không qua trung gian", "không giao dịch qua app", 
        "gọi zalo", "nhắn zalo số", "lh zalo", "liên hệ qua số"
    ]
    has_offplatform = False
    for kw in offplatform_keywords:
        if kw in desc_lower or kw in title_lower:
            has_offplatform = True
            break
            
    if has_offplatform:
        suspicion_score += 0.3
        reasons.append("Có dấu hiệu giao dịch ngoài hệ thống hoặc liên hệ ngoài qua Zalo")

    # 4. Kiểm tra mô tả quá ngắn hoặc hời hợt
    if len(description) < 15:
        suspicion_score += 0.15
        reasons.append("Mô tả sản phẩm quá ngắn hoặc thiếu thông tin chi tiết")

    # 5. Tiêu đề Spam/ALL CAPS
    only_letters = re.sub(r'[^a-zA-Zà-ỹÀ-Ỹ]', '', title)
    if len(only_letters) > 8 and only_letters.isupper():
        suspicion_score += 0.1
        reasons.append("Tiêu đề viết hoa toàn bộ (Dấu hiệu tin rác/clickbait)")

    # 6. Kiểm tra hình ảnh bằng ONNX MobileNetV2
    if image_urls and ort is not None:
        invalid_images_count = 0
        non_laptop_labels = []
        
        # Chỉ check tối đa 3 hình đầu để tiết kiệm thời gian
        for url in image_urls[:3]:
            is_laptop, confidence, pred_label = is_image_laptop(url)
            if not is_laptop:
                invalid_images_count += 1
                non_laptop_labels.append(pred_label)
                
        if invalid_images_count > 0:
            # Nếu toàn bộ hình ảnh ko phải laptop -> phạt 0.45 điểm, nếu chỉ 1 số hình -> phạt 0.25 điểm
            penalty = 0.45 if invalid_images_count == len(image_urls[:3]) else 0.25
            suspicion_score += penalty
            reasons.append(f"Hình ảnh nghi ngờ không chứa laptop (Phát hiện: {', '.join(set(non_laptop_labels))})")

    # Giới hạn điểm từ 0.0 đến 1.0
    suspicion_score = min(1.0, max(0.0, suspicion_score))
    
    # Xác định tin đăng đáng ngờ (Nếu score >= 0.35)
    is_suspicious = suspicion_score >= 0.35

    return jsonify({
        "is_suspicious": is_suspicious,
        "suspicion_score": suspicion_score,
        "reasons": reasons
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000)


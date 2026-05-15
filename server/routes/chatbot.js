const express = require('express');
const router = express.Router();

/**
 * Multilingual AI logic for fertilizer suggestions
 */
const responses = {
    en: {
        nitrogen: "Your soil seems low in Nitrogen. I recommend using **Urea** or **Ammonium Nitrate**. Apply in split doses for better absorption.",
        phosphorus: "Your Phosphorus levels are low. **DAP (Diammonium Phosphate)** is highly effective. It helps in root development.",
        potassium: "Potassium levels are low. **MOP (Muriate of Potash)** is the best option. It improves crop quality and disease resistance.",
        balanced: "Your soil looks fairly balanced! A general **NPK 19:19:19** mixture will maintain health and promote good yield.",
        general: "I can help with that! Please tell me your N-P-K levels or the crop you are growing. Generally, a balanced **NPK 19:19:19** is great for early growth.",
        hello: "Hello! I'm your CropAI Assistant. Ask me anything about fertilizers or soil health!",
        unknown: "That's a good question. For specific fertilizer advice, could you please provide your soil's Nitrogen, Phosphorus, and Potassium levels (e.g., '20-40-60')?"
    },
    hi: {
        nitrogen: "आपकी मिट्टी में नाइट्रोजन कम लग रही है। मैं **यूरिया** या **अमोनियम नाइट्रेट** का उपयोग करने की सलाह देता हूं।",
        phosphorus: "आपका फास्फोरस स्तर कम है। **डीएपी (डायमोनियम फॉस्फेट)** अत्यधिक प्रभावी है। यह जड़ विकास में मदद करता है।",
        potassium: "पोटेशियम का स्तर कम है। **एमओपी (म्यूरेट ऑफ पोटाश)** सबसे अच्छा विकल्प है।",
        balanced: "आपकी मिट्टी काफी संतुलित लग रही है! **एनपीके 19:19:19** मिश्रण स्वास्थ्य बनाए रखेगा।",
        general: "मैं इसमें मदद कर सकता हूँ! कृपया मुझे अपने एन-पी-के स्तर बताएं।",
        hello: "नमस्ते! मैं आपका क्रॉपएआई सहायक हूँ।",
        unknown: "यह एक अच्छा सवाल है। कृपया अपनी मिट्टी के नाइट्रोजन, फास्फोरस और पोटेशियम के स्तर प्रदान करें (जैसे, '20-40-60')।"
    },
    pa: {
        nitrogen: "ਤੁਹਾਡੀ ਮਿੱਟੀ ਵਿੱਚ ਨਾਈਟ੍ਰੋਜਨ ਘੱਟ ਲੱਗਦੀ ਹੈ। ਮੈਂ **ਯੂਰੀਆ** ਜਾਂ **ਅਮੋਨੀਅਮ ਨਾਈਟ੍ਰੇਟ** ਦੀ ਵਰਤੋਂ ਕਰਨ ਦੀ ਸਿਫਾਰਸ਼ ਕਰਦਾ ਹਾਂ।",
        phosphorus: "ਤੁਹਾਡਾ ਫਾਸਫੋਰਸ ਪੱਧਰ ਘੱਟ ਹੈ। **DAP** ਬਹੁਤ ਪ੍ਰਭਾਵਸ਼ਾਲੀ ਹੈ। ਇਹ ਜੜ੍ਹਾਂ ਦੇ ਵਿਕਾਸ ਵਿੱਚ ਮਦਦ ਕਰਦਾ ਹੈ।",
        potassium: "ਪੋਟਾਸ਼ੀਅਮ ਦਾ ਪੱਧਰ ਘੱਟ ਹੈ। **MOP** ਸਭ ਤੋਂ ਵਧੀਆ ਵਿਕਲਪ ਹੈ।",
        balanced: "ਤੁਹਾਡੀ ਮਿੱਟੀ ਕਾਫ਼ੀ ਸੰਤੁਲਿਤ ਲੱਗਦੀ ਹੈ! **NPK 19:19:19** ਸਿਹਤ ਬਣਾਈ ਰੱਖੇਗਾ।",
        general: "ਮੈਂ ਇਸ ਵਿੱਚ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ! ਕਿਰਪਾ ਕਰਕੇ ਮੈਨੂੰ ਆਪਣੇ N-P-K ਪੱਧਰ ਦੱਸੋ।",
        hello: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ ਕਰੋਪਏਆਈ ਸਹਾਇਕ ਹਾਂ।",
        unknown: "ਇਹ ਇੱਕ ਚੰਗਾ ਸਵਾਲ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੀ ਮਿੱਟੀ ਦੇ ਨਾਈਟ੍ਰੋਜਨ, ਫਾਸਫੋਰਸ ਅਤੇ ਪੋਟਾਸ਼ੀਅਮ ਦੇ ਪੱਧਰ ਪ੍ਰਦਾਨ ਕਰੋ (ਜਿਵੇਂ, '20-40-60')।"
    },
    te: {
        nitrogen: "మీ నేలలో నత్రజని తక్కువగా ఉన్నట్లుంది. నేను **యూరియా** లేదా **అమ్మోనియం నైట్రేట్** ఉపయోగించమని సిఫార్సు చేస్తున్నాను.",
        phosphorus: "మీ భాస్వరం స్థాయిలు తక్కువగా ఉన్నాయి. **DAP** చాలా ప్రభావవంతంగా ఉంటుంది.",
        potassium: "పొటాషియం స్థాయిలు తక్కువగా ఉన్నాయి. **MOP** ఉత్తమ ఎంపిక.",
        balanced: "మీ నేల సమతుల్యంగా ఉంది! **NPK 19:19:19** మిశ్రమం ఆరోగ్యంగా ఉంచడానికి సహాయపడుతుంది.",
        general: "నేను అందులో సహాయపడగలను! దయచేసి మీ N-P-K స్థాయిలను నాకు చెప్పండి.",
        hello: "నమస్కారం! నేను మీ క్రాప్ ఏఐ అసిస్టెంట్‌ని.",
        unknown: "అది మంచి ప్రశ్న. దయచేసి మీ నేల యొక్క నత్రజని, భాస్వరం మరియు పొటాషియం స్థాయిలను అందించగలరా (ఉదా, '20-40-60')?"
    }
};

function getFertilizerAdvice(message, lang = 'en') {
    const msg = message.toLowerCase().trim();
    const dict = responses[lang] || responses['en'];

    // Detect N-P-K numbers like "25-50-50" or "25 50 50"
    const npkMatch = msg.match(/(\d+)\s*[- ]\s*(\d+)\s*[- ]\s*(\d+)/);
    if (npkMatch) {
        const n = parseInt(npkMatch[1]);
        const p = parseInt(npkMatch[2]);
        const k = parseInt(npkMatch[3]);

        if (n < 40) return dict.nitrogen;
        if (p < 40) return dict.phosphorus;
        if (k < 40) return dict.potassium;
        return dict.balanced;
    }

    if (msg.includes('nitrogen') || msg.includes(' low n') || msg.includes('नाइट्रोजन') || msg.includes('ਨਾਈਟ੍ਰੋਜਨ') || msg.includes('నత్రజని')) {
        return dict.nitrogen;
    }
    if (msg.includes('phosphorus') || msg.includes(' low p') || msg.includes('फास्फोरस') || msg.includes('ఫాస్పరస్')) {
        return dict.phosphorus;
    }
    if (msg.includes('potassium') || msg.includes(' low k') || msg.includes('पोटेशियम') || msg.includes('పొటాషియం')) {
        return dict.potassium;
    }
    if (msg.includes('fertilizer') || msg.includes('suggest') || msg.includes('उर्वरक') || msg.includes('ਖਾਦ') || msg.includes('ఎరువులు')) {
        return dict.general;
    }
    if (msg.includes('hi') || msg.includes('hello') || msg.includes('hey') || msg.includes('नमस्ते') || msg.includes('ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ') || msg.includes('నమస్కారం')) {
        return dict.hello;
    }

    return dict.unknown;
}

// POST /api/chatbot/message
router.post('/message', async (req, res) => {
    try {
        const { message, lang } = req.body;

        if (!message) {
            return res.status(400).json({ success: false, message: 'Message is required' });
        }

        const reply = getFertilizerAdvice(message, lang);

        setTimeout(() => {
            res.json({
                success: true,
                reply: reply,
                timestamp: new Date().toISOString()
            });
        }, 500);

    } catch (error) {
        console.error('Chatbot Error:', error);
        res.status(500).json({ success: false, message: 'Assistant is sleeping, try later!' });
    }
});

module.exports = router;

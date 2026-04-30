// ========== 瓦当数据库（从JSON加载）==========
let wadangDatabase = [];

// 页面加载时读取数据库
async function loadDatabase() {
    try {
        const response = await fetch('wadang-data.json');
        wadangDatabase = await response.json();
        console.log('加载成功，共', wadangDatabase.length, '个瓦当类型');
        console.log('图片总数：', wadangDatabase.reduce((sum, w) => sum + w.images.length, 0));
        matchWadang();
    } catch (error) {
        console.error('加载失败', error);
        alert('数据库加载失败，请检查 wadang-data.json 文件是否存在');
    }
}

// ========== 随机获取图片 ==========
function getRandomImage(imagesArray) {
    if (!imagesArray || imagesArray.length === 0) {
        return 'https://via.placeholder.com/200/8b5e3c/white?text=瓦当';
    }
    const randomIndex = Math.floor(Math.random() * imagesArray.length);
    return imagesArray[randomIndex];
}

// ========== 中文转拼音 ==========
function chineseToPinyin(text) {
    const pinyinMap = {
        '马': 'ma', '鹿': 'lu', '虎': 'hu', '龙': 'long',
        '莲花': 'lianhua', '荷花': 'lianhua', '莲': 'lian',
        '菊花': 'juhua', '菊': 'ju', '牡丹': 'mudan',
        '花': 'huahui', '花卉': 'huahui',
        '鸟': 'niao', '狗': 'gou', '犬': 'gou',
        '豹': 'bao', '豹子': 'baozi',
        '蟾蜍': 'chanchu', '蛤蟆': 'chanchu',
        '鹤': 'he', '仙鹤': 'he',
        '欢': 'huan', '欢乐': 'huan',
        '麦穗': 'maisui', '麦': 'maisui', '丰收': 'maisui'
    };
    
    for (let [ch, py] of Object.entries(pinyinMap)) {
        if (text.includes(ch)) {
            return py;
        }
    }
    return text;
}

// ========== 提取用户输入的核心词 ==========
function extractCoreWord(input) {
    const coreWords = [
        '莲花', '荷花', '莲', '菊花', '菊', '牡丹', '花卉', '花',
        '马', '鹿', '鸟', '狗', '犬', '豹', '豹子', '蟾蜍', '蛤蟆',
        '鹤', '仙鹤', '欢', '欢乐', '麦穗', '麦', '丰收'
    ];
    
    for (let word of coreWords) {
        if (input.includes(word)) {
            return word;
        }
    }
    return input;
}

// ========== 匹配函数 ==========
function matchWadang() {
    const userInput = document.getElementById('userInput').value.trim().toLowerCase();
    
    if (!userInput) {
        alert("请输入你喜欢的东西～");
        return;
    }
    
    // 提取核心词
    const coreWord = extractCoreWord(userInput);
    const userPinyin = chineseToPinyin(coreWord);
    
    // 查找匹配的瓦当
    let matched = null;
    for (let w of wadangDatabase) {
        const isMatch = w.keywords.some(kw => {
            return kw === coreWord ||      
                   kw === userPinyin ||    
                   (coreWord.includes(kw) && kw.length > 1);
        });
        
        if (isMatch) {
            matched = w;
            break;
        }
    }
    
    if (matched) {
        // 显示匹配结果
        const displayKeyword = extractCoreWord(userInput);
        document.getElementById('matchedKeyword').textContent = displayKeyword;
        
        // 随机选择一张图片
        const randomImage = getRandomImage(matched.images);
        document.getElementById('matchedImage').src = randomImage;
        
        // 显示瓦当名称
        document.getElementById('matchedName').textContent = matched.name;
        document.getElementById('matchedDesc').textContent = matched.description;
        document.getElementById('resultArea').style.display = 'block';
        document.getElementById('customizeArea').style.display = 'none';
        
        window.matchedKeyword = displayKeyword;
        
        // 控制台显示信息
        console.log(`✨ 匹配到：${matched.name}`);
        console.log(`📷 共有 ${matched.images.length} 张图片，已随机展示一张`);
    } else {
        alert(`抱歉，没有找到“${coreWord}”相关的瓦当。\n试试：马、鹿、莲花、菊花、牡丹、鸟、狗、豹子、蟾蜍、鹤、麦穗？`);
    }
}

// ========== 显示定制界面 ==========
function showCustomize() {
    document.getElementById('customizeArea').style.display = 'block';
    document.getElementById('customText').value = window.matchedKeyword || '福';
    document.getElementById('customizeArea').scrollIntoView({ behavior: 'smooth' });
    generateCustomWadang();
}

// ========== 生成定制文字瓦当 ==========
function generateCustomWadang() {
    const text = document.getElementById('customText').value.trim();
    if (!text) return;
    
    const canvas = document.getElementById('wadangCanvas');
    const ctx = canvas.getContext('2d');
    const size = 300;
    
    ctx.clearRect(0, 0, size, size);
    
    // 绘制外圈
    ctx.beginPath();
    ctx.arc(size/2, size/2, size/2 - 5, 0, 2 * Math.PI);
    ctx.fillStyle = '#d4a373';
    ctx.fill();
    ctx.strokeStyle = '#8b5e3c';
    ctx.lineWidth = 4;
    ctx.stroke();
    
    // 绘制内圈
    ctx.beginPath();
    ctx.arc(size/2, size/2, size/2 - 30, 0, 2 * Math.PI);
    ctx.strokeStyle = '#c49a6c';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // 装饰点
    for(let i = 0; i < 12; i++) {
        let angle = i * Math.PI * 2 / 12;
        let x = size/2 + Math.cos(angle) * (size/2 - 18);
        let y = size/2 + Math.sin(angle) * (size/2 - 18);
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fillStyle = '#8b5e3c';
        ctx.fill();
    }
    
    // 绘制文字
    ctx.fillStyle = '#2c1810';
    ctx.font = `bold ${text.length > 2 ? 60 : 80}px "Noto Serif SC", "华文楷书", "KaiTi"`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    if(text.length === 2) {
        ctx.font = `bold 60px "Noto Serif SC", "KaiTi"`;
        ctx.fillText(text[0], size/2, size/2 - 25);
        ctx.fillText(text[1], size/2, size/2 + 30);
    } else {
        ctx.fillText(text, size/2, size/2);
    }
    
    ctx.font = "16px 'Segoe UI'";
    ctx.fillStyle = '#a67c52';
    ctx.fillText("· 汉 风 瓦 当 ·", size/2, size - 25);
}

// ========== 下载图片 ==========
function downloadWadang() {
    const canvas = document.getElementById('wadangCanvas');
    const link = document.createElement('a');
    link.download = `瓦当_${document.getElementById('customText').value}.png`;
    link.href = canvas.toDataURL();
    link.click();
}

// 页面加载
loadDatabase();
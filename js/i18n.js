export const LANGS = ["en", "ms", "zh"];
export const TEXT = {
  en: {
    skip: "Skip to products", products: "Products", contact: "Contact",
    see: "See the products", chat: "Chat on WhatsApp", ask: "Ask on WhatsApp",
    lampHint: "Tap the lamps to light up the street", lampCount: "{n} of {total} lamps lit",
    lampLabel: "Light lamp {n}", soundOn: "Play music", soundOff: "Stop music", ownTune: "Play the shop tune instead", onYouTube: "Open in YouTube",
    intro: "Look around the shop, then message us about anything you like.",
    productsTitle: "In the shop now", empty: "New products are on the way. Message us on WhatsApp to ask what is in stock.",
    loadError: "The products did not load. Check your connection and try again.", retry: "Try again",
    contactTitle: "Seen something you like?", contactCopy: "Send us the product name on WhatsApp and we will reply with the details.",
    noOrders: "This site shows products only. We do not take orders or payments here.",
    close: "Close", language: "Language", admin: "Owner sign in", details: "See details", prev: "Previous products", next: "More products",
    message: "Hi Galaxy, I would like to ask about your products.", messageItem: "Hi Galaxy, I would like to ask about {name}."
  },
  ms: {
    skip: "Terus ke produk", products: "Produk", contact: "Hubungi",
    see: "Lihat produk", chat: "Chat di WhatsApp", ask: "Tanya di WhatsApp",
    lampHint: "Tekan lampu untuk menerangi jalan", lampCount: "{n} daripada {total} lampu menyala",
    lampLabel: "Nyalakan lampu {n}", soundOn: "Main muzik", soundOff: "Henti muzik", ownTune: "Main lagu kedai sahaja", onYouTube: "Buka di YouTube",
    intro: "Lihat-lihat dahulu, kemudian hantar mesej tentang apa yang anda suka.",
    productsTitle: "Di kedai sekarang", empty: "Produk baharu akan tiba. Hantar mesej di WhatsApp untuk bertanya tentang stok.",
    loadError: "Produk tidak dapat dimuatkan. Semak sambungan anda dan cuba lagi.", retry: "Cuba lagi",
    contactTitle: "Ada yang anda suka?", contactCopy: "Hantar nama produk di WhatsApp dan kami akan balas dengan maklumatnya.",
    noOrders: "Laman ini untuk melihat produk sahaja. Kami tidak menerima pesanan atau bayaran di sini.",
    close: "Tutup", language: "Bahasa", admin: "Log masuk pemilik", details: "Lihat butiran", prev: "Produk sebelumnya", next: "Produk seterusnya",
    message: "Hai Galaxy, saya ingin bertanya tentang produk anda.", messageItem: "Hai Galaxy, saya ingin bertanya tentang {name}."
  },
  zh: {
    skip: "跳到产品", products: "产品", contact: "联系",
    see: "查看产品", chat: "WhatsApp 联系我们", ask: "WhatsApp 咨询",
    lampHint: "点亮灯笼，照亮整条街", lampCount: "已点亮 {n} / {total} 盏灯",
    lampLabel: "点亮第 {n} 盏灯", soundOn: "播放音乐", soundOff: "停止音乐", ownTune: "改播本店音乐", onYouTube: "在 YouTube 打开",
    intro: "随意看看，喜欢什么就发信息问我们。",
    productsTitle: "店内产品", empty: "新产品即将上架。欢迎通过 WhatsApp 询问现货。",
    loadError: "产品加载失败。请检查网络后重试。", retry: "重试",
    contactTitle: "有喜欢的产品吗？", contactCopy: "把产品名称发到 WhatsApp，我们会回复详细资料。",
    noOrders: "本网站仅供浏览产品，不接受订单或付款。",
    close: "关闭", language: "语言", admin: "店主登录", details: "查看详情", prev: "上一批产品", next: "更多产品",
    message: "您好 Galaxy，我想咨询你们的产品。", messageItem: "您好 Galaxy，我想咨询 {name}。"
  }
};
export const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");

export const SITE_URL = "https://pixorai-one.vercel.app";

export interface BlogSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  tip?: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  titleTa?: string;
  excerpt: string;
  excerptTa?: string;
  category: "Exam Tips" | "Image Tools" | "PDF Tools" | "QR Guides";
  date: string; // YYYY-MM-DD
  readTime: string;
  relatedTool: string;
  relatedToolLabel: string;
  relatedToolLabelTa?: string;
  sections: BlogSection[];
  faqs?: { q: string; a: string }[];
}

export const blogPosts: BlogPost[] = [
  {
    slug: "compress-photo-to-20kb-50kb-tnpsc-ssc",
    title: "How to Compress Photo to 20KB & 50KB for TNPSC / SSC Exam",
    titleTa: "TNPSC / SSC தேர்வுக்கு போட்டோவை 20KB & 50KB ஆக சுருக்குவது எப்படி?",
    excerpt:
      "Step-by-step guide to compressing your passport photo (20KB–50KB) and signature (10KB–20KB) for TNPSC, SSC, and UPSC portals without losing clarity or uploading to any server.",
    excerptTa:
      "எந்த சர்வருக்கும் பதிவேற்றாமல் உங்கள் போனிலேயே TNPSC, SSC போட்டோ மற்றும் கையொப்பத்தை 20KB–50KB அளவிற்கு சுருக்குவது எப்படி.",
    category: "Exam Tips",
    date: "2026-12-28",
    readTime: "3 min read",
    relatedTool: "/image-compressor",
    relatedToolLabel: "Open Image Compressor",
    relatedToolLabelTa: "இமேஜ் கம்ப்ரசரை திற",
    sections: [
      {
        heading: "Why Do TNPSC & SSC Portals Reject Photos?",
        paragraphs: [
          "Almost every Indian government exam portal — including TNPSC Group 4, Group 2, SSC CGL, CHSL, and RRB — enforces strict file-size and format limits. If your passport photo is 2MB from a phone camera or saved as a PNG instead of JPG, the portal immediately rejects the upload.",
          "Most exams require a JPG passport photo between 20KB and 50KB, and a clear signature scan between 10KB and 20KB.",
        ],
      },
      {
        heading: "Step-by-Step: Compress Your Photo in Under 10 Seconds",
        bullets: [
          "Open Resizeora's free Image Compressor on your phone or laptop — no login or app installation needed.",
          "Tap the upload box and select your passport photo (JPG, PNG, or WebP).",
          "Click the one-tap 'TNPSC / SSC Photo (20KB–50KB)' preset button. For signatures, tap 'Signature (10KB–20KB)'.",
          "Compare the Before and After thumbnail preview and check the green 'Saved X%!' badge and exact KB size.",
          "Tap Download to save the JPG directly to your device and upload it to the exam portal.",
        ],
        tip: "Always take your photo in bright daylight against a plain white or light wall before compressing so your face remains sharp even at 30KB.",
      },
      {
        heading: "100% Safe & Private for Official Documents",
        paragraphs: [
          "Unlike many free websites that send your personal photos to remote servers, Resizeora runs completely inside your browser using HTML5 Canvas. Your photo and signature never leave your phone or computer.",
        ],
      },
    ],
    faqs: [
      {
        q: "Can I use PNG for TNPSC or SSC photo uploads?",
        a: "Most exam portals accept only JPG/JPEG. Resizeora's exam presets automatically convert your photo to JPG while matching the 20KB–50KB limit.",
      },
      {
        q: "Does compressing to 20KB–50KB make my face blurry?",
        a: "Resizeora uses binary-search compression to keep the highest possible quality that still fits under the target KB limit.",
      },
    ],
  },
  {
    slug: "make-passport-size-photo-blue-white-background-free",
    title: "How to Make a Passport Size Photo with Blue or White Background Free",
    titleTa: "இலவசமாக நீலம் அல்லது வெள்ளை பின்னணியுடன் பாஸ்போர்ட் போட்டோ செய்வது எப்படி?",
    excerpt:
      "Turn any casual mobile selfie into a clean passport-size photo with a solid White or Passport Blue (#2563eb) background using free browser AI — no Photoshop required.",
    excerptTa:
      "ஃபோட்டோஷாப் இல்லாமல் உங்கள் மொபைல் போட்டோவின் பின்னணியை நீக்கி வெள்ளை அல்லது நீல நிறத்தில் பாஸ்போர்ட் போட்டோ உருவாக்குங்கள்.",
    category: "Image Tools",
    date: "2026-12-27",
    readTime: "4 min read",
    relatedTool: "/bg-remover",
    relatedToolLabel: "Open AI Background Remover",
    relatedToolLabelTa: "AI பின்னணி நீக்கியை திற",
    sections: [
      {
        heading: "Skip the Photo Studio for Quick Online Applications",
        paragraphs: [
          "Whether you are applying for a passport, college admission, job portal, or PAN card update, you often need a clean portrait on a plain White or Passport Blue (#2563eb) background. Visiting a studio just to change the background wastes both time and money.",
          "With Resizeora's free browser-based AI Background Remover, you can remove messy home backgrounds automatically in seconds with zero sign-up.",
        ],
      },
      {
        heading: "How to Change Your Photo Background to White or Blue",
        bullets: [
          "Take a clear, front-facing photo looking straight at the camera with even lighting on your face.",
          "Open Resizeora AI Background Remover and upload your photo — background removal starts automatically.",
          "Wait a few seconds for the live progress bar to reach 100% (the first time downloads the free AI model once and caches it).",
          "Tap the 'White' or 'Passport Blue (#2563eb)' swatch pill below the preview — the background updates instantly with no waiting.",
          "Download your finished PNG, and if needed, open Resizeora's Image Resizer to crop to 413×531 pixels.",
        ],
        tip: "Avoid wearing clothes that match the background color (for example, don't wear a bright blue shirt if you choose Passport Blue).",
      },
      {
        heading: "Why Browser AI Is Safer",
        paragraphs: [
          "Paid background-removal APIs upload your portrait to third-party cloud servers. Resizeora runs an open-source AI model directly in your browser using WebAssembly, keeping your personal photos 100% private.",
        ],
      },
    ],
    faqs: [
      {
        q: "What is the exact hex code for Passport Blue?",
        a: "Standard bright passport blue used on Resizeora is #2563eb, which is already built in as a one-tap swatch.",
      },
      {
        q: "Is there any watermark on the downloaded photo?",
        a: "No. Every download from Resizeora is completely free and watermark-free.",
      },
    ],
  },
  {
    slug: "convert-webp-to-jpg-on-mobile-without-app",
    title: "How to Convert WebP to JPG on Mobile Without Any App",
    titleTa: "எந்த ஆப்பும் இல்லாமல் மொபைலில் WebP-ஐ JPG ஆக மாற்றுவது எப்படி?",
    excerpt:
      "Downloaded an image from Google that won't open in WhatsApp, Canva, or exam portals because it's a .webp file? Convert WebP to JPG or PNG in one tap right in your browser.",
    excerptTa:
      "எந்த ஆப்பும் டவுன்லோட் செய்யாமல் உங்கள் மொபைல் பிரவுசரிலேயே WebP படங்களை JPG அல்லது PNG ஆக மாற்றும் எளிய வழி.",
    category: "Image Tools",
    date: "2026-12-26",
    readTime: "3 min read",
    relatedTool: "/image-converter",
    relatedToolLabel: "Open Image Format Converter",
    relatedToolLabelTa: "இமேஜ் வடிவ மாற்றியை திற",
    sections: [
      {
        heading: "Why Do Websites Save Images as WebP?",
        paragraphs: [
          "Modern websites love WebP because it loads faster than JPG and PNG. However, many older Android apps, video editors, Word documents, and government application forms still do not support `.webp` files.",
          "Instead of installing a heavy converter app full of ads, you can convert WebP directly inside Chrome or Safari on your phone.",
        ],
      },
      {
        heading: "Convert WebP to JPG in 3 Simple Steps",
        bullets: [
          "Go to Resizeora's Image Format Converter on your mobile browser.",
          "Select your `.webp` file (or paste any copied image with Ctrl+V on desktop).",
          "Choose JPG (or PNG if you need transparency) and adjust the quality slider if needed.",
          "Tap Download JPG to save the converted image instantly.",
        ],
        tip: "When converting a transparent PNG or WebP to JPG, Resizeora automatically fills the background with clean white so your image never turns solid black.",
      },
      {
        heading: "Works Offline-Fast on Low-End Android Phones",
        paragraphs: [
          "Because conversion uses your phone's built-in HTML5 Canvas engine, there is no upload wait time even on slow 4G connections. It also works for BMP and PNG conversions.",
        ],
      },
    ],
    faqs: [
      {
        q: "Will converting WebP to JPG increase file size?",
        a: "Sometimes yes, because WebP uses newer compression. You can lower the Quality slider to 80%–85% to keep the JPG small while staying sharp.",
      },
      {
        q: "Can I convert PNG to WebP to make my website faster?",
        a: "Yes! Upload your PNG, choose WebP, and download a much smaller file optimized for web loading speed.",
      },
    ],
  },
  {
    slug: "merge-multiple-pdfs-into-one-file-securely",
    title: "How to Merge Multiple PDFs into One File Securely",
    titleTa: "பல PDF ஃபைல்களை பாதுகாப்பாக ஒரே PDF ஆக இணைப்பது எப்படி?",
    excerpt:
      "Need to combine mark sheets, resumes, bank statements, or Aadhaar copies into a single PDF? Learn how to merge PDFs safely in your browser without uploading private documents.",
    excerptTa:
      "மார்க்ஷீட், ரெஸ்யூமே அல்லது வங்கி அறிக்கைகளை எந்த சர்வருக்கும் அனுப்பாமல் பாதுகாப்பாக ஒரே PDF ஆக இணைக்கவும்.",
    category: "PDF Tools",
    date: "2026-12-25",
    readTime: "3 min read",
    relatedTool: "/pdf-merge",
    relatedToolLabel: "Open PDF Merge Tool",
    relatedToolLabelTa: "PDF இணைப்பானை திற",
    sections: [
      {
        heading: "Never Upload Sensitive Documents to Random Servers",
        paragraphs: [
          "Job applications, scholarship forms, and loan requests frequently ask you to combine multiple PDFs — such as 10th/12th mark sheets, degree certificates, and ID proofs — into one file.",
          "Traditional online PDF mergers upload those sensitive documents to a remote server. With Resizeora, your PDFs are combined locally inside your browser memory using `pdf-lib`.",
        ],
      },
      {
        heading: "How to Combine PDFs on Mobile or Desktop",
        bullets: [
          "Open Resizeora's PDF Merge tool.",
          "Select 2 or more PDF files from your phone or computer.",
          "Use the large mobile-friendly Move Up / Move Down buttons to put your pages in the exact order you want.",
          "Tap Merge PDFs — processing finishes almost instantly.",
          "Download your combined PDF and share it directly on WhatsApp or email.",
        ],
        tip: "If one of your files is a password-protected bank statement, unlock or save an unprotected copy first — Resizeora will alert you gracefully with an inline message if a file is locked.",
      },
      {
        heading: "Zero Watermarks & Unlimited Merges",
        paragraphs: [
          "You can merge PDFs as many times as you need without hitting a daily paywall, creating an account, or seeing a watermark stamped on your certificates.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is there a limit on how many PDFs I can merge?",
        a: "No strict server limit — as long as your device has enough browser memory (files up to 50MB each), you can combine them freely.",
      },
      {
        q: "Have photos instead of PDFs?",
        a: "Use Resizeora's JPG to PDF tool to turn multiple JPG or PNG scans into one clean PDF document.",
      },
    ],
  },
  {
    slug: "create-qr-code-for-shop-or-whatsapp-free",
    title: "How to Create a Custom QR Code for Your Shop or WhatsApp Free",
    titleTa: "உங்கள் கடை அல்லது WhatsApp-க்கு இலவச QR கோட் உருவாக்குவது எப்படி?",
    excerpt:
      "Design a custom-colored QR code with gradients, rounded dots, and your own shop logo for WhatsApp chats, Google Maps, menus, or Wi-Fi sharing — free in PNG & SVG.",
    excerptTa:
      "உங்கள் கடை லோகோ மற்றும் விருப்ப நிறங்களுடன் WhatsApp, Wi-Fi அல்லது இணையதளத்திற்கு இலவச QR கோட் உருவாக்கவும்.",
    category: "QR Guides",
    date: "2026-12-24",
    readTime: "4 min read",
    relatedTool: "/qr-generator",
    relatedToolLabel: "Open QR Code Generator",
    relatedToolLabelTa: "QR கோட் உருவாக்கியை திற",
    sections: [
      {
        heading: "Why Every Small Shop Needs a WhatsApp QR Code",
        paragraphs: [
          "Customers hate typing long phone numbers just to ask a price or place an order. Placing a printed WhatsApp QR code on your shop counter, visiting card, or delivery box lets anyone start a chat with a single camera scan.",
          "You can also create QR codes for your website URL, digital menu, plain text, or guest Wi-Fi password so customers never have to ask for the Wi-Fi key again.",
        ],
      },
      {
        heading: "How to Design Your Custom QR Code",
        bullets: [
          "Open Resizeora's free QR Code Generator.",
          "Pick a tab: URL, Text, WhatsApp (auto-builds a wa.me link from your phone number), or Wi-Fi.",
          "Choose a Color Theme like Classic Black, Resizeora Gradient, Royal Blue, Sunset Orange, or Rose Pink.",
          "Customize Dot Style (Square, Rounded, Dots) and Corner Eye Style for a clean modern look.",
          "Optionally upload your shop or brand logo to place neatly in the center.",
          "Download as high-res PNG (1024×1024 px) for WhatsApp/social sharing, or SVG (vector) for crisp banner printing.",
        ],
        tip: "Always keep strong contrast between the foreground QR dots and the background color (dark dots on a light background) and test-scan with your phone camera before printing.",
      },
      {
        heading: "Do Resizeora QR Codes Ever Expire?",
        paragraphs: [
          "No! Resizeora generates static, direct QR codes — your link, WhatsApp number, or Wi-Fi details are encoded right inside the QR pattern. They work forever with zero subscription fees.",
        ],
      },
    ],
    faqs: [
      {
        q: "Should I download PNG or SVG for printing?",
        a: "Use PNG (1024×1024) for digital sharing and small stickers. Use SVG if you are sending the file to a print shop for large posters or banners.",
      },
      {
        q: "Can I make a QR code for my home or cafe Wi-Fi?",
        a: "Yes! Switch to the Wi-Fi tab, enter your network name (SSID), password, and security type (WPA/WPA2). Guests can connect just by scanning.",
      },
    ],
  },
];

export function getPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}

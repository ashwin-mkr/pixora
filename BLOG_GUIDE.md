# Resizeora Blog — Daily Posting Guide (2 Minutes)

Resizeora uses a **zero-backend blog system** stored in a single TypeScript file: `src/data/blogPosts.ts`. Every time you push a new post to GitHub, Vercel automatically builds the new SEO page and adds it to `/blog` and `sitemap.xml`.

## How to Add a New Blog Post in 2 Minutes

1. Open `src/data/blogPosts.ts`.
2. Add a new object at the **top** of the `blogPosts` array (newest post appears first):

```ts
{
  slug: "how-to-resize-photo-for-passport", // URL will be /blog/how-to-resize-photo-for-passport
  title: "How to Resize Photo for Passport Free",
  titleTa: "பாஸ்போர்ட் அளவுக்கு போட்டோவை மாற்றுவது எப்படி?", // Optional Tamil title
  excerpt: "Short 1-2 sentence summary shown on the Blog card and Google search.",
  excerptTa: "தமிழ் சுருக்கம் (விருப்பமானது).",
  category: "Image Tools", // "Exam Tips" | "Image Tools" | "PDF Tools" | "QR Guides"
  date: "2026-12-29", // YYYY-MM-DD
  readTime: "3 min read",
  relatedTool: "/image-resizer",
  relatedToolLabel: "Open Image Resizer",
  relatedToolLabelTa: "இமேஜ் ரீசைசரை திற",
  sections: [
    {
      heading: "Step-by-Step Guide",
      paragraphs: ["Write a short helpful intro paragraph here."],
      bullets: [
        "Step 1: Open Resizeora.",
        "Step 2: Upload your photo.",
        "Step 3: Download the result.",
      ],
      tip: "Optional pro tip box shown in emerald green.",
    },
  ],
  faqs: [
    {
      q: "Is it free?",
      a: "Yes, 100% free and private in your browser.",
    },
  ],
},
```

3. Save the file and push to GitHub:
```bash
git add src/data/blogPosts.ts
git commit -m "Add new blog post"
git push origin main
```

That's it! Next.js automatically generates `/blog/<your-slug>`, its OpenGraph metadata, JSON-LD `Article` schema, and includes it inside `sitemap.xml`.

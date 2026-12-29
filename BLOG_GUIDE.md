# Resizeora Blog — Daily Posting Guide (Markdown)

Every blog post is its own `.md` file inside `src/content/blog/`. `/blog`, `/blog/[slug]`, and `sitemap.xml` automatically pick up new `.md` files with **zero code edits**.

## How to Add a New Post in 2 Minutes

1. Duplicate `src/content/blog/_template.md` and rename it to your URL slug, e.g.:
   `src/content/blog/resize-photo-for-passport.md`
   *(Any file starting with `_`, like `_template.md`, is automatically ignored by the blog.)*
2. Edit the frontmatter at the top (`title`, `excerpt`, `category`, `date`, `readTime`, `relatedTool`, `relatedToolLabel`) and write your article in normal Markdown below `---`.
3. Push to GitHub:
   ```bash
   git add src/content/blog/
   git commit -m "Add new blog post"
   git push origin main
   ```

Vercel will automatically build the new SEO page and add it to `/blog` and `sitemap.xml`.

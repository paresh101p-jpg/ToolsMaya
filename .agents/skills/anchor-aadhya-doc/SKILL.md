---
name: anchor-aadhya-doc
description: Find 5 trending documentary/biography/knowledge topics, let the user pick 1, write a 10+ minute Hindi female-narrated script with a high-retention hook + companion Short hook, generate 40-50+ clean images + 1 hook-text YouTube thumbnail via Browser/Google Flow (removing Google Flow watermark from all images and the thumbnail), upload them to Catbox, and queue the job to GitHub (paresh101p-jpg/Anchor-Aadhya) for scheduled YouTube rendering & upload.
---

# Anchor Aadhya — Documentary & Short Creator Skill

Follow this exact 5-step workflow whenever the user runs this skill or asks to create a new Anchor Aadhya documentary video:

## Step 1: Find Top 5 Trending Topics (Zero Duplicates)
1. First read `queue/completed_jobs.json` and `queue/pending_jobs.json` (in `paresh101p-jpg/Anchor-Aadhya`) to see all previously covered or queued topics. **NEVER** suggest or reuse any past topic, image, or script.
2. Use web search to find today's top latest & most trending topics across India and the world in **documentary, biography, mystery, geopolitics, science, or deep knowledge** (high curiosity + 10+ min storytelling potential).
3. Pick the **5 strongest, 100% fresh clickable topics** with brief 1-line hooks.
4. Present all 5 topics to the user (single-select) and wait for the user to choose **1 topic**.

## Step 2: Write 10+ Minute High-Retention Script + Companion Short Hook + Thumbnail Concept
Once the user selects a topic:
1. Write a **10+ minute Hindi/Hinglish documentary script** (~1,500 to 1,800 words total) written for a **natural, warm, engaging female narrator (Anchor Aadhya)**:
   - **Golden Hook (Segments 1–3, first ~35–45 seconds):** Start with a shocking question, paradox, or untold fact that makes the viewer stay till the very end. Never start with "Namaste dosto, aaj hum baat karenge...".
   - **Retention Loops:** Every 6–8 segments (~2 minutes), drop a mini-cliffhanger ("Lekin asli khel toh 2 saal baad shuru hua...").
   - **40 to 50+ Visual Segments:** Split the entire script into **40–50+ short narration segments** (`script_segments`), each ~25–40 words (~12–16 seconds of speech) with a matching cinematic **image prompt** (16:9 landscape, ultra-realistic documentary photography/illustration, NO text/watermarks).
2. Also write a **Companion YouTube Short** (`short`):
   - `title`: Catchy Hindi/Hinglish Shorts title (`<= 90` chars, include `#Shorts`).
   - `hook_text`: 35–45 second punchy Hindi female voiceover (~90–115 words) ending with: *"Is kahani ka sabse bada raaz aur poora 10 minute ka video dekhne ke liye description aur pinned comment mein link par click karein!"*
   - `description`: Short teaser summary (the GitHub pipeline automatically appends the uploaded main video URL).
3. Design a **High-CTR YouTube Thumbnail prompt** (`16:9` landscape):
   - Ultra-dramatic, high-contrast documentary visual matching the video topic.
   - Include **bold, large, easy-to-read hook text** (2–4 punchy Hindi/Hinglish words in high-contrast yellow/white/red with dark outline/shadow) so the thumbnail stops the scroll on YouTube.

## Step 3: Generate 40–50+ Images + Hook-Text Thumbnail via Browser (Google Flow)
1. Delegate to the browser subagent to open **Google Flow** (`https://labs.google/fx/tools/flow` or the user's active Google Flow session).
2. Generate **40–50+ 16:9 landscape images** corresponding to each segment's visual prompt (keep segment visuals 100% clean, zero text, zero watermarks).
3. Also generate **1 dedicated 16:9 YouTube thumbnail image** using the bold **hook-text thumbnail prompt** from Step 2.
4. Save all generated images locally in a temporary folder (e.g., `work/flow_images/seg_000.png` ... `seg_049.png` and `work/flow_images/thumbnail.png`).
5. **Watermark Removal (Mandatory for ALL images + Thumbnail):**
   - Remove the Google Flow watermark from **every segment image AND `thumbnail.png`** using the exact same watermark-removal step/crop/inpaint used for the segment images, so the final YouTube thumbnail is 100% watermark-free while keeping the hook text sharp and intact.

## Step 4: Upload All Images + Thumbnail to Catbox
Upload every watermark-free segment image **AND `thumbnail.png`** to Catbox (`https://catbox.moe/user/api.php`) using `POST` multipart form (`reqtype=fileupload`, `fileToUpload=@path`) to get permanent `https://files.catbox.moe/...` URLs for all 40–50+ segments plus the dedicated `thumbnail_url`.

## Step 5: Push Job to GitHub (`paresh101p-jpg/Anchor-Aadhya`)
1. Read `queue/pending_jobs.json` from `paresh101p-jpg/Anchor-Aadhya`.
2. Append a new job object with this exact schema (making sure `thumbnail_url` points to the watermark-free **hook-text thumbnail** uploaded in Step 4 so GitHub Actions uses it directly when uploading the video to YouTube):
```json
{
  "id": "YYYY-MM-DD-topic-slug",
  "title": "Catchy Hindi/Hinglish YouTube Title (<= 95 chars)",
  "description": "Rich SEO Hindi/Hinglish documentary description with chapters & hashtags",
  "tags": ["Anchor Aadhya", "Hindi Documentary", "Biography", "Knowledge"],
  "category_id": "27",
  "privacy_status": "public",
  "thumbnail_url": "https://files.catbox.moe/<watermark-free-hook-thumbnail>",
  "script_segments": [
    {
      "text": "Segment 1 narration in Hindi/Devanagari or Hinglish...",
      "image_url": "https://files.catbox.moe/...",
      "highlight": "Optional short 2-4 word animated callout badge"
    }
  ],
  "short": {
    "title": "Hook Title #Shorts",
    "description": "Short teaser...",
    "tags": ["Anchor Aadhya", "Shorts", "Facts"],
    "hook_text": "35-45 sec punchy hook narration..."
  }
}
```
3. Delete any temporary local downloaded images in `work/` so the repo stays clean.
4. Commit and push `queue/pending_jobs.json` to `origin master` on `paresh101p-jpg/Anchor-Aadhya`.
5. Inform the user that the job is queued! GitHub Actions (`publish_documentary.yml`) will automatically render the 10+ min female-voiced documentary + companion Short and upload both to YouTube using the custom watermark-free hook-text thumbnail every **Sunday at 09:07 AM IST** (`37 3 * * 0` UTC), or they can trigger **Run workflow** manually anytime.

# AI Prompt Library — Permanent Rules (Tools Maya)

1. **Trending Research First**: Before generating any new prompt batch, always research and pick today's highest-traffic, top-trending global & Indian categories.
2. **130+ Images Cap Per Category**: Once any category reaches **130+ images** (combined Men, Women, and Couple), **STOP** generating/adding more images for that category and move on to the next trending category.
3. **9:16 Vertical Reel Ratio**: All prompt batches must target `9:16` vertical portrait reel ratio (`48 + 48 + 48` per batch for Men, Women, Couple).
4. **Reference Image Fidelity**: Always preserve 100% of the subject's real facial features, hair, exact body proportions, figure, and likeness from the attached reference photo(s).
5. **Exclude Reference Photos**: Never upload raw `Reference/` photos to Catbox or the website — only upload generated prompt images.
6. **Catbox Hosting**: Upload all generated prompt images to Catbox (`files.catbox.moe`) and store them in `/prompts/prompts_data.json` so Firebase Hosting stays lightweight.
7. **Auto-Cleanup After Deploy**: Once a prompt/image batch is uploaded to Catbox and deployed live, always delete the temporary local `.txt` prompt files, zip archives, and extracted/sorted generated images from Desktop and `Image Promt\Images\` (keep `Referent image\` intact).

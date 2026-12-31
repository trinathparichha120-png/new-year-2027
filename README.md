# Wishloop · Happy New Year 2027

![Wishloop New Year artwork](assets/art/share.jpg)

Create a greeting, play the music and tap the sky for fireworks. A recipient can open a wish on any modern phone or desktop browser and make a new one. All artwork, music, sound effects and fonts are included.

## Publish on GitHub Pages

1. Extract the ZIP first. Sign in to [GitHub](https://github.com/new) and create a public repository, for example `new-year-2027`.
2. Use **Add file → Upload files**, or **uploading an existing file** for an empty repository. Drag in the **contents** of the extracted folder, including the whole `assets` folder. Commit to `main`. The first screen of the repository should show `index.html` next to `assets`. Uploading just the ZIP will not run the site.
3. Open **Settings → Pages → Build and deployment**. Select **Deploy from a branch**, **main** and **/(root)**. Select **Save**. The optional hidden `.nojekyll` file can stay in the root.
4. Once deployment finishes, open the published address shown in Pages. A typical address is `https://YOUR-USERNAME.github.io/new-year-2027/`.
5. On the live page, select **Create a wish**. Enter your name, add a recipient if you want, choose the relationship and language, and edit the text. Use **Preview wish → Share wish → Copy link**. Open the result in another browser. Confirm the recipient can see the greeting and select **Create your own wish**.

**Quick tip** — ZIP ko extract karke andar ki saari files upload karo. GitHub repo ka address share karne ki jagah Pages par jo live website open hoti hai, usme **Copy link** dabao.

GitHub's [site creation guide](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site) and [publishing source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) explain the settings.

## Connect Google Analytics 4

Analytics is optional. The site works with the default blank ID. No Google Analytics request is made until a valid ID is configured, the website is on HTTPS and the visitor allows analytics.

1. Sign in to [Google Analytics](https://analytics.google.com/). Create an account if needed. In **Admin → Create → Property**, enter a name such as **Wishloop 2027**, select the India time zone and INR if appropriate, and finish the setup questions.
2. Choose **Web**. For an existing property open **Admin → Data streams → Add stream → Web**. Select HTTPS, enter the live Pages address in the URL field and name the stream. If the protocol is already selected, omit it from the text field.
3. Turn **Enhanced measurement** off for this stream. The project sends its own page views and selected actions. This avoids automatic form, outbound link and browser history tracking. Open the Web stream details and copy the **Measurement ID** starting with `G-`.
4. In your GitHub repository, open **config.js**, click the pencil and replace the empty string after `measurementId` with your ID. Leave `publicUrl` empty. Example with a sample ID only

   ```js
   window.WISHLOOP = {
     measurementId: "G-ABC1234567",
     publicUrl: ""
   };
   ```

5. Commit to `main` and wait for Pages to finish updating. The tag loader is already in the project. Adding a second Google tag snippet may double-count visits. Never put account passwords, API secrets or private keys in these files.
6. Open the live site on another device, allow analytics and create a test wish. In Analytics, open **Reports → Realtime** to check recent active users and event counts. Use **Reports → Acquisition → Traffic acquisition** to see traffic sources. If that report is missing in your layout, search for **Traffic acquisition** in Analytics.
7. If Realtime is empty, check the ID, latest deployment and consent via **Privacy**. A browser blocker, Do Not Track or Global Privacy Control can prevent collection. People who decline are excluded. Use the HTTPS Pages address for this test. A local file or HTTP development preview keeps the tag off.

**Traffic check** — Live website kholkar **Allow** dabao. Phir GA4 mein **Reports → Realtime** kholo. **Traffic acquisition** se pata chalega ki visitors kahan se aaye.

| Event | What it measures |
| --- | --- |
| `page_view` | A page load with analytics permission |
| `wish_open` | A valid personalised greeting opened |
| `wish_created` | A new or changed wish previewed |
| `copy_link` | A successful clipboard copy |
| `whatsapp_click` | A tap on the WhatsApp button |
| `share_sheet` | A resolved browser share request |
| `save_image` | An image download requested |
| `sound_on` | Playback started with the Sound button |

A sharing click cannot confirm delivery. When Analytics is configured and available, the WhatsApp button adds fixed campaign labels for traffic attribution. Copying a link into a separate app may show as direct traffic. No event contains the typed names or greeting. Consent can be changed using **Privacy**. Turning it off stops subsequent tracking on this site. To delete existing cookies, clear site data in your browser.

Official Google guides cover [GA4 setup](https://support.google.com/analytics/answer/9304153?hl=en), [the Measurement ID](https://support.google.com/analytics/answer/9539598?hl=en), [enhanced measurement](https://support.google.com/analytics/answer/9216061?hl=en), [Realtime](https://support.google.com/analytics/answer/9271392?hl=en) and [traffic sources](https://support.google.com/analytics/answer/12923437?hl=en).

## Sharing and privacy

- A link carries the wish after `#w=`. Anyone with the complete link can view or forward the content. The data is encoded, **not encrypted**. It can remain in chat and browser history. Avoid private information. There is no database, account or link revocation service.
- The site displays names and messages as plain text. A recipient can write a new wish without copying the sender's identity. Sender names are self-entered.
- **Sound off** is the initial setting. Tap it to start the original 40-second loop. Tap the sky for an extra firework and sound. Pause stops motion separately. The animation respects the device's reduced-motion preference.
- **Save image** exports a 1080 × 1920 JPEG for Status or Stories. Only a live link includes animation, music and the creation flow. If the in-app browser blocks downloads, open the link in Chrome or Safari.
- For a reliable chat preview, replace the relative `og:image` value in `index.html` with the full public URL of `assets/art/share.jpg` after publishing, for example `https://YOUR-USERNAME.github.io/new-year-2027/assets/art/share.jpg`. Preview services may cache or omit thumbnails. The preview artwork is generic so it does not expose personal messages.

## Run locally and customise

This is a static HTML, CSS and JavaScript project. No build, npm install, backend or paid hosting is required. For a full local preview, open a terminal inside the extracted folder and run

```sh
python3 -m http.server 8000
```

On Windows, `py -m http.server 8000` also works with the Python launcher. Open [localhost](http://localhost:8000/). Localhost links work only on the same computer. Opening `index.html` directly is useful for a visual preview. Browsers can restrict image exports and sharing when opened as a file. The optional `publicUrl` setting overrides the share base for local testing once a live version exists.

| File | Purpose |
| --- | --- |
| `index.html` and `style.css` | Layout, editor, sharing interface and screen sizes |
| `app.js` | Screen changes, sound controls and sharing |
| `sky.js` | Animated fireworks, lanterns and stars |
| `wishes.js` | 42 editable suggestions across six relationships in English, Odia and Hindi |
| `card.js` | Link encoding, validation, decoding and portrait export |
| `config.js` and `analytics.js` | Optional traffic measurement and consent |
| `assets/` | Local artwork, fonts and audio |

**Keep old links working.** A preset link stores a language, group and preset index. Keep existing suggestions in their original order and append any additions. Custom messages travel as UTF-8 text in the link. Keep the published URL stable. The 2027 lettering is an illustration. To make a new edition, use a separate repository and replace the lettering and share artwork along with the text.

With Node.js 18 or newer, run `node tests/check.cjs` to test all message presets, link formats, consent logic with a mock tag, and asset references. The website itself needs no Node installation.

## Credits

The lakeside scenes and calligraphy were generated for this project with OpenAI image generation. The instrumental and firework effect were created with OpenAI Sound, trimmed or faded where needed and encoded as MP3. The interface uses DM Sans, Lora, Noto Sans Oriya and Noto Sans Devanagari. Font licence notices are included in `assets/fonts/`. Keep the notices with the fonts.

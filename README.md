<p align="center"><img src="docs/logo.svg" width="72" alt="UX Film Studio logo"></p>

# UX Film Studio

**English** · [日本語](README.ja.md) · [한국어](README.ko.md)

**[▶ Open the app](https://siriz.github.io/ux-film-studio/)** — runs in your browser, nothing to install.

A prompt builder for making roughly one-minute **automotive UX concept films** with AI.
It walks you through six steps, from story to finished film, and writes a prompt tuned to the generation AI you use at each step.

![Home screen: how it works](docs/screenshots/en/home.png)

- **No API key needed.** The tool only builds prompts and never calls an AI service itself. You copy a prompt and paste it into the AI tool you already use, so there is no key to enter and nothing to leak
- **Nothing to install.** It runs from a single `index.html` (the only external load is Google Fonts, with a system-font fallback)
- UI in **English, 日本語 and 한국어**. Prompt text is always English, for compatibility with generation AIs
- Projects are **saved automatically** in the browser and can be exported and imported as JSON

## Run it

Download the repository and open `index.html` in a browser.

```bash
git clone https://github.com/siriz/ux-film-studio.git
cd ux-film-studio

start index.html         # Windows
open index.html          # macOS

# or with a local server (requires Node.js)
npm start
```

## How it works

UX Film Studio builds the prompt, you copy it into your own AI tool, then bring the result back for the next step.

| Step | AI you use | What gets made |
|---|---|---|
| 1 Story | Story AI | Scene list |
| 2 Assets | Story AI | Asset list: characters, vehicle, locations |
| 3 Sheets | Image AI | Reference sheets |
| 4 Scenes | Image AI | One keyframe per scene |
| 5 Video | Video AI | One clip per scene, joined into the finished film |
| 6 Review | Vision AI | Scores and what to fix |

New here? Press **Start from the sample** on the home screen. It opens a project pre-filled with a story, two characters, a vehicle, four locations and eight scenes, so you can see the whole flow.

## The screens

**Order for this step**, at the top of every step, shows what to do first as ① → ② → ③, and the matching panel carries the same number and colour.
Anything you send to an AI is tagged `✦ Send to AI`.

![Step 4 Scenes: choose on the left, check the prompt on the right](docs/screenshots/en/step-scenes.png)

In 3 Sheets, 4 Scenes and 5 Video you keep changing options and checking the prompt, so the form and the prompt sit side by side.

![Step 2 Assets: panels stacked in the order you work](docs/screenshots/en/step-assets.png)

In 1 Story, 2 Assets and 6 Review the AI part comes first or in the middle, so the panels are stacked top to bottom in working order.

### What you enter in each step

| Step | What you enter | AI reply to paste |
|---|---|---|
| 1 Story | Draft, film type, length, audience, UX message | Scene list → **Read scenes** |
| 2 Assets | Characters (auto or custom), vehicle, locations, HMI screens, props | Asset list → **Register assets** |
| 3 Sheets | Overall look (mood, lighting, palette, lens, aspect ratio), asset type, sheet layout | — |
| 4 Scenes | Per scene: action, characters, location, shot, camera, HMI, emotion, seconds, copy | — |
| 5 Video | One scene or all scenes; motion and transition per scene | — |
| 6 Review | Eight criteria scored 1–5, notes for the next round | — |

- Steps 1 and 2 also work without an AI: add scenes by hand in step 4 and fill in assets in step 2
- In step 6, anything scored under 3 links to the step that can fix it
- Deleting and overwriting always ask for confirmation

## Supported generation AIs

| Kind | Tools |
|---|---|
| Story and review | Ollama Gemma 4 12B, Copilot, ChatGPT, Claude, Gemini |
| Image | Vizcom, Copilot Designer, ChatGPT (GPT Image), Flux Kontext, Adobe Firefly, Nano Banana (Gemini), Midjourney, Ideogram, Stable Diffusion |
| Video | Vizcom Video, Copilot, Adobe Firefly Video, ComfyUI (Qwen), Google Veo 3, Kling |

Each tool gets its own prompt syntax (natural language, short sentences or tags), negative prompt and seed handling.
To add or change a tool, edit the `IMG_AIS`, `VID_AIS` and `LLMS` objects in `index.html`.

## AI reply formats

In steps 1 and 2 you paste the AI's reply and it is read in automatically. The prompt already asks the AI to answer in the formats below,
so you only need them if you write a reply by hand.

<details>
<summary>Step 1 · Scene list</summary>

```
Scene 1
Duration: 6s
Location: ...
Characters: A, B
Action: ...
HMI: ... | none
Emotion: ...
Copy: ... | —
```

The header may be `Scene N`, `씬 N`, `シーン N` or `장면 N`, and field names are accepted in English, Japanese and Korean.
Scenes are renumbered from 1 when read in.

</details>

<details>
<summary>Step 2 · Asset list</summary>

```
CHARACTER: name | role | age | gender | background | hair | outfit | build | extra
VEHICLE: segment | color | design cues | interior
LOCATION: description | time | weather
HMI: screen state
PROP: item
```

List-type fields are matched to the closest option. If nothing matches the default is kept, and malformed lines are ignored.
A character or location with an existing name is updated, not duplicated.

</details>

## Development

The tests use jsdom to click through the app for real: the home screen, all six steps, autosave, duplicate, delete, import,
restore after reload and migration of old data. 86 checks in total.

```bash
npm install
npm test
```

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): code structure, state, parsers, prompt builders (Korean)
- [docs/design.md](docs/design.md): UI style guide with colour tokens, components and logo (Korean)

## Known limitations

- Projects are stored per browser. To move to another PC or browser, export and import the JSON
- Prompts are English only. You can choose the answer language of the story and review AI
- Copilot video generation may be unavailable depending on your plan (the tool tips name alternatives)
- Dark theme only

## License

[MIT](LICENSE)

---

Generated by [SIRIZ](https://github.com/siriz), Powered by AI.

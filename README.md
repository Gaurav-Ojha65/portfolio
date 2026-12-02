# Gaurav Ojha · Engineering portfolio

A React and TypeScript portfolio built with Vite. The homepage features Gaurav’s supplied photograph, a six-project index with original screenshots and source-backed case studies, four interactive engineering experiments, four source-linked architecture studies and a nine-document credential gallery.

## Run locally

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

`npm run build` checks TypeScript and writes the static site to `dist/`. Netlify reads the build command and publish directory from `netlify.toml`.

## Browser checks

```sh
npm run build
npm run preview -- --host 127.0.0.1 --port 4185
# In a second terminal
npx playwright install chromium
npm run test:browser
```

The browser suite exercises navigation, project details, skill filters, the playground, clipboard contact, résumé download and responsive layouts. It runs automated WCAG checks and a throttled mobile performance sample. Set `CHROMIUM_PATH` to use an installed Chromium executable, `PORTFOLIO_URL` to test another host, or `SCREENSHOT_DIR` to redirect the captures. [Desktop screenshot](docs/preview/desktop.png) · [Mobile screenshot](docs/preview/mobile.png)

The [content audit](docs/content-audit.md) records evidence, discrepancies, privacy edits and deployment checks.

## Project evidence

Project descriptions link directly to evidence in each repository. The independent lab experiments use small, illustrative inputs and compute their results locally.

| Project | Preview source | Engineering evidence |
| --- | --- | --- |
| Mortgage AI | [Repository model analytics screenshot](https://github.com/Gaurav-Ojha65/AI_Mortgage_Decision_System/blob/main/docs/screenshots/04-model-analytics.png) | [Model comparison](https://github.com/Gaurav-Ojha65/AI_Mortgage_Decision_System/blob/main/ml/models/comparison_report.json) |
| ASL Gesture Studio | [Deployed frontend](https://asl-gesture-studio.vercel.app) | [Recognition service](https://github.com/Gaurav-Ojha65/ASL-Gesture-Recognition/blob/main/src/api/recognition_service.py) |
| CivicResolve AI | [Repository](https://github.com/Gaurav-Ojha65/CivicResolveAI) landing screenshot | [Model card](https://github.com/Gaurav-Ojha65/CivicResolveAI/blob/main/docs/MODEL_CARD.md) |
| Three-tier AWS | [Repository console captures](https://github.com/Gaurav-Ojha65/ha-three-tier-aws/tree/main/Console_Image) | [Load balancer configuration](https://github.com/Gaurav-Ojha65/ha-three-tier-aws/blob/main/terraform/alb.tf) |
| CollegeFind | [Deployed frontend](https://college-find-one.vercel.app) | [College controller](https://github.com/Gaurav-Ojha65/CollegeFind/blob/main/backend/src/controllers/collegeController.js) |
| Deadlock Toolkit | Local capture of the original simulator running its safety check | [Implementation at capture revision](https://github.com/Gaurav-Ojha65/Deadlock-Prevention-Bankers_Algorithm-Toolkit/blob/b67e48f38c3c14ef8e538f43cc822af530041dfb/src/App.jsx#L109-L136) |

The uploaded photograph also supplies the height field for the portrait. WebGL displaces a mesh using pixel luminance. A Canvas renderer supports devices without WebGL. Scroll and pointer motion respect reduced-motion preferences. The resource and routing experiments project their live state into rotatable 3D views.

Fonts, icons and the production React runtime are distributed with their notices in [public/licenses](public/licenses).

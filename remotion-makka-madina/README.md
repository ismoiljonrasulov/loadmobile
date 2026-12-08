# Makka–Madina: yozuv va subtitr qismi (Remotion)

Senariy: `../manashu_senariy.md`. Barcha matn va vaqtlar `src/data.ts` da — shu faylni tahrirlang.

```bash
npm install
npm run studio           # brauzerda ko'rish
npm run render           # out/video.mp4 (vaqtinchalik fon bilan)
npm run render:overlay   # out/overlay.mov — shaffof fon, After Effects/CapCut ustiga qo'yish uchun
```

- Haqiqiy 3D xarita videosi bo'lsa `public/bg.mp4` ga qo'ying va `src/Root.tsx` da `useBackground: true` qiling.
- Transport belgilari hozircha emoji (vaqtinchalik). 3D model/PNG bilan `src/Video.tsx` dagi `StageView` ichida almashtiring.
- Yo'l chizig'i va shahar o'rni `src/data.ts` dagi `ROUTE`, `MAKKA_POS`, `MADINA_POS` orqali sozlanadi.

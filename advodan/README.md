# For sent til julefrokost (Advodan)

Konceptspil på https://pixellearning.dk/advodan/. Bygget på Late for the Party (mappen deloitte). Dansk, femten kontorer i kontordysten.

Siden er bevidst skjult. Den har noindex i index.html og må ikke nævnes på forsiden, i sitemap.xml, llms.txt eller robots.txt.

Den fælles topscorerliste er slukket: SCORES_URL i src/config.js er tom, og pointene gemmes kun på spillerens egen telefon.

Grafik: python3 tools/build_assets.py.

## Siderne til Advodan

Fem statiske sider ligger ved siden af spillet: forslag/ (oversigt), briefing/, pitch/, tilbud/ og kasper/. Fælles stil, script, skrifttyper og billeder ligger i sider/.

De er også bevidst skjult med noindex og må ikke nævnes på forsiden, i sitemap.xml, llms.txt eller robots.txt. Videoen i pitchen ligger på Bunny Stream. Prisberegneren står i tilbud/index.html, og valget gemmes kun i linket (#v=...).

# Build the forgiving shared goal incumbents lack

The evidence supports a social fitness app for small friend groups, but not in the literal form of "a WhatsApp group plus a yearly counter", because that core already exists for free and is growing: GymRats offers private groups, check-in counting, leaderboards, chat, photo proof and Apple Health/Health Connect sync on its free tier, has about 3.5 million Google Play downloads, and was reported in August 2026 as acquired by the Latin American gym chain Smart Fit. Yet GymRats has no Finnish interface, only four Finnish App Store ratings, and no documented group-total or cooperative mode. The defensible gap is narrower: a free-to-join app for small private groups that pairs a visible "together" target with each member's weekly commitment, counts a gym session as fairly as a run, and treats rest, illness and lapses forgivingly. Today that combination exists only in employer-paid products (YuMuuv, HeiaHeia Pro) or behind Strava's rule that every participant must subscribe (€69.99 a year in Finland). Behavioural research supports the core mechanics: group goals, self-monitoring shared with the group, flexible skip budgets and rewards for coming back after a lapse. It also warns that pure collaboration was the weakest arm in two randomised trials and that a support-only chat group did no better than control in a third, so the cooperative design must make each member's contribution visible and offer optional team-versus-team or beat-your-baseline competition. Drop-off is front-loaded (a median of about 70% of lifestyle-app users stop within 100 days) and gamified gains fade once a challenge ends, which favours seasons and comeback mechanics over daily streaks. Legal constraints shape the architecture. Strava's API terms forbid showing one user's Strava data to anyone else. Workout data can become special-category health data that needs explicit consent. The EU's proposed KIDS Act argues for a minimum age of 16 at launch. Several things are simply unknown: there is no market size for this niche, no evidence on willingness to pay for friend-challenge apps, no Reddit evidence (it could not be collected), and no primary user research yet. **The recommendation is to keep the concept, adjust its mechanics, and narrow the first audience to active 18–35-year-olds in Finland who already coordinate exercise in small WhatsApp groups, then validate with a pilot before building at scale.**

## How to read this dossier: evidence labels and known blind spots

This dossier is the project's Research dossier (Deliverable A). It synthesises seven desk-research notes compiled on 14 December 2026, covering direct competitors, major platforms, behavioural science, user problems, legal and platform rules, monetisation and market, and technology. **All web sources were accessed on 14 December 2026 unless another date is shown**, and publication dates appear in citations wherever the source gives one. Each important claim carries one of four labels:

- **[V] Verified:** the researchers read the claim directly in the primary source, such as an official page, regulator text, the vendor's own page, or a peer-reviewed record checked against PubMed or Crossref. A verified company claim is still only a company claim. It is verified as said, not as true.
- **[S] Secondary or unverified:** the claim comes from a search-engine summary, a trade-press or aggregator report, a competitor's comparison page, or is a figure that could not be confirmed on the primary page.
- **[I] Inference:** our own reasoning from the cited evidence.
- **[A] Assumption:** an untested premise that needs validation.

A credibility note travels with each citation (for example peer-reviewed RCT, vendor data, company claim, trade press or competitor claim). Where the notes did not cover something, the dossier says "not documented" or "not found" rather than guessing.

The blind spots matter as much as the findings. **No primary user research has been done for this project.** There have been no interviews, surveys, diary studies or usability tests, so nothing here is the direct voice of Finnish friend groups. **No Reddit evidence was collected**, because the research tool's crawler was blocked; Reddit discussion appears only where news outlets reported it. No Finnish-language forum evidence (such as Suomi24) was gathered. Most behavioural trials were run on US adults, many by one research group (the Penn Medicine Nudge Unit) using similar game designs, and they measure steps or gym attendance. None of them tests a consumer friend-group app with follow-up beyond 12 months. Market-size figures are vendor models with paywalled methods. The legal content is not legal advice: items flagged **[NEEDS LEGAL REVIEW]** should go to a Finnish/EU privacy or consumer lawyer.

## 1. Market overview: large headline figures, but no measured friend-group niche

**Headline market sizes are unreliable.** Analyst estimates of the global fitness-app market for 2025 range from **about $7.6B (Statista) to about $15.2B (360iResearch)**, with a cluster around $12.1–12.3B (Grand View Research, Fortune Business Insights, Research and Markets) [S] ([Grand View Research](https://www.grandviewresearch.com/industry-analysis/fitness-app-market); [Fortune Business Insights](https://www.fortunebusinessinsights.com/fitness-app-market-116380); [Statista Market Insights](https://de.statista.com/outlook/dmo/digital-health/digital-fitness-well-being/digital-fitness-well-being-apps/fitness-apps/oesterreich); [360iResearch via MarketResearch.com](https://www.marketresearch.com/360iResearch-v4164/Fitness-App-Platform-Android-iOS-42441441)). Estimates for Europe sit around $3.3–3.8B, all vendor estimates seen through search snippets [S] ([MarketDataForecast](https://www.marketdataforecast.com/market-reports/europe-fitness-app-market); [Mobility Foresights](https://mobilityforesights.com/product/europe-fitness-and-health-apps-market)). The methods behind these figures are paywalled and their scope is inconsistent. Grand View's own US figure for 2025 differs by about $600M between two of its pages [V] ([GVR US report](https://www.grandviewresearch.com/industry-analysis/us-fitness-apps-market-report); [GVR Horizon US](https://www.grandviewresearch.com/horizon/outlook/fitness-app-market/united-states)). None of them should drive decisions.

**The store figure is more useful.** Sensor Tower's *State of Mobile 2026* (February 2026; vendor-modelled panel estimate, net of store commissions) puts **2025 Health & Wellness in-app revenue at $4.5B (+13%), from about 3.96B downloads** [V] ([Sensor Tower State of Mobile 2026](https://investgame.net/wp-content/uploads/2026/02/2026-02-26-sensor_tower__state_of_mobile_2026__en_wp.pdf)). The gap between $4.5B of store revenue and the $12B "markets" is presumably non-store spending such as hardware subscriptions, web purchases, B2B and advertising [I]. **No estimate exists for social or friend-group challenge apps, and this dossier does not invent one.**

**Subscription benchmarks show what a median app actually earns.** RevenueCat's *State of Subscription Apps 2026* (March 2026; more than 115,000 apps, mainly 2025 data; vendor data) gives these Health & Fitness medians [V] ([RevenueCat SOSA 2026](https://www.revenuecat.com/state-of-subscription-apps)):

- **2.9%** of downloads convert to paid by day 35.
- **37.7%** of trials convert to paid.
- Revenue per install is **$0.48 at day 14 and $0.66 at day 60**.
- List prices cluster at $9.99 a month and about $40 a year.

Adapty's 2026 report (27 March 2026; 16,000+ apps; vendor data) puts the category's median one-year install lifetime value at **$1.21**, the highest of any category [V] ([Adapty H&F benchmarks](https://adapty.io/blog/health-fitness-app-subscription-benchmarks/)). Across all categories, Western Europe converts below North America (2.0% vs 2.6% download-to-paid by day 35). Only 28% of Western European yearly plans reach their first renewal, which is an important caution for annual pricing; the separate Health & Fitness "yearly active renewal rate" of 86.4% has an unclear definition [V] ([RevenueCat SOSA 2026](https://www.revenuecat.com/state-of-subscription-apps)). Revenue is concentrated: about 95% goes to the top 10% of apps (Adapty, via secondary coverage) [S] ([PPC Land](https://ppc.land/95-of-app-subscription-revenue-goes-to-top-10-adaptys-2026-benchmark-report/)), and the share of new apps passing $1,000 of monthly revenue fell from 19% to 17% [S] ([9to5Mac, 4 Mar 2026](https://9to5mac.com/2026/03/04/new-report-looks-into-the-sustainability-of-the-subscription-app-market-for-2026/)). As illustrative arithmetic only, at RevenueCat's medians 1,000 installs yield about 29 paying users by day 35 and about $660 of gross revenue by day 60 [I].

**Paid acquisition does not pay back at median performance.** Install costs in Health & Fitness range from **about $0.82 (Europe, AppsFlyer panel data via an aggregator) to $3.40 per iOS install (Western Europe, category attribution unclear)**, a more than fourfold spread [S] ([Spreadcast](https://spreadcast.app/resources/cost-per-install-benchmarks); [The Social Outline](https://thesocialoutline.com/blog/cpi-benchmarks-health-fitness-apps)). At those prices a median app does not recover the cost of a paid install within 60 days [I]. A friend-group app therefore lives or dies by invitations. The only sample-based referral benchmark found is a median viral coefficient (k-factor) of 0.45 among the roughly 30% of apps where one could be measured. It is attributed to Adjust, but the original study was not located [S] ([Saxifrage](https://www.saxifrage.xyz/post/k-factor-benchmarks)).

**Finland is a demanding but receptive launch market.** It leads the EU on daily exercise: in Special Eurobarometer 574 (fieldwork April–May 2026, published September 2026; official survey, reported by Euronews), **21% of Finns exercise daily and a further 59% several times a week** [S] ([Euronews, 23 Sep 2026](https://www.euronews.com/2026/09/23/europeans-are-exercising-more-but-who-gets-to-take-part)). The opportunity is therefore consistency and enjoyment for people who already move, not converting non-exercisers [I]. Other context figures:

- **Apps and messaging.** In DNA's *Digitaalinen elämä 2025* survey (n=1,019, ages 15+, March 2025; company survey, figures read from charts), half of Finns use WhatsApp several times a day and **42% use activity- or health-tracking apps** [V] ([DNA 2025](https://corporate.dna.fi/documents/d/dna-oyj/dna-digitaalinen-elama-2025_pdf)).
- **Students.** Among higher-education students, 55% meet physical-activity recommendations, but 39% describe their social-media use as problematic, up from 26% (THL/YTHS KOTT 2024, n=3,600; official survey) [V] ([YTHS, 25 Nov 2024](https://www.yths.fi/en/news/2024/new-information-on-students-lifestyles-an-increasing-number-of-higher-education-students-get-enough-exercise-but-spend-too-much-time-online/)).
- **Self-report versus measurement.** The UKK Institute found that self-reported compliance with activity recommendations rose to about 41% of working-age adults, while measured step counts did not change [V] ([UKK via STT, 15 Sep 2026](https://www.sttinfo.fi/tiedote/72290418/liikkumisen-terveysyhteydet-riippuvat-liikkumisen-tehon-maaritystavasta?publisherId=69818887)).
- **Gyms.** Gym members are a large adjacent population. Europe had **75.5M club members and €39.1B revenue in 2025** (EuropeActive/Deloitte, 15 April 2026; industry report) [V] ([EuropeActive](https://www.europeactive.eu/blog/press-corner-4/strong-growth-in-members-and-revenues-for-european-health-fitness-market-in-2025-140)). An unverified aggregator of the same report puts Finland's penetration at about 15% (roughly 0.85M members) [S] ([Massimino](https://massimino.fitness/fitness-intelligence)), against about 17% in the editions covering 2018–2019 [S] ([EuropeActive EHFMR 2020](https://europeactive.blackboxpublishers.com/en/publications/ehfmr-deloitte-europeactive/european-health-fitness-report-2020)).

**Four shifts define the backdrop.**

1. **Consolidation.**
   - Smart Fit bought GymRats (reported 17 August 2026 at R$11M, about US$2M; trade press) [V] ([Nosso Meio](https://nossomeio.com.br/smart-fit-compra-gymrats-por-11-milhoes/)).
   - Strava bought Runna and The Breakaway in 2025 [S] ([TechCrunch, 22 May 2025](https://techcrunch.com/2025/05/22/strava-is-buying-up-athletic-training-apps-first-runna-and-now-the-breakaway)).
   - Finland's Smartum merged into Epassi on 31 August 2026 [V] ([Epassi](https://www.epassi.fi/smartum-on-nyt-epassi)).
2. **Incumbents are monetising or withdrawing social features.**
   - Strava requires every Group Challenge participant to subscribe [V] ([Strava Support, 30 Sep 2026](https://support.strava.com/en-us/articles/15401736-group-challenges)).
   - Garmin puts some badge-challenge perks in Connect+ [S] ([digitec](https://www.digitec.ch/en/page/garmin-now-also-relies-on-a-subscription-model-37371)).
   - Google removed groups, feed, messaging and badges when the Fitbit app became Google Health in May 2026 [V] ([PiunikaWeb, 25 May 2026](https://piunikaweb.com/2026/05/25/google-health-app-removes-fitbit-features-badges-sleep-profile/)).
3. **Strength training is booming.** Strava counted 500M+ strength workouts in the year to August 2026, up 50%, making strength its third-largest activity (company data, 1 December 2026) [V] ([Strava press release](https://press.strava.com/articles/fads-out-future-proofing-in-stravas-13th-year-in-sport-trend-report-reveals-strength-training-is-booming-as-gen-z-focuses-on-long-term-health)).
4. **Exercising together is rising.** In the same release, nearly one in five hours of activity involved other people, new clubs rose 50%, and Strava claims 250M+ users (company claims) [V].

**Prices fall into two clusters.** Finnish consumers already pay for fitness apps at two levels [V] (Finnish App Store and official EU pricing pages; see §3 and Sources):

- **Logging and social apps** cost about **€3.49–€5.99 a month or €24–€40 a year**: Hevy €26.49, GymRats €39.99, Strong €24.49–€33.99, Pacer €29.99–€33.99.
- **Bundles with training intelligence or content** cost about **€70–€90 a year**: Strava €69.99, Apple Fitness+ €79.99, Garmin Connect+ €89.99, Oura €69.99.

**The B2B market is real but occupied.** HeiaHeia sells corporate challenges from €708 per challenge or €115 a month [V] ([HeiaHeia pricing, dated 11 Dec 2026](https://www.heiaheia.com/pricing)), and YuMuuv quotes about US$600 (excluding VAT) for a two-week challenge for 25 users [V] ([YuMuuv vs GymRats, facts checked 23 Oct 2026](https://yumuuv.com/gymrats-alternative)). Finland's tax-free exercise and culture benefit rose to **€540 per employee a year from 1 January 2026** [V] ([Vero.fi press release, 13 Oct 2026](https://www.vero.fi/tietoa-verohallinnosta/uutishuone/lehdist%C3%B6tiedotteet/2026/kotitalousvahennys-nousee-takautuvasti--nain-saat-korotetun-vahennyksen-kayttoosi/)). However, the Tax Administration's guidance excludes services that are not directly the employee's own exercise. A pure tracking or challenge app is therefore unlikely to qualify without a ruling [I] ([Vero.fi detailed guidance](https://www.vero.fi/syventavat-vero-ohjeet/ohje-hakusivu/62486/henkilokuntaedut-verotuksessa9/)).

## 2. Competitor analysis: GymRats owns the free core while others wall off cooperation

The field splits into five groups:

1. **A dominant consumer group-challenge app:** GymRats.
2. **A large social network that paywalls its group features:** Strava.
3. **Gym loggers with social feeds:** Hevy and Liftoff.
4. **Nordic and Baltic corporate-wellness platforms:** HeiaHeia and YuMuuv.
5. **Platform ecosystems** whose social features are one-to-one, shrinking or tied to one sport: Apple, Google, Garmin and Nike.

Design precedents outside mainstream tracking (Gentler Streak, Habitica, Finch, Pikmin Bloom, Duolingo) show how to lower or raise social pressure.

### GymRats is the closest reference, and it is still growing

**What it is.** GymRats (Avocado Apps LLC) launched in March 2019; its About page describes it as built by a sole software engineer [V] ([gymrats.app/about](https://gymrats.app/about)). It is the de facto standard for friend-group gym check-in challenges.

**How it works.**

- **Check-ins.** A check-in is a photo plus a title, or a workout synced from a device [V] ([App Store US](https://apps.apple.com/us/app/gymrats-fitness-challenge/id1453444814)).
- **Scoring.** Admins choose between scoring by days active, total check-ins, difficulty-weighted "Hustle Points", or metrics such as minutes or steps [V] ([GymRats scoring modes](https://help.gymrats.app/en/articles/10542294-scoring-modes)).
- **Group types.** Groups are either time-boxed Challenges or ongoing Clubs whose rankings reset weekly, monthly and yearly. Clubs already cover a year-long shared counter [V] ([Group types](https://intercom.help/gymratsapp/en/articles/10542102-group-types-challenges-clubs)).
- **Anti-cheat.** Three verification levels range from accepting gallery photos to requiring camera-only photos, mandatory GPS or device-only check-ins. The strict "Rat-ification" level blocks backdating [V] ([Verification settings](https://help.gymrats.app/en/articles/13433299-check-in-verification-settings)). A December 2026 release added per-activity point caps and admin score adjustment [V] ([App Store US](https://apps.apple.com/us/app/gymrats-fitness-challenge/id1453444814)).
- **Teams.** Team mode is explicitly teams versus teams. The help centre documents **no collective group-total target and no cooperative mode** [V] ([How to create teams](https://help.gymrats.app/en/articles/12260621-how-to-create-teams)).
- **Chat.** Chat now has mentions, reactions, replies and pinned messages [V].

**Pricing.** The free tier includes unlimited participants, team challenges, custom scoring, chat, and Apple Health, Health Connect, Fitbit and Garmin sync. It shows ads and caps users at **two active groups**. Pro costs **€3.99 a month or €39.99 a year** in Finland [V] ([GymRats pricing](https://gymrats.app/pricing); [App Store FI](https://apps.apple.com/fi/app/gymrats-fitness-challenge/id1453444814?l=en)).

**Scale.** A third-party tracker shows **4.73 stars from 117,937 Google Play ratings and about 3.49M downloads, with 13,700 added in the latest week** [V, third-party tracker] ([Chrome-Stats](https://chrome-stats.com/d/com.hasz.gymrats.app)). The iOS app rates 4.9 from about 4,700 US ratings [V].

**Ownership.** Smart Fit, Latin America's largest gym chain, bought GymRats in 2026. The purchase was reported on 17 August; the completion date is unverified [V/S] ([Nosso Meio](https://nossomeio.com.br/smart-fit-compra-gymrats-por-11-milhoes/); [Dealroom](https://app.dealroom.co/news/feed/smart-fit-acquires-gymrats-owner-avocado-apps-for-2m)). Since October 2026, Smart Fit members get Pro free and each gym visit is logged as a check-in automatically [V] ([Mundo do Marketing, 21 Oct 2026](https://mundodomarketing.com.br/smart-fit-libera-acesso-ao-gymrats-pro-para-ampliar-experiencia-digital-dos-alunos)). That is a strong retention hook, but it pulls the product's priorities towards Latin America [I].

**Position in Finland.** GymRats has **no Finnish or Swedish interface and only four Finnish App Store ratings** [V] ([App Store FI](https://apps.apple.com/fi/app/gymrats-fitness-challenge/id1453444814?l=en)). Its privacy label declares an advertising device identifier [V], and a competitor claims its data is hosted in the US (unverified) [S] ([YuMuuv comparison](https://yumuuv.com/gymrats-alternative)).

**What users say.** Reviews praise accountability and simplicity. They complain about removed backdating, mandatory photos, sync gaps (especially with Samsung), confusing group creation and features removed in updates [V/S] ([App Store US reviews](https://apps.apple.com/us/app/gymrats-fitness-challenge/id1453444814); [Chrome-Stats](https://chrome-stats.com/d/com.hasz.gymrats.app); [JustUseApp, mostly undated](https://justuseapp.com/en/app/1453444814/gymrats-fitness-challenge/reviews)).

### FitRats does not exist as a fitness app

A search on 14 December 2026 found no app called FitRats on either store. The only match was FitRats.com, a wellness directory for Chicago's northern suburbs launched around 2014, which appears defunct [V] ([Patch.com, c. 2014](https://patch.com/illinois/highlandpark/new-website-provides-comprehensive-resource-improving-wellness)). FitRats should be dropped from competitor tracking.

The nearest name-alike, GymRivals, had one rating at access. It sells "Streak Insurance" for $3.99 and offers optional money challenges for over-18s. It matters as an example of streak anxiety being monetised, not as a competitor [V] ([GymRivals, App Store](https://apps.apple.com/app/id6762173276)).

### Strava has the best group-goal feature, but makes everyone pay

Strava's Group Challenges are private and mobile-only, and hold up to 199 invitees, who must follow the creator. One of the four formats, **Group Goal, is purely cooperative: there is no leaderboard, and each member's contribution is shown** [V] ([Strava Support, 30 Sep 2026](https://support.strava.com/en-us/articles/15401736-group-challenges)).

This is the closest consumer analogue to a shared counter, but it has three limits for this concept [V] ([Strava pricing FI](https://www.strava.com/pricing?tpccc=fi)):

- Every participant needs a subscription or a trial: €10.99 a month or €69.99 a year in Finland.
- The only metrics are time, distance and elevation, so there is no session count.
- Only activities shared with followers or with everyone count.

Strava is pushing into strength training. A May 2026 overhaul added a strength log, muscle maps and syncs from Hevy, Liftoff and other partners [V] ([the5krunner, 21 May 2026](https://the5krunner.com/2026/05/21/strava-strength-training/)). But a practitioner review observed that very few gym-goers log sets and reps, and that watches misread slow, heavy sets (expert opinion) [V].

Strava's Family plan lets any four friends in the same country share one annual subscription. The US launch price was $139.99; no Finnish euro price was found [S] ([Strava Support](https://support.strava.com/hc/en-us/articles/26013043116173-Strava-s-Family-Plan); [Cycling Weekly](https://cyclingweekly.com/news/strava-rolls-out-shared-subscription-plan-which-can-be-shared-among-any-4-friends-family-members-or-teammates)).

Strava's privacy record includes the 2024 #StravaLeaks reporting, which showed public profiles exposing the movements of heads of state's security staff [S] ([Fortune, 29 Oct 2024](https://fortune.com/2024/10/29/biden-trump-harris-confidential-movements-fitness-app-strava-le-monde/)). Its API terms also block third-party group features (see §8).

### Gym loggers have the social graph but no group container

Hevy has the most developed social layer among gym apps [V] ([Hevy social features](https://www.hevyapp.com/features/social-features/)):

- follows, plus a feed with likes and comments;
- routine sharing;
- friend leaderboards on 38 exercises, and gym leaderboards;
- **no groups, clubs or challenges**.

In Finland it costs €3.49–€4.49 a month, €26.49 a year or €89.99 for lifetime access [V] ([App Store FI](https://apps.apple.com/fi/app/hevy-workout-tracker-gym-log/id1458862350?l=en-GB)). It has synced sets and reps to Strava since June 2026, and it promises social improvements "soon" without mentioning groups [V] ([Hevy community update, July 2026](https://www.hevyapp.com/community-updates/july-26/)).

Liftoff ranks lifters globally and adds streaks, quests and achievements. Reviewers praise its addictive loop and criticise its aggressive billing [V/S] ([App Store FI](https://apps.apple.com/fi/app/liftoff-ranked-gym-workouts/id6448081563?l=en-GB); [sensai.fit review](https://www.sensai.fit/blog/liftoff-review)).

Both apps reward strength performance, which favours people who are already strong [I].

### Nordic and Baltic incumbents sell to employers, not friends

**HeiaHeia** is Finnish and has been owned by Habito Health since 2020. It now markets entirely to HR and wellbeing buyers; named customers include Arla, Mehiläinen and CGI [V] ([heiaheia.com](https://www.heiaheia.com/)).

- **Free challenges are small.** Its free app lets anyone create challenges for **only one to four participants, with at most three challenges**, scored on hours, distance, activity types or steps [V] ([HeiaHeia: create your own challenge](https://support.heiaheia.com/create-your-own-challenge)).
- **Pro team targets.** Employer-paid Pro adds map journeys in which each member has a daily target and **the team target is the individual target multiplied by team size**. That is a ready precedent for deriving a group goal from personal commitments [V] ([New challenge concepts, 27 Oct 2022](https://support.heiaheia.com/new-challenge-concepts)).
- **Privacy and integrations.** HeiaHeia has the strongest privacy controls in this set: friends-only profiles, private entries, anonymous challenge participation, and an employer view limited to aggregates. It also has the broadest integrations, including Polar, Suunto, Garmin, Oura and Strava [V] ([Who can see my data](https://support.heiaheia.com/who-can-see-my-data); [End-user articles](https://support.heiaheia.com/for-end-users?hsLang=en)).
- **Small consumer footprint.** It has about 148,500 Google Play downloads at 4.2 stars, and a tracker reports that its share of one-star reviews roughly doubled recently [V/S] ([Chrome-Stats](https://chrome-stats.com/d/com.heiaheia); [AppGoblin](https://appgoblin.info/apps/com.heiaheia/trends)).
- **Campus use.** UniSport's Mount Everest challenge for Aalto University and the University of Helsinki ran on HeiaHeia in November 2026 [S] ([Aalto](https://www.aalto.fi/fi/uutiset/keraa-pisteita-liikunnasta-osallistu-unisportin-mount-everest-haasteeseen)).

**YuMuuv** is Estonian (YuMuuv OÜ), not Finnish. It sells only to companies and claims more than 1,300 corporate customers [V, company claim] ([YuMuuv about](https://yumuuv.com/about)).

- **Combined targets.** It is the only product found that documents **an individual total or daily target combined with an optional collective goal**, with daily caps and a per-challenge toggle for manual entries [V] ([YuMuuv challenge list](https://yumuuv.com/blog/list-of-all-yumuuv-challenges)).
- **Hosting and compliance.** It claims EU hosting in AWS Frankfurt and SOC 2 Type II certification (vendor claims) [V].
- **Pricing.** There is no free plan. Up to ten family members or friends per paying employee can join free [V] ([YuMuuv pricing](https://yumuuv.com/pricing)).

**Other Nordic products.**

- **Oura Circles** are private circles of up to 20 people who share sleep, readiness and activity scores and react with emoji. They show a privacy-respecting small-group pattern, though sources conflict on the member cap at launch [S] ([Oura Support](https://support.ouraring.com/hc/en-us/articles/15958088640147); [CNBC, 8 Jun 2023](https://www.cnbc.com/2023/06/08/oura-launches-new-social-sleep-features-for-health-tracker-market.html)).
- **Polar Flow, Suunto and Sports Tracker** offer only basic follow, feed and comment layers. No friend-group challenges were found [S] ([Polar blog](https://www.polar.com/blog/essential-guide-to-polar-flow/); [Suunto](https://www.suunto.com/en-za/sports/News-Articles-container-page/share-your-passion-with-suunto-app)).

### Platform ecosystems are one-to-one, shrinking or sport-specific

- **Apple Watch** competitions are between two people and last seven days. Points come from the percentage of each person's own ring goals, capped at 600 a day. This is the most transferable fairness mechanic found, but it is competitive only and needs Apple devices [S] ([Apple Support](https://support.apple.com/guide/watch/apd68a69f5c7)). Apple Fitness+ launched in Finland on 15 December 2025 at €10.99 a month or €79.99 a year [S/V] ([9to5Mac, 8 Dec 2025](https://9to5mac.com/2025/12/08/apple-announces-fitness-expansion-to-28-markets-with-help-from-ai/); [apple.com/fi](https://www.apple.com/fi/apple-fitness-plus/)).
- **Google** removed Fitbit's Challenges, Adventures and Open Groups in March 2023 [S] ([9to5Google, 27 Mar 2023](https://9to5google.com/2023/03/27/fitbit-challenges-groups-removed/)). The May 2026 Google Health rebrand then removed groups, the community feed, messaging and badges, reportedly leaving only a weekly friends leaderboard [V/S] ([PiunikaWeb](https://piunikaweb.com/2026/05/25/google-health-app-removes-fitbit-features-badges-sleep-profile/); [TechRepublic](https://www.techrepublic.com/article/news-google-health-fitbit-app-ai-coach-widget/)).
- **Garmin Connect** offers challenges between connections on steps, running, cycling or swimming, plus monthly badge challenges. Some challenge perks sit in Connect+ at €8.99 a month or €89.99 a year [S] ([Garmin blog](https://www.garmin.com/en-US/blog/fitness/creating-connect-challenges/); [digitec](https://www.digitec.ch/en/page/garmin-now-also-relies-on-a-subscription-model-37371)).
- **Nike Run Club** challenges are running-distance races with medals for the top three [S] ([Nike Help](https://www.nike.com/fi/help/a/nrc-challenges)).

### Step-challenge, stake and habit apps fill side niches

- **Pacer** (4.9 stars from 340K ratings; ad-supported) runs team step events, such as teams of four aiming for a million steps together [V] ([App Store US](https://apps.apple.com/us/app/pacer-pedometer-step-tracker/id600446812)).
- **Stridekick** offers leaderboard, streak, target, journey, team and group-target modes across Fitbit, Apple Watch, Garmin, Withings, Polar and Xiaomi. Its free tier is limited to public challenges of up to seven days and ten people. Private challenges need Pro at $12.99–$49.99 a month, and a 2025 review complained that private challenges had been removed from the free tier [V] ([App Store US](https://apps.apple.com/us/app/stridekick-activity-challenges/id1484402218)). After Fitbit removed its challenges, users on Reddit recommended Stridekick because it works across devices, as reported by a news site [S] ([PiunikaWeb, 28 Mar 2023](https://piunikaweb.com/2023/03/28/stridekick-emerging-as-top-alternative-after-fitbit-removes-open-groups/)).
- **StepBet and DietBet**, the money-stake apps, were sold to a company called Appex on an unknown date [S] ([WayBetter support](https://support.waybetter.app/hc/en-us/articles/19582162879251-Were-the-StepBet-DietBet-apps-sold-and-what-does-that-mean-for-my-account)).
- **Small 2026 entrants** include Sweden's Daily Pact, whose group plan lets one payer cover up to 200 people from $9.99 a month (vendor claims) [V] ([daily-pact.com](https://daily-pact.com/)), and Habit Huddle, which pairs a shared check-in chain with a personal floor and ceiling for each member (vendor blog, 13 Sep 2026) [S] ([Habit Huddle](https://habithuddle.com/blog/group-fitness-challenge-app)).

### Design precedents show how to lower or raise pressure

- **Gentler Streak** keeps a streak alive on rest days and has no rings to close. Users can switch to On a Break, Sick or Injured states. It won Apple's 2024 Design Award for Social Impact, but it has no social features and has published no outcome data [V] ([App Store FI](https://apps.apple.com/fi/app/gentler-streak-fitness-tracker/id1576857102?l=en-GB); [Apple Developer, 11 Jul 2024](https://developer.apple.com/news/?id=3m0ht22s)).
- **Habitica**'s party quests make each missed daily task damage the whole party. Its community calls this motivating, but players respond by un-scheduling dailies to avoid damage. It offers a "Pause Damage" setting, and it closed its Tavern and guilds in August 2023 because few players used them [S] ([Habitica Wiki FAQ](https://habitica.fandom.com/wiki/FAQ); [Tavern and Guild Shutdown FAQ](https://habitica.fandom.com/wiki/Tavern_and_Guild_Shutdown_FAQ)).
- **Finch** lets friends send only "good vibes", with no messaging, and puts goals with friends behind its premium tier [S] ([Slate, Sep 2026](https://slate.com/technology/2026/09/finch-app-self-care-wellness-review.html); [Internet Matters](https://www.internetmatters.org/advice/apps-and-platforms/wellbeing/finch/)).
- **Pikmin Bloom**'s Party Walk is shared presence with no goal and no reward [S] ([Pikmin Bloom](https://pikminbloom.com/en/news/june24-partywalk/)).
- **Duolingo**'s Friends Quests pair two mutual friends on a weekly shared target, a cooperative two-person precedent [S] ([Duolingo blog](https://blog.duolingo.com/friends-quests/)).

**The pattern across the field [I].** Consumer products that serve friends compete on individual rankings (GymRats, Hevy, Liftoff, Apple). Cooperative "together" mechanics live in employer products or in Strava's paid tier. Small private groups are what survive when platforms cut back: Fitbit kept closed groups in 2023 while removing open ones, and Habitica kept parties while closing its guilds.

## 3. Feature matrix: the collective-plus-personal goal exists only behind paywalls

The two tables below compare 13 products on the features that matter most for the concept. Reading notes:

- **"Gym sessions counted fairly"** means a gym session can count as one unit equal to a run or a class, rather than being scored by distance or steps.
- **"Not documented"** means the research did not find the feature in official material. It does not prove the feature is absent.
- **Prices** are Finnish App Store or official EU prices accessed 14 December 2026, unless marked USD. Several apps list extra legacy or promotional price points that are not shown here.
- **Evidence status.** Cells are [V] unless marked [S]. Column sources are listed under each table and in the Sources section.
- **FitRats** is excluded because no such app exists (§2).

### Table 3a. Dedicated group-challenge and social fitness apps

| Feature | GymRats | Strava | Hevy | HeiaHeia (free / employer Pro) | YuMuuv (B2B) | Stridekick | Pacer |
|---|---|---|---|---|---|---|---|
| Private groups | Yes; free users limited to 2 active groups | Yes: Group Challenges ≤199 invitees who follow the creator; private clubs | No (followers only) | Free: 1–4 people, max 3 challenges; Pro: private teams in employer community | Yes, inside a company | Pro only | Groups and challenges |
| Collective target | Not documented | Yes (Group Goal: time, distance, elevation) | No | Pro only (team target = individual target × team size) | Yes (optional collective goal) | Yes (Group Target) | Team events (e.g. 4 people, 1M steps) |
| Individual commitments | Personal goals on profile (Dec 2025) | No | No | Weekly goal; Pro daily target | Yes (total or daily target, combinable with collective goal) | Target mode (separate challenge type) | Not documented |
| Cooperative mode | Not documented | Yes (Group Goal, no leaderboard) | No | Pro: cooperative within team | Yes | Yes (Group Target, Journey) | Within team |
| Team vs team | Yes | No | No | Pro only | Yes | Yes (Teams) | Unclear (vendor's own blog contradicts itself) [S] |
| Gym sessions counted fairly | Yes (days active or check-in count; "any activity counts") | Partly (time only; no session count) | Gym-native but strength-biased | Partly (hours, activity types; a reviewer said a hard class scored below a short walk) | Partly (minutes, activity index, 29 manual habits; caps) | Partly (active minutes) or steps | No (steps) |
| Photo check-ins / verification | Yes; 3 verification levels; custom rules are Pro | Photos on activities; automated leaderboard flagging | Photos and video; no verification | Not documented | Pictures in chat; daily caps | Not documented | Not documented |
| Manual logging | Yes (backdating can be blocked) | Yes | Yes (sets and reps) | Yes (600+ activity types) | Yes (toggle per challenge) | Not documented | Not documented |
| Health integrations | Apple Health, Health Connect, Fitbit, Garmin (free); no native Strava | Broad device and partner sync (Garmin, Hevy, Liftoff and others) | Pushes workouts to Strava | Broadest: Apple Health, Health Connect, Garmin, Polar, Suunto, Oura, Strava, others | Apple Health, Health Connect, Garmin, Polar, Suunto | Fitbit, Apple Watch, Garmin, Withings, Polar, Xiaomi | Not documented |
| Feed, reactions, comments | Yes | Yes (kudos, comments) | Yes (likes, comments) | Yes (cheers, comments) | Not documented | Not documented | Not documented |
| Chat | Yes (mentions, replies, pinned messages) | Not covered by the research | Not documented | Pro community wall | Yes (with pictures) | Not documented | Not documented |
| Leaderboards | Yes (resets weekly, monthly, yearly in Clubs) | Yes (segments, clubs, challenges) | Yes (38 lifts among friends; gym boards) | Yes | Yes | Yes | Yes |
| Streaks / gamification | No documented streaks; recap cards, "Pose of the day" | Badges, monthly challenges | Not documented | Step streaks; Pro wellbeing points | Daily-target habit mode; wellness points | Streak mode | Not documented |
| Privacy controls | Not documented; advertising identifier declared; US hosting claimed by a competitor [S] | Granular map and visibility settings; leak controversies | Private profiles with follow approval | Strong: friends-only, private entries, anonymous joining, aggregate-only employer view | EU hosting, SOC 2 (vendor claims) | Private challenges Pro-only | Contains ads |
| Free participation | Yes (ads, 2-group cap) | No for Group Challenges (every member subscribes or trials) | Yes | Free app; Pro paid by employer | No (up to 10 guests free per paying employee) | Public challenges only; reportedly only the organiser pays [S, competitor claim] | Yes (ads) |
| Price (EUR, Finland) | €3.99/mo; €39.99/yr | €10.99/mo; €69.99/yr | €3.49–4.49/mo; €26.49/yr; €89.99 lifetime | Consumer free; B2B from €708 per challenge or €115/mo | B2B ≈ US$600 (25 users, ≤2 weeks), US$2,400/yr, ex-VAT | US$12.99–49.99/mo; EUR not found | €29.99–33.99/yr |

Column sources:

- **GymRats:** [pricing](https://gymrats.app/pricing), [scoring modes](https://help.gymrats.app/en/articles/10542294-scoring-modes), [teams](https://help.gymrats.app/en/articles/12260621-how-to-create-teams), [verification](https://help.gymrats.app/en/articles/13433299-check-in-verification-settings), [App Store US](https://apps.apple.com/us/app/gymrats-fitness-challenge/id1453444814), [App Store FI](https://apps.apple.com/fi/app/gymrats-fitness-challenge/id1453444814?l=en).
- **Strava:** [Group Challenges, 30 Sep 2026](https://support.strava.com/en-us/articles/15401736-group-challenges), [pricing FI](https://www.strava.com/pricing?tpccc=fi), [clubs](https://support.strava.com/en-us/articles/15402172-clubs-on-strava) [S].
- **Hevy:** [social features](https://www.hevyapp.com/features/social-features/), [App Store FI](https://apps.apple.com/fi/app/hevy-workout-tracker-gym-log/id1458862350?l=en-GB).
- **HeiaHeia:** [create a challenge](https://support.heiaheia.com/create-your-own-challenge), [challenge concepts](https://support.heiaheia.com/new-challenge-concepts), [privacy](https://support.heiaheia.com/who-can-see-my-data), [pricing](https://www.heiaheia.com/pricing), [Chrome-Stats reviews](https://chrome-stats.com/d/com.heiaheia).
- **YuMuuv:** [challenge list](https://yumuuv.com/blog/list-of-all-yumuuv-challenges), [comparison page (vendor)](https://yumuuv.com/gymrats-alternative), [pricing](https://yumuuv.com/pricing).
- **Stridekick:** [App Store US](https://apps.apple.com/us/app/stridekick-activity-challenges/id1484402218), [Pacer blog (competitor claim)](https://www.mypacer.com/blog/stridekick-alternative).
- **Pacer:** [App Store US](https://apps.apple.com/us/app/pacer-pedometer-step-tracker/id600446812), [App Store FI](https://apps.apple.com/fi/app/pacer-pedometer-step-tracker/id600446812).

### Table 3b. Platform ecosystems and design precedents

| Feature | Apple Watch / Fitness+ | Google Health (ex-Fitbit) | Garmin Connect | Nike Run Club | Gentler Streak | Habitica |
|---|---|---|---|---|---|---|
| Private groups | 1:1 only | Groups removed May 2026 | Connections; Connect groups [S] | Invited friends [S] | None (no social features) | Parties [S] |
| Collective target | No | No | Not found | No | No | Yes (boss quests) [S] |
| Individual commitments | Own ring goals | No | No | No | Personal activity path | Own daily tasks [S] |
| Cooperative mode | No (SharePlay group workouts for ≤32 people are co-presence only) | No | No | No | Not applicable | Yes, with shared damage [S] |
| Team vs team | No | No | No | No | No | No |
| Gym sessions counted fairly | Yes (% of own goal) [S] | Partly (Cardio Load leaderboard) [S] | No (steps, distance sports) [S] | No (running distance) [S] | Self-relative only | Any habit counts [S] |
| Photo check-ins / verification | Device-recorded | Device-recorded | Device-recorded | Not documented | No | Self-report |
| Manual logging | Not covered | Not covered | Not covered | Not covered | Through Apple Health | Yes (tick off habits) |
| Health integrations | HealthKit | Health Connect; Google Fit APIs end with 2026 | Garmin devices | Not covered | Apple Health, processed on device | Not documented |
| Feed, reactions, comments | No | Removed 2026 | Not covered | Not covered | No (shareable images only) | Tavern and guilds closed 2023; parties remain [S] |
| Chat | No | Messaging removed 2026 | Not covered | Not covered | No | Party only (not detailed) |
| Leaderboards | 1:1 score | Weekly friends leaderboard (reported) [S] | Yes [S] | Yes; medals for top 3 [S] | No | Not documented |
| Streaks / gamification | Awards [S] | Badges deleted 2026 | Badges; some challenge perks in Connect+ [S] | Medals [S] | Streak survives rest days; On a Break, Sick, Injured states | RPG levels, damage, "Pause Damage" [S] |
| Privacy controls | Shares only with chosen friends | Google Account identity replaces usernames | Not covered | Not covered | No accounts, no servers | Not covered |
| Free participation | Free, but both people need an Apple Watch | Free; AI coach is paid | Free core app | Free | Freemium | Freemium |
| Price (EUR, Finland) | Fitness+ €10.99/mo; €79.99/yr | Premium US$9.99/mo; EUR not found [S] | Connect+ €8.99/mo; €89.99/yr [S] | Free | €8.99/mo; €39.99/yr | Not verified |

Column sources:

- **Apple:** [Apple Support](https://support.apple.com/guide/watch/apd68a69f5c7) [S], [Apple Newsroom, 25 Oct 2021](https://www.apple.com/newsroom/2021/10/fitness-plus-introduces-workouts-and-meditations-with-shareplay/), [apple.com/fi](https://www.apple.com/fi/apple-fitness-plus/).
- **Google Health:** [PiunikaWeb, 25 May 2026](https://piunikaweb.com/2026/05/25/google-health-app-removes-fitbit-features-badges-sleep-profile/), [TechRepublic](https://www.techrepublic.com/article/news-google-health-fitbit-app-ai-coach-widget/) [S], [Fit migration guide](https://developer.android.com/health-and-fitness/health-connect/migration/fit).
- **Garmin:** [Garmin blog](https://www.garmin.com/en-US/blog/fitness/creating-connect-challenges/) [S], [digitec](https://www.digitec.ch/en/page/garmin-now-also-relies-on-a-subscription-model-37371) [S].
- **Nike Run Club:** [Nike Help](https://www.nike.com/fi/help/a/nrc-challenges) [S].
- **Gentler Streak:** [App Store FI](https://apps.apple.com/fi/app/gentler-streak-fitness-tracker/id1576857102?l=en-GB).
- **Habitica:** [Habitica Wiki](https://habitica.fandom.com/wiki/FAQ) [S].

### What the matrix says

**The core of the original idea is commoditised [I].** A private group, a check-in counter, chat, photo proof and health sync are all available free in GymRats. What no free consumer product combines is the set of five rows that makes the concept distinctive:

- a collective target;
- individual commitments;
- a cooperative mode;
- gym sessions counted fairly;
- free participation.

YuMuuv has the first four but only for employers. Strava has a collective target and a cooperative mode, but charges every member and does not count sessions.

### Features already well served (do not compete on these alone)

| Feature | Who serves it well | Evidence |
|---|---|---|
| Private group with a running check-in count and leaderboard | GymRats (free) | Days-active and check-in scoring, unlimited participants, ongoing Clubs with yearly resets [V] |
| Group chat beside the challenge | GymRats | Mentions, reactions, replies and pinned messages added 2025–2026 [V] |
| Photo proof and anti-cheat controls | GymRats | Three verification levels, point caps, admin score edits [V] |
| Health-platform sync | GymRats, HeiaHeia, YuMuuv | Apple Health and Health Connect on free or base tiers; HeiaHeia also covers Polar, Suunto and Oura [V] |
| Team-versus-team competition | GymRats, HeiaHeia Pro, YuMuuv, Stridekick | Documented team modes [V] |
| Strength-performance leaderboards | Hevy, Liftoff, Strava | Friend boards on 38 lifts; global ranks; segments [V] |
| Workplace challenges with map journeys | HeiaHeia, YuMuuv | Team targets, journeys, SSO, analytics [V] |
| Compassionate solo tracking | Gentler Streak | Rest-day streaks; sick and injured states; design award [V] |

### Features implemented poorly

| Weakness | Evidence | Status |
|---|---|---|
| Proof versus convenience | GymRats reviewers object to blocked backdating and compulsory photos. Loose rules invite cheating, hence GymRats' new caps and admin edits | [V/S] |
| Scoring that favours volume or particular sports | A HeiaHeia reviewer said a hard class scored below a short walk (March 2026). Strava's Group Goal counts only time, distance or elevation. Vendor blogs warn that raw totals favour the already fit | [V/S] |
| Paid participation | Strava requires every member to subscribe. Stridekick's private challenges became Pro-only (2025 review). Garmin put badge-challenge perks in Connect+ | [V/S] |
| Device sync reliability | Samsung Health problems recur in GymRats, HeiaHeia and YuMuuv reviews (57 G2 mentions for YuMuuv). Pacer steps disappeared for days | [V/S] |
| Features withdrawn after launch | Fitbit challenges (2023), Google Health groups (2026), GymRats' Rat Pack (temporarily, August 2026), Habitica guilds (2023) | [V/S] |
| Streaks absent or monetised | GymRats reviewers ask for streaks. GymRivals sells "Streak Insurance" | [V] |
| Visible group progress | A 2023 GymRats reviewer asked for group totals and a progress bar. No documented response | [V] |
| Privacy | GymRats' free tier declares an advertising identifier. Strava's public-profile location leaks | [V/S] |

Sources: [GymRats App Store US](https://apps.apple.com/us/app/gymrats-fitness-challenge/id1453444814); [JustUseApp](https://justuseapp.com/en/app/1453444814/gymrats-fitness-challenge/reviews); [HeiaHeia on Chrome-Stats](https://chrome-stats.com/d/com.heiaheia); [YuMuuv on G2](https://www.g2.com/products/yumuuv/reviews) [S]; [Stridekick App Store](https://apps.apple.com/us/app/stridekick-activity-challenges/id1484402218); [Pacer App Store](https://apps.apple.com/us/app/pacer-pedometer-step-tracker/id600446812); [Rat Pack help](https://help.gymrats.app/en/articles/17006067-rat-pack-what-it-is-and-why-you-might-not-see-it); [Habit challenge blogs, low quality](https://thekontest.com/blog/fitness-challenge-ideas) [S].

### Missing or underserved use cases

| Use case | What exists today | Gap |
|---|---|---|
| A free private small group with a visible together-target plus each member's weekly commitment | Only YuMuuv (B2B), HeiaHeia Pro (employer) and Strava Group Goal (everyone pays; no commitments) | No free consumer product found [I] |
| A cooperative mode for friends, with no ranking | Strava (paid), Stridekick (Pro for private groups), Habitica (non-fitness, shared penalty) | No free fitness option for private friend groups [I] |
| Mixed-activity groups where a lifting session, a run and a class count the same | GymRats' check-in counts; Apple's % of own goal (1:1 only) | No group app combines session counting with scoring against each person's own commitment [I] |
| Forgiving consistency in a social setting: rest, sickness, pauses, comebacks | Gentler Streak (solo only); Habitica's Pause Damage | Not found in any group-challenge app [I] |
| One payer for a whole friend group | Strava Family (4 people, same country, annual); Daily Pact group plan (generic habits); Smart Fit route into GymRats | No fitness-challenge app found [S/I] |
| Finnish-language, EU-hosted friend-group challenges | GymRats lacks Finnish; HeiaHeia's free tier is capped at 4 people | Gap [I] |
| Mixed-device groups after Fitbit's and Google's retreat | Stridekick, GymRats | Partly served; displaced Fitbit and Android users [I] |
| Living alongside WhatsApp rather than replacing it | Apps build their own chat | No evidence-based solution found [I] |

### Differentiation opportunities

These are expanded as testable hypotheses in §9.

| Opportunity | Why it could work |
|---|---|
| A "together" target derived from personal weekly commitments (HeiaHeia's individual × team-size rule, made free and consumer-facing) | Group goals and "groupcentric" individual goals have meta-analytic support (§5); no free product offers it |
| Sessions as the unit, scored against each person's own commitment and capped | Fair to lifters, runners and beginners alike; avoids volume rewards linked to compulsive exercise (§5) |
| Forgiving consistency: weekly targets with flex days, pause states, repairable records | Evidence on emergency reserves, broken streaks and habit formation (§5) |
| Comeback-first design | The best of 54 nudges rewarded returning after a missed workout (§5) |
| Opt-in light competition: team versus team, or beat your own baseline | Team-versus-team comparison was the best arm in one RCT; competition suits only some personalities (§5) |
| Free to join, with an organiser-paid group pass | Paywalls on participation provoke backlash; friend invitations are the growth engine (§2, §7) |
| Finnish localisation, EU hosting, no advertising, minimal health data | Unmet locally; reduces GDPR exposure (§8) |
| Working alongside WhatsApp through shareable updates and recap cards | WhatsApp is Finland's default channel; support-only chat underperformed (§4, §7) |

### Features not worth building now

| Feature | Why not | Evidence |
|---|---|---|
| A full chat meant to replace WhatsApp | GymRats already has one. Support-only team chat did no better than control. Students report problematic social-media use. Finns already live in WhatsApp | Zhang 2016; KOTT 2024; DNA 2025 |
| Public communities, open groups, global leaderboards | Fitbit and Habitica removed them for low use. They would make the app a DSA online platform and widen comparison harms | §2, §5, §8 |
| Group feeds or leaderboards built on Strava data | Prohibited by Strava's API terms | Strava API Agreement 2026 |
| Real-money stakes and deposit contracts | Only 13.7% accepted deposits against 90% for rewards. Take-up is poorly targeted and lowers consumer welfare. EU payment and legal complexity. Forfeits create a conflict of interest | Halpern 2015; Carrera 2022; ChallengeUp founder |
| Paid streak freezes or "streak insurance" | Turns a self-regulation aid into a monetised anxiety loop. The Digital Fairness Act proposal targets manipulative design | Sharif & Shu; DFA proposal 2026 |
| Daily streaks as the core metric | Highlighting a broken streak drives drop-off | Silverman & Barasch 2023 |
| Leaderboards for volume, pace, weight lifted or calories | Associated with disordered eating and compulsive exercise in a vulnerable minority. Creates Art. 9 health data. Fuels comparison anxiety | Plateau 2018; Hahn 2024; §8 |
| Compulsory photo proof | No evidence that it raises activity. It adds burden and possible body-image risk, and is a top GymRats complaint | §4, §5 |
| Lotteries, loot or variable rewards | No better than control in an RCT, and ethically risky | Patel 2016 |
| An AI coach in the MVP | Triggers AI Act transparency duties. Strava bans its data in AI. Not core to the problem | §8 |
| Employer dashboards at launch | HeiaHeia and YuMuuv are entrenched, and the buyer is different | §2 |
| Direct Garmin API integration at launch | The developer programme reportedly paused applications in 2026. HealthKit and Health Connect cover most devices indirectly | §8 |
| Accounts for under-16s | The KIDS Act proposal; untested Art. 9 consent by minors | §8 |

## 4. User problems: people quit at predictable moments, not because they stop wanting the goal

The central question is: **why do people stop taking part in fitness challenges even when they initially want to achieve the goal?**

The evidence does not come from friend groups directly. No primary research has been done, and Reddit could not be searched. This section therefore triangulates gym-attrition data, reviews of app abandonment, randomised trials and behavioural economics.

The short answer [I]: lack of intention is rarely the problem. People set goals in a burst of optimism. Then they meet the first missed day, a busy week, scoring that feels unfair, or a logging chore. The design of most challenges turns that moment into a reason to stop rather than a reason to come back.

### Drop-off is steep, early and seasonal

**Apps.** A scoping review of 18 studies with 525,824 participants found that a median of about **70% of lifestyle-app users stop within 100 days**. Abandonment of physical-activity apps ranged from 54% to 75%, and the curve falls sharply soon after download (Kidman et al., JMIR 2024; peer-reviewed review) [V] ([Kidman et al. 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11694054/)).

**Gyms.** Gyms show the same shape. The Health & Fitness Association's 2026 retention report covered 12.4M membership records in 38 countries (industry data, read through trade-press coverage) [S] ([Athletech News, 3 Dec 2026](https://athletechnews.com/gyms-face-2-high-risk-windows-for-cancellations-hfa-retention-data/)). It found that:

- **54.4% of memberships survive the first year**;
- 9.6% of members who get past month one are gone by month two;
- Europe's risk between months 12 and 13 is 9.9%, the highest point in the two-year window.

**Early frequency.** Low early frequency is the strongest observable warning sign. About two-thirds of members averaged fewer than 0.8 visits a week in their first 12 weeks, and their median tenure was 11.4 months, against 21.9 months for members who visited twice a week or more. This is a correlation, not proven cause [S].

**January.** Strava's company data dates resolution drop-off to mid-January. Its "Quitter's Day" fell on 17 January in 2019 and 19 January in 2020; the method is unpublished [S] ([BikeRadar, 17 Jan 2019](https://www.bikeradar.com/advice/fitness-and-training/if-youve-kept-your-new-years-resolutions-by-the-end-of-today-youre-officially-winning); [Canadian Running, 17 Jan 2020](https://runningmagazine.ca/?p=68991)).

**What this means for the counter [I].** A yearly counter that starts on 1 January runs straight through three danger points: the mid-January dip, the window between weeks 5 and 8, and the 12-month anniversary.

### Optimism sets goals that the first bad week breaks

**People over-predict their future exercise.** In three US clubs, members on monthly contracts went about 4.3 times a month. That meant paying over $17 per visit when a ten-visit pass cost $10 (DellaVigna & Malmendier 2006, *American Economic Review*; observational, 7,752 members) [V] ([DOI 10.1257/aer.96.3.694](https://doi.org/10.1257/aer.96.3.694)). Participants in a gym-incentive experiment also greatly over-predicted their future attendance [V] ([Acland & Levy 2015](https://doi.org/10.1287/mnsc.2014.2091)).

**Self-knowledge is noisy.** When offered commitment contracts, about half of the people who committed to attending more also committed to attending less (Carrera et al. 2022, N=1,248) [V] ([DOI 10.1093/restud/rdab056](https://doi.org/10.1093/restud/rdab056)).

**Goals need calibration.** Specific, difficult goals help only when they are matched to ability and supported by feedback [V] ([Locke & Latham 2002](https://doi.org/10.1037/0003-066X.57.9.705)). Goals that adapt to a person's recent baseline beat static goals over a year (Adams et al. 2022, RCT, N=512) [V] ([DOI 10.1016/j.amepre.2021.09.014](https://doi.org/10.1016/j.amepre.2021.09.014)).

**What this means [I].** A January promise of "100 sessions" is a textbook case: optimistic, static and long-horizon.

**Ordinary life is the main obstacle.** Lack of time is the most-cited barrier to exercising more in the EU (37%), ahead of lack of motivation (26%), health problems or injury (15%) and cost (12%) (Special Eurobarometer 574, 2026) [S] ([Euronews, 23 Sep 2026](https://www.euronews.com/2026/09/23/europeans-are-exercising-more-but-who-gets-to-take-part)). The one small Finnish data point is a 2015 thesis survey at the University of Jyväskylä (n=419). It found that lack of time and **lack of a suitable exercise partner** were common barriers to using university sport services [S] ([JYX](https://jyx.jyu.fi/handle/123456789/52655)).

### All-or-nothing scoring turns a miss into an exit

**Broken streaks drive people away.** Highlighting a broken streak reduces later engagement, especially when people blame themselves. Allowing a broken streak to be "repaired" softens the drop (Silverman & Barasch 2023, *Journal of Consumer Research*; seven experiments in non-fitness settings) [V] ([DOI 10.1093/jcr/ucac029](https://doi.org/10.1093/jcr/ucac029)). This is the "what-the-hell" pattern, in which a perceived failure leads people to abandon restraint altogether; it was first described in dieting research [V] ([Polivy & Herman 1985](https://doi.org/10.1037/0003-066X.40.2.193)).

**Yet one miss does not matter.** A single missed day does not materially affect habit formation [V] ([Lally et al. 2010](https://doi.org/10.1002/ejsp.674)).

**Skip budgets help people bounce back.** In a month-long step challenge, goals with a built-in weekly skip budget produced next-day rebound rates of 55%, against 37% for a hard every-day goal. These figures come from a secondary summary of Sharif & Shu (2021) and were not checked against the paper [S] ([UCLA Anderson Review](https://anderson-review.ucla.edu/emergency-reserves/)).

**Missing feels bad.** Wearable users reported more guilt, anxiety and frustration than positive feeling on days they could not wear their device (Ryan et al. 2019, cross-sectional, N=237) [V] ([DOI 10.1186/s40359-019-0315-y](https://doi.org/10.1186/s40359-019-0315-y)). Half of the people who stopped self-tracking in one study said they felt guilty about stopping [S] ([UW News](https://www.washington.edu/news/?p=49474)).

### Comparison discourages the people at the bottom

**The pull only runs one way.** Across 1.1M runners over five years, less active friends spurred more active ones, but not the reverse (Aral & Nicolaides 2017, *Nature Communications*; natural experiment) [V] ([DOI 10.1038/ncomms14753](https://doi.org/10.1038/ncomms14753)).

**A partner who is always ahead does not help.** In a 12-session exergame study, a consistently superior partner produced no gain in persistence. Men whose superior partner appeared to tire persisted longer, but women showed no effect (Max et al. 2016, n=82) [V] ([DOI 10.1089/g4h.2016.0018](https://doi.org/10.1089/g4h.2016.0018)).

**Exposure creates anxiety.** Small qualitative studies of Strava users report performance anxiety, hiding or splitting runs, and skipping posts [S] ([Star Tribune](https://www.startribune.com/what-minnesota-researchers-found-after-studying-stravas-effects-on-mental-health/601165108); [Marathon Handbook](https://marathonhandbook.com/does-strava-promote-unhealthy-training-habits/)). A quarter of Gen Z respondents in Strava's 2025 survey saw run clubs as exclusive or intimidating (company survey) [S] ([Fitt Insider, 3 Dec 2025](https://insider.fitt.co/gen-z-drives-strength-social-workouts/)).

**Unfair scoring erodes trust.** A HeiaHeia reviewer complained that a hard class scored fewer points than a short walk [V] ([Chrome-Stats](https://chrome-stats.com/d/com.heiaheia)).

**What this means [I].** A member who is always last on a raw-total leaderboard gets little upward pull and plenty of reason to withdraw.

### Logging effort and proof disputes add cost

**Data entry is a reason to quit.** "Time to enter data" and hidden costs are coded abandonment reasons in the Kidman review [V].

**Strict proof frustrates honest users.** GymRats reviewers object to blocked backdating, compulsory photos and workouts that would not import [V/S] ([JustUseApp](https://justuseapp.com/en/app/1453444814/gymrats-fitness-challenge/reviews); [App Store US](https://apps.apple.com/us/app/gymrats-fitness-challenge/id1453444814)).

**But the push for proof is real.** Wherever there are rewards or rankings, cheating follows. Examples range from dogs wearing step trackers to Strava removing 4.45M flagged activities from leaderboards in 2025, and a further 2.3M e-bike and 1.6M in-vehicle activities in early 2026 [S] ([Cycling Weekly](https://www.cyclingweekly.com/news/strava-wipes-4-45-million-activities-in-hunt-against-cheats); [the5krunner, 2 Feb 2026](https://the5krunner.com/2026/02/02/strava-deletes-millions-activities-leaderboards/)).

**Self-reports are noisy, and honesty pledges do not fix that.** Self-reported activity correlates only low to moderately with measured activity, with no consistent direction of bias (Prince et al. 2008, 187 studies) [V] ([DOI 10.1186/1479-5868-5-56](https://doi.org/10.1186/1479-5868-5-56)). Honesty pledges failed to replicate [V] ([Kristal et al. 2020](https://doi.org/10.1073/pnas.1911695117)).

**What this means [I].** For low-stakes friend groups, the evidence supports trust plus optional device sync rather than compulsory proof.

### Chat without structure fades, and games end

**The founder's story.** The founder of ChallengeUp describes yearly WhatsApp challenges among friends that fizzled within weeks: "by February the group was dead" (Product Hunt, 2026; anecdotal and promotional) [V] ([Product Hunt](https://www.producthunt.com/products/challengeup-the-linkedin-for-doers)).

**The trial evidence.** Controlled evidence points the same way. In an RCT with 790 graduate students (Zhang et al. 2016) [V] ([DOI 10.1016/j.pmedr.2016.08.008](https://doi.org/10.1016/j.pmedr.2016.08.008)), mean weekly class attendance was:

- teams with chat and visibility of teammates' attendance: **16.8**;
- control: **20.3**;
- anonymous rankings: **35.7**;
- team-versus-team comparison: **38.5**.

The authors could not explain why the support condition underperformed.

**Gains fade when the game stops.**

- Pokémon GO players were back to baseline steps by week six (Howe et al. 2016, *BMJ*) [V] ([DOI 10.1136/bmj.i6270](https://doi.org/10.1136/bmj.i6270)).
- Activity fell in every arm of the STEP UP trial after its 24-week game ended [V].
- In a megastudy of 61,293 gym members, only 8% of 54 nudge programmes kept a measurable effect after the four weeks ended (Milkman et al. 2021, *Nature*) [V] ([DOI 10.1038/s41586-021-04128-4](https://doi.org/10.1038/s41586-021-04128-4)).

**Habits take months.** A gym habit takes months to form [V] ([Buyalskaya et al. 2023](https://doi.org/10.1073/pnas.2216115120)), and individual times to habit ranged from 18 to 254 days [V] ([Lally et al. 2010](https://doi.org/10.1002/ejsp.674)).

**What this means [I].** Challenges that end, or a yearly counter with nothing in between, leave people before the habit forms.

### Measurement can drain the enjoyment that keeps people going

**Enjoyment predicts adherence.** Intrinsic motivation predicts long-term adherence better than other motives (Teixeira et al. 2012, systematic review of 66 studies) [V] ([DOI 10.1186/1479-5868-9-78](https://doi.org/10.1186/1479-5868-9-78)).

**Measuring can make exercise feel like work.** In six experiments, measuring an activity increased how much people did but reduced their enjoyment and continued engagement (Etkin 2016; replication status unknown) [V] ([DOI 10.1093/jcr/ucv095](https://doi.org/10.1093/jcr/ucv095)). Among 84 adolescents given Fitbits for eight weeks, autonomous motivation fell and amotivation rose, and they described pressure and guilt (Kerner & Goodyear 2017; no control group) [V] ([DOI 10.1080/19325037.2017.1343161](https://doi.org/10.1080/19325037.2017.1343161)).

**Novelty wears off.** Kidman's review also lists fading novelty, boredom and switching to other apps under "evolving needs" [V].

### Summary: why people stop, and what it means for a shared yearly counter

| Why people stop | Strength of evidence [I] | Implication for the concept |
|---|---|---|
| Over-optimistic, static goals set at a fresh start | Strong (field data; RCT on adaptive goals) | Start conservatively; adapt weekly commitments to recent baseline |
| Low early frequency; front-loaded drop-off | Strong for apps and gyms, but correlational | Watch weeks 1–12; design the first 6–8 weeks for frequency and ease |
| All-or-nothing framing after the first miss | Moderate (experiments, mostly non-fitness) | Weekly targets with skip budgets, repairable records, partial credit |
| Life events: time, illness, injury, cost | Strong (Eurobarometer) | Pause states that do not hurt the group |
| Being permanently behind others | Moderate (observational, lab, qualitative) | Score against each person's own commitment; cooperative core; opt-in competition |
| Logging effort and proof disputes | Moderate (reviews, complaints, one review article) | Auto-sync first; optional proof chosen by the group |
| Structure-free chat; challenges that end | Moderate (one RCT, a megastudy, a natural experiment) | Seasons with fresh starts; comeback rewards; always a "next" |
| Measurement making exercise feel like work | Weak to moderate (experiments, small studies) | Let a check-in be one tap; make numbers optional |

The evidence ratings in this table are our judgement [I]. **No source directly studies why friend-group challenges die**; that is the first question for primary research.

## 5. Behavioural evidence: group goals and comebacks work, while pure collaboration underperforms

The behavioural literature is larger and more rigorous than the market evidence, with three limits:

- it was mostly gathered on US adults;
- it measures steps or gym attendance;
- it often comes from one group, the Penn Medicine Nudge Unit, using similar game designs that included loss-framed points and self-selected support partners.

**No randomised trial of a consumer friend-group app with follow-up beyond 12 months was found.** Each subsection below gives the finding and its design implication. The conflicts are collected in a table at the end of the section.

### Autonomy and informational feedback beat pressure and per-check-in rewards

**The evidence.**

- Autonomous motivation, together with satisfied needs for competence and relatedness, is the most consistent psychological predictor of sustained exercise [V] ([Teixeira et al. 2012](https://doi.org/10.1186/1479-5868-9-78)).
- A meta-analysis of 73 interventions based on self-determination theory found modest, heterogeneous effects. Changes in autonomous motivation were associated with behaviour change; changes in controlled motivation were not [V] ([Ntoumanis et al. 2021](https://doi.org/10.1080/17437199.2020.1718529)).
- In 128 laboratory experiments, rewards tied to doing an activity undermined later free-choice motivation (d = −0.40), while positive feedback enhanced it (d = +0.33) [V] ([Deci, Koestner & Ryan 1999](https://doi.org/10.1037/0033-2909.125.6.627)).

**Design implication.** Let people choose their own goals, activities and visibility. Use informational feedback ("three more active days than last month") and warm, choice-giving language. Avoid prizes for every check-in. Do not give admins tools to call out inactive members, which self-determination theory predicts would undermine motivation [I].

### Group goals and "groupcentric" commitments are well supported

**Goal setting works, especially for group goals.**

- Across 141 papers, goal setting improved behaviour (d = 0.34). The effect was larger when the goal was difficult, set publicly, and **a group goal** [V] ([Epton et al. 2017](https://doi.org/10.1037/ccp0000260)).
- Multi-component physical-activity goal-setting interventions gave d = 0.55 [V] ([McEwan et al. 2016](https://doi.org/10.1080/17437199.2015.1104258)).

**How personal goals are framed matters.** A meta-analysis of group performance found that group goals helped (d = 0.56) [V] ([Kleingeld et al. 2011](https://doi.org/10.1037/a0024315)). In interdependent groups:

- **"egocentric" individual goals** (maximise my own performance) were strongly harmful: **d = −1.75, based on only six studies**;
- **"groupcentric" individual goals** (maximise my contribution to the group) helped: **d = +1.20, based on four studies**.

These studies used lab and work tasks, not exercise.

**Planning helps, but less for exercise.** If-then plans had a medium-to-large effect across domains (d = 0.65) [V] ([Gollwitzer & Sheeran 2006](https://doi.org/10.1016/S0065-2601(06)38002-1)). For physical activity the effect appears smaller, around d ≈ 0.3, but that figure is unverified [S] ([Bélanger-Gravel et al. 2013](https://doi.org/10.1080/17437199.2011.560095)).

**Design implication.**

- Make the together-target the headline.
- Phrase each person's commitment as "my part of our goal".
- Treat the private group as the "public" audience.
- Prompt for a when, where and if-then plan when someone commits.
- Adapt commitments to each person's recent baseline, but cap them so the algorithm never simply ratchets upwards.

### Competition, support and collaboration each work for different people

The main trial results:

| Trial | Population | Result |
|---|---|---|
| **STEP UP** (Patel et al. 2019; [DOI 10.1001/jamainternmed.2019.3505](https://doi.org/10.1001/jamainternmed.2019.3505)) [V] | 602 adults, 71% male, mean age 39; 24-week game | Daily steps above control: **competition +920, support +689, collaboration +637**. After the game, only competition stayed significantly above control (+569); collaboration fell to +126 |
| **STEP UP phenotypes** (Chen et al. 2020, post-hoc; [DOI 10.1371/journal.pone.0239288](https://doi.org/10.1371/journal.pone.0239288)) [V] | Same sample, split into three personality types | **"Extroverted and motivated"** responded only to competition, and not lastingly. **"Less active and less social"** gained about 1,100–1,200 steps in all three arms, sustained at follow-up. **"Less motivated and at-risk"** responded to nothing |
| **Diabetes trial** (Patel et al. 2021; [DOI 10.1001/jamanetworkopen.2021.10255](https://doi.org/10.1001/jamanetworkopen.2021.10255)) [V] | 361 adults with type 2 diabetes; one year | Support +503, competition +606, collaboration +280 (not significant) |
| **BE FIT** (Patel et al. 2017; [DOI 10.1001/jamainternmed.2017.3458](https://doi.org/10.1001/jamainternmed.2017.3458)) [V] | 200 adults in 94 families | A collaborative family game added **+953 steps**, still +494 at follow-up |
| **Zhang et al. 2016** | 790 students (§4) | Team-versus-team comparison was best; support-only was no better than control |
| **Medical interns** (Wang et al. 2023; [DOI 10.1038/s41746-022-00746-y](https://doi.org/10.1038/s41746-022-00746-y)) [V] | 1,779 interns | Team-competition weeks added only +106 steps a day, with a non-significant weekly decline; the authors suggest occasional breaks from competition |
| **Support-partner trials** [V] ([Greysen et al. 2021](https://doi.org/10.1001/jamanetworkopen.2021.0952); [Greysen et al. 2024](https://doi.org/10.1002/alz.14058)) | Patients after hospital discharge; older adults at risk of Alzheimer's | Mixed: no overall effect after discharge; +1,699 steps in older adults |

**Design implication.**

- For close-tie groups, make support and a cooperative core the default.
- Offer competition as an opt-in, preferably team versus team or "beat your own baseline".
- Run challenges in bounded seasons with breaks, not as permanent contests.

### Make each contribution visible: the Köhler effect versus social loafing

**Social loafing.** People put in less effort when their contributions are pooled and cannot be identified. The Collective Effort Model predicts that loafing shrinks when contributions are identifiable, the group is valued and each person's input is indispensable. The commonly quoted pooled effect size was not verified [S] ([Karau & Williams 1993](https://doi.org/10.1037/0022-3514.65.4.681)).

**The Köhler effect** is the opposite: weaker members work harder when their effort is indispensable to the team.

- In a meta-analysis of 17 studies the effect was moderate (g = 0.60) [V] ([Weber & Hertel 2007](https://doi.org/10.1037/0022-3514.93.6.973)).
- Women cycling with a partner whose result depended on them exercised for 21.9 minutes, against 10.6 minutes alone [V] ([Irwin et al. 2012](https://doi.org/10.1007/s12160-012-9367-4)).
- The gain was largest with a believed live human partner [V] ([Feltz et al. 2014](https://doi.org/10.1089/g4h.2013.0088)).
- The effect has limits: it appeared only for men in one 12-session study [V] ([Max et al. 2016](https://doi.org/10.1089/g4h.2016.0018)), and it did not raise exercise intensity [V] ([Samendinger et al. 2019](https://doi.org/10.1016/j.jshs.2018.08.003)).

**Group incentives.** A group-pooled cash incentive beat an individual one for weight loss at 24 weeks [V] ([Kullgren et al. 2013](https://doi.org/10.7326/0003-4819-158-7-201304020-00002)).

**Design implication.**

- Show each member's contribution within the group.
- Count breadth of participation ("everyone moved three times this week") rather than total volume, so one very active member cannot carry the group.
- Use buddy pairs or triads.
- Soften "weakest link" pressure with rules such as "best four of five count".
- Frame weaker members' contributions as essential, not as a liability.

### Social influence spreads activity, but not upwards from the bottom

Task cohesion shows moderate-to-large associations with adherence (ES .50–.80) [V] ([Carron et al. 1996](https://doi.org/10.1123/jsep.18.1.1)). "True groups" that use group-dynamics strategies reportedly outperform ordinary classes, but the effect sizes were not verified [S] (Burke et al. 2006). Exercise is socially contagious, but the more active are pulled by the less active, not the reverse [V] ([Aral & Nicolaides 2017](https://doi.org/10.1038/ncomms14753)).

**Design implication.** Build a group identity (name, emblem, weekly ritual). Do not let feeds be dominated by the highest performers.

### Comparison helps some people and may harm a vulnerable minority

**Comparison works only for some.** Comparison motivates "some people under some circumstances", and app reviews rarely tailor it [V] ([Arigo et al. 2020](https://doi.org/10.2196/15642)).

**Cross-sectional studies link tracking to disordered eating and compulsive exercise.**

- Fitness tracking was uniquely associated with eating-disorder symptoms among 493 students [V] ([Simpson & Mazzeo 2017](https://doi.org/10.1016/j.eatbeh.2017.02.002)).
- Heavier use of activity monitors correlated with compulsive exercise, and people who tracked for weight or shape reasons scored highest [V] ([Plateau et al. 2018](https://doi.org/10.1002/eat.22966)).
- 73% of MyFitnessPal users with eating disorders felt the app contributed to their disorder [V] ([Levinson et al. 2017](https://doi.org/10.1016/j.eatbeh.2017.08.003)).
- Using weight-related apps *for weight management* predicted increases in disordered weight-control behaviours over four years [V] ([Hahn et al. 2024](https://doi.org/10.1186/s40337-024-01069-x)).

**But the trials found no harm.** RCTs found no harm in low-risk students (one month) [V] ([Hahn et al. 2021](https://doi.org/10.1016/j.jand.2021.06.311)) or in a weight-loss treatment sample (12 months) [V] ([Jospe et al. 2018](https://doi.org/10.1002/osp4.168)). A 2025 systematic review concludes that the cross-sectional associations were not replicated experimentally and that causality cannot be established [V] ([Moody et al. 2025](https://doi.org/10.1002/erv.70006)).

**People complain about rigid goals.** An analysis of 58,881 social-media posts about major fitness apps found complaints about inaccurate tracking and algorithm-set goals that were hard to reach [V] ([Sheen et al. 2025](https://doi.org/10.1111/bjhp.70026)).

**Design implication.**

- Never rank or reward by weight, calories or raw volume.
- Ask why people track, and avoid weight or shape framing.
- Cap countable sessions per day or week.
- Offer a "hide numbers" mode, signpost support services, and let people pause without penalty.

### Gamification lifts activity modestly, and the lift decays

**The effects are small.**

- Gamified interventions had g = 0.42 overall, but only g = 0.23 against active non-gamified programmes and g = 0.15 at follow-up [V] ([Mazeas et al. 2022](https://doi.org/10.2196/26779)).
- Against non-gamified apps, the gain was **+489 steps a day (high-certainty evidence, described as "trivial")** [V] ([Nishi et al. 2024](https://doi.org/10.1016/j.eclinm.2024.102798)).
- In cardiovascular patients, **feedback** was the most important game element [V] ([Yu et al. 2025](https://doi.org/10.2196/64410)).
- In children and adolescents there was no effect on daily steps [V] ([Wang et al. 2025](https://doi.org/10.2196/68151)).
- Across 819 studies the results "lean positive", but mixed results are remarkably common [V] ([Koivisto & Hamari 2019](https://doi.org/10.1016/j.ijinfomgt.2018.10.013)).

**Reward design matters.** In an RCT of rewards for hitting a step goal, a lottery reward performed no better than control, and only a loss-framed incentive improved goal days. No effect persisted afterwards [V] ([Patel et al. 2016](https://doi.org/10.7326/M15-1635)).

**Design implication.** Use game elements mainly for feedback, progress and social meaning. Plan in seasons. Do not fight decay by escalating badges or adding variable-ratio rewards; that is the compulsive-engagement path.

### Streaks need forgiveness, and comebacks deserve the biggest celebration

**Forgiving goals.**

- Broken-streak displays cause drop-off; repairable streaks soften it [V] ([Silverman & Barasch 2023](https://doi.org/10.1093/jcr/ucac029)).
- People prefer goals with an emergency reserve, and the reserve increases persistence [V] ([Sharif & Shu 2017](https://doi.org/10.1509/jmr.15.0231)). Reserves also improved rebound after a miss (Sharif & Shu 2021; figures secondary) [S].
- Gym incentives for flexible timing beat incentives for a fixed daily routine, both during and after the programme [V] ([Beshears et al. 2021](https://doi.org/10.1287/mnsc.2020.3706)).
- **No peer-reviewed study of commercial streak freezes was found.**

**Comebacks.** In the 61,293-member megastudy [V] ([Milkman et al. 2021](https://doi.org/10.1038/s41586-021-04128-4)):

- 45% of the 54 programmes raised weekly gym visits, by 9–27%;
- **the best programme gave small rewards for returning after a missed workout**;
- expert forecasters could not predict which programmes would work.

**Fresh starts.** Temporal landmarks such as a new week, month or year increase gym visits [V] ([Dai, Milkman & Riis 2014](https://doi.org/10.1287/mnsc.2014.1901)).

**Design implication.**

- Use weekly targets with flex days, or a rolling "X of the last 4 weeks", instead of daily streaks.
- Make the group's welcome-back the strongest positive moment in the product.
- Offer monthly or seasonal fresh starts, paired with an if-then plan.
- A/B-test nudges rather than trusting intuition.

### Habits need months of consistent cues

**How long habits take.**

- New gym members needed at least four sessions a week for six weeks to establish a habit, and consistency was the strongest predictor of habit growth [V] ([Kaushal & Rhodes 2015](https://doi.org/10.1007/s10865-015-9640-7)).
- Time to habit ranged from 4 to 335 days across studies [V] ([Singh et al. 2024](https://doi.org/10.3390/healthcare12232488)).
- Consistency of timing and routine correlated with activity habit (r = 0.20) [V] ([Zhu et al. 2026](https://doi.org/10.1111/aphw.70204)).
- Gym-goers with established habits responded less to interventions [V] ([Buyalskaya et al. 2023](https://doi.org/10.1073/pnas.2216115120)).

**Design implication.** Set a realistic horizon of two to six months or more. Encourage recurring group times. Reduce nudges for members whose habit is already established.

### Self-monitoring shared with the group is the strongest single technique

**The evidence.**

- Across 122 evaluations, self-monitoring explained the most variation in intervention effects, and combining it with goal setting and feedback raised effects from 0.26 to 0.42 [V] ([Michie et al. 2009](https://doi.org/10.1037/a0016136)).
- Prompting progress monitoring improved goal attainment (d = 0.40), more so when progress was **reported publicly or physically recorded** [V] ([Harkin et al. 2016](https://doi.org/10.1037/bul0000025)).
- **No peer-reviewed evidence was found on photo-proof check-ins**, whether for honesty, burden, activity or body image.

**Design implication.** Make a check-in one tap, visible to the group. Scale verification to the stakes involved.

### Deposit contracts work for the few who accept them

**Take-up is the problem.** In a five-arm smoking-cessation trial with 2,538 participants [V] ([Halpern et al. 2015](https://doi.org/10.1056/NEJMoa1414293)):

- **90% accepted reward programmes, but only 13.7% accepted deposit contracts**;
- six-month abstinence was 15.7% with rewards against 10.2% with deposits;
- among people who would have accepted either, deposits were 13.2 percentage points more effective.

**Effects rarely last.**

- Financial incentives added about +607 steps a day during interventions. The pooled post-intervention figure was +514, but only 4 of 18 studies reported lasting benefit [V] ([Mitchell et al. 2020](https://doi.org/10.1136/bjsports-2019-100633)).
- Offering gym commitment contracts lowered estimated consumer welfare compared with simple subsidies [V] ([Carrera et al. 2022](https://doi.org/10.1093/restud/rdab056)).
- Weight lost under deposit contracts was regained [V] ([John et al. 2011](https://doi.org/10.1007/s11606-010-1628-y)).
- The most durable result, gamification plus a loss-framed incentive (+868 steps, +576 at follow-up), used money funded by the researchers, not by users [V] ([Fanaroff et al. 2024](https://doi.org/10.1161/CIRCULATIONAHA.124.069531)).

**Design implication.** No money stakes in the MVP. If they are ever added: opt-in, small, capped, verified by device data, with forfeits going to charity, never to the platform.

### Conflicting evidence, side by side

| Tension | Evidence on one side | Evidence on the other | How to read it [I] |
|---|---|---|---|
| **Support-only versus comparison** | Zhang 2016: support teams (chat plus visibility) 16.8 against control 20.3; comparison 35.7 | Patel 2021: support +503 steps over a year; Greysen 2024: support partner +1,699; Greysen 2021: no overall effect | "Support" meant different things. Anonymous team chat failed; a named, close partner often worked |
| **Weakness of the collaboration arm** | STEP UP collaboration not sustained (+126); diabetes trial collaboration not significant (+280) | BE FIT family collaboration +953, partly sustained | Team scores among assigned strangers invite loafing. Existing close ties and identifiable contributions may rescue collaboration |
| **Differences by personality** | Chen 2020: only competition worked for "extroverted and motivated", and not lastingly | All three formats worked, and lasted, for "less active and less social"; nothing worked for "at-risk" | No single mode fits everyone. Let groups choose; do not over-promise for at-risk users |
| **Egocentric versus groupcentric goals** | Kleingeld 2011: egocentric individual goals d = −1.75 in interdependent groups | Groupcentric goals +1.20; few studies; lab and work tasks | Frame commitments as contributions. Avoid default individual rankings inside cooperative groups |
| **Köhler effect versus social loafing** | Weber & Hertel g = 0.60; Irwin 2012 roughly doubled persistence | Max 2016: no effect for women; Samendinger 2019: no effect on intensity; loafing when contributions are pooled | Gains need identifiable, indispensable contributions; pooled sums invite loafing |
| **Streaks** | Intact-streak displays raise engagement (Silverman & Barasch) | Broken-streak displays drive drop-off; reserves raise rebound | Use forgiving, repairable, weekly consistency instead of daily streaks |
| **Gamification decay** | Mazeas 2022: small effects still present 14 weeks after the end (g = 0.15) | Howe 2016: back to baseline by week 6; Nishi 2024: +489 steps is "trivial" | Structured, goal-based programmes keep small effects; novelty-led games fade. Plan seasons |
| **Tracking and disordered eating** | Cross-sectional links (Simpson & Mazzeo; Plateau; Hahn 2022 and 2024; Levinson) | RCTs found no harm in low-risk or treatment samples; Moody 2025: causality unknown | The average user is probably fine. A vulnerable minority is at risk, most plausibly from weight-motivated tracking and volume leaderboards |
| **Rewards and intrinsic motivation** | Deci 1999: expected, contingent rewards undermine intrinsic motivation | Gym incentives raised attendance with no detectable crowding-out ([Charness & Gneezy 2009](https://doi.org/10.3982/ECTA7416); [Acland & Levy 2015](https://doi.org/10.1287/mnsc.2014.2091)) [V] | Short incentives help the previously inactive. Do not make per-check-in rewards the core loop |
| **Deposit contracts** | Among those who accept, deposits beat rewards (Halpern) | 13.7% acceptance; lower consumer welfare (Carrera); regain (John) | Powerful for a self-selected few; poor for reach and welfare |
| **Comeback nudges** | Rewards for returning after a miss topped 54 programmes (Milkman) | Four-week horizon; only 8% of programmes persisted; members already motivated | A strong design signal that must still be tested in the product |

### Design principles in one view

| Principle | Concrete implementation (our proposal [I]) | Main evidence |
|---|---|---|
| Make the group goal the headline | A progress bar towards a together-target built from members' commitments | Epton 2017; Kleingeld 2011; HeiaHeia Pro precedent |
| Frame personal targets as contributions | "My 3 sessions towards our 12 this week" | Kleingeld 2011 |
| Count breadth and consistency, not volume | Sessions or active days, capped per day and week; an "everyone moved" moment | Karau & Williams 1993; Plateau 2018 |
| Make contributions identifiable within the group only | Each member's ticks visible to the group, not to the public | Harkin 2016; Collective Effort Model |
| Use weekly targets with skip budgets | e.g. 3 sessions a week with flex; rolling 4-week consistency | Sharif & Shu; Beshears 2021; Lally 2010 |
| Celebrate comebacks | A group welcome-back moment with a small symbolic bonus | Milkman 2021 |
| Use seasons and fresh starts | 6–8-week seasons inside a year-long counter; monthly resets | Dai 2014; Howe 2016; Wang 2023 |
| Make competition opt-in | Team versus team or beat-your-baseline; no default individual ranking | Zhang 2016; Chen 2020 |
| Give informational, self-referenced feedback | Summaries comparing you with your past self | Deci 1999; Gentler Streak precedent |
| Build in safety rails | No weight or calorie features; volume caps; pause states; support signposting | Moody 2025; Hahn 2024 |

## 6. Existing solutions: competitive by default, built for endurance, and pay-to-participate

Five structural limitations run across the products in §2 and §3. Each one maps onto a reason people drop out (§4).

### Individual ranking is the default

The main object in GymRats is a ranking, and its team mode is teams versus teams [V]. Apple competitions are one-to-one, Hevy and Liftoff rank lifting performance, and Nike Run Club awards medals [V/S].

The evidence suggests two problems with this default [I]:

- Individual rankings inside a group that shares a goal create "egocentric" goals, which harmed group performance in the Kleingeld meta-analysis.
- Members who are always behind get little lift from seeing those ahead (Aral & Nicolaides).

The one widely used fairness mechanic, Apple's percentage of each person's own goal, is limited to two people.

### Cooperation is locked behind payment or employers

Strava's Group Goal needs every participant to pay. HeiaHeia's team targets and YuMuuv's collective goals need an employer contract, and Stridekick's private group targets need Pro [V]. A friend group that wants "together" mechanics must either pay per person or go without.

### The metrics were designed for endurance sport

Strava measures time, distance and elevation. Garmin counts steps and distance sports, Nike Run Club counts running distance and Pacer counts steps [V/S]. Gym-goers are poorly served even though strength training is booming. Strava's strength features depend on detailed set-and-rep logging that few gym-goers do (expert opinion) [V] ([the5krunner, 21 May 2026](https://the5krunner.com/2026/05/21/strava-strength-training/)).

### Proof, sync and platform dependence are all fragile

**Proof versus convenience.** Strict verification frustrates honest users, while loose rules invite cheating (§3).

**Sync reliability.** Device sync fails often enough to fill reviews, especially with Samsung (§3).

**Platform changes break groups.** Groups that depend on one platform break when it changes:

- Fitbit removed challenges in 2023, and Google Health removed groups in 2026 [V/S].
- The Google Fit APIs end with 2026 [V] ([Fit migration guide](https://developer.android.com/health-and-fitness/health-connect/migration/fit)).
- Garmin's developer programme reportedly paused new applications [S].
- Strava's terms forbid group display of Strava data (§8).

### Pressure, privacy and language are badly handled

**Pressure.** No group-challenge app offers rest, sick or pause states; that kind of forgiving design exists only in solo apps such as Gentler Streak [V]. Habitica's shared damage leads players to dodge it rather than to exercise [S], and GymRivals sells streak insurance [V].

**Privacy.** GymRats' free tier carries an advertising identifier [V]. Only HeiaHeia offers granular privacy, inside a product aimed at employers [V].

**Language.** GymRats is not available in Finnish or Swedish [V].

**Chat.** App makers build their own chat because running a separate chat and tracker is painful; one maker built chat beside the leaderboard for exactly that reason [S] ([Product Hunt, Fitness Challenge Club](https://www.producthunt.com/p/fitness-challenge-club/fitness-challenge)). Yet in Finland the group chat already lives in WhatsApp. No product has resolved how to coexist with it [I].

## 7. Market opportunities: a localised, free-to-join cooperative niche, reached through friends and campuses

### The consumer niche is uncontested locally, but the window is time-limited

The consumer niche has no local competitor [I]:

- GymRats has no Finnish interface and four Finnish ratings.
- HeiaHeia caps free challenges at four people.
- YuMuuv sells only to companies.
- Strava charges every member.

Smart Fit's priorities are likely to be Latin American gym retention rather than Nordic localisation [I].

The window is not permanent. GymRats ships updates roughly weekly and could add a cooperative group-total mode quickly. Hevy says social features are coming [V]. Speed and local fit matter more than feature novelty [I].

### The product opportunity is a specific combination of features

The opportunity is a set of features that is evidence-backed (§5) and that no one offers free (§3) [I]:

- a together-target built from personal weekly commitments;
- sessions as the unit, scored against each person's own commitment and capped;
- forgiving weekly consistency;
- comeback moments;
- opt-in team-versus-team competition.

It also fits the strength boom. Strava's 2026 data shows strength training up 50%, Gen Z strength logging more than doubled, and about three-quarters of Gen Z respondents saying consistency matters most (company survey; a separate report of the same survey gives 72%) [V/S] ([Strava press release, 1 Dec 2026](https://press.strava.com/articles/fads-out-future-proofing-in-stravas-13th-year-in-sport-trend-report-reveals-strength-training-is-booming-as-gen-z-focuses-on-long-term-health); [BIKE magazine, 2 Dec 2026](https://www.bike-magazin.de/en/training/fitness/strava-annual-report-athletes-are-training-together-more-often/)). In the same data, athletes with streaks of five years or more averaged two rest days a week. That supports weekly consistency over daily streaks [V].

### Growth has to come from friends inviting friends

Friends drive motivation. In Strava's 2024 survey (n=6,990; company survey) [V] ([PR Newswire, 3 Jan 2024](https://prnewswire.com/news-releases/strava-releases-year-in-sport-trend-report-showing-what-makes-and-breaks-motivation-across-generations-302019644.html)):

- **over half of respondents said friends or family who exercise motivate them most**;
- 77% of Gen Z feel more connected when they see friends' activities.

In 2025, 39% of Gen Z said they exercise to meet people [S] ([Fitt Insider](https://insider.fitt.co/gen-z-drives-strength-social-workouts/)). A Nordic gym-chain survey found that 36% say exercising with others motivates them. The survey was commissioned by an interested party, and it is unclear whether the figure is Finnish or Nordic [S] ([ELIXIA/SATS, 15 Jan 2026](https://www.mynewsdesk.com/fi/sats/pressreleases/liikuntatrendit-2026-raportti-suomalaiset-haluavat-liikunnan-osaksi-tyoepaeivaeae-3426034)).

A group cannot work without invitations, so the concept has a built-in invite loop. **No fitness-specific referral data exists, so the loop must be measured, not assumed** [I].

Two other acquisition openings exist [I]:

- Android and Fitbit users displaced by Google Health's retreat and the end of the Google Fit APIs.
- Mixed-device friend groups, who were the ones that moved to Stridekick after Fitbit cut its challenges [S].

### Pricing: free to join, with one person able to pay for the group

The gap is free joining plus an organiser-paid group pass. Reference prices [V/S]:

- **Per-user apps:** GymRats €39.99 a year; Hevy €26.49.
- **Strava Family:** four people, same country, annual billing only; US$139.99, about €129.99 in Germany [S].
- **Spotify Finland:** Duo €18.49 a month and Family €21.99 a month for six people, about 1.7 times the €12.99 individual price [V] ([Spotify FI](https://www.spotify.com/fi/premium/)).
- **Duolingo Super Family:** about €122.99 a year for six people [S] ([GIGA](https://www.giga.de/artikel/duolingo-im-familien-abo-buchen-so-gehts-kosten/)).

As illustrative arithmetic, a €39.99 annual subscription bought in-app in Finland nets the developer about €27, after 25.5% VAT and the 15% small-business store commission [I] (VAT: [Vero.fi](https://vero.fi/yritykset-ja-yhteisot/verot-ja-maksut/arvonlisaverotus/arvonlisaveroprosentit/Yleinen-arvonlisaverokanta-nousee-syyskuussa/); commission: §8).

**There is no evidence on willingness to pay for friend-challenge apps, in Finland or anywhere else.** There is also a tension to resolve. RevenueCat reports a median day-35 conversion of 10.7% for hard paywalls against 2.1% for freemium (cross-category; search summary) [S] ([RevenueCat blog](https://www.revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026)). A friend-group product cannot put joining behind a paywall without breaking its invite loop. The way through is to paywall group extras, not participation [I].

### B2B2C channels for later, not for launch

Campus channels are the most natural:

- UniSport already uses HeiaHeia for campus challenges [S].
- Liikkuva opiskelu ("Students on the Move") has ministry-funded projects in Jyväskylä and Tampere running from 1 August 2026 to 31 July 2027 [V] ([OPH](https://www.oph.fi/fi/kehittaminen/liikkuva-opiskelu-aktiivisuutta-ja-opiskelukykya); [SportUni](https://sites.tuni.fi/sportuni-en/students-on-the-move/)).
- Student budgets are anchored by all-inclusive campus sport fees, such as SportUni's €91 a year [S].

**Gyms** are the second channel. Smart Fit's automatic check-in on each gym visit shows the retention value of gym tie-ins [V]. The ELIXIA/SATS group runs 273 Nordic clubs, but no third-party app partnership in Finland was found [V] ([ELIXIA](https://www.elixia.fi/elixiasta/konserni)).

**Employers** are a third route. They are better approached through workplace-wellbeing (tyhy) budgets than the €540 benefit, which a tracking app probably does not qualify for (§1) [I].

**Local sponsored challenges** are another possibility. Strava's sponsored challenges start at US$30,000 at its scale [V] ([Strava Business](https://business.strava.com/challenges)). No price evidence exists for small local deals.

### Trust as a positioning asset

**The evidence on advertising and trust.** No quantitative study isolates the effect of advertising on trust in fitness apps. Adjacent evidence links ad-tech data sharing with distrust and enforcement:

- a qualitative study of how users see commercial health apps [V] ([JMIR mHealth 2021](https://mhealth.jmir.org/2021/4/e16518));
- a German survey on privacy attitudes [V] ([JMIR Human Factors 2023](https://humanfactors.jmir.org/2023//e45503/));
- the Norwegian Consumer Council's finding that ten apps shared data with at least 135 third parties [V] ([Forbrukerrådet, Jan 2020](https://www.forbrukerradet.no/side/new-study-the-advertising-industry-is-systematically-breaking-the-law));
- US FTC penalties against GoodRx (US$1.5M) and BetterHelp (US$7.8M) for sharing health data for advertising [V] ([FTC](https://www.ftc.gov/news-events/news/press-releases/2023/07/ftc-gives-final-approval-order-banning-betterhelp-sharing-sensitive-health-data-advertising); [IAPP](https://iapp.org/news/b/ftc-proposes-1-5m-fine-for-violation-of-health-breach-notification-rule)).

**The positioning.** An ad-free, EU-hosted, minimal-health-data position is low-risk and consistent with this evidence [I]. **Whether Finnish consumers actually choose fitness apps on privacy is unknown** [A].

### Size the niche with a pilot, not a TAM figure

No credible size exists for this niche, and none is estimated here. A pilot should instead measure:

- group formation rate;
- invites per organiser and invite acceptance;
- members still active in weeks 8 and 12;
- organisers' conversion to a group pass.

## 8. Risks and uncertainties: health-data law and Strava's terms shape the build

This section is not legal advice. Items flagged **[NEEDS LEGAL REVIEW]** should go to a Finnish or EU privacy, consumer or tax lawyer before launch.

### GDPR: workout data can become special-category health data

**The test is broad.** "Data concerning health" is read broadly.

- **The regulators' criteria.** The Article 29 Working Party's 2015 criteria for lifestyle apps treat raw sensor data as health data when it can be used to draw conclusions about health status or risk. Commentators read this as a low threshold that makes explicit consent the most likely lawful basis (law-firm summaries; the annex itself was not read) [S] ([Hunton Andrews Kurth, 9 Feb 2015](https://www.hunton.com/privacy-and-cybersecurity-law-blog/article-29-working-party-clarifies-scope-health-data-processed-lifestyle-wellbeing-apps)).
- **The case law.** The CJEU has held that:
  - data which *indirectly* reveals a special category is covered (C-184/20, 1 Aug 2022) [S] ([EUR-Lex](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62020CJ0184));
  - the "manifestly made public" exception requires a deliberate choice to make data available to an unlimited audience (C-252/21 *Meta v Bundeskartellamt*, 4 July 2023) [S] ([EUR-Lex](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62021CJ0252));
  - order data for pharmacy-only medicines is health data even without a prescription (C-21/23 *Lindenapotheke*, 4 Oct 2024) [V] ([CJEU press release 159/24](https://curia.europa.eu/jcms/upload/docs/application/pdf/2024-10/cp240159en.pdf)).
- **Russmedia.** In C-492/23 *Russmedia* (2 Dec 2025), the Court reportedly held that an online marketplace is a *controller* of personal data in users' ads. It must identify sensitive data before publication and refuse it without explicit consent, and hosting exemptions do not shield it. This is known only from law-firm and Fundamental Rights Agency summaries, and **whether it reaches private-group content is unknown** [S] ([Bird & Bird](https://cm.twobirds.com/en/insights/2025/cjeus-russmedia-decision-how-online-marketplace-platforms-could-be-held-liable-under-the-gdpr); [FRA](https://fra.europa.eu/en/caselaw-reference/cjeu-case-c-49223)).

**Which fields are risky [I] [NEEDS LEGAL REVIEW].**

- **Probably not Art. 9 on their own:** activity type, duration and check-in counts.
- **Likely Art. 9:** heart rate, weight, sleep and menstrual data, injury or illness notes, body or "progress" photos, and imports from HealthKit or Health Connect. These need explicit, granular, withdrawable consent.
- **Posting to an invite-only group does not count as making data public** under C-252/21.

**A design tension the evidence creates [I].** The behavioural case for "Sick" and "Injured" pause states (§5) collides with health-data law, because a visible "Sick" status reveals health. A neutral "Paused" label shown to the group, with any reason kept private or behind explicit consent, resolves most of the tension.

### Finnish rules on age, impact assessments, SDK consent and transfers

**Age of consent.** Finland set the age of digital consent at **13** (Data Protection Act 1050/2018, s. 5) [S] ([Finlex](https://www.finlex.fi/fi/laki/ajantasa/2018/20181050); [LSKL brief](https://www.lskl.fi/wp-content/uploads/tietosuoja-asetuksen-vaikutukset-lapsiin.pdf)).

**Impact assessment.** The Data Protection Ombudsman's 2018 list requires a data protection impact assessment (DPIA) when location data is combined with other criteria, such as large scale, vulnerable data subjects or systematic monitoring [V] ([Finnish DPIA list](https://edpb.europa.eu/sites/default/files/decisions/fi_sa_dpia_list.pdf)). With health-type data in the mix, a DPIA should be treated as required [I].

**Analytics and SDK consent.** Under s. 205 of the Act on Electronic Communications Services, analytics, crash-reporting and attribution SDKs need **prior consent**. Traficom's guidance explicitly covers mobile apps, and the regulator has held that legitimate interest is never a valid basis [V/S] ([Traficom guidance](https://traficom.fi/en/regulations/guidance-use-web-cookies-service-providers); [NCSC-FI Sanoma decision](https://www.kyberturvallisuuskeskus.fi/sites/default/files/media/regulation/Sanoma%20Media%20Finland%20Oy.pdf)).

**EU–US transfers.** The EU–US Data Privacy Framework remains in force after the General Court upheld it on 3 September 2025. An appeal (C-703/25 P) is pending [V] ([WilmerHale, 1 Dec 2025](https://www.wilmerhale.com/en/insights/blogs/wilmerhale-privacy-and-cybersecurity-law/20251201-european-court-of-justice-to-review-challenge-to-eu-us-data-privacy-framework)). EU-region hosting plus standard contractual clauses as a fallback limits the exposure [I].

### Minors: the KIDS Act proposal points to a 16+ launch

**The KIDS Act proposal.** The Commission's KIDS Act proposal of 17 September 2026 would [V] ([Commission IP/26/1890](https://ec.europa.eu/commission/presscorner/api/files/document/print/en/ip_26_1890/IP_26_1890_EN.pdf)):

- set **15** as the EU minimum age for a person's own social-media account;
- give 13–14-year-olds guardian-managed "mini accounts";
- impose safety-by-design duties for under-18s, banning addictive features, "reward tricks" and night-time push notifications;
- require private-by-default profiles for minors.

It is not yet law. Its definition of a "social media service" may arguably cover a friend-group feed with comments [I] [NEEDS LEGAL REVIEW].

**Parliament.** The European Parliament's non-binding resolution of November 2025 called for a minimum age of 16 [V] ([EP press release](https://www.europarl.europa.eu/news/fi/press-room/20251120IPR31496/parlamentti-sosiaalisen-median-kayton-alaikarajaksi-16-vuotta)).

**Finland.** The national under-15 plans are unclear. A June 2026 interim report deferred proposals to the autumn [V] ([Valtioneuvosto](https://valtioneuvosto.fi/-/1271139/tyoryhman-valiraportti-lasten-ja-nuorten-suojelusta-sosiaalisen-median-haitoilta)), and one outlet reports that the plan was dropped [S] ([Daily Northern](https://www.dailynorthern.com/30151/finland-drops-proposed-social-media-ban-for-under-15s/)).

**Recommendation [I] [NEEDS LEGAL REVIEW].**

- Minimum age 16, with Apple's 16+ rating [V] ([Apple Developer](https://developer.apple.com/news/?id=ks775ehf)).
- Friends-only profiles by default.
- No teen mode until the KIDS Act text settles.

### DSA, consumer law, accessibility and the AI Act

**Digital Services Act.**

- **Obligations for every host.** Any app that stores user content is a hosting service. It needs notice-and-action reporting (Art. 16), reasons for removals (Art. 17), points of contact and clear terms [V/I] ([Traficom: hosting services](https://traficom.fi/en/data-economy-and-data-intermediation/hosting-services)).
- **Invite-only groups.** Groups where a human decides admission are probably not "dissemination to the public" (Recital 14), so a friends-only design may avoid online-platform status [I]. Open invite links without approval are a grey zone [I].
- **Small-company exemption.** Micro and small enterprises are exempt from the online-platform section in any case, apart from Art. 24(3) (Art. 19) [S] ([Prighter, Art. 19](https://prighter.com/resources/laws/dsa/articles/article-19)).
- **Supervisor.** Traficom is Finland's Digital Services Coordinator [V].

**Consumer law.**

- **Withdrawal button.** From **19 June 2026**, online traders in Finland must offer an easy-to-find withdrawal function, including inside apps [S] ([Taloustaito](https://www.taloustaito.fi/Rahat/2026/hutiostos-verkkokaupassa-selkea-peruutustoiminto-tulee-kayttoon-kesakuussa/)).
- **Cancellation.** The Consumer Ombudsman requires cancellation to be as easy as sign-up [V] ([KKV on Ruutu+](https://kkv.fi/en/current/press-releases/the-consumer-ombudsman-intervened-in-the-difficulty-of-terminating-the-ruutu-streaming-service)).
- **In-app purchases.** Who counts as the "trader" when subscriptions are bought through Apple or Google is unclear [NEEDS LEGAL REVIEW].
- **Lowest-price rule.** Finland applies the 30-day lowest-price rule to goods, not services [V] ([KKV](https://kkv.fi/en/consumer-affairs/marketing-sales-and-indicating-prices/discounts)).
- **Digital Fairness Act.** The Commission proposed the Act on 11 November 2026. It targets subscription traps, dark patterns and addictive design, and is not expected to apply before about 2028 [V/S] ([European Commission](https://commission.europa.eu/law/law-topic/consumer-protection-law/digital-fairness-act_en)). Its named targets include streak-loss guilt prompts linked to payment [I].

**Accessibility.** The European Accessibility Act applies in Finland from 28 June 2025, but micro-enterprises (fewer than 10 staff and €2M or less in turnover or balance sheet) are exempt [V] ([Saavutettavuusvaatimukset.fi](https://saavutettavuusvaatimukset.fi/en/requirements-act-provision-digital-services/obligation-notify-deficiencies-and-grounds-derogation)). Building to WCAG from the start is still cheaper than retrofitting [I].

**AI Act.** If an AI "coach" is ever added, Art. 50 chatbot-disclosure duties have applied since 2 August 2026 [S] ([Goodwin, Aug 2026](https://www.goodwinlaw.com/en/insights/publications/2026/08/alerts-technology-dpc-eu-ai-act-transparency-obligations-now-in-force)).

### App-store rules, fees and fitness-data APIs

**Apple's rules** [V] ([App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)):

- user-generated content needs filtering, reporting, blocking and published contact details (1.2);
- accounts must be deletable in the app (5.1.1(v));
- health data may not be used for advertising, and personal health information may not be stored in iCloud (5.1.3);
- subscription terms must be disclosed clearly (3.1.2);
- apps handling sensitive data must be published by a legal entity (5.1.1(ix));
- if social login is used, a privacy-preserving login option is required (4.8).

**Google's rules** [V] ([Play account deletion](https://support.google.com/googleplay/android-developer/answer/13327111); [Play health apps](https://support.google.com/googleplay/android-developer/answer/16679511)):

- account deletion both in the app and through a web link;
- a Health apps declaration;
- Health Connect data is treated as sensitive.

**Store fees.**

- **Apple** (new EU terms from 1 October 2026): in-app purchases cost 26%, or **15% for Small Business Program members and for subscriptions after their first year**. Link-outs to web purchases cost 15%, or 10% for programme members [V] ([Apple Newsroom, Aug 2026](https://www.apple.com/newsroom/2026/08/apple-announces-changes-for-apps-in-the-european-union/)).
- **Google** (EEA, from 30 June 2026): subscriptions cost **a 10% service fee plus a 5% billing fee** [V] ([Play Console Help](https://support.google.com/googleplay/android-developer/answer/112622)).

**Strava's API Agreement** (effective 1 June 2026) [V] ([Strava API Agreement](https://www.strava.com/legal/api)):

- data from a specific user may be shown **only to that same user**, so imported Strava workouts cannot feed a group view, feed or leaderboard;
- apps may not compete with or replicate Strava;
- AI use of Strava data is banned;
- undisclosed volume limits apply.

Secondary sources report that a paid developer tier and a ban on intermediary platforms were added in June 2026 [S] ([TechRepublic](https://www.techrepublic.com/article/news-strava-api-scraping-crackdown/)). Whether a check-in that a user manually confirms from their own Strava import counts as "Strava data" is unclear [NEEDS LEGAL REVIEW].

**Other APIs.**

- **Garmin's** developer programme reportedly paused new applications in 2026; this is unconfirmed officially [S] ([Terra](https://tryterra.co/blog/garmin-connect-developer-program-pause)).
- **Polar AccessLink** is open self-serve [V] ([Polar](https://www.polar.com/accesslink-api/)), and **Suunto** grants access by application [V] ([Suunto API Zone](https://apizone.suunto.com/)).
- **HealthKit and Health Connect** are the practical routes. Health Connect returns only 30 days of history by default [V] ([Health Connect docs](https://developer.android.com/guide/health-and-fitness/health-connect/develop/read-data)).

### Technical and operating constraints

**EU hosting is straightforward.**

- On Supabase's Stockholm and Frankfurt regions, the database, authentication, storage and backups stay in-region [V] ([Supabase data residency](https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq)).
- Firestore offers a single region in Finland (europe-north1) [V] ([Firestore locations](https://docs.cloud.google.com/firestore/docs/locations)).
- UpCloud and Hetzner offer Helsinki locations [V].
- With US-parented providers, a transfer impact assessment is still advisable [I].

**Watch the push provider.** Expo's push service reportedly runs on US servers, according to an undated forum post [S], while OneSignal's primary data centres are in the EU [V] ([OneSignal](https://documentation.onesignal.com/docs/gdpr-compliance)). Push payloads and analytics events should carry no health data [I].

**Scoring must run on the server.** Supabase service-role keys and database views bypass row-level security [V] ([Supabase RLS guide](https://supabase.com/docs/guides/database/postgres/row-level-security)).

**Infrastructure is cheap.** Running costs at 1,000–10,000 monthly users are estimated at **tens of euros or dollars a month** from list prices. Tooling and engineering time dominate the budget [I].

### Market, competitive and behavioural risks

| Risk | Likelihood / impact [I] | Evidence | Mitigation |
|---|---|---|---|
| GymRats adds a free cooperative group-total mode | Medium likelihood, high impact | Weekly releases; well-resourced owner; reviewers asked for progress bars [V] | Speed; Finnish localisation and campus channels; forgiving design; EU hosting |
| Hevy or Strava add group goals for gym-goers | Medium / medium | Hevy promises social features; Strava already has Group Goal [V] | Free participation; session-based fairness |
| Low willingness to pay | High / high | No evidence on willingness to pay; student price sensitivity; cost is a barrier for 12% of EU respondents [S] | Free core; organiser-paid group pass; test prices in the pilot |
| A small home market | High / medium | Finland's 5.6M population; Western Europe converts below North America [V] | Design for EU languages from day one |
| The cooperative mode underperforms | Medium / high | Collaboration was the weakest arm in two RCTs [V] | Identifiable contributions; opt-in team-versus-team; A/B tests |
| Pressure or shame inside friend groups | Medium / high | Habitica avoidance behaviour [S]; relationship strain never measured | Private pause; no call-out tools; autonomy-supportive copy |
| Harm to vulnerable users | Low frequency / high severity | Cross-sectional links to eating disorders [V] | No weight or calorie features; caps; support signposting |
| Groups going dormant | Unknown / high | No data on "dead groups" for any app [gap] | Seasons; comebacks; monitor activity in weeks 1–12 |
| Novelty decay | High / medium | Pokémon GO; STEP UP; megastudy [V] | Seasons with fresh starts rather than escalating rewards |
| Sync failures and logging friction | Medium / medium | Samsung complaints; Health Connect's 30-day history [V] | HealthKit/Health Connect first; one-tap manual check-in |
| January seasonality | High / low to medium | Quitter's Day [S] | Plan launch and re-engagement around January and month 12 |
| Regulatory change (KIDS Act, Digital Fairness Act, Russmedia scope) | Medium / medium | Proposals pending [V] | 16+, private by default, no dark patterns, minimal Art. 9 data |
| Weak evidence base | Certain / medium | No primary research; trials mainly from the US; vendor data | Primary research before building beyond the MVP |

### Key unknowns

- Why friend-group challenges specifically die.
- Whether Finnish groups would move any activity out of WhatsApp.
- Willingness to pay, and whether one person will pay for the whole group.
- How large groups should be.
- How GymRats aggregates team scores, and whether its 2026 Stats tab shows group totals.
- Whether a "paused" status counts as health data.
- Who is the trader for in-app subscriptions.
- Whether any app could qualify for the exercise benefit.
- Whether privacy influences app choice in Finland.

## 9. Differentiation hypotheses: nine bets to test before building at scale

Each hypothesis below is a testable bet [A], not a finding. They should be tested in a pilot with real Finnish friend groups, either a concierge pilot run by hand or a lightweight prototype. Success thresholds should be agreed before the pilot starts, so results cannot be read selectively.

| # | Hypothesis [A] | Evidence for | Evidence against or caution | How to test |
|---|---|---|---|---|
| H1 | A together-target built from each member's weekly commitment ("my part of our goal") keeps the least active member engaged better than a plain counter or a leaderboard | Group goals d = 0.34 and larger (Epton); groupcentric goals +1.20 (Kleingeld); identifiable contributions reduce loafing; BE FIT family collaboration | Collaboration was the weakest arm in STEP UP and the diabetes trial; support-only chat failed (Zhang) | Group-level A/B test: together-target against leaderboard-only. Measure the share of members active in weeks 8 and 12, and the activity of each group's least active member |
| H2 | Counting sessions against each person's own commitment, with caps, feels fairer to mixed-activity groups and cuts quitting among members at the bottom | Apple's %-of-own-goal precedent; HeiaHeia and Strava fairness complaints; the Aral asymmetry; volume-related harm | GymRats' "days active" already counts sessions, so this may not differentiate on its own | Survey members on perceived fairness; compare drop-out by rank position |
| H3 | Forgiving consistency (weekly targets with flex days, a private pause, repairable records) beats daily streaks on bounce-back after a miss | Sharif & Shu; Silverman & Barasch; Lally; Beshears; Gentler Streak | Some GymRats users ask for streaks; streaks drive short-term engagement | Measure the share of members who check in within 7 days of a missed week, for flex-week groups against streak groups |
| H4 | A comeback-first design (a group welcome-back, a small symbolic bonus, a monthly fresh start) recovers lapsed members | Milkman megastudy; Dai fresh-start effect | Four-week horizon; members were already gym-goers; possible gaming of lapse-and-return cycles | Measure 14-day return rate after a lapse, with and without welcome-back moments |
| H5 | Opt-in light competition (team versus team, or beat-your-baseline) added to a cooperative core raises engagement for competitive members without discouraging the rest | Zhang: team-versus-team was best; STEP UP; Chen's personality types; Wang's breaks from competition | Large differences by personality; never tested in friend groups | Measure opt-in rate, and engagement by self-reported competitiveness |
| H6 | Auto-verification (HealthKit or Health Connect, with optional photos chosen by the group) reduces both logging drop-off and honesty disputes compared with compulsory photos | "Time to enter data" as a reason to quit; GymRats complaints; noisy self-report; failed honesty nudges | Device workouts capture gym sessions poorly; some users value photo proof | Measure check-in completion time, disputes and member retention by verification setting |
| H7 | Free joining with an organiser-paid group pass converts friend groups better than per-user Pro | Backlash against Strava and Stridekick paywalls; Strava Family; Daily Pact group plan | No evidence on willingness to pay; GymRats' per-user Pro works; hard paywalls convert better across categories | Fake-door or live price test of a group pass against per-user pricing |
| H8 | Working alongside WhatsApp (recap cards and progress shared into the existing chat) raises invites and retention in Finland more than an in-app chat would | WhatsApp is the daily channel; Zhang's support-chat result; students report problematic social-media use | GymRats and others built chat because users want everything in one place | A/B test share-to-WhatsApp against in-app chat; measure invites per group and weekly active members |
| H9 | Finnish language, EU hosting, no ads and minimal health data are a meaningful reason to choose the app in Finland | GymRats' advertising identifier and lack of Finnish; ad-tech distrust literature; HeiaHeia's privacy features | No evidence that Finns choose fitness apps on privacy; GymRats' 4 Finnish ratings may signal low demand rather than a gap | Interview and survey questions on choice drivers; landing-page message tests |

### Proposed positioning against the closest alternatives

This is a hypothesis, not a description of an existing product [A].

| Dimension | Proposed concept [A] | GymRats (free) | Strava | HeiaHeia (free) |
|---|---|---|---|---|
| Group shape | Private, small (about 3–8), invite with approval | Private, unlimited; 2 active groups | Up to 199 invitees who follow the creator | 1–4 people |
| Core goal | Together-target built from personal weekly commitments | Individual ranking by check-ins or points | Group Goal by time, distance or elevation | Competitive challenge |
| Unit counted | Sessions against own commitment, capped | Days active, check-ins or points | Time, distance or elevation | Hours, distance, steps |
| Missed weeks | Flex days, private pause, welcome-back | Rankings reset | Not documented | Not documented |
| Competition | Opt-in team-versus-team or beat-your-baseline | Default | Optional formats | Default |
| Proof | Auto-sync first; photo optional per group | Photo or sync; strict modes | Device sync | Manual or device |
| Who pays | Free to join; organiser group pass | Per-user Pro €39.99/yr | Every member €69.99/yr | Free (Pro for employers) |
| Language, hosting, ads | Finnish/English, EU-hosted, no ads | No Finnish; ads | Finnish App Store listing; EU pricing | Finnish; Habito Health |

## 10. Recommended target audience: active 18–35-year-olds in small WhatsApp friend groups in Finland

**The primary segment [I]:** Finnish adults aged roughly 18–35, as a beachhead, who:

- already exercise at least weekly in mixed ways, typically gym or strength training plus running, classes or sport;
- belong to an existing friend group of about three to eight people;
- already coordinate exercise in WhatsApp.

University students and early-career workers are the natural first wave. The founders' own WhatsApp group appears to fit this profile, but that is an assumption to confirm [A].

**Why this segment.**

- **Most active age group.** In the EU, nearly three-quarters of 15–24-year-olds exercise at least several times a week [S] ([Euronews](https://www.euronews.com/2026/09/23/europeans-are-exercising-more-but-who-gets-to-take-part)).
- **Finnish students.** 55% of Finnish higher-education students meet activity recommendations [V] ([YTHS](https://www.yths.fi/en/news/2024/new-information-on-students-lifestyles-an-increasing-number-of-higher-education-students-get-enough-exercise-but-spend-too-much-time-online/)).
- **Social motives.** Gen Z exercises for social reasons and is driving strength logging [V/S] (§7).
- **WhatsApp.** It is Finland's daily coordination channel [V] ([DNA 2025](https://corporate.dna.fi/documents/d/dna-oyj/dna-digitaalinen-elama-2025_pdf)).
- **The real problem is consistency.** Because this group already moves, the job is staying consistent over months, which is where the evidence on comebacks and forgiving goals is strongest [I].
- **Price sensitivity.** Students are price-sensitive, and cost is a barrier for 12% of EU respondents [S]. That favours a free core with one-payer group passes [I].
- **Channels.** Campus sport services and Liikkuva opiskelu projects give low-cost routes in (§7).

**Why groups of three to eight [I].** This range is an inference that fits the evidence without being proven by it:

- The trials that worked used triads (STEP UP), six-person networks (Zhang) or families (BE FIT).
- The Köhler gains were strongest in pairs or triads where each person's contribution was indispensable.
- Social loafing grows as contributions become pooled and anonymous.
- Comparable products cap small groups: Oura Circles at up to 20, and HeiaHeia suggests inviting one to seven teammates [S/V].

Above about eight people, individual contributions become harder to see. The product should support larger groups through teams rather than one flat pool [I].

**Who not to target first.**

- **Under-16s:** legal risk (§8).
- **People whose main goal is weight loss:** the strongest harm signal (§5), and Art. 9 data.
- **Performance endurance athletes:** Strava already serves them.
- **Corporate HR buyers:** HeiaHeia and YuMuuv are entrenched, and selling to them is a different business.

**Secondary segments [I].**

- **The "less active and less social" personality type.** In Chen et al., every format raised and sustained this group's activity, which makes it valuable. These people are best reached as members of mixed groups, provided the scoring does not expose them.
- **Gym members, through chain partnerships.**
- **Small workplace teams,** once the consumer product works.

**Language.** Finnish and English at launch, so that international students and mixed groups are included. Swedish later [I].

**What must be validated [A].**

1. Interviews with about 15–20 existing WhatsApp exercise groups, both active and lapsed, on why their challenges faded.
2. An eight-week concierge pilot with 10–20 groups, testing H1, H3, H4 and H7.
3. A price test of the group pass.

## Verdict: adjust and narrow the concept rather than replace it

**The recommendation is to adjust and narrow, not to retain the concept unchanged and not to change it substantially.**

**What to keep.** The core insight should stay: small private friend groups, a shared counter as the emotional centre, check-ins, and accountability among people who know each other. This is supported by:

- meta-analytic evidence that group goals, public commitment and shared self-monitoring work;
- survey evidence that friends are the main motivator;
- a market gap, since no free, Finnish-language, EU-hosted product offers a cooperative together-target.

**What to change.** The literal mechanics should not be kept. "A WhatsApp group plus a yearly counter plus a leaderboard" is weak on two counts:

- It is already commoditised: GymRats does it free.
- It is weakly supported by the evidence. A yearly group sum invites January over-optimism and lets one member carry the others. Support-only chat and pure collaboration underperformed in trials. Broken streaks and permanent last places are exactly where people quit.

**Why not a bigger pivot.** Nothing in the evidence argues for one. The corporate-wellness alternative is occupied by HeiaHeia and YuMuuv, and a generic habit app would lose the fitness-specific fairness advantage.

**What would change this verdict.**

- **Pivot to a different delivery route** if a pilot finds that cooperative groups do not keep members active better than leaderboard-only groups, or that groups will not move any activity out of WhatsApp. The options would be a lightweight WhatsApp companion that posts recaps and counters, or a campus B2B2C route through sport services.
- **Re-check the willingness-to-pay assumption** if organisers will not pay for a group pass at a price near €30–40 a year. That figure is anchored on GymRats' and Hevy's per-user prices [A].
- **Narrow the differentiation further** if GymRats ships a free, Finnish-localised cooperative mode before launch. The remaining differentiation would then be the EU, privacy and forgiving-design positioning, and the case would need re-testing.

| Retain | Adjust | Narrow | Drop or defer |
|---|---|---|---|
| Small private friend groups | From a counter plus leaderboard to a together-target built from personal weekly commitments | Finland first; Finnish and English | Money stakes and deposit contracts |
| The shared counter as the emotional centre | From daily streaks to weekly flex targets, private pause and welcome-back moments | Active 18–35-year-olds; groups of about 3–8 | Public communities and global leaderboards |
| Check-ins and mutual accountability | From default ranking to opt-in team-versus-team or beat-your-baseline competition | Consumer-first; campuses as the first partner channel | Feeds built on Strava data; direct Garmin integration |
| "Any activity counts" | From volume metrics to sessions against own commitment, capped | Minimum age 16; friends-only by default | Calorie and weight features; compulsory photo proof |
| Friends inviting friends as the growth engine | From per-user paywalls to free joining with an organiser group pass | A year-long counter divided into 6–8-week seasons | AI coach, employer dashboards and a full chat replacing WhatsApp, until validated |

## Sources by topic

**All web sources were accessed on 14 December 2026.** Publication dates are given where the source states one; "n.d." means undated.

**How to read the credibility tags.**

- **[V] / [S]** mean the same as in the body: read in the primary source, or secondary/unverified.
- **Vendor or company** sources speak for themselves and are not independently checked.
- **Competitor** sources are rivals' marketing pages.
- **Peer-reviewed** entries name the study design. Their bibliographic details and key results were checked against PubMed, Crossref or the publisher's abstract unless marked "not verified".

### A. Direct competitors: group-challenge apps

**GymRats: official sources (vendor) [V]**

- **App Store US listing, reviews and version history.** Vendor listing, updated to December 2026. https://apps.apple.com/us/app/gymrats-fitness-challenge/id1453444814
- **App Store FI listing.** Vendor listing. https://apps.apple.com/fi/app/gymrats-fitness-challenge/id1453444814?l=en
- **Pricing page.** Vendor page. https://gymrats.app/pricing
- **About page.** Vendor claims; the figures look stale. https://gymrats.app/about
- **Help centre articles.** Vendor help centre, n.d.
  - Scoring modes: https://help.gymrats.app/en/articles/10542294-scoring-modes
  - Group types: https://intercom.help/gymratsapp/en/articles/10542102-group-types-challenges-clubs
  - Check-in verification settings: https://help.gymrats.app/en/articles/13433299-check-in-verification-settings
  - How to create teams: https://help.gymrats.app/en/articles/12260621-how-to-create-teams
  - Rat Pack: https://help.gymrats.app/en/articles/17006067-rat-pack-what-it-is-and-why-you-might-not-see-it

**GymRats: third-party data and ownership**

- **Chrome-Stats, GymRats Google Play data.** Third-party tracker, updated 7 Dec 2026 [V]. https://chrome-stats.com/d/com.hasz.gymrats.app
- **JustUseApp, GymRats reviews.** Review aggregator; mostly undated [S]. https://justuseapp.com/en/app/1453444814/gymrats-fitness-challenge/reviews
- **Nosso Meio, "Smart Fit compra GymRats".** 17 Aug 2026; Brazilian trade press [V]. https://nossomeio.com.br/smart-fit-compra-gymrats-por-11-milhoes/
- **Dealroom deal headline.** Search excerpt only [S]. https://app.dealroom.co/news/feed/smart-fit-acquires-gymrats-owner-avocado-apps-for-2m
- **Mundo do Marketing, on Smart Fit releasing GymRats Pro.** 21 Oct 2026; trade press [V]. https://mundodomarketing.com.br/smart-fit-libera-acesso-ao-gymrats-pro-para-ampliar-experiencia-digital-dos-alunos

**FitRats and name-alikes**

- **Patch.com, FitRats.com wellness website.** About 2014; local news; the only "FitRats" match found [V]. https://patch.com/illinois/highlandpark/new-website-provides-comprehensive-resource-improving-wellness
- **GymRivals, App Store.** Vendor listing; one rating [V]. https://apps.apple.com/app/id6762173276

**HeiaHeia (Habito Health)**

- **Vendor sources [V]:**
  - Website: https://www.heiaheia.com/
  - Pricing (page dated 11 Dec 2026): https://www.heiaheia.com/pricing
  - Create your own challenge: https://support.heiaheia.com/create-your-own-challenge
  - New challenge concepts (27 Oct 2022): https://support.heiaheia.com/new-challenge-concepts
  - Who can see my data: https://support.heiaheia.com/who-can-see-my-data
  - End-user articles: https://support.heiaheia.com/for-end-users?hsLang=en
- **Chrome-Stats, HeiaHeia Play data and reviews.** Third-party tracker [V]. https://chrome-stats.com/d/com.heiaheia
- **AppGoblin, HeiaHeia trends.** Third-party tracker; search excerpt [S]. https://appgoblin.info/apps/com.heiaheia/trends
- **Aalto University, UniSport Mount Everest challenge.** 2026; university news; search excerpt [S]. https://www.aalto.fi/fi/uutiset/keraa-pisteita-liikunnasta-osallistu-unisportin-mount-everest-haasteeseen

**YuMuuv (YuMuuv OÜ, Estonia)**

- **Vendor sources [V]:**
  - About: https://yumuuv.com/about
  - List of all challenges: https://yumuuv.com/blog/list-of-all-yumuuv-challenges
  - Pricing: https://yumuuv.com/pricing
- **YuMuuv vs GymRats comparison.** Facts checked 23 Oct 2026; competitor marketing. Its claims about GymRats are unverified. https://yumuuv.com/gymrats-alternative
- **G2, YuMuuv reviews.** Review platform; search excerpt [S]. https://www.g2.com/products/yumuuv/reviews

**Other challenge, step and habit apps**

- **Stridekick, App Store US.** Vendor listing and reviews [V]. https://apps.apple.com/us/app/stridekick-activity-challenges/id1484402218
- **Pacer blog, "Stridekick alternative".** Competitor claim; search excerpt [S]. https://www.mypacer.com/blog/stridekick-alternative
- **Pacer, App Store listings.** Vendor listings [V].
  - US: https://apps.apple.com/us/app/pacer-pedometer-step-tracker/id600446812
  - FI: https://apps.apple.com/fi/app/pacer-pedometer-step-tracker/id600446812
- **PiunikaWeb, "Stridekick emerging as top alternative".** 28 Mar 2023; tech news reporting Reddit [S]. https://piunikaweb.com/2023/03/28/stridekick-emerging-as-top-alternative-after-fitbit-removes-open-groups/
- **WayBetter support, StepBet and DietBet sale.** n.d.; vendor support; search excerpt [S]. https://support.waybetter.app/hc/en-us/articles/19582162879251-Were-the-StepBet-DietBet-apps-sold-and-what-does-that-mean-for-my-account
- **Daily Pact.** Vendor site; claims unverified [V]. https://daily-pact.com/
- **Habit Huddle, group fitness challenge apps.** 13 Sep 2026; vendor blog [S]. https://habithuddle.com/blog/group-fitness-challenge-app
- **Product Hunt, ChallengeUp.** 2026; founder story and marketing; anecdotal [V]. https://www.producthunt.com/products/challengeup-the-linkedin-for-doers
- **Product Hunt, Fitness Challenge Club.** Maker statement; search summary [S]. https://www.producthunt.com/p/fitness-challenge-club/fitness-challenge
- **thekontest.com, fitness challenge ideas.** Vendor blog; low quality [S]. https://thekontest.com/blog/fitness-challenge-ideas

### B. Major platforms and design precedents

**Strava**

- **Official and company sources [V]:**
  - Support, Group Challenges (30 Sep 2026): https://support.strava.com/en-us/articles/15401736-group-challenges
  - Pricing, Finland (official EU pricing page): https://www.strava.com/pricing?tpccc=fi
  - Year in Sport 2026 press release (1 Dec 2026; company data and survey; no sampling method published): https://press.strava.com/articles/fads-out-future-proofing-in-stravas-13th-year-in-sport-trend-report-reveals-strength-training-is-booming-as-gen-z-focuses-on-long-term-health
  - Strava Business, Sponsored Challenges (vendor page): https://business.strava.com/challenges
- **Official sources seen only through search [S]:**
  - Support, Clubs: https://support.strava.com/en-us/articles/15402172-clubs-on-strava
  - Support, Family Plan (search snippet): https://support.strava.com/hc/en-us/articles/26013043116173-Strava-s-Family-Plan
- **Press and expert coverage:**
  - Cycling Weekly, Strava Family Plan; trade press [S]: https://cyclingweekly.com/news/strava-rolls-out-shared-subscription-plan-which-can-be-shared-among-any-4-friends-family-members-or-teammates
  - BIKE magazine, Strava annual report (2 Dec 2026; trade press) [V]: https://www.bike-magazin.de/en/training/fitness/strava-annual-report-athletes-are-training-together-more-often/
  - the5krunner, Strava strength training (21 May 2026; expert blog) [V]: https://the5krunner.com/2026/05/21/strava-strength-training/
  - TechCrunch, Strava acquisitions (22 May 2025; tech press) [S]: https://techcrunch.com/2025/05/22/strava-is-buying-up-athletic-training-apps-first-runna-and-now-the-breakaway
  - Fortune, #StravaLeaks (29 Oct 2024; news) [S]: https://fortune.com/2024/10/29/biden-trump-harris-confidential-movements-fitness-app-strava-le-monde/

**Gym loggers**

- **Hevy (vendor) [V]:**
  - Social features: https://www.hevyapp.com/features/social-features/
  - Community update (July 2026): https://www.hevyapp.com/community-updates/july-26/
  - App Store FI: https://apps.apple.com/fi/app/hevy-workout-tracker-gym-log/id1458862350?l=en-GB
- **Liftoff, App Store FI.** Vendor listing [V]. https://apps.apple.com/fi/app/liftoff-ranked-gym-workouts/id6448081563?l=en-GB
- **sensai.fit, Liftoff review.** Third-party review; search summary [S]. https://www.sensai.fit/blog/liftoff-review

**Apple**

- **Apple Support, sharing activity and competitions.** Official; search summary; the current watchOS state is not verified [S]. https://support.apple.com/guide/watch/apd68a69f5c7
- **Apple Newsroom, Fitness+ SharePlay.** 25 Oct 2021; official [V]. https://www.apple.com/newsroom/2021/10/fitness-plus-introduces-workouts-and-meditations-with-shareplay/
- **apple.com/fi, Apple Fitness+.** Official; the page's prices are internally inconsistent [V]. https://www.apple.com/fi/apple-fitness-plus/
- **9to5Mac, Fitness+ expands to 28 markets.** 8 Dec 2025; tech press [S]. https://9to5mac.com/2025/12/08/apple-announces-fitness-expansion-to-28-markets-with-help-from-ai/

**Google**

- **9to5Google, Fitbit challenges removed.** 27 Mar 2023; tech press [S]. https://9to5google.com/2023/03/27/fitbit-challenges-groups-removed/
- **PiunikaWeb, Google Health app removes Fitbit features.** 25 May 2026; tech news citing Google's support page [V]. https://piunikaweb.com/2026/05/25/google-health-app-removes-fitbit-features-badges-sleep-profile/
- **TechRepublic, Google Health app.** Tech press; search summary [S]. https://www.techrepublic.com/article/news-google-health-fitbit-app-ai-coach-widget/

**Garmin and Nike**

- **Garmin blog, creating Connect challenges.** Official; search summary [S]. https://www.garmin.com/en-US/blog/fitness/creating-connect-challenges/
- **digitec, Garmin subscription model.** Retail press; search summary [S]. https://www.digitec.ch/en/page/garmin-now-also-relies-on-a-subscription-model-37371
- **Nike Help, NRC challenges (Finnish page).** Official; search summary [S]. https://www.nike.com/fi/help/a/nrc-challenges

**Nordic incumbents**

- **Oura Support, Circles.** Official; search summary [S]. https://support.ouraring.com/hc/en-us/articles/15958088640147
- **CNBC, Oura Circles launch.** 8 Jun 2023; news [S]. https://www.cnbc.com/2023/06/08/oura-launches-new-social-sleep-features-for-health-tracker-market.html
- **Polar blog, guide to Polar Flow.** Older vendor material [S]. https://www.polar.com/blog/essential-guide-to-polar-flow/
- **Suunto, "Share your passion".** 2021 vendor article [S]. https://www.suunto.com/en-za/sports/News-Articles-container-page/share-your-passion-with-suunto-app

**Design precedents**

- **Gentler Streak, App Store FI.** Vendor listing [V]. https://apps.apple.com/fi/app/gentler-streak-fitness-tracker/id1576857102?l=en-GB
- **Apple Developer, "Behind the Design: Gentler Streak".** 11 Jul 2024; official [V]. https://developer.apple.com/news/?id=3m0ht22s
- **Habitica Wiki [S]:**
  - FAQ (community wiki): https://habitica.fandom.com/wiki/FAQ
  - Tavern and Guild Shutdown FAQ: https://habitica.fandom.com/wiki/Tavern_and_Guild_Shutdown_FAQ
- **Slate, Finch review.** Sep 2026; journalism [S]. https://slate.com/technology/2026/09/finch-app-self-care-wellness-review.html
- **Internet Matters, Finch.** Child-safety charity [S]. https://www.internetmatters.org/advice/apps-and-platforms/wellbeing/finch/
- **Pikmin Bloom news, Party Walk.** June 2024; official [S]. https://pikminbloom.com/en/news/june24-partywalk/
- **Duolingo blog, Friends Quests.** Official; search excerpt [S]. https://blog.duolingo.com/friends-quests/

### C. Behavioural science (peer-reviewed unless stated)

**Motivation, goals and commitment**

- **Teixeira, P. J. et al. (2012).** *Int J Behav Nutr Phys Act* 9:78. Systematic review of 66 studies. https://doi.org/10.1186/1479-5868-9-78
- **Ntoumanis, N. et al. (2021).** *Health Psychol Rev* 15(2). Meta-analysis of 73 SDT interventions; pooled values not verified. https://doi.org/10.1080/17437199.2020.1718529
- **Deci, E. L., Koestner, R. & Ryan, R. M. (1999).** *Psychol Bull* 125(6). Meta-analysis of 128 laboratory experiments. https://doi.org/10.1037/0033-2909.125.6.627
- **Charness, G. & Gneezy, U. (2009).** *Econometrica* 77(3). Field experiments; effect sizes not verified (paywalled). https://doi.org/10.3982/ECTA7416
- **Acland, D. & Levy, M. R. (2015).** *Management Science* 61(1). Field experiment. https://doi.org/10.1287/mnsc.2014.2091
- **Etkin, J. (2016).** *J Consumer Research* 42(6). Six experiments; replication status unknown. https://doi.org/10.1093/jcr/ucv095
- **Kerner, C. & Goodyear, V. A. (2017).** *Am J Health Educ* 48(5). Uncontrolled pre/post study, n=84 adolescents. https://doi.org/10.1080/19325037.2017.1343161
- **Locke, E. A. & Latham, G. P. (2002).** *Am Psychol* 57(9). Narrative review. https://doi.org/10.1037/0003-066X.57.9.705
- **Epton, T., Currie, S. & Armitage, C. J. (2017).** *J Consult Clin Psychol* 85(12). Meta-analysis of RCTs (141 papers). https://doi.org/10.1037/ccp0000260
- **McEwan, D. et al. (2016).** *Health Psychol Rev* 10(1). Meta-analysis of controlled trials. https://doi.org/10.1080/17437199.2015.1104258
- **Adams, M. A. et al. (2022).** *Am J Prev Med* 62(2). Factorial RCT, N=512. https://doi.org/10.1016/j.amepre.2021.09.014
- **Kleingeld, A., van Mierlo, H. & Arends, L. (2011).** *J Appl Psychol* 96(6). Meta-analysis; small numbers of studies per cell. https://doi.org/10.1037/a0024315
- **Gollwitzer, P. M. & Sheeran, P. (2006).** *Adv Exp Soc Psychol* 38. Meta-analysis. https://doi.org/10.1016/S0065-2601(06)38002-1
- **Bélanger-Gravel, A., Godin, G. & Amireault, S. (2013).** *Health Psychol Rev* 7(1). Meta-analysis; exact effect sizes not verified. https://doi.org/10.1080/17437199.2011.560095
- **Carrera, M. et al. (2022).** *Rev Econ Stud* 89(3). Gym field experiment, N=1,248. https://doi.org/10.1093/restud/rdab056

**Social influence and group dynamics**

- **Carron, A. V., Hausenblas, H. A. & Mack, D. (1996).** *J Sport Exerc Psychol* 18(1). Meta-analysis of mostly correlational studies. https://doi.org/10.1123/jsep.18.1.1
- **Burke, S. M. et al. (2006).** *Sport & Exercise Psychology Review* 2(1). Meta-analysis cited from memory in the notes; not verified; no link.
- **Aral, S. & Nicolaides, C. (2017).** *Nature Communications* 8:14753. Observational natural experiment. https://doi.org/10.1038/ncomms14753

**Competition, support and collaboration trials**

- **Patel, M. S. et al. (2019).** STEP UP. *JAMA Intern Med* 179(12). RCT, n=602; Deloitte co-authors disclosed. https://doi.org/10.1001/jamainternmed.2019.3505
- **Chen, X. S. et al. (2020).** *PLoS One* 15(10). Post-hoc latent-class analysis of STEP UP. https://doi.org/10.1371/journal.pone.0239288
- **Patel, M. S. et al. (2021).** *JAMA Netw Open* 4(5). RCT, n=361, adults with type 2 diabetes. https://doi.org/10.1001/jamanetworkopen.2021.10255
- **Patel, M. S. et al. (2017).** BE FIT. *JAMA Intern Med* 177(11). RCT, 200 adults in 94 families. https://doi.org/10.1001/jamainternmed.2017.3458
- **Zhang, J. et al. (2016).** *Prev Med Rep* 4. RCT, n=790 students. https://doi.org/10.1016/j.pmedr.2016.08.008
- **Greysen, S. R. et al. (2021).** *JAMA Netw Open* 4(3). RCT after hospital discharge, n=232. https://doi.org/10.1001/jamanetworkopen.2021.0952
- **Greysen, S. R. et al. (2024).** *Alzheimer's & Dementia* 20(8). RCT, n=94. https://doi.org/10.1002/alz.14058
- **Fanaroff, A. C. et al. (2024).** BE ACTIVE. *Circulation* 149(21). RCT, n=1,062. https://doi.org/10.1161/CIRCULATIONAHA.124.069531
- **Wang, J. et al. (2023).** *npj Digital Medicine* 6:4. Micro-randomised trial, n=1,779 interns. https://doi.org/10.1038/s41746-022-00746-y

**Köhler effect and social loafing**

- **Karau, S. J. & Williams, K. D. (1993).** *J Pers Soc Psychol* 65(4). Meta-analysis; effect size not verified. https://doi.org/10.1037/0022-3514.65.4.681
- **Weber, B. & Hertel, G. (2007).** *J Pers Soc Psychol* 93(6). Meta-analysis of 17 studies. https://doi.org/10.1037/0022-3514.93.6.973
- **Irwin, B. C. et al. (2012).** *Ann Behav Med* 44(2). RCT, 58 women. https://doi.org/10.1007/s12160-012-9367-4
- **Feltz, D. L. et al. (2014).** *Games Health J* 3(2). Laboratory experiment, n=120. https://doi.org/10.1089/g4h.2013.0088
- **Max, E. J. et al. (2016).** *Games Health J* 5(4). Laboratory experiment, n=82. https://doi.org/10.1089/g4h.2016.0018
- **Samendinger, S. et al. (2019).** *J Sport Health Sci* 8(3). Experiment, n=85. https://doi.org/10.1016/j.jshs.2018.08.003
- **Kullgren, J. T. et al. (2013).** *Ann Intern Med* 158(7). RCT, n=105. https://doi.org/10.7326/0003-4819-158-7-201304020-00002

**Comparison, tracking and harm**

- **Arigo, D. et al. (2020).** *J Med Internet Res* 22(3). Scoping meta-review; the tailoring finding is partly unverified. https://doi.org/10.2196/15642
- **Simpson, C. C. & Mazzeo, S. E. (2017).** *Eating Behaviors* 26. Cross-sectional, N=493. https://doi.org/10.1016/j.eatbeh.2017.02.002
- **Plateau, C. R. et al. (2018).** *Int J Eat Disord* 51(11). Cross-sectional, N=352. https://doi.org/10.1002/eat.22966
- **Levinson, C. A., Fewell, L. & Brosof, L. C. (2017).** *Eating Behaviors* 27. Cross-sectional clinical sample, N=105. https://doi.org/10.1016/j.eatbeh.2017.08.003
- **Hahn, S. L. et al. (2022).** *Prev Med* 155. Cohort data, cross-sectional analysis, n=1,446. https://doi.org/10.1016/j.ypmed.2022.106967
- **Hahn, S. L. et al. (2024).** *J Eat Disord* 12. Mixed-methods longitudinal study, n=138. https://doi.org/10.1186/s40337-024-01069-x
- **Hahn, S. L. et al. (2021).** *J Acad Nutr Diet* 121(12). RCT, n=200. https://doi.org/10.1016/j.jand.2021.06.311
- **Jospe, M. R. et al. (2018).** *Obes Sci Pract* 4(3). RCT, n=250. https://doi.org/10.1002/osp4.168
- **Moody, R. et al. (2025).** *Eur Eat Disord Rev* 33(6). Systematic review of 27 studies. https://doi.org/10.1002/erv.70006
- **Ryan, J., Edney, S. & Maher, C. (2019).** *BMC Psychology* 7. Cross-sectional, N=237. https://doi.org/10.1186/s40359-019-0315-y
- **Sheen, S. et al. (2025).** *Br J Health Psychol* 30(4). Topic analysis of 58,881 social-media posts. https://doi.org/10.1111/bjhp.70026

**Gamification and decay**

- **Mazeas, A. et al. (2022).** *J Med Internet Res* 24(1). Meta-analysis of 16 RCTs. https://doi.org/10.2196/26779
- **Nishi, S. K. et al. (2024).** *eClinicalMedicine* 76. Meta-analysis of 36 trials; GRADE high certainty. https://doi.org/10.1016/j.eclinm.2024.102798
- **Yu, X. et al. (2025).** *JMIR Serious Games* 13. Meta-analysis of 6 RCTs in cardiovascular disease. https://doi.org/10.2196/64410
- **Wang, X. et al. (2025).** *JMIR Serious Games* 13. Meta-analysis of 16 RCTs in children and adolescents. https://doi.org/10.2196/68151
- **Koivisto, J. & Hamari, J. (2019).** *Int J Inf Manage* 45. Review of 819 studies. https://doi.org/10.1016/j.ijinfomgt.2018.10.013
- **Howe, K. B. et al. (2016).** *BMJ* 355. Difference-in-differences cohort, n=1,182. https://doi.org/10.1136/bmj.i6270
- **Patel, M. S. et al. (2016).** *Ann Intern Med* 164(6). RCT, n=281. https://doi.org/10.7326/M15-1635

**Streaks, habits and comebacks**

- **Silverman, J. & Barasch, A. (2023).** *J Consumer Research* 49(6). Seven experiments; per-study samples not verified. https://doi.org/10.1093/jcr/ucac029
- **Sharif, M. A. & Shu, S. B. (2017).** *J Marketing Research* 54(3). Six studies. https://doi.org/10.1509/jmr.15.0231
- **UCLA Anderson Review, "Emergency reserves".** Secondary summary of Sharif & Shu 2017 and 2021; the 2021 figures were not checked against the paper [S]. https://anderson-review.ucla.edu/emergency-reserves/
- **Polivy, J. & Herman, C. P. (1985).** *Am Psychol* 40(2). Theoretical and causal analysis. https://doi.org/10.1037/0003-066X.40.2.193
- **Lally, P. et al. (2010).** *Eur J Soc Psychol* 40(6). Intensive longitudinal study, n=96. https://doi.org/10.1002/ejsp.674
- **Beshears, J. et al. (2021).** *Management Science* 67(7). Field experiment; sample size not verified. https://doi.org/10.1287/mnsc.2020.3706
- **Kaushal, N. & Rhodes, R. E. (2015).** *J Behav Med* 38(4). Cohort study, n=111. https://doi.org/10.1007/s10865-015-9640-7
- **Buyalskaya, A. et al. (2023).** *PNAS* 120(17). Machine-learning analysis of panel data. https://doi.org/10.1073/pnas.2216115120
- **Singh, B. et al. (2024).** *Healthcare (Basel)* 12(23). Meta-analysis of 20 studies; most at high risk of bias. https://doi.org/10.3390/healthcare12232488
- **Zhu, Y. et al. (2026).** *Appl Psychol Health Well-Being* 18(4). Three-level meta-analysis of 14 studies. https://doi.org/10.1111/aphw.70204
- **Milkman, K. L. et al. (2021).** *Nature* 600. Megastudy, 61,293 gym members. https://doi.org/10.1038/s41586-021-04128-4
- **Dai, H., Milkman, K. L. & Riis, J. (2014).** *Management Science* 60(10). Archival field studies. https://doi.org/10.1287/mnsc.2014.1901
- **DellaVigna, S. & Malmendier, U. (2006).** *American Economic Review* 96(3). Observational study, 7,752 members. https://doi.org/10.1257/aer.96.3.694

**Self-monitoring and verification**

- **Michie, S. et al. (2009).** *Health Psychol* 28(6). Meta-regression of 122 evaluations. https://doi.org/10.1037/a0016136
- **Harkin, B. et al. (2016).** *Psychol Bull* 142(2). Meta-analysis of 138 studies. https://doi.org/10.1037/bul0000025
- **Prince, S. A. et al. (2008).** *Int J Behav Nutr Phys Act* 5. Systematic review. https://doi.org/10.1186/1479-5868-5-56
- **Kristal, A. S. et al. (2020).** *PNAS* 117(13). Replication studies. https://doi.org/10.1073/pnas.1911695117

**Financial incentives and deposit contracts**

- **Halpern, S. D. et al. (2015).** *NEJM* 372(22). RCT for smoking cessation, N=2,538. https://doi.org/10.1056/NEJMoa1414293
- **Mitchell, M. S. et al. (2020).** *Br J Sports Med* 54(21). Meta-analysis of 23 RCTs. https://doi.org/10.1136/bjsports-2019-100633
- **John, L. K. et al. (2011).** *J Gen Intern Med* 26(6). RCT; sample size not verified. https://doi.org/10.1007/s11606-010-1628-y

### D. User problems, surveys and context statistics

**Abandonment and attrition**

- **Kidman, P. G. et al. (2024).** *JMIR*. Scoping review: 18 studies, 525,824 participants; peer-reviewed [V]. https://pmc.ncbi.nlm.nih.gov/articles/PMC11694054/
- **Athletech News, HFA 2026 Global Retention Report.** 3 Dec 2026; trade press reporting industry data; the report itself was not read [S]. https://athletechnews.com/gyms-face-2-high-risk-windows-for-cancellations-hfa-retention-data/
- **BikeRadar, Strava "Quitter's Day".** 17 Jan 2019; company data; method unpublished [S]. https://www.bikeradar.com/advice/fitness-and-training/if-youve-kept-your-new-years-resolutions-by-the-end-of-today-youre-officially-winning
- **Canadian Running, Quitter's Day 2020.** 17 Jan 2020; trade press [S]. https://runningmagazine.ca/?p=68991
- **University of Washington News, people who stop self-tracking.** Research news; search summary [S]. https://www.washington.edu/news/?p=49474

**Surveys**

- **Euronews, Special Eurobarometer 574.** 23 Sep 2026; news reporting an official EU survey (EU27, n≈26,400) [S]. https://www.euronews.com/2026/09/23/europeans-are-exercising-more-but-who-gets-to-take-part
- **JYX, University of Jyväskylä master's thesis.** Data from 2015, n=419; small and old; search summary [S]. https://jyx.jyu.fi/handle/123456789/52655
- **Strava via PR Newswire, Year in Sport survey.** 3 Jan 2024; company survey, n=6,990 [V]. https://prnewswire.com/news-releases/strava-releases-year-in-sport-trend-report-showing-what-makes-and-breaks-motivation-across-generations-302019644.html
- **Fitt Insider, Strava Year in Sport 2025.** 3 Dec 2025; trade press; search summary [S]. https://insider.fitt.co/gen-z-drives-strength-social-workouts/
- **ELIXIA/SATS, "Liikuntatrendit 2026".** 15 Jan 2026; commissioned survey (Verian, n=4,002 Nordic) by an interested party [S]. https://www.mynewsdesk.com/fi/sats/pressreleases/liikuntatrendit-2026-raportti-suomalaiset-haluavat-liikunnan-osaksi-tyoepaeivaeae-3426034

**Comparison anxiety and cheating**

- **Star Tribune, Minnesota research on Strava and mental health.** Journalism on small qualitative studies; search summary [S]. https://www.startribune.com/what-minnesota-researchers-found-after-studying-stravas-effects-on-mental-health/601165108
- **Marathon Handbook, Strava and training habits.** Journalism [S]. https://marathonhandbook.com/does-strava-promote-unhealthy-training-habits/
- **Cycling Weekly, Strava removes 4.45M activities.** 2025; trade press; search summary [S]. https://www.cyclingweekly.com/news/strava-wipes-4-45-million-activities-in-hunt-against-cheats
- **the5krunner, Strava deletes millions of activities.** 2 Feb 2026; expert blog; search summary [S]. https://the5krunner.com/2026/02/02/strava-deletes-millions-activities-leaderboards/

**Finland**

- **DNA, *Digitaalinen elämä 2025*.** March 2025 fieldwork; company survey, n=1,019; figures read from charts [V]. https://corporate.dna.fi/documents/d/dna-oyj/dna-digitaalinen-elama-2025_pdf
- **YTHS/THL, KOTT 2024 student health survey.** 25 Nov 2024; official survey, n=3,600 [V]. https://www.yths.fi/en/news/2024/new-information-on-students-lifestyles-an-increasing-number-of-higher-education-students-get-enough-exercise-but-spend-too-much-time-online/
- **UKK Institute via STT, KunnonKartta.** 15 Sep 2026; research institute release, n=3,587 [V]. https://www.sttinfo.fi/tiedote/72290418/liikkumisen-terveysyhteydet-riippuvat-liikkumisen-tehon-maaritystavasta?publisherId=69818887

### E. Market, pricing and monetisation

**Market-size estimates (all vendor estimates [S]; methods paywalled)**

- **Grand View Research, fitness app market:** https://www.grandviewresearch.com/industry-analysis/fitness-app-market
- **Grand View Research, US fitness apps** (figure conflicts with the next entry): https://www.grandviewresearch.com/industry-analysis/us-fitness-apps-market-report
- **Grand View Research, Horizon US:** https://www.grandviewresearch.com/horizon/outlook/fitness-app-market/united-states
- **Fortune Business Insights:** https://www.fortunebusinessinsights.com/fitness-app-market-116380
- **Statista Market Insights:** https://de.statista.com/outlook/dmo/digital-health/digital-fitness-well-being/digital-fitness-well-being-apps/fitness-apps/oesterreich
- **360iResearch via MarketResearch.com** (search snippet): https://www.marketresearch.com/360iResearch-v4164/Fitness-App-Platform-Android-iOS-42441441
- **MarketDataForecast, Europe** (search snippet): https://www.marketdataforecast.com/market-reports/europe-fitness-app-market
- **Mobility Foresights, Europe** (search snippet): https://mobilityforesights.com/product/europe-fitness-and-health-apps-market

**Store data and subscription benchmarks**

- **Sensor Tower, *State of Mobile 2026*.** 26 Feb 2026; vendor-modelled panel estimate [V]. https://investgame.net/wp-content/uploads/2026/02/2026-02-26-sensor_tower__state_of_mobile_2026__en_wp.pdf
- **RevenueCat, *State of Subscription Apps 2026*.** March 2026; vendor data, 115,000+ apps; some figures were extracted by a page-reading tool and should be checked against the PDF [V]. https://www.revenuecat.com/state-of-subscription-apps
- **RevenueCat blog, 2026 trends and benchmarks.** Vendor; search summary [S]. https://www.revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026
- **Adapty, Health & Fitness subscription benchmarks.** 27 Mar 2026; vendor data, 16,000+ apps [V]. https://adapty.io/blog/health-fitness-app-subscription-benchmarks/
- **PPC Land, on Adapty's 2026 report.** Secondary coverage [S]. https://ppc.land/95-of-app-subscription-revenue-goes-to-top-10-adaptys-2026-benchmark-report/
- **9to5Mac, RevenueCat 2026 report.** 4 Mar 2026; tech press [S]. https://9to5mac.com/2026/03/04/new-report-looks-into-the-sustainability-of-the-subscription-app-market-for-2026/

**Acquisition costs and referral**

- **Spreadcast, CPI benchmarks.** Aggregator of AppsFlyer panel data; not representative of the market [S]. https://spreadcast.app/resources/cost-per-install-benchmarks
- **The Social Outline, Health & Fitness CPI.** Vendor blog; methodology unknown [S]. https://thesocialoutline.com/blog/cpi-benchmarks-health-fitness-apps
- **Saxifrage, k-factor benchmarks.** Practitioner blog; the original Adjust study was not located [S]. https://www.saxifrage.xyz/post/k-factor-benchmarks

**Gyms**

- **EuropeActive, 2026 European Health & Fitness Market Report.** 15 Apr 2026; primary industry report (EuropeActive/Deloitte) [V]. https://www.europeactive.eu/blog/press-corner-4/strong-growth-in-members-and-revenues-for-european-health-fitness-market-in-2025-140
- **EuropeActive, EHFMR 2020 edition.** Earlier official edition [S]. https://europeactive.blackboxpublishers.com/en/publications/ehfmr-deloitte-europeactive/european-health-fitness-report-2020
- **Massimino Fitness Intelligence.** Aggregator of EHFMR country data; unverified [S]. https://massimino.fitness/fitness-intelligence
- **ELIXIA, group page.** Vendor [V]. https://www.elixia.fi/elixiasta/konserni

**Finnish benefits, tax and campus channels**

- **Epassi, "Smartum on nyt Epassi".** 2026; vendor [V]. https://www.epassi.fi/smartum-on-nyt-epassi
- **Vero.fi, press release on the €540 benefit.** 13 Oct 2026; official [V]. https://www.vero.fi/tietoa-verohallinnosta/uutishuone/lehdist%C3%B6tiedotteet/2026/kotitalousvahennys-nousee-takautuvasti--nain-saat-korotetun-vahennyksen-kayttoosi/
- **Vero.fi, "Henkilökuntaedut verotuksessa".** Detailed guidance issued 19 Dec 2024 and updated for 2026; official [V]. https://www.vero.fi/syventavat-vero-ohjeet/ohje-hakusivu/62486/henkilokuntaedut-verotuksessa9/
- **Vero.fi, general VAT rate of 25.5%.** Official [V]. https://vero.fi/yritykset-ja-yhteisot/verot-ja-maksut/arvonlisaverotus/arvonlisaveroprosentit/Yleinen-arvonlisaverokanta-nousee-syyskuussa/
- **OPH, Liikkuva opiskelu.** Official programme page [V]. https://www.oph.fi/fi/kehittaminen/liikkuva-opiskelu-aktiivisuutta-ja-opiskelukykya
- **SportUni, Students on the Move.** University sport service [V]. https://sites.tuni.fi/sportuni-en/students-on-the-move/

**Price references**

- **Spotify Finland, Premium plans.** Official price page [V]. https://www.spotify.com/fi/premium/
- **GIGA.de, Duolingo family plan price.** Tech press [S]. https://www.giga.de/artikel/duolingo-im-familien-abo-buchen-so-gehts-kosten/

**Advertising, data sharing and trust**

- **JMIR mHealth uHealth 2021; 9(4):e16518.** Peer-reviewed qualitative study [V]. https://mhealth.jmir.org/2021/4/e16518
- **JMIR Human Factors 2023; e45503.** Peer-reviewed survey, Germany [V]. https://humanfactors.jmir.org/2023//e45503/
- **Forbrukerrådet, "Out of Control".** January 2020; consumer-agency study [V]. https://www.forbrukerradet.no/side/new-study-the-advertising-industry-is-systematically-breaking-the-law
- **FTC, final order against BetterHelp.** July 2023; regulator [V]. https://www.ftc.gov/news-events/news/press-releases/2023/07/ftc-gives-final-approval-order-banning-betterhelp-sharing-sensitive-health-data-advertising
- **IAPP, GoodRx penalty.** February 2023; professional body [V]. https://iapp.org/news/b/ftc-proposes-1-5m-fine-for-violation-of-health-breach-notification-rule

### F. Legal, regulatory and privacy

**GDPR and health data**

- **Hunton Andrews Kurth, WP29 on lifestyle-app health data.** 9 Feb 2015; law-firm summary of the regulators' guidance [S]. https://www.hunton.com/privacy-and-cybersecurity-law-blog/article-29-working-party-clarifies-scope-health-data-processed-lifestyle-wellbeing-apps
- **CJEU C-184/20 *OT*.** 1 Aug 2022; judgment; not re-fetched [S]. https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62020CJ0184
- **CJEU C-252/21 *Meta Platforms v Bundeskartellamt*.** 4 Jul 2023; judgment; not re-fetched [S]. https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62021CJ0252
- **CJEU press release 159/24, C-21/23 *Lindenapotheke*.** 4 Oct 2024; official [V]. https://curia.europa.eu/jcms/upload/docs/application/pdf/2024-10/cp240159en.pdf
- **Bird & Bird, on C-492/23 *Russmedia*.** 2025; law-firm analysis [S]. https://cm.twobirds.com/en/insights/2025/cjeus-russmedia-decision-how-online-marketplace-platforms-could-be-held-liable-under-the-gdpr
- **EU Fundamental Rights Agency, case entry C-492/23.** Official summary [S]. https://fra.europa.eu/en/caselaw-reference/cjeu-case-c-49223

**Finnish data-protection and cookie rules**

- **Finlex, Tietosuojalaki 1050/2018.** Statute; the page did not render, so it was not quoted [S]. https://www.finlex.fi/fi/laki/ajantasa/2018/20181050
- **Lastensuojelun Keskusliitto, GDPR and children brief.** NGO brief [S]. https://www.lskl.fi/wp-content/uploads/tietosuoja-asetuksen-vaikutukset-lapsiin.pdf
- **Data Protection Ombudsman, Finnish DPIA list.** 15 Oct 2018; regulator [V]. https://edpb.europa.eu/sites/default/files/decisions/fi_sa_dpia_list.pdf
- **Traficom, guidance on cookies for service providers.** Valid from 13 Sep 2021; regulator guidance [V]. https://traficom.fi/en/regulations/guidance-use-web-cookies-service-providers
- **NCSC-FI, Sanoma Media Finland decision.** Regulator decision [V]. https://www.kyberturvallisuuskeskus.fi/sites/default/files/media/regulation/Sanoma%20Media%20Finland%20Oy.pdf

**EU–US data transfers**

- **WilmerHale, CJEU to review the Data Privacy Framework.** 1 Dec 2025; law-firm analysis [V]. https://www.wilmerhale.com/en/insights/blogs/wilmerhale-privacy-and-cybersecurity-law/20251201-european-court-of-justice-to-review-challenge-to-eu-us-data-privacy-framework

**Children and minimum age**

- **European Commission, KIDS Act proposal press release IP/26/1890.** 17 Sep 2026; official [V]. https://ec.europa.eu/commission/presscorner/api/files/document/print/en/ip_26_1890/IP_26_1890_EN.pdf
- **European Parliament, resolution on minimum age.** November 2025; official, non-binding [V]. https://www.europarl.europa.eu/news/fi/press-room/20251120IPR31496/parlamentti-sosiaalisen-median-kayton-alaikarajaksi-16-vuotta
- **Valtioneuvosto, working-group interim report.** June 2026; Finnish government [V]. https://valtioneuvosto.fi/-/1271139/tyoryhman-valiraportti-lasten-ja-nuorten-suojelusta-sosiaalisen-median-haitoilta
- **Daily Northern, Finland drops under-15 ban.** September 2026; unconfirmed news [S]. https://www.dailynorthern.com/30151/finland-drops-proposed-social-media-ban-for-under-15s/
- **Apple Developer, updated age ratings.** July 2025; official [V]. https://developer.apple.com/news/?id=ks775ehf

**Digital Services Act**

- **Traficom, hosting services under the DSA.** Regulator [V]. https://traficom.fi/en/data-economy-and-data-intermediation/hosting-services
- **Prighter, DSA Article 19.** Secondary legal text resource [S]. https://prighter.com/resources/laws/dsa/articles/article-19

**Consumer law**

- **Taloustaito, withdrawal function from June 2026.** 2026; personal-finance press [S]. https://www.taloustaito.fi/Rahat/2026/hutiostos-verkkokaupassa-selkea-peruutustoiminto-tulee-kayttoon-kesakuussa/
- **KKV, Consumer Ombudsman on Ruutu+ cancellation.** 2024; regulator [V]. https://kkv.fi/en/current/press-releases/the-consumer-ombudsman-intervened-in-the-difficulty-of-terminating-the-ruutu-streaming-service
- **KKV, discounts and the lowest-price rule.** Regulator [V]. https://kkv.fi/en/consumer-affairs/marketing-sales-and-indicating-prices/discounts
- **European Commission, Digital Fairness Act.** Proposal adopted 11 Nov 2026; official; the proposal text itself was not read [V]. https://commission.europa.eu/law/law-topic/consumer-protection-law/digital-fairness-act_en

**Accessibility and AI**

- **Saavutettavuusvaatimukset.fi, micro-enterprise exemption.** Supervisory authority's site [V]. https://saavutettavuusvaatimukset.fi/en/requirements-act-provision-digital-services/obligation-notify-deficiencies-and-grounds-derogation
- **Goodwin, AI Act transparency obligations.** August 2026; law-firm alert [S]. https://www.goodwinlaw.com/en/insights/publications/2026/08/alerts-technology-dpc-eu-ai-act-transparency-obligations-now-in-force

### G. App-store rules, data APIs and technical constraints

**App stores**

- **Apple, App Review Guidelines.** Official [V]. https://developer.apple.com/app-store/review/guidelines/
- **Apple Newsroom, changes for apps in the EU.** August 2026; effective 1 Oct 2026; official [V]. https://www.apple.com/newsroom/2026/08/apple-announces-changes-for-apps-in-the-european-union/
- **Google Play Console Help [V]:**
  - Service fees (EEA subscriptions from 30 Jun 2026): https://support.google.com/googleplay/android-developer/answer/112622
  - Account deletion requirements: https://support.google.com/googleplay/android-developer/answer/13327111
  - Health apps policy: https://support.google.com/googleplay/android-developer/answer/16679511

**Health and fitness data APIs**

- **Android Developers [V]:**
  - Google Fit migration guide (Fit APIs supported until the end of 2026): https://developer.android.com/health-and-fitness/health-connect/migration/fit
  - Health Connect, reading data (30-day default history): https://developer.android.com/guide/health-and-fitness/health-connect/develop/read-data
- **Strava API Agreement.** Effective 1 Jun 2026; contract terms [V]. https://www.strava.com/legal/api
- **TechRepublic, Strava API crackdown.** 2026; tech press; the page returned 403, so this is a search summary only [S]. https://www.techrepublic.com/article/news-strava-api-scraping-crackdown/
- **Terra, Garmin developer programme pause.** 2026; vendor blog; not confirmed by Garmin [S]. https://tryterra.co/blog/garmin-connect-developer-program-pause
- **Polar AccessLink API.** Official [V]. https://www.polar.com/accesslink-api/
- **Suunto API Zone.** Official [V]. https://apizone.suunto.com/

**Hosting and infrastructure**

- **Supabase [V]:**
  - Data Residency & Transfers FAQ (v1, 6 Oct 2026): https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq
  - Row Level Security guide: https://supabase.com/docs/guides/database/postgres/row-level-security
- **Google Cloud, Firestore locations.** Official [V]. https://docs.cloud.google.com/firestore/docs/locations
- **OneSignal, GDPR compliance.** Vendor documentation [V]. https://documentation.onesignal.com/docs/gdpr-compliance

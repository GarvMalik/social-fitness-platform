# Legal, regulatory and app-platform requirements for a Finland-based social fitness group-challenge app (status as of 14 December 2026)

Scope: a mobile app with user accounts, private friend groups, manual workout check-ins with optional photos, an activity feed and comments, leaderboards, subscriptions, and possible later imports from Apple HealthKit, Android Health Connect, Garmin and Strava. Launch from Finland to Finland and the EU.

Not legal advice. All sources were accessed on 2026-12-14 unless stated otherwise. Items tagged **[NEEDS LEGAL REVIEW]** should go to a qualified Finnish/EU privacy or consumer lawyer, or to a DPO. Several 2026 developments (Apple's Oct 2026 EU terms, Google's June 2026 fee changes, the EU KIDS Act and Digital Fairness Act proposals, the AI Omnibus, and Strava's 2026 API terms) happened after much published commentary was written. Where I relied on secondary sources or search-tool summaries instead of primary text, I say so.

Highest-priority items for counsel or a DPO:
1. Whether the app's data (check-ins, photos, comments, HealthKit/Health Connect imports) is Art. 9 "data concerning health". This decides whether explicit consent is needed and how to design the consent flow.
2. The minimum age, and whether 13–15-year-olds can validly give explicit Art. 9 consent.
3. What the CJEU's Russmedia judgment (C-492/23, Dec 2025) means for a UGC operator's duty to screen sensitive data in posts and photos before publication.
4. DSA classification: a hosting service only, or an online platform? This depends on whether any content is visible beyond invite-only groups.
5. Subscription withdrawal and cancellation flows: Finnish Consumer Protection Act after 19 June 2026, and who is the trader when Apple or Google In-App Purchase is used.
6. Whether the EAA microenterprise exemption applies.
7. Strava, Garmin and other API contract terms before any import feature that shows data to a group.

## 1. GDPR and health data: when are workout records "data concerning health"? Lawful bases; consent for minors

### Takeaway
"Data concerning health" (Art. 4(15) GDPR) is interpreted broadly. Under CJEU case law (C-184/20, C-252/21, C-21/23), data that can reveal health status *indirectly*, by deduction or even as a probability, falls under Art. 9. A bare manual check-in ("ran 5 km") is arguably not health data on its own. But heart rate, weight, injury or illness notes, sleep and cycle data, body photos, rehab or weight-loss challenges, and HealthKit/Health Connect imports very likely are. The realistic lawful basis for those is **explicit consent (Art. 9(2)(a))**, and the "manifestly made public" exception will not apply to posts in private groups. **[NEEDS LEGAL REVIEW]**: the exact boundary for each field, and whether to treat the whole service as Art. 9 processing.

### Cited Findings
- **Article 29 Working Party (WP29) criteria for lifestyle/wellbeing apps (letter and annex of 5 Feb 2015, still the main EU-level guidance specific to apps and wearables).** App or device data is health data when (1) it is "inherently/clearly medical data"; (2) raw sensor data "can be used, independently or in combination with other data, to draw conclusions about an individual's actual health status or health risks"; or (3) conclusions are drawn about health status or risk, whether or not those conclusions are accurate. — [Hunton Andrews Kurth blog, 9 Feb 2015](https://www.hunton.com/privacy-and-cybersecurity-law-blog/article-29-working-party-clarifies-scope-health-data-processed-lifestyle-wellbeing-apps)
- Commentators read the WP29 annex as setting a low threshold for app data to qualify as health data. They also report the WP29 view that explicit consent is "the most likely" legitimate basis for using health data from mobile health apps. This comes from secondary summaries; I did not read the annex PDF itself. — [Pinsent Masons Out-Law](https://www.pinsentmasons.com/out-law/news/privacy-watchdog-gives-guidance-on-when-mobile-app-data-should-be-treated-as-health-data); [Covington Inside Privacy](https://www.insideprivacy.com/international/european-union/article-29-working-party-clarifies-scope-of-health-data-in-apps-and-devices/)
- **C-184/20 OT v Vyriausioji tarnybinės etikos komisija (Grand Chamber, 1 Aug 2022).** Art. 9(1) covers data that can *indirectly* reveal a special category (there, publishing a spouse's name revealed sexual orientation) through an intellectual operation of comparison or deduction. — [EUR-Lex, CELEX 62020CJ0184](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62020CJ0184). I did not re-fetch the judgment text in this session; this is the widely reported holding.
- **C-252/21 Meta Platforms v Bundeskartellamt (Grand Chamber, 4 July 2023).** Processing that can reveal sensitive information, for example data about visits to health-related apps or sites, falls under Art. 9(1). The Art. 9(2)(e) "manifestly made public" exception applies only where the user has explicitly chosen, for example through individual settings, to make the data accessible to an unlimited number of persons. — [EUR-Lex, CELEX 62021CJ0252](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62021CJ0252). Not re-fetched in this session.
- **C-21/23 Lindenapotheke (Grand Chamber, 4 Oct 2024).** Data that customers enter when ordering pharmacy-only medicines online is health data under the GDPR "even where those medicinal products do not require a prescription". — [CJEU press release 159/24](https://curia.europa.eu/jcms/upload/docs/application/pdf/2024-10/cp240159en.pdf). Commentators say the ruling treats name, delivery address and product details as health data because they allow conclusions about health, and that in practice it requires explicit consent. — [Bird & Bird](https://cm.twobirds.com/en/insights/2024/global/feeling-unwell-after-the-cjeus-lindenapotheke-decision); [Taylor Wessing on the BGH follow-up of 23 Jan 2025 (I ZR 222/19)](https://www.taylorwessing.com/en/insights-and-events/insights/2025/03/bgh-lindenapotheke)
- **New and relevant for UGC: C-492/23 X v Russmedia Digital (Grand Chamber, 2 Dec 2025).** An online marketplace operator is a *controller* (Art. 4(7)) for personal data in ads posted by users. Where ads contain Art. 9 sensitive data, the operator must identify them *before publication* and refuse to publish unless explicit consent or another Art. 9(2) exception is shown. It must also take security measures against copying and republication. Commentators read the judgment as saying the e-Commerce/DSA hosting exemptions do not shield GDPR obligations. — [FRA case-law entry](https://fra.europa.eu/en/caselaw-reference/cjeu-case-c-49223); [EUR-Lex OJ notice C/2026/602](https://eur-lex.europa.eu/eli/C/2026/602/oj/eng); [Bird & Bird](https://cm.twobirds.com/en/insights/2025/cjeus-russmedia-decision-how-online-marketplace-platforms-could-be-held-liable-under-the-gdpr); [Greenberg Traurig, Feb 2026](https://www.gtlaw.com/it/insights/2026/2/cjeus-russmedia-decision-expands-platform-controller-duties-under-gdpr). I could not open the CJEU press release (404) or the EUR-Lex text, so these holdings come from law-firm and FRA summaries.
- **Consent standard.** Explicit consent must meet the GDPR consent conditions (freely given, specific, informed, unambiguous) plus an express statement. The EDPB's consent guidelines (05/2020) are the reference. — [EDPB Guidelines 05/2020 on consent (Finnish version)](https://edpb.europa.eu/sites/edpb/files/files/file1/edpb_guidelines_202005_consent_fi.pdf)
- **Children.** GDPR Art. 8 sets 16 as the default age for a child's own consent to information society services. Member States may lower it to no less than 13. — [GDPR Art. 8 text (FI)](https://gdpr-text.com/fi/read/article-8/). Finland chose 13 (see Q2). The EDPB issued a statement on age assurance on 11 Feb 2025. — [EDPB statement on age assurance (FI)](https://www.edpb.europa.eu/system/files/2025-07/edpb_statement_20250211ageassurance_fi.pdf)

### Inferences
- **Field-level classification (my reading, [NEEDS LEGAL REVIEW]):**
  - Likely not Art. 9 on their own: workout type, duration, distance, check-in count, streaks.
  - Likely Art. 9, or at high risk: heart rate, HRV, VO2max, weight/BMI, body-fat, calories tied to body metrics, sleep, menstrual data, injury or illness notes ("skipped, flu"), pregnancy, disability-adapted workouts, rehab or weight-loss challenges, and body or "progress" photos.
  - Free-text comments and photos can turn into health data at any time. After Lindenapotheke and C-184/20, the test is whether the data *allows* a health inference.
- **HealthKit/Health Connect/Garmin imports** will mostly be health data under WP29 criterion (2), because they are sensor data that can support health conclusions in combination with other data. Plan for a separate, granular explicit-consent step per data type, plus withdrawal of consent.
- **Leaderboards and feeds:** Under C-252/21, posting to an invite-only group is not "manifestly making public". Do not rely on Art. 9(2)(e). Cross-group or global leaderboards of health-type metrics need their own explicit consent and privacy-by-default settings.
- **Russmedia risk:** If the reasoning extends beyond public marketplaces to private-group UGC (uncertain), the app may need: (a) pre-publication friction or warnings for photos and comments; (b) a "contains health information" consent toggle; (c) tools to report someone else's sensitive data; and (d) anti-scraping and download controls. **[NEEDS LEGAL REVIEW]**
- Practical default: design the product so that core functionality works without Art. 9 data. Make every health-type field optional and gated by explicit consent, and keep consent records.

### Gaps
- I did not find any EDPB guidance from 2024–2026 specifically on fitness or wellness apps and wearables. The WP29 2015 annex remains the most specific EU-level text I found. The EDPB health-data-for-research guidelines (03/2020) were not checked.
- I could not verify whether Russmedia applies to content in closed or private groups. The case concerned public classified ads.
- The European Health Data Space Regulation (EU) 2025/327 has provisions on wellness apps (voluntary labelling, interoperability with EHR systems). I did not research them; check whether any apply before an EHR-interoperability feature is planned.

## 2. Finland specifics: Data Protection Act 1050/2018, age of digital consent, DPIA list, cookie/SDK consent (Traficom)

### Takeaway
Finland set the Art. 8 age at **13** (Data Protection Act s. 5). The Ombudsman's DPIA list (15 Oct 2018) requires a DPIA when **location data** is combined with criteria such as large scale, vulnerable data subjects (children), combining datasets or systematic monitoring. Under WP29 WP248, health data plus children plus innovative tech or large scale also points to a DPIA, so a DPIA should be treated as required. Analytics, crash or attribution SDKs that read or store data on the device need **prior consent** under Act on Electronic Communications Services (917/2014) s. 205. Traficom/NCSC-FI says legitimate interest is never a valid basis, and its guidance explicitly covers mobile apps.

### Cited Findings
- **Age 13.** Finland's age threshold for a child's consent to information society services is 13. Under that age, the guardian's consent is needed, and the controller must make reasonable efforts to verify it. — [Lastensuojelun Keskusliitto (Central Union for Child Welfare) GDPR & children brief](https://www.lskl.fi/wp-content/uploads/tietosuoja-asetuksen-vaikutukset-lapsiin.pdf); [Verkkouutiset](https://www.verkkouutiset.fi/a/alle-13-vuotiaalla-oltava-vanhempien-lupa-some-palveluihin/). Statutory source: Tietosuojalaki 1050/2018 s. 5 — [Finlex](https://www.finlex.fi/fi/laki/ajantasa/2018/20181050). The Finlex page did not render for me, so I could not quote the section directly.
- **Finnish DPIA list (Art. 35(4))**, dated 15.10.2018 and signed by Ombudsman Reijo Aarnio. It is "not exhaustive" and builds on WP29 WP248. It requires a DPIA for biometric data, genetic data or **location data** "in conjunction with at least one other" criterion: evaluation or scoring; automated decisions; systematic monitoring; data that "reveals sensitive data or data of a highly personal nature"; large scale; "matching or combining datasets"; "vulnerable data subjects"; innovative technology; or preventing the exercise of a right. It also covers Art. 14(5)(b) cases and whistleblower systems. — [Finnish DPIA list, EDPB register PDF](https://edpb.europa.eu/sites/default/files/decisions/fi_sa_dpia_list.pdf) (read directly)
- **Cookie/SDK consent: Traficom guidance "Guidance on the use of web cookies for the service providers", valid from 13 Sept 2021.** It is aimed at anyone using "cookies or similar technologies" on websites "or other electronic communication services", and names **mobile applications**. The guidance is "not legally binding as such", but it "defines the view of the supervisory authority", and deviating from it means assuming "the risk of potentially unlawful action". — [Traficom guidance page](https://traficom.fi/en/regulations/guidance-use-web-cookies-service-providers); [English PDF](https://www.kyberturvallisuuskeskus.fi/sites/default/files/media/file/Guidance_on_the_use_of_web_cookies_for_the_service_providers.pdf)
- According to a search-tool summary of the PDF (not read in full), the guidance says: consent is the general principle under s. 205; legitimate interest is not a basis; consent must meet the GDPR standard; and for apps, obtaining consent before installation is hard, so it recommends an accurate app-store description and transparency about purposes and permissions. — [same PDF](https://www.kyberturvallisuuskeskus.fi/sites/default/files/media/file/Guidance_on_the_use_of_web_cookies_for_the_service_providers.pdf)
- **Enforcement practice.** In the Sanoma decision, Traficom/NCSC-FI held that legitimate interest is never a basis under s. 205, and that editorial-analytics cookies and certain network calls are *not* strictly necessary under s. 205(2). Other decisions (e.g. Lippupiste) criticised consent withdrawal that did not affect all cookies. — [NCSC-FI decision, Sanoma Media Finland](https://www.kyberturvallisuuskeskus.fi/sites/default/files/media/regulation/Sanoma%20Media%20Finland%20Oy.pdf). Finnish administrative courts have upheld s. 205 enforcement and read s. 205 consent in line with GDPR consent. — [DLA Piper Finland](https://finland.dlapiper.com/en/news/recent-court-rulings-emphasise-cookie-legislation-enforcement-finland)
- **Pending EU reform (Digital Omnibus on data/GDPR, proposed Nov 2025).** The Council agreed its mandate on 21 Oct 2026. Parliament had not adopted a position, so trilogues had not started. The Council text reportedly drops the proposed GDPR Arts. 88a/88b, so cookie rules would stay in ePrivacy Art. 5(3). Any change would apply only after adoption plus transposition. — [Usercentrics](https://usercentrics.com/knowledge-hub/eu-digital-omnibus-package/); [Havel & Partners](https://en.havelpartners.blog/digital-omnibus-what-is-set-to-change-regarding-cookies); [Consent Mode HQ](https://consentmodehq.com/digital-omnibus-article-88a-cookie-consent/). All secondary, roughly late Oct–Nov 2026.

### Inferences
- In practice, s. 205 makes **Firebase Analytics, Crashlytics (arguably), Amplitude/Mixpanel, attribution SDKs (AppsFlyer/Adjust) and push-marketing SDKs consent-gated**. Initialise them only after an in-app opt-in with an equally easy reject, and stop them on withdrawal. Strictly necessary items (auth tokens, security, load balancing) can run without consent. **[NEEDS LEGAL REVIEW]**: whether crash reporting is "strictly necessary".
- A DPIA is effectively mandatory if the app processes GPS routes or location, or health-type data at scale, or users under 18. Doing one before launch is low cost and a strong accountability signal.
- The Finnish DPIA list is from 2018. Check tietosuoja.fi for any newer list (see Gaps).

### Gaps
- I could not confirm whether tietosuoja.fi has replaced the 2018 DPIA list. The EDPB register still shows the 2018 version.
- I could not read the full Traficom PDF to quote its exact mobile-app and SDK passages. The EDPB Guidelines 2/2023 on the technical scope of ePrivacy Art. 5(3), which cover SDKs, tracking pixels and similar, were not re-fetched.
- I did not check Data Protection Act s. 6 (national Art. 9 derogations). To my knowledge it contains nothing that would cover a consumer fitness app, which leaves explicit consent as the basis. **[NEEDS LEGAL REVIEW]**

## 3. EU–US data transfers: Data Privacy Framework status and US processors

### Takeaway
The EU–US Data Privacy Framework (DPF) adequacy decision **remains in force**. The General Court dismissed Latombe's challenge on 3 Sept 2025 (T-553/23). His **appeal (C-703/25 P, filed 31 Oct 2025) is pending** before the Court of Justice. Microsoft was admitted as an intervener on 4 June 2026, and no hearing or Advocate General opinion was publicly reported as of mid-Nov 2026. US processors certified under the DPF can be used, but keep SCCs and a transfer impact assessment as fallback, and prefer EU-region hosting.

### Cited Findings
- On 3 Sept 2025 the General Court dismissed Latombe's challenge and upheld the 2023 adequacy decision, rejecting arguments on DPRC independence, bulk collection, and security/automated-decision safeguards. Latombe appealed to the Court of Justice on 31 Oct 2025. WilmerHale advises monitoring, mapping US data flows, maintaining SCCs as an alternative, and preparing for possible changes to US EO 14086 and FISA s. 702. — [WilmerHale, 1 Dec 2025](https://www.wilmerhale.com/en/insights/blogs/wilmerhale-privacy-and-cybersecurity-law/20251201-european-court-of-justice-to-review-challenge-to-eu-us-data-privacy-framework)
- The case is registered as C-703/25 P (appeal from T-553/23). — [InfoCuria case record](https://infocuria.curia.europa.eu/tabs/affair?lang=EN&searchTerm=%22T-553%2F23%22&publishedId=C-703%2F25+P)
- On 4 June 2026 the Court's President admitted Microsoft as an intervener supporting the Commission. — [DataGuidance](https://www.dataguidance.com/news/eu-cjeu-admits-microsoft-intervener-appeal-concerning) (search snippet only; the page did not render)
- As of mid-November 2026, one compliance blog reported no public hearing date or AG opinion. This is low-authority and only partly consistent with other sources. — [Captain Compliance](https://captaincompliance.com/education/eu-us-data-privacy-framework-litigation-status-2026/). Academic analysis of the first-instance judgment: [EDPL 2026/1](https://edpl.lexxion.eu/article/EDPL/2026/1/15)

### Inferences
- For Firebase (Google LLC), AWS, OneSignal, Supabase, and analytics vendors:
  - (a) choose EU regions where available (e.g. AWS eu-north-1 Stockholm or eu-central-1, Firebase/Firestore EU multi-region, Supabase EU region);
  - (b) check each US entity's active DPF certification on dataprivacyframework.gov;
  - (c) keep the 2021 SCCs in the DPA as fallback;
  - (d) document a transfer impact assessment.

  EU-region hosting by a US-parent provider still raises a residual US-law access question. This is a risk-assessment matter, not a bar.
- Sending health-type data to US-based push or analytics vendors magnifies the risk. Keep Art. 9 data out of third-party analytics and push payloads.
- If the Court of Justice annuls the DPF, SCC-based transfers would remain possible but need supplementary measures. Building with EU-hosted core data limits the disruption.

### Gaps
- I did not verify the DPF certification status of the specific vendors (OneSignal, Supabase Inc., specific analytics vendors). Check the official DPF list before contracting.
- No date for an AG opinion or judgment in C-703/25 P was found.

## 4. Digital Services Act: small hosting service vs online platform; private groups

### Takeaway
Any app that stores user content (check-ins, photos, comments) is a **hosting service** under the DSA. All providers, whatever their size, must offer **notice-and-action (Art. 16)** and **statements of reasons (Art. 17)**, notify suspected life-threatening crimes (Art. 18), and meet the general duties (points of contact, T&Cs; Arts. 11–14). Content shared only within **invite-only groups where a human decides admission** is not "dissemination to the public" (Recital 14). A friends-only design may therefore not make the app an **online platform**. Even if it is one, **micro and small enterprises are exempt from the online-platform section (Arts. 20–28) under Art. 19**, except Art. 24(3), and from transparency reporting (Art. 15(2)). Finland's Digital Services Coordinator is **Traficom**.

### Cited Findings
- **Recital 14 DSA.** "Dissemination to the public" means making information "easily accessible to recipients of the service in general". Where access requires registration or admission, it counts as public only if users are "automatically registered or admitted without a human decision or selection of whom to grant access". Interpersonal communication services such as email or private messaging "fall outside the scope of the definition of online platforms" because they are used "between a finite number of persons determined by the sender". Platform obligations can still apply where information reaches an unlimited audience, "such as through public groups or open channels". — [DSA Recital 14 (unofficial consolidated mirror)](https://www.eu-digital-services-act.com/Digital_Services_Act_Preamble_11_to_20.html); official text: [EUR-Lex Regulation (EU) 2022/2065](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2065) (it did not render in this session)
- **Art. 19.** Section 3 (online-platform obligations) does not apply to platforms that qualify as micro or small enterprises under Recommendation 2003/361/EC, "with the exception of Article 24(3)". The exemption continues for 12 months after a provider loses that status. It does not apply to VLOPs. — [Springlex DSA Art. 19](https://www.springlex.eu/en/packages/dsa/dsa-regulation/article-19/); [Prighter DSA Art. 19](https://prighter.com/resources/laws/dsa/articles/article-19)
- **Traficom (Digital Services Coordinator).** Traficom mainly supervises DSA compliance in Finland, with the Consumer Ombudsman and the Data Protection Ombudsman covering certain obligations. Hosting providers must offer a mechanism for anyone to report illegal content and confirm receipt where contact details were given. "The reporting obligation does not apply to micro or small enterprises." — [Traficom: hosting services](https://traficom.fi/en/data-economy-and-data-intermediation/hosting-services); [Traficom DSA Q&A](https://traficom.fi/en/data-economy-and-data-intermediation/questions-and-answers-about-digital-services-act); [Traficom: obligations of online platforms](https://traficom.fi/en/data-economy-and-data-intermediation/obligations-online-platforms)
- Arts. 16 (notice and action) and 17 (statement of reasons) sit in Chapter III Section 2, which applies to all hosting providers. Art. 19 exempts only Section 3. — Structure per [EUR-Lex DSA](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2065). This is my reading of the Regulation; the search results did not confirm it explicitly.
- **Interaction with the GDPR:** after Russmedia, hosting-liability exemptions reportedly do not shield GDPR controller duties for sensitive data in user content. — [Bird & Bird](https://cm.twobirds.com/en/insights/2025/cjeus-russmedia-decision-how-online-marketplace-platforms-could-be-held-liable-under-the-gdpr)

### Inferences
- **Classification by feature [NEEDS LEGAL REVIEW]:**
  - Invite-only friend groups with owner approval: likely *hosting only* for that content.
  - Public profiles, discoverable or open-join groups, or global or public leaderboards: likely *online platform* (but Art. 19 exempt while micro/small).
  - Joining by an open invite link with no human approval is a grey zone, given the Recital 14 "automatic admission" language.
- **Minimum build for launch, regardless of classification:**
  - an in-app "report content" flow that any user can reach (Art. 16), with a confirmation of receipt;
  - a reasoned notice to the poster when content is removed or restricted, or an account is suspended (Art. 17);
  - a single point of contact for authorities and for users (Arts. 11–12);
  - T&Cs that explain moderation policies and tools (Art. 14);
  - a process to alert police for threats to life or safety (Art. 18).

  This overlaps with Apple guideline 1.2 (Q9), so one implementation covers both.
- As a micro/small online platform, the app would be exempt from Art. 28 (protection of minors), dark-pattern Art. 25, internal complaint handling (Art. 20) and so on. Art. 24(3) (giving user numbers to the DSC on request) still applies. The Commission's Art. 28 guidelines and the proposed EU KIDS Act (Q8) still set the expected standard.

### Gaps
- I did not re-fetch the official EUR-Lex text of Arts. 11–18 or the Commission's July 2025 Art. 28 guidelines on minors.
- No Traficom guidance was found on whether invite-only friend groups in a consumer app are "public".

## 5. Consumer law for subscriptions (Finland/EU): withdrawal, auto-renewal, cancellation button, price indication, Digital Fairness Act status

### Takeaway
From **19 June 2026**, Finnish online traders must provide a clearly labelled, easy-to-find **withdrawal function** (the "cancel button" from Directive (EU) 2023/2673, inserted into the Consumer Rights Directive and Finland's Consumer Protection Act). It must be available in the same interface (website **or app**) where the contract is concluded. Separately, the Finnish Consumer Ombudsman enforces the principle that ending an ongoing subscription must be as easy as starting it (Ruutu 2024, Elisa 2025). Finland applies the Omnibus "lowest price in the prior 30 days" rule **to goods, not services**, according to KKV. The **Digital Fairness Act was proposed on 11 Nov 2026** and is not law. It targets subscription traps, dark patterns, addictive design and unfair personalisation, and is not expected to apply before about 2028.

### Cited Findings
- **Withdrawal function.** KKV and the Consumer Ombudsman say online traders must implement the withdrawal function "by 19 June 2026". It must be easy to find in the same service where the contract is made, e.g. "on the website or in the app". In practice it is a button. It is in addition to existing withdrawal methods (form, email). The reform applies to contracts concluded on or after 19.6.2026. — [Taloustaito, 2026](https://www.taloustaito.fi/Rahat/2026/hutiostos-verkkokaupassa-selkea-peruutustoiminto-tulee-kayttoon-kesakuussa/); [Suomen Yrittäjät](https://www.yrittajat.fi/uutiset/yrittaja-onko-sinulla-verkkokauppa-enaa-viikkoja-aikaa-laittaa-tama-toiminto-kuntoon/); [Parliament committee report TaVM 20/2025 (Edilex)](https://www.edilex.fi/mt/tavm20250020). The exact section numbers in the Consumer Protection Act (38/1978) were not confirmed against Finlex. One legal-advice source cites ch. 6a s. 12a, which is the financial-services chapter, so the general ch. 6 provision needs checking. — [Minilex](https://www.minilex.fi/node/107322)
- **Ongoing subscriptions.** The Consumer Ombudsman says ending a long-term contract should be as effective and effortless as making it. KKV intervened against Ruutu+ (2024: cancellation needed several steps and declining retention offers) and against Elisa (2025: broadband could not be cancelled online). If practices are not fixed, the Ombudsman can ask the Market Court for a penalty fee. — [KKV press release, Ruutu+](https://kkv.fi/en/current/press-releases/the-consumer-ombudsman-intervened-in-the-difficulty-of-terminating-the-ruutu-streaming-service); [KKV press release, Elisa](https://www.kkv.fi/en/current/press-releases/termination-of-elisas-broadband-service-too-complicated-consumer-ombudsman-demanded-changes/); [Verkkouutiset](https://www.verkkouutiset.fi/a/tuntuuko-palvelun-irtisanominen-vaikealta-nain-pidat-oikeuksistasi-kiinni/)
- **Price-reduction rule (Omnibus, Price Indication Directive Art. 6a).** KKV: "The obligation to indicate the lowest price applies to goods, but not to services." — [KKV: Discounts](https://kkv.fi/en/consumer-affairs/marketing-sales-and-indicating-prices/discounts). The Market Court has enforced the 30-day rule against Elisa. — [KKV press release](https://www.kkv.fi/en/current/press-releases/market-court-prohibits-elisa-from-circumventing-discount-sale-rules/)
- **Digital Fairness Act.** Adopted by the Commission on **11 Nov 2026**, jointly with a Simplification Directive. It covers difficult cancellation, automatic renewals, free trials converting to paid without consent, dark patterns and addictive design, unfair personalisation exploiting vulnerabilities, influencer marketing, dynamic or misleading pricing, and access to human customer service. It aims to protect vulnerable consumers and children. — [European Commission DFA page](https://commission.europa.eu/law/law-topic/consumer-protection-law/digital-fairness-act_en); [EP Legislative Train](https://www.europarl.europa.eu/legislative-train/package-consumer-protection/file-digital-fairness-act)
- Secondary sources report the following, not verified against the proposal text:
  - The DFA is COM(2026) 1100, a *regulation* replacing the UCPD, applying 12 months after entry into force.
  - It would ban drip pricing.
  - For digital subscriptions, the 14-day withdrawal right would become a right to cancel within the first month by paying that month's fee.
  - It would come with a CPC revision giving the Commission direct enforcement powers.
  - It is not expected in force before 2028.

  — [Captain Compliance](https://captaincompliance.com/news/eu-digital-fairness-act-proposal-official-text/); [Lexology](https://www.lexology.com/library/detail.aspx?g=4b10808b-9096-46fb-8376-e8b42d62f111); [Transition Pathways (EU)](https://transition-pathways.europa.eu/retail/legislation/commission-proposes-digital-fairness-act-tackle-unfair-online-commercial). **Virtual currencies:** the Commission page I read did not mention them, and I found no confirmation that the proposal covers them.

### Inferences
- **If subscriptions are sold via Apple/Google In-App Purchase**, the app store processes payment and handles refunds. It is unclear which party is the "trader" responsible for the withdrawal function and the CRD information duties for an in-app subscription. **[NEEDS LEGAL REVIEW]** In any case, provide in the app:
  - a visible "Manage/cancel subscription" entry that deep-links to the store's subscription settings;
  - clear auto-renewal disclosures (price, period, renewal date, how to cancel) before purchase;
  - a reminder before a free trial converts.
- **If subscriptions are sold on the web** (link-out or web checkout, see Q9), the app company is clearly the trader. It must then provide:
  - the 19 June 2026 withdrawal function;
  - the 14-day withdrawal information, including the express-consent and acknowledgement flow if service starts immediately;
  - cancellation as easy as sign-up, with no retention-offer mazes (Ruutu precedent).
- Discount marketing for a subscription is a "service" in Finland, so the 30-day rule technically does not apply. The misleading-pricing rules (UCPD / Consumer Protection Act ch. 2) still do. Show real reference prices.
- **Product design hedge against the DFA:** avoid confirm-shaming, pre-ticked upsells, hidden renewal terms, streak-loss guilt prompts tied to payment, and fake urgency. These are named DFA targets and will likely be enforcement priorities before the DFA is adopted.

### Gaps
- I did not read the DFA proposal text (COM(2026) 1100), so its provisions on in-app purchases, virtual currencies, addictive design and minors are unconfirmed.
- I did not verify the exact Finnish statutory wording or section of the withdrawal-function provision, or KKV's own guideline page.
- I did not verify Apple's and Google's EU merchant-of-record and refund/withdrawal terms in this session.

## 6. European Accessibility Act (from 28 June 2025) and Finland's implementation

### Takeaway
Finland implemented the EAA mainly through a new **chapter 3a of the Act on the Provision of Digital Services (306/2019, "digipalvelulaki")**, which applies from **28 June 2025** to e-commerce services, among others. "E-commerce services" are services provided at a distance through websites and **mobile apps** with a view to concluding consumer contracts. An app selling subscriptions in-app is therefore plausibly in scope for its purchase flow. However, **microenterprises providing services (fewer than 10 employees and annual turnover or balance sheet of €2 million or less) are exempt**, so an early-stage startup is likely exempt until it grows. **[NEEDS LEGAL REVIEW]**: scope when purchases go through Apple/Google IAP.

### Cited Findings
- Finland amended the digipalvelulaki (306/2019) with chapter 3a on accessibility of certain digital services: passenger transport, e-books and e-commerce services. The amending laws entered into force 1.2.2023, and application started 28.6.2025. — [Government bill HE 41/2022 (Edilex)](https://www.edilex.fi/he/20220041); [Your Europe: accessibility requirements (FI)](https://europa.eu/youreurope/business/selling-in-eu/selling-goods-services/accessibility/indexamp_fi.htm)
- The new requirements do not apply to microenterprises with fewer than 10 employees and turnover or balance sheet of no more than €2 million. Technical requirements reference EN 301 549 and WCAG 2.1. — [Saavutettavuusvaatimukset.fi (supervisory authority's site)](https://saavutettavuusvaatimukset.fi/en/requirements-act-provision-digital-services/obligation-notify-deficiencies-and-grounds-derogation); [Supervisor webinar slides, 31 Oct 2023](https://www.saavutettavuusvaatimukset.fi/app/uploads/2023/11/22123952/Webinaari-digipalvelulain-uusista-lisavaatimuksista_31102023.pdf)
- At EU level, "e-commerce services" covers services provided at a distance through websites and mobile apps at a consumer's request, with a view to concluding a consumer contract. Microenterprises providing services are exempt under EAA Art. 4(5). As of 2025 the Commission had not issued detailed guidance on the exemption criteria. — [Taylor Wessing, 2025](https://www.taylorwessing.com/en/interface/2025/accessibility/key-eu-accessibility-act-exemptions-and-the-challenges-they-pose); Ireland's regulator drafted microenterprise guidance. — [CCPC](https://www.ccpc.ie/business/enforcement/accessibility/european-accessibility-act-guidelines-for-microenterprises/)
- **Supervision: sources conflict.** One source says the Regional State Administrative Agency (ESAVI) accessibility supervision unit oversees digital services and Traficom oversees products. Another says Traficom supervises the online-store requirements. — compare [Crasman blog](https://www.crasman.fi/en/blogi/approaching-deadline-for-online-store-accessibility) with the search-result summaries of [Kuntaliitto](https://www.kuntaliitto.fi/sites/default/files/media/file/Muutokset%20digipalvelulakiin%20Kuntaliitto%20050623.pdf)

### Inferences
- Even if exempt, build to WCAG 2.1/2.2 AA from the start: Dynamic Type, VoiceOver/TalkBack labels, contrast, no colour-only leaderboard cues, and accessible photo alt text. Retrofitting is costly, the exemption ends once the company passes 10 staff or €2M, and Apple/Google accessibility features help with review.
- If the company is not a microenterprise, the in-app purchase screens and pre-contract information are probably in scope even if Apple/Google process payment. Whether the "e-commerce service" is the developer's or the store's is unsettled. **[NEEDS LEGAL REVIEW]**
- An accessibility statement or "information on how the service meets accessibility requirements" (EAA Annex V) would be needed if in scope.

### Gaps
- The current Finnish supervisory authority for service accessibility is unclear. It may have changed with Finland's 2026 regional-administration reform (AVI functions moving to a new national agency); not verified.
- No Commission or Finnish guidance was found on fitness or other non-retail apps whose only "e-commerce" element is a subscription purchase.

## 7. EU AI Act (only relevant if AI recommendations are added)

### Takeaway
Workout or challenge recommendations are not a high-risk use under Annex III. The relevant AI Act duties are the **Art. 5 prohibitions** (applicable since 2 Feb 2025; e.g. manipulative techniques, exploiting age-related vulnerabilities) and **Art. 50 transparency** (applicable since **2 Aug 2026**; e.g. telling users they are talking to an AI chatbot "coach"). The **AI Omnibus (Regulation (EU) 2026/1744, in force 27 July 2026)** pushed Annex III high-risk obligations to **2 Dec 2027**. Separately, **Strava forbids using its API data in AI models**.

### Cited Findings
- The Digital Omnibus on AI was published as Regulation (EU) 2026/1744 on 24 July 2026 and entered into force 27 July 2026. It moved high-risk (Annex III) obligations to 2 Dec 2027, and those for AI embedded in regulated products to 2 Aug 2028. — [White & Case](https://www.whitecase.com/insight-alert/eu-ai-omnibus-enters-force-amending-ai-act); [Sidley, 22 June 2026 (provisional agreement)](https://datamatters.sidley.com/2026/06/22/eu-lawmakers-reach-provisional-agreement-to-delay-key-eu-ai-act-obligations/)
- Art. 50 transparency obligations became applicable 2 Aug 2026. Providers whose systems were already on the market have until 2 Dec 2026 for the Art. 50(2) machine-readable marking. The chatbot disclosure (Art. 50(1)) and deepfake disclosure (Art. 50(4)) were not delayed. — [Goodwin, Aug 2026](https://www.goodwinlaw.com/en/insights/publications/2026/08/alerts-technology-dpc-eu-ai-act-transparency-obligations-now-in-force); [Mayer Brown, July 2026](https://www.mayerbrown.com/en/insights/publications/2026/07/eu-ai-act-news-digital-omnibus-on-ai-new-guidance-on-risk-classification-gpai-and-transparency-obligations)
- Strava's terms "explicitly prohibit third parties from using any data obtained via Strava's API in artificial intelligence models". — [Strava press release, Nov 2024](https://press.strava.com/articles/updates-to-stravas-api-agreement)

### Inferences
- A rules-based or simple ML recommender of challenges is low-risk under the AI Act. Duties would be:
  - Art. 50 disclosure if there is a conversational "AI coach";
  - labelling of AI-generated images or text;
  - avoiding manipulative "nudges" toward minors (Art. 5) and addictive patterns (also DFA and KIDS Act).
- GDPR Art. 22 and profiling transparency still apply to personalisation, and Art. 9 applies if health data is used.
- Keep Strava-sourced data out of any AI pipeline, including RAG and LLM context windows, per secondary reports of the 2026 API policy (see Q10).

### Gaps
- I did not verify how the Omnibus changed the Art. 4 AI-literacy duty, or the final text of the amended articles.

## 8. Children: age limits, age-appropriate design; 13+ or 16+ in Finland?

### Takeaway
Finnish law allows a 13-year-old to consent to information society services (Art. 8 / DPA s. 5), but several factors point to launching **16+ (or 18+ for paid tiers)** as the lower-risk choice for an MVP:
- health-type data (Art. 9 explicit consent by minors is untested);
- DPIA "vulnerable data subjects" triggers;
- Apple and Google age-rating duties;
- the **EU KIDS Act proposal (17 Sept 2026)**: minimum age 15 for one's own social-media account, guardian-managed "mini accounts" for 13–14, and safety-by-design bans on addictive features for under-18s;
- Finland's own under-15 social media plans, still at working-group stage.

This is a product and risk judgement, not a legal requirement. **[NEEDS LEGAL REVIEW]**

### Cited Findings
- **EU KIDS Act proposal (Commission, Strasbourg, 17 Sept 2026):**
  - It "prohibits social media platforms from accessing children under the age of 13" and sets an "EU-wide minimum age" of **15** to open one's own account.
  - Children aged 13 to under 15 would use guardian-set-up "mini accounts" with limited social contacts and up to 1 hour/day.
  - Safety-by-design obligations apply to "all online services offering social media services, video sharing, online video games, AI companions and chatbots to users below the age of 18". They include bans on addictive features and profiling-based feeds, "infinite scroll without stopping points, reward tricks, and push notifications during sleeping hours", and unsolicited contact from strangers.
  - Minors' profiles must be private by default, with geolocation, camera and mic off. Services must offer block/mute and time-management tools.
  - Online services and app stores must use age assurance (e.g. the EU age verification app). Social media services must verify age at account opening.
  - It has been submitted to Parliament and Council and is not yet law.

  — [Commission press release IP/26/1890](https://ec.europa.eu/commission/presscorner/api/files/document/print/en/ip_26_1890/IP_26_1890_EN.pdf) (read directly)
- The European Parliament's non-binding resolution of Nov 2025 called for an EU-wide minimum age of 16 for social media, with access for 13–16-year-olds with parental consent. — [EP press release (FI)](https://www.europarl.europa.eu/news/fi/press-room/20251120IPR31496/parlamentti-sosiaalisen-median-kayton-alaikarajaksi-16-vuotta)
- **Finland:** the government set up cross-government work in 2026 on protecting children from social media harms. An interim report (June 2026) said proposals would be further assessed in autumn 2026. — [Valtioneuvosto: interim report](https://valtioneuvosto.fi/-/1271139/tyoryhman-valiraportti-lasten-ja-nuorten-suojelusta-sosiaalisen-median-haitoilta); [Valtioneuvosto](https://valtioneuvosto.fi/-/1271139/hallitus-haluaa-suojella-lapsia-sosiaalisen-median-aiheuttamilta-haitoilta). National recommendations (Opetushallitus, 2026) advise against personal smartphones and social media for children under 13. — [OPH, 2026](https://www.oph.fi/en/news/2026/recommendations-children-use-digital-devices-completed-personal-smartphones-not)
- **Conflicting report:** one Sept 2026 outlet says Finland dropped a planned under-15 ban after Finns Party opposition. — [Daily Northern](https://www.dailynorthern.com/30151/finland-drops-proposed-social-media-ban-for-under-15s/). I could not confirm this against a primary source. Ministry minutes reportedly note that national room for manoeuvre is narrow because of EU law.
- **Apple age ratings:** since July 2025, App Store ratings are 4+, 9+, 13+, 16+, 18+ (12+ and 17+ removed), with new questions including medical/health themes and in-app controls. — [Apple Developer news](https://developer.apple.com/news/?id=ks775ehf); [Apple upcoming requirements](https://developer.apple.com/news/upcoming-requirements?id=07242025a). Apple's Declared Age Range API returns an age range and is optional for developers. — [MacRumors, July 2025](https://www.macrumors.com/2025/07/25/apple-overhauls-app-store-age-ratings/)
- Apple's Oct 2026 EU terms add child-safety rules for payments: a parental gate for under-18s in alternative-payment or link-out apps, and no link-outs for under-13s. — [Apple Newsroom, Aug 2026](https://www.apple.com/newsroom/2026/08/apple-announces-changes-for-apps-in-the-european-union/)

### Inferences
- Under the KIDS Act's wide definition, a friend-group fitness feed with comments could arguably be a "social media service". **[NEEDS LEGAL REVIEW]** once the proposal text is available. If so:
  - streaks, badges and leaderboards could be read as "reward tricks" for under-18 users;
  - push notifications at night would be restricted;
  - minors' profiles would have to be private by default.
- **Recommendation for the MVP (inference):**
  - Set a **16+ minimum age** and Apple rating 16+, collected via a neutral date-of-birth/age gate.
  - Do not offer under-16 accounts or target schools.
  - Make all profiles friends-only by default anyway.
  - Plan a later "teen mode" (13–15) only once the KIDS Act text settles, with guardian linkage, no public leaderboards, notification quiet hours and no streak pressure.
- A 13+ launch is legally possible in Finland. It would require age-appropriate design work, guardian-consent mechanics for any consent-based processing of under-13s (if ever allowed), and a DPIA covering children.

### Gaps
- I have not read the KIDS Act legislative text (definitions of "social media service", the SME treatment, application dates).
- Finland's current position on its own under-15 restriction is unclear, and the sources conflict.
- Whether a 13–15-year-old can give valid Art. 9(2)(a) explicit consent in Finland: no authoritative source found.

## 9. App Store and Google Play requirements

### Takeaway
Both stores require:
- **in-app account deletion**; Google also requires a web deletion link;
- **UGC safeguards**: filtering, reporting, blocking, published contact info;
- strict **health-data limits**: no advertising or data-mining use of HealthKit data and no PHI in iCloud (Apple); the Health apps declaration and treating Health Connect data as sensitive (Google).

Google Fit APIs are **supported only until the end of 2026**, so use Health Connect or the Google Health API. **EU commissions as of Dec 2026:**
- **Apple** (new unified EU terms, effective 1 Oct 2026): 26% standard IAP; **15% for Small Business Program members and for auto-renewable subscriptions after year one**; 20%/10% with alternative in-app payment; 15%/10% for link-outs; 5% Core Technology Commission (CTC) for alternative distribution.
- **Google Play** (from 30 June 2026 in the EEA): subscriptions carry a **10% service fee plus a 5% billing fee** when using Play Billing.

### Cited Findings
- **Apple 1.2 UGC:** apps must include "A method for filtering objectionable material", "A mechanism to report offensive content and timely responses to concerns", "The ability to block abusive users", and "Published contact information". — [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- **Apple 5.1.1(v):** "If your app supports account creation, you must also offer account deletion within the app." — [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- **Apple 5.1.3 Health:**
  - Apps may not use or disclose health, fitness or medical data "for advertising, marketing, or other use-based data mining purposes other than improving health management, or for the purpose of health research, and then only with permission".
  - Apps "must not write false or inaccurate data into HealthKit … and may not store personal health information in iCloud".
  - Apps must disclose the specific health data collected.
  - 5.1.2(vi) bars HealthKit data use for marketing, advertising or data mining, including by third parties.

  — [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- **Apple 3.1.2 Subscriptions:** the period must be at least 7 days and available across all of the user's devices; ongoing value is required; "clearly describe what the user will get for the price" before asking to subscribe. — [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/). 5.1.1(ix) requires apps in "highly regulated fields (such as … healthcare …) or that require sensitive user information" to be submitted by a legal entity, not an individual. — same source
- **Apple EU business terms (effective 1 Oct 2026; DPLA updated 18 Aug 2026):**
  - IAP: 26%, or 15% for Small Business Program / Mini Apps / Video Partner participants and auto-renewable subscriptions after the first year.
  - Alternative in-app payment: 20%/10%.
  - Link-out to web purchase: 15%/10%, for sales within 7 days of the link tap.
  - CTC: 5% on digital sales through alternative marketplaces or web distribution, waived for small developers (<€10M global revenue and <€1M lifetime EU marketplace fees).
  - The Initial Acquisition Fee and Store Services Fee are eliminated.
  - Developers must keep their payment options for 12 months and report alternative-payment sales monthly.

  — [Apple Developer: Changes for apps in the EU](https://developer.apple.com/support/apps-in-the-eu/); [Apple Newsroom, Aug 2026](https://www.apple.com/newsroom/2026/08/apple-announces-changes-for-apps-in-the-european-union/). Apple says the changes "resolve Apple's disagreements with the Commission over business terms" (newsroom).
- **Google Play fees.** Announced 4 March 2026:
  - a 5% billing rate in the EEA, UK and US for Play Billing, separate from the service fee;
  - a 10% service fee for recurring subscriptions;
  - IAP service fee for new installs reduced to 20%, with 15%/20% for program participants;
  - alternative billing and external links allowed;
  - rollout by 30 June 2026 in the EEA, UK and US;
  - Google says it resolved its disputes with Epic worldwide.

  — [Android Developers Blog, 4 Mar 2026](https://android-developers.googleblog.com/2026/03/a-new-era-for-choice-and-openness.html). Google's help page: auto-renewing subscriptions are "10% plus a 5% billing fee" for new and existing installs in the EEA, effective 30 June 2026. — [Play Console Help: service fees](https://support.google.com/googleplay/android-developer/answer/112622). Third-party summaries of the EEA External Offers program fees conflict with each other. — [Strataigize](https://www.strataigize.com/insights/google-play-external-payments-fee-changes-2026/); [Coda docs](https://docs.coda.co/coda-links/overview/googles-requirements-for-linkout-enabled-regions)
- **Google Play account deletion:**
  - apps with account creation must "provide users with an in-app path to delete their app accounts and associated data" and "a web link resource where users can request app account deletion";
  - this must be declared in the Data safety form;
  - retention is allowed for security, fraud prevention or regulatory compliance, if disclosed;
  - enforcement since 31 May 2024.

  — [Play Console Help: account deletion](https://support.google.com/googleplay/android-developer/answer/13327111)
- **Google Play Health apps policy:**
  - all developers must complete the **Health apps declaration form**;
  - "Data accessed through Health Connect Permissions is regarded as personal and sensitive user data";
  - a privacy policy must cover health-data handling;
  - request only necessary permissions;
  - non-medical apps must state they are "not a medical device…".

  — [Play Console Help: Health apps](https://support.google.com/googleplay/android-developer/answer/16679511)
- **Google Fit deprecation:** "The Google Fit API (including the REST API) will only be supported until the end of 2026." Migrate to the Google Health API (cloud, Fitbit/Google devices) or Health Connect (on-device). Health Connect needs a Play Console health apps declaration and uses on-device permissions, not OAuth. — [Android Developers: Fit migration guide](https://developer.android.com/health-and-fitness/health-connect/migration/fit)

### Inferences
- **Launch checklist from platform rules:**
  1. In-app account deletion that deletes server data, plus a web deletion URL for Google.
  2. Report and block on every post, comment, photo and user.
  3. A profanity and image filter, e.g. on-device or EU-hosted moderation. Note the GDPR Art. 9 and Russmedia issues if photos are scanned.
  4. Support contact in-app and on the store listing.
  5. A subscription paywall showing price, period, auto-renewal terms, and Terms/Privacy links.
  6. No HealthKit data in ad SDKs or analytics. Do not store HealthKit data in CloudKit/iCloud; use EU server storage with consent.
  7. Complete the Play Data safety form and the Health apps declaration.
  8. Do not integrate Google Fit.
- **Commission choice:**
  - For a small EU developer, Apple IAP at 15% (Small Business Program) is the simplest. Link-out to web checkout costs 10–15% to Apple, plus payment processor fees, VAT handling, and the developer's own consumer-law duties (Q5).
  - On Google, subscriptions with Play Billing cost 10% + 5% = about 15% in the EEA.
  - Being the merchant of record yourself increases legal workload (withdrawal button, VAT OSS, invoices).
- The app likely needs to be published by a company (Oy), not an individual, given 5.1.1(ix) "sensitive user information".

### Gaps
- I could not read the end of the Apple guidelines page (after 5.2.5) or the current DPLA Schedule 2 subscription-disclosure clauses.
- I did not read Google's Subscriptions policy text in this session.
- I did not verify the exact EEA fees when using alternative billing or external offers on Google Play.
- No 2026 change to Apple's age-assurance requirements for EU developers was found.

## 10. Third-party fitness data APIs: Strava, Garmin, Polar, Suunto

### Takeaway
**Strava's terms block the core social use case:** "Strava Data provided by a specific user can only be displayed or disclosed in your Developer Application to that user". Imported Strava activities **cannot be shown to a group, feed or leaderboard**. Strava also bans AI use and apps that "compete with or replicate Strava functionality". **Garmin's** Connect Developer Program (free for approved businesses; server-to-server) reportedly **paused new applications in 2026**. The Finnish brands are more accessible: **Polar AccessLink** (any registered Polar Flow user can create a client under Polar's API licence, last updated 22 Aug 2025) and **Suunto's API** (offered to companies building public apps, via application). Apple HealthKit and Health Connect remain the most practical import routes.

### Cited Findings
- **Strava API Agreement (2026), "Effective Date: June 1, 2026":**
  - "Strava Data provided by a specific user can only be displayed or disclosed in your Developer Application to that user."
  - Data about other users may not be displayed even if publicly viewable.
  - "You may not create applications that compete with or replicate Strava functionality."
  - Use is subject to undisclosed "volume limits".
  - On termination, all Strava data must be deleted and the deletion certified.
  - Strava may audit apps and introduce pricing, including for business users.

  — [Strava API Agreement](https://www.strava.com/legal/api)
- **Strava Nov 2024 update (effective 11 Nov 2024):** third-party apps may only display a user's activity data to that user, to stop data being surfaced to others "in a public feed"; AI use of API data is prohibited. Strava estimated fewer than 0.1% of apps were affected, and said coaching and self-analysis tools remain allowed. — [Strava press release](https://press.strava.com/articles/updates-to-stravas-api-agreement)
- Reported by secondary sources, not verified against Strava's policy text:
  - In June 2026 Strava required a paid Strava subscription for "Standard Tier" developers (dates reported as 1 June or 30 June 2026).
  - It banned routing data through intermediaries/aggregators, no-code AI platforms and MCP servers (reported as Policy s. 5.16).
  - It extended the AI ban to inference and RAG (reported as s. 5.3).

  — [TechRepublic](https://www.techrepublic.com/article/news-strava-api-scraping-crackdown/); [Sahha blog](https://sahha.ai/blog/strava-api-changes-2026/); [Intervals.icu forum](https://forum.intervals.icu/t/strava-api-update-new-terms-subs-required-for-api-access/130240); [Strava community thread on AI inference](https://communityhub.strava.com/developers-api-7/ai-inference-with-strava-data-is-it-prohibited-under-the-new-api-agreement-13256)
- **Garmin:** the Connect Developer Program offers server-to-server Activity API access with event-driven notifications. Approved businesses reportedly get free access; users must then authorise sharing. — [Garmin Activity API](https://developer.garmin.com/gc-developer-program/activity-api/); [Garmin program overview](https://developer.garmin.com/gc-developer-program/overview). Reports from 2026 say the application form was "temporarily paused" during program updates, with no reopening date. — [Terra blog](https://tryterra.co/blog/garmin-connect-developer-program-pause); [Garmin developer forum](https://forums.garmin.com/developer/connect-iq/f/discussion/434798/cannot-access-developer-program-application-form-under-construction). The Garmin FAQ page returned 404 for me, so the pause is not confirmed on an official page.
- **Polar AccessLink v3:**
  - any registered Polar Flow user can create an API client via the admin site;
  - it is governed by the Polar API Limited License Agreement (last updated 22 Aug 2025), accepted per corporate customer;
  - secondary sources say it is currently free, with Polar able to charge later, and that most data is available for only about 28–30 days.

  — [Polar AccessLink API v3](https://www.polar.com/accesslink-api/); [Polar API Agreement](https://www.polar.com/en/legal/polar-api-agreement); [Nirmitee guide, July 2026 (secondary)](https://nirmitee.io/blog/polar-api-integration-guide/)
- **Suunto API:** offered to "companies and organizations providing tools, apps or services for a public audience", not for personal use. Access is applied for by form with acceptance of the API agreement; approved apps are listed on suunto.com. — [Suunto API Zone](https://apizone.suunto.com/); [Suunto partner program news](https://www.suunto.com/News/suunto-welcomes-companies-to-join-its-partner-program-a-digital-ecosystem-for-sports-and-active-life/)

### Inferences
- **Do not build group feeds or leaderboards on Strava data.** Possible compliant patterns ([NEEDS LEGAL/CONTRACT REVIEW], or written confirmation from Strava):
  - (a) the user sees their own Strava import privately and then *manually confirms a check-in*, which only creates the app's own record (e.g. "Workout done, 30 min"). Whether derived data counts as "Strava Data" is unclear;
  - (b) use device-native sources (HealthKit, Health Connect) or brand APIs that allow sharing within the app's community;
  - (c) do not position the app as a Strava substitute (feeds, segments, kudos), given the no-compete clause.
- **Integration priority for Finnish users:** HealthKit and Health Connect first (they cover Garmin, Polar, Suunto and others indirectly when users sync to Apple Health or Health Connect). Then Polar AccessLink (Finnish brand, open self-serve). Then Suunto (partner application). Then Garmin (when applications reopen). Read each brand's licence for display-to-others, retention and AI clauses before building. Not verified for Polar or Suunto in this session.
- All of these imports are likely Art. 9 health data (Q1). Each needs explicit consent, minimisation (import only the fields the challenge needs, e.g. duration and type, not heart rate), and deletion when the connection is revoked.
- The EU Data Act (Regulation (EU) 2023/2854, applicable from 12 Sept 2025) may give users a right to have wearable "product data" shared with a third party such as this app. This could become an alternative to discretionary APIs. Unverified in this session; **[NEEDS LEGAL REVIEW]**. — [EUR-Lex Data Act](https://eur-lex.europa.eu/eli/reg/2023/2854/oj)

### Gaps
- I did not obtain the Strava Policy text (sections 5.3 and 5.16), current rate limits, or the developer-subscription pricing from primary sources.
- No official Garmin statement on the application pause or reopening was found.
- I did not read the Polar and Suunto licence clauses on showing a user's data to other users, AI use, and retention.
- I did not check whether any of these providers acts as a "data holder" under the Data Act for EU users, or how they handle Data Act requests in practice.

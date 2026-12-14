# Behavioural Science Evidence for a Social Fitness Group-Challenge App

Scope: evidence relevant to private friend groups, collective goals plus individual commitments, check-ins, leaderboards and gamification, designed for long-term physical activity (PA) rather than compulsive engagement, and without streak pressure, shame or rewards for excessive exercise.

How the evidence was checked (December 2026): Bibliographic details, sample sizes and effect sizes marked as verified were checked against the PubMed abstract (NCBI E-utilities), the Crossref DOI record or the publisher abstract. Anything I could not check against a primary record is marked **"not verified"**. Web search ran out of quota part-way through, so some 2020–2026 work was found by following PubMed "cited by" links from the core papers rather than by open search. That method may miss non-PubMed HCI and marketing papers (CHI, CSCW, JCR, JMR). Abbreviations: PA = physical activity; RCT = randomized controlled trial; SMD = standardized mean difference; g = Hedges' g; d = Cohen's d.

---

## 1. Self-determination theory (SDT), autonomy/competence/relatedness, and intrinsic vs extrinsic motivation

### Takeaway
Autonomous motivation (identified and intrinsic regulation) and the satisfaction of competence and relatedness needs are the most consistent psychological predictors of sustained exercise. Expected tangible rewards reduce free-choice intrinsic motivation in lab experiments, while informational positive feedback increases it. Field evidence on gym incentives shows little crowding-out, so this is a real but context-dependent risk, not an iron law. Self-quantification itself can reduce enjoyment.

### Cited Findings
- **Teixeira, Carraça, Markland, Silva & Ryan (2012), *Int J Behav Nutr Phys Act* 9:78. Systematic review** (66 empirical studies up to June 2011: experimental, cross-sectional and prospective, with quantitative vote-count summaries; no pooled effect size). The relation between autonomous motivation and exercise was consistently positive. Identified regulation predicted initial/short-term adoption more strongly, and intrinsic motivation predicted long-term adherence. Competence satisfaction and intrinsic motives (enjoyment, challenge, affiliation) positively predicted participation. Evidence on body/appearance motives and introjected regulation (guilt or pressure) was mixed. Limitations: mostly descriptive, non-experimental designs and self-reported PA. — [DOI 10.1186/1479-5868-9-78](https://doi.org/10.1186/1479-5868-9-78)
  - *Design implication:* Frame the product around enjoyment, personal meaning ("why I move") and friendship, not body or weight outcomes. Show competence through personal progress.
  - *Risk if misapplied:* Treating "motivation" as more nudges or points can add controlled (introjected or external) motivation that predicts short-term activity but not adherence.
- **Ng, Ntoumanis, Thøgersen-Ntoumani, Deci, Ryan, Duda & Williams (2012), *Perspect Psychol Sci* 7(4):325-340. Meta-analysis** (184 independent datasets in health care and health promotion). Practitioner autonomy support was associated with need satisfaction and autonomous motivation, and these were associated with better mental and physical health outcomes. Correlational path models. Pooled coefficients were not in the abstract (**not verified**). — [DOI 10.1177/1745691612447309](https://doi.org/10.1177/1745691612447309)
  - *Design implication:* Make the social environment (group admins, friends, app copy) autonomy-supportive: give choices and rationales, and avoid "should" and "must" language.
  - *Risk if misapplied:* Admin tools that let group owners pressure members (e.g., "call out" inactive members) are controlling social agents, which SDT predicts will undermine motivation.
- **Ntoumanis, Ng, Prestwich, Quested, Hancox, Thøgersen-Ntoumani, Deci, Ryan, Lonsdale & Williams (2021), *Health Psychol Rev* 15(2):214-244. Meta-analysis of SDT-based experimental interventions** (73 studies, health domain). The interventions produced small-to-medium changes in SDT constructs and in health behaviour, both at the end of the intervention and at follow-up, plus small gains in physical and psychological health. Changes in need support and autonomous motivation were associated with behaviour change; changes in controlled motivation and amotivation were not. Effects were "modest, heterogeneous". Exact pooled g values were not in the abstract (**not verified**). — [DOI 10.1080/17437199.2020.1718529](https://doi.org/10.1080/17437199.2020.1718529)
  - *Design implication:* Measure autonomous motivation (e.g., short BREQ-style items) in product research, not just DAU.
  - *Risk if misapplied:* Expecting large effects from "SDT-themed" features alone. The effects are modest and heterogeneous.
- **Deci, Koestner & Ryan (1999), *Psychol Bull* 125(6):627-668 (with commentary/discussion pp. 692-700). Meta-analysis of lab experiments** (128 studies). Engagement-contingent, completion-contingent and performance-contingent rewards undermined free-choice intrinsic motivation (d = −0.40, −0.36, −0.28). Tangible and expected rewards also undermined it. Positive feedback (verbal reward) *enhanced* free-choice behaviour (d = +0.33) and self-reported interest (d = +0.31). Tangible rewards were more harmful for children than for college students. Limitations: short lab tasks that were initially interesting, and free-choice measures over minutes, not months. — [DOI 10.1037/0033-2909.125.6.627](https://doi.org/10.1037/0033-2909.125.6.627)
  - *Design implication:* Prefer informational, specific positive feedback ("you walked 3 more days than last month") and unexpected recognition over expected, contingent tangible rewards (cash, prizes for every workout).
  - *Risk if misapplied:* Points and prizes paid for every check-in (engagement-contingent) are the reward type with the largest undermining effect in this meta-analysis.
- **Conflicting / qualifying evidence on crowding-out:**
  - Cameron & Pierce (1994, *Rev Educ Res*) and Eisenberger & Cameron (1996, *Am Psychol*) argued that undermining effects are narrow. These are cited here from memory (**not verified this session**). The 1999 paper was a direct rebuttal of them.
  - **Charness & Gneezy (2009), *Econometrica* 77(3):909-931. Two field experiments** paying participants to attend a gym several times within one month (sample details **not verified**). There were "marked attendance increases after the intervention", driven entirely by people who were not previously regular attendees, and weight, waist and pulse improved in study 2. Exact effect sizes were **not verified** (paywalled; publisher summary only). — [DOI 10.3982/ECTA7416](https://doi.org/10.3982/ECTA7416)
  - **Acland & Levy (2015), *Management Science* 61(1):146-160. Field experiment** on gym-attendance incentives. They found a significant post-intervention attendance increase (interpreted as habit formation), and subjects greatly over-predicted their future attendance. Neither the incentives nor the small post-treatment incentives "appear to crowd out existing intrinsic motivation". — [DOI 10.1287/mnsc.2014.2091](https://doi.org/10.1287/mnsc.2014.2091)
  - *Design implication:* Short-term incentives are not automatically harmful for previously inactive people. The risk is greatest for people already intrinsically motivated and for engagement-contingent rewards.
  - *Risk if misapplied:* Reading "no crowd-out in gyms" as licence to make rewards the core loop. The post-incentive effects in these studies were small and decayed (see §9 and §12).
- **Etkin (2016), *J Consumer Research* 42(6):967-984. Six experiments.** Measuring an activity (e.g., walking with a step count, reading) increased how much people did, but reduced enjoyment, continued engagement and subjective well-being. Measurement drew attention to output and made the activity "feel more like work". Limitations: short lab/field experiments with mostly student and online samples. I found no large replication (**replication status not verified**). — [DOI 10.1093/jcr/ucv095](https://doi.org/10.1093/jcr/ucv095)
  - *Design implication:* Make quantification optional or lightweight (e.g., "I moved today" check-ins that do not require metrics), and celebrate experiential reflections ("how did it feel?").
  - *Risk if misapplied:* Mandatory numeric logging for every activity may turn enjoyable exercise into "work", reducing long-term engagement even while short-term counts rise.
- **Kerner & Goodyear (2017), *Am J Health Educ* 48(5):287-297. Mixed-methods pre/post study, no control group** (84 adolescents aged 13-14 years, 8 weeks with a Fitbit). Need satisfaction and autonomous motivation fell significantly and amotivation rose significantly. Focus groups described short-term motivation through "competition, guilt, and internal pressure". Limitations: no control group, school setting, adolescents only. — [DOI 10.1080/19325037.2017.1343161](https://doi.org/10.1080/19325037.2017.1343161)
  - *Design implication:* Default to personalised targets, not normative ones (e.g., 10,000 steps). Avoid guilt-based notifications.
  - *Risk if misapplied:* Peer competition plus fixed normative targets gives a short-term lift followed by amotivation, especially in younger or less-fit users.

### Inferences
- The strongest design principle across §1 is to support autonomy (choice of goal, activity type and visibility), competence (personal-progress feedback, achievable goals) and relatedness (warmth, encouragement) rather than control (pressure, guilt, public shaming).
- Rewards are best used as informational, unexpected or one-off "boosts" (e.g., a comeback bonus, §10) rather than per-check-in payments.
- Etkin and Kerner & Goodyear suggest that measurement and comparison can lift short-run behaviour while eroding enjoyment. That pattern is exactly the "compulsive engagement vs long-term activity" trade-off the product wants to avoid.

### Gaps
- I did not verify exact pooled effect sizes for Ng 2012 and Ntoumanis 2021, or the counter-meta-analyses of Cameron and colleagues.
- I found no RCT testing SDT-designed *social fitness apps* specifically (friend groups and leaderboards) on long-term PA beyond 6–12 months.

---

## 2. Goal-setting theory, implementation intentions, group vs individual goals, commitment devices

### Takeaway
Specific, challenging, personally owned goals reliably improve PA, and goals work best when public and when they are group goals. If-then planning (implementation intentions) adds to this. In interdependent groups, "egocentric" individual goals can harm group performance, while "groupcentric" individual goals (maximise my contribution to the group) help. Hard commitment devices raise behaviour among those who take them up. However, take-up is low or poorly targeted, and some people choose commitments that make them worse off.

### Cited Findings
- **Locke & Latham (2002), *Am Psychol* 57(9):705-717. Narrative review of 35 years of goal-setting research.** Specific, difficult goals outperform "do your best" goals, moderated by commitment, feedback, ability and task complexity. — [DOI 10.1037/0003-066X.57.9.705](https://doi.org/10.1037/0003-066X.57.9.705)
  - *Design implication:* Every challenge should have a specific target and visible progress feedback.
  - *Risk if misapplied:* "Difficult" goals without ability calibration lead to failure, then disengagement (see §8, what-the-hell effect).
- **Epton, Currie & Armitage (2017), *J Consult Clin Psychol* 85(12):1182-1198. Meta-analysis of RCTs** (141 papers, 384 effect sizes, N = 16,523). The unique effect of goal setting on behaviour was d = 0.34 (95% CI 0.28-0.41). It was larger when the goal was difficult, set publicly, and **a group goal**. There was weaker evidence for a benefit from external monitoring by others without feedback. — [DOI 10.1037/ccp0000260](https://doi.org/10.1037/ccp0000260)
  - *Design implication:* Collective group goals and opt-in sharing of individual commitments within a private group are evidence-supported.
  - *Risk if misapplied:* "Public" should mean the user's chosen private group. Broadcasting individual failures widely moves from accountability into shame.
- **McEwan, Harden, Zumbo, Sylvester, Kaulius, Ruissen, Dowd & Beauchamp (2016), *Health Psychol Rev* 10(1):67-88. Meta-analysis of controlled trials of multi-component PA goal-setting interventions** (45 articles, 52 interventions, n = 5,912). Overall d = 0.552 (95% CI 0.43-0.67). Moderators were examined but not detailed in the abstract (**not verified**). — [DOI 10.1080/17437199.2015.1104258](https://doi.org/10.1080/17437199.2015.1104258)
  - *Design implication:* Combine goal setting with feedback, self-monitoring and review of goals (multi-component).
  - *Risk if misapplied:* The comparison is "goal setting vs no goal". It does not tell you that ever-harder goals are better.
- **Adams, Todd, Angadi et al. (2022), *Am J Prev Med* 62(2):e57-e68. 2×2 factorial RCT** (N = 512 insufficiently active adults, 1 year, accelerometer-measured). Adaptive (personalised, rolling) step goals beat static goals for engaging in any MVPA bout (OR 2.34 vs 1.66). Immediate reinforcement beat delayed reinforcement (+16.54 vs +9.91 MVPA min/day). — [DOI 10.1016/j.amepre.2021.09.014](https://doi.org/10.1016/j.amepre.2021.09.014)
  - *Design implication:* Individual commitments should adapt to each member's recent baseline (e.g., a percentile of the last few weeks), not a fixed number.
  - *Risk if misapplied:* Adaptive algorithms that only ratchet upward reward ever-more exercise. Cap targets and include deload/rest logic.
- **Kleingeld, van Mierlo & Arends (2011), *J Appl Psychol* 96(6):1289-1304. Meta-analysis of goal setting and group performance.** Group goals overall gave d = 0.56 (k = 49), and specific difficult group goals vs nonspecific gave d = 0.80 (k = 23). In interdependent groups, **"egocentric" individual goals (maximise own performance) had a strongly negative group-performance effect (d = −1.75, k = 6)**, while **"groupcentric" individual goals (maximise one's contribution to the group) were positive (d = +1.20, k = 4)**. Limitations: few studies per cell, mostly lab and work tasks, not exercise. — [DOI 10.1037/a0024315](https://doi.org/10.1037/a0024315)
  - *Design implication:* Frame individual commitments as "my contribution to our group goal" rather than "beat my friends".
  - *Risk if misapplied:* Pairing a collective counter with an individual ranking leaderboard creates egocentric goals that the meta-analysis links to worse group outcomes. The k is small, so treat this as a strong signal rather than a precise estimate.
- **Gollwitzer & Sheeran (2006), *Advances in Experimental Social Psychology* 38:69-119. Meta-analysis** (94 independent tests). Implementation intentions ("If situation Y, then I will do X") had a medium-to-large effect on goal attainment (d = 0.65). — [DOI 10.1016/S0065-2601(06)38002-1](https://doi.org/10.1016/S0065-2601(06)38002-1)
- **Bélanger-Gravel, Godin & Amireault (2013), *Health Psychol Rev* 7(1):23-54. Meta-analysis of implementation intentions for PA.** Metadata verified. The pooled effect for PA is commonly reported as small (around d ≈ 0.3) and smaller at follow-up, but **exact values not verified** (publisher page blocked). This is smaller than the cross-domain d = 0.65. — [DOI 10.1080/17437199.2011.560095](https://doi.org/10.1080/17437199.2011.560095)
  - *Design implication:* At commitment time, prompt a when/where/how plan ("Tuesday 7am, park run with Sam") and an if-then backup plan ("If it rains, I'll do 20 min at home").
  - *Risk if misapplied:* Expecting d = 0.65 for PA. PA-specific effects appear smaller and decay without reinforcement.
- **Commitment devices**
  - **Bryan, Karlan & Nelson (2010), *Annu Rev Econ* 2:671-698. Review.** It distinguishes hard commitments (financial or choice-restricting) from soft commitments (mainly psychological cost) and notes that soft commitments can resolve some of the dilemmas hard ones create. — [DOI 10.1146/annurev.economics.102308.124324](https://doi.org/10.1146/annurev.economics.102308.124324)
  - **Royer, Stehr & Sydnor (2015), *AEJ: Applied* 7(3):51-84. Workplace field experiment.** A 4-week gym incentive alone had only small lasting effects. Offering a self-funded commitment contract at the end of the program produced demand for commitment and "significant long-run changes, detectable even several years after". Take-up rate was **not verified** from the abstract. — [DOI 10.1257/app.20130327](https://doi.org/10.1257/app.20130327)
  - **Carrera, Royer, Stehr, Sydnor & Taubinsky (2022), *Rev Econ Stud* 89(3):1205-1244. Gym field experiment** (N = 1,248). There was high take-up of commitment contracts and significant increases in exercise. However, take-up was driven by noisy valuation and incorrect beliefs: about half of those who committed to *more* attendance also took commitments for *less* attendance. Take-up was barely associated with actual time inconsistency. Structural estimates imply that offering the contracts *lowered consumer surplus* compared with simple linear subsidies. — [DOI 10.1093/restud/rdab056](https://doi.org/10.1093/restud/rdab056)
  - *Design implication:* Offer soft commitments (a public pledge to the private group, a named buddy, an if-then plan) by default. Hard financial commitments should be opt-in, small and reversible (see §12).
  - *Risk if misapplied:* Users who misjudge their own self-control will over-commit and pay penalties. The welfare evidence suggests a product could profit from users' mistakes.

### Inferences
- The best-supported structure for the product is: a specific collective group goal, plus personalised, adaptive individual commitments framed as contributions, plus an if-then plan, plus progress feedback shared within the private group.
- Kleingeld's egocentric/groupcentric contrast is the strongest theoretical warning against default individual-ranking leaderboards inside cooperative groups.

### Gaps
- I did not verify Bélanger-Gravel's exact effect sizes or Royer et al.'s take-up rates.
- I found no PA-specific RCT that directly compares group goals with individual goals inside the same app.

---

## 3. Social influence on exercise: group dynamics, "true groups" and exercise contagion

### Takeaway
Social influence on exercise is reliably positive and mostly small to moderate. Task cohesion and family support show moderate-to-large associations with adherence. Groups that deliberately build cohesion appear to outperform both ordinary classes and solo programs. Large-scale observational data show exercise is socially contagious, and asymmetrically so: less-active friends pull more-active friends, not the reverse.

### Cited Findings
- **Carron, Hausenblas & Mack (1996), *J Sport Exerc Psychol* 18(1):1-16. Meta-analysis.** It covered social influence from important others, family, class leaders, co-exercisers, social cohesion and task cohesion, on exercise behaviour, cognitions and affect. Effects were generally small to moderate (ES .20-.50). Moderate-to-large ES (.50-.80) were found for family support with attitudes, **task cohesion with adherence**, important others with attitudes, and family support with compliance. Limitations: older, largely correlational studies, and the number of studies was not in the abstract. — [DOI 10.1123/jsep.18.1.1](https://doi.org/10.1123/jsep.18.1.1)
  - *Design implication:* Build task cohesion with shared purpose, collective goals, group identity (name, emblem) and shared rituals (weekly reflection).
  - *Risk if misapplied:* Cohesion can become conformity pressure. Highly cohesive groups can stigmatise members who fall behind.
- **Burke, Carron, Eys, Ntoumanis & Estabrooks (2006), "Group versus individual approach? A meta-analysis of the effectiveness of interventions to promote physical activity", *Sport & Exercise Psychology Review* 2(1). Meta-analysis. Not verified this session** (no DOI/abstract retrieved; details from memory). It reportedly found that "true groups" using group-dynamics strategies outperformed standard exercise classes and home-based programs with or without contact. **Effect sizes not verified.**
  - *Design implication:* Group-dynamics features (goal-setting together, distinctiveness, interaction, a sense of "we") are the active ingredient, not mere co-presence.
  - *Risk if misapplied:* A leaderboard of strangers is not a "true group". Do not expect group-dynamics effects from simple aggregation.
- **Irwin, Kurz, Chalin & Thompson (2016), *J Med Internet Res* 18(4):e87. "OurSpace" RCT** (n = 135 in same-sex dyads, lab plank task). It tested an online, group-dynamics-based team-building app against standard social support and individual control. Perceived cohesion was higher in the group-dynamics, low-presence condition. The full outcome was truncated in the retrieved abstract (**persistence results not verified**). — [DOI 10.2196/jmir.5342](https://doi.org/10.2196/jmir.5342)
- **Aral & Nicolaides (2017), *Nature Communications* 8:14753. Observational natural experiment** (about 1.1 million runners who ran more than 350 million km over 5 years on a global fitness-tracking network). Weather shocks were used as an instrument for friends' running. Exercise is socially contagious. **Less active runners influence more active runners, but not the reverse.** Men are influenced by both men and women, while women are influenced only by women. The data fit Embeddedness and Structural Diversity theories, not Complex Contagion. Magnitudes (km per km) were **not verified** from the abstract. Limitations: self-selected device users (runners), running only, and instrument assumptions. — [DOI 10.1038/ncomms14753](https://doi.org/10.1038/ncomms14753)
  - *Design implication:* Friend groups can spread activity. Visibility of friends' activity matters, and mixed-ability groups may motivate the more active members (who perhaps "defend" their position, consistent with upward-comparison threat).
  - *Risk if misapplied:* The asymmetry implies that less active members are *not* pulled up by seeing very active friends. Feeds dominated by high performers may do little for, or demotivate, the people who most need PA.
- **Althoff, Jindal & Leskovec (2017), "Online actions with offline impact", *WSDM '17* pp. 537-546. Observational analysis of a fitness app's social network.** Metadata verified. The findings (that forming new in-app social ties is associated with increased PA) are **not verified** from text this session. — [DOI 10.1145/3018661.3018672](https://doi.org/10.1145/3018661.3018672)

### Inferences
- "Group" effects depend on group *processes* (cohesion, shared goals, interaction), not on aggregating individuals. A private friend group with a shared goal is closer to a "true group" than public leaderboards are.
- Aral & Nicolaides' asymmetry is a direct argument against high-performer-centric feeds and for designs that make less-active members' contributions visible and valued.

### Gaps
- Burke et al. 2006 effect sizes and Harden et al.'s group-based PA reviews were not verified.
- I found no RCT that isolates "private friend group" vs "stranger group" in a PA app.

---

## 4. Competition vs cooperation vs support (STEP UP, Zhang/Centola, BE FIT and 2020–2026 trials)

### Takeaway
In the Penn Medicine Nudge Unit trial series, the effect depends on context. Competition produced the largest and most persistent effect among younger, mostly male, working-age adults (STEP UP). Support and competition (not collaboration) worked over 1 year in adults with diabetes. Family collaborative games worked in older adults (BE FIT). Support-partner games worked in older adults at risk of Alzheimer's disease. Effects always shrank after the game ended. A phenotype analysis shows competition helps only "extroverted and motivated" people, while all three formats helped less-active, less-social people. Peer comparison beat pure support in a student RCT, and support alone was no better than control there.

### Cited Findings
- **Patel, Small, Harrison et al. (2019), *JAMA Intern Med* 179(12):1624-1632. STEP UP 4-arm RCT** (n = 602 adults with BMI ≥ 25 in 40 US states; mean age 39; 70.9% male; 24-week intervention plus 12-week follow-up; wearable-tracked steps). Change in mean daily steps vs control during the intervention:
  - **Competition +920** (95% CI 513-1328)
  - **Support +689** (267-977)
  - **Collaboration +637** (258-1017)
  
  During follow-up (no game), only **competition** stayed significantly above control: **+569** (142-996, P = .009). Support was +428 (19-837, P = .04, reported as not significant under the authors' multiplicity threshold) and collaboration was +126 (−248 to 468). The game used points and levels "designed using insights from behavioral economics". It is widely described as loss-framed (points granted then lost for missed days), but that detail is **not verified** from the abstract. Limitations: mostly male, relatively young; the population was reportedly employees of one consulting firm that co-authored the study (**not verified** from abstract; Deloitte co-authors and conflicts are disclosed). — [DOI 10.1001/jamainternmed.2019.3505](https://doi.org/10.1001/jamainternmed.2019.3505)
  - *Design implication:* Competition can be offered as an opt-in mode. It is not a default supported for all users (see the phenotype result below).
  - *Risk if misapplied:* Generalising "competition wins" to older, female, less-active or anxious users, or to friend groups where losing is socially costly.
- **Chen, Changolkar, Navathe et al. (2020), *PLoS One* 15(10):e0239288. Secondary latent-class analysis of STEP UP.**
  - *Class 1, "extroverted and motivated":* only the competition arm increased steps (+945; 95% CI 352-1537), and this was **not sustained** at follow-up.
  - *Class 2, "less active and less social":* **all three arms** increased steps (support +1172, collaboration +1119, competition +1179), and all were **sustained** during follow-up.
  - *Class 3, "less motivated and at-risk":* no arm worked.
  
  Limitations: post-hoc, exploratory, same sample. — [DOI 10.1371/journal.pone.0239288](https://doi.org/10.1371/journal.pone.0239288)
  - *Design implication:* Let groups and individuals choose their challenge style (supportive, collaborative or competitive), and consider onboarding questions to suggest a mode.
  - *Risk if misapplied:* Forcing competition on "less social" or "at-risk" users. No format helped the at-risk class, so do not over-promise.
- **Patel, Small, Harrison et al. (2021), *JAMA Netw Open* 4(5):e2110255. 4-arm RCT** (n = 361 adults with uncontrolled type 2 diabetes; 1-year intervention; 56% women, 51% Black). Steps vs control over 1 year: **support +503** (95% CI 103-903), **competition +606** (201-1011), **collaboration +280** (−115 to 674, not significant). There were no differences in weight or HbA1c vs control. Only 1 possibly related adverse event (knee pain). — [DOI 10.1001/jamanetworkopen.2021.10255](https://doi.org/10.1001/jamanetworkopen.2021.10255)
  - *Design implication:* Support-based designs can be as effective as competition over a full year in an older, chronically ill, more diverse population.
  - *Risk if misapplied:* Assuming that collaboration (a shared team score) beats competition. In two Penn trials collaboration was the weakest arm, perhaps because of free-riding (see §5).
- **Patel, Benjamin, Volpp et al. (2017), *JAMA Intern Med* 177(11):1586-1593. BE FIT RCT** (200 adults in 94 families from the Framingham Heart Study; mean age 55.4; 12-week intervention plus 12-week follow-up). A family gamification arm (points and levels, designed for collaboration, accountability and peer support) was compared with individual feedback only.
  - *Intervention:* goal achieved on 0.53 vs 0.32 of participant-days (adjusted difference 0.27; 95% CI 0.20-0.33); steps 1661 vs 636 above baseline (adjusted difference +953; 505-1401).
  - *Follow-up:* still higher, but declined (0.44 vs 0.33 goal-days; +494 steps, 170-818).
  
  — [DOI 10.1001/jamainternmed.2017.3458](https://doi.org/10.1001/jamainternmed.2017.3458)
  - *Design implication:* Collaborative play inside pre-existing close-tie groups (families, close friends) has RCT support. This is the closest analogue to private friend groups.
  - *Risk if misapplied:* Family/friend accountability can tip into nagging. The trial did not measure relationship strain.
- **Zhang, Brackbill, Yang, Becker, Herbert & Centola (2016), *Prev Med Rep* 4:453-458. 4-arm RCT** (n = 790 university students, mean age 25.2; Philadelphia, 2014; duration not stated in the abstract, so **not verified**; outcome = exercise-class attendance). The arms were:
  - *Social comparison:* 6-person competitive networks with individual incentives
  - *Social support:* 6-person teams with team incentives
  - *Combined:* teams that could compare against 5 other teams
  - *Control*
  
  Mean weekly attendance was 35.7 (comparison), 38.5 (combined), 20.3 (control) and **16.8 (support)**. Attendance was 90% higher in the conditions with comparison (P = .003). **The support-only condition did no better than control** (numerically lower). Limitations: students, incentive-based attendance outcome, single site. — [DOI 10.1016/j.pmedr.2016.08.008](https://doi.org/10.1016/j.pmedr.2016.08.008)
  - *Design implication:* Team-vs-team comparison (combined) gives the motivational lift of comparison while keeping cooperation inside the team. This is a candidate format for "group vs group" challenges.
  - *Risk if misapplied:* Concluding that support is useless. In this design support meant anonymous team chat. In Patel's trials, a nominated support partner was effective.
- **Agarwal, Waddell, Small et al. (2021), *JAMA Netw Open* 4(7):e2116256. 3-arm RCT in veterans** (n = 180; BMI ≥ 25; 12-week intervention plus 8-week follow-up). Gamification with a support partner alone gave +433 steps (95% CI −337 to 1203, **not significant**). Gamification plus a loss-framed incentive ($120 allocated, $10 lost per missed weekly goal) gave **+1224** (451-1996), which was **not sustained** at follow-up (+564, −261 to 1389). Both arms had more goal-days. — [DOI 10.1001/jamanetworkopen.2021.16256](https://doi.org/10.1001/jamanetworkopen.2021.16256)
- **Greysen, Changolkar, Small et al. (2021), *JAMA Netw Open* 4(3):e210952. RCT after hospital discharge** (n = 232, 12 weeks). Gamification with a support partner had **no significant effect overall** (+270 steps, −214 to 754). A post-hoc subgroup with high social engagement (n = 76) showed +1125 (409-1841). — [DOI 10.1001/jamanetworkopen.2021.0952](https://doi.org/10.1001/jamanetworkopen.2021.0952)
- **Greysen, Oon, Harkins et al. (2024), *Alzheimer's & Dementia* 20(8):5450-5459. STEP 4Life RCT** (n = 94 older adults at genetic risk for Alzheimer's disease; mean age 70; 78% female; 12 weeks plus 3-week follow-up). A game with a support partner gave **+1699 steps/day** (1149-2249), sustained at +1219 (455-1983) in a short follow-up. — [DOI 10.1002/alz.14058](https://doi.org/10.1002/alz.14058)
- **Fanaroff, Patel, Chokshi et al. (2024), *Circulation* 149(21):1639-1649. BE ACTIVE RCT** (n = 1,062 patients at high cardiovascular risk; mean age 67; 61% female; 12-month intervention plus 6-month follow-up). Steps vs attention control during intervention: gamification +538 (186-890), loss-framed financial incentive +492 (140-844), **both +868** (516-1220). At follow-up only the combination remained significant: +576 (199-954); gamification alone was +460 (P = .017, not significant after multiplicity adjustment). — [DOI 10.1161/CIRCULATIONAHA.124.069531](https://doi.org/10.1161/CIRCULATIONAHA.124.069531)
- **Fanaroff, Coratti, Farraday et al. (2025), *J Am Heart Assoc* 14(24):e038921. GAMEPAD RCT** (n = 103 with peripheral artery disease; 16-week game plus 8-week follow-up). +920 steps during the intervention (−22 to 1861, P = .06) and **+1074 during follow-up** (133-2015, P = .03). — [DOI 10.1161/JAHA.124.038921](https://doi.org/10.1161/JAHA.124.038921)
- **Wang, Fang, Frank et al. (2023), *npj Digital Medicine* 6:4. Cluster micro-randomized trial of gamified team competition** (n = 1,779 medical interns). Team competition weeks increased steps by **+105.8/day** (SE 35.8). The effect fell by 14.5 steps per additional week (not significant) and was negatively moderated by intra-institutional competition (−90.3, not significant). The authors suggest "occasional competition breaks". — [DOI 10.1038/s41746-022-00746-y](https://doi.org/10.1038/s41746-022-00746-y)
- **Xiao, Yao, Cheng et al. (2025), *BMC Public Health* 26:135. Non-randomised quasi-experiment** (16 Shanghai workplaces, n = 680). WeChat team rankings plus individual top-performer cash rewards for 10,000 steps/day gave about +2,967 steps/day during 3 months. Effects **diminished after the intervention**, with no sustained BMI change. COVID lockdowns confounded follow-up. — [DOI 10.1186/s12889-025-25739-w](https://doi.org/10.1186/s12889-025-25739-w)

**Design implication (overall):** Offer support and collaborative modes by default for close-tie groups. Make competition an opt-in mode, ideally team-vs-team or "beat your own baseline". Schedule challenges in bounded seasons with breaks rather than as perpetual contests.

**Risk if misapplied (overall):** Every trial shows decay after the game ends. A permanently running competition to prevent decay risks compulsive engagement and burnout. Individual-ranking competition also likely harms the less-active members that Aral & Nicolaides and Chen et al. identify.

### Inferences
- Across trials, step gains of roughly +500 to +1,000/day during gamified social interventions are typical. Post-intervention retention is roughly half or less, and sometimes nil.
- Collaboration with a shared team score was the weakest arm in both STEP UP and the diabetes trial. This is consistent with social-loafing risk in additive tasks (§5), so collective counters need features that make each contribution identifiable and indispensable.
- Most of the robust evidence comes from one research group (Penn Medicine Nudge Unit / CHIBE) with a common game design. Their designs often included loss-framed points and a self-selected support partner, so generalisability to peer-designed friend groups is uncertain.

### Gaps
- I could not verify the exact game mechanics (loss-framing of points, level structure) from the abstracts.
- No trial I found measured harms of competition (anxiety, overtraining, injury, relationship strain). Absence of measured harm is not evidence of no harm.
- I found no RCT of friend-group apps (as opposed to researcher-assigned teams) with follow-up longer than 12 months.

---

## 5. Köhler effect, social loafing and free-riding in collective counters

### Takeaway
Social loafing (less effort in collective tasks) is robust when individual contributions are pooled and unidentifiable. The opposite, the Köhler motivation gain, appears when a weaker member's effort is *indispensable* to the team and comparison is upward to a slightly superior partner. The Köhler gain is moderate in meta-analysis (g = .60) and replicated in several short exergame lab studies, but not for exercise *intensity*, and inconsistently over time or by gender.

### Cited Findings
- **Karau & Williams (1993), *J Pers Soc Psychol* 65(4):681-706. Meta-analysis of social loafing.** Metadata verified. The study count (78) and the mean effect (d ≈ 0.44) are frequently cited but **not verified** from the primary abstract this session. Its Collective Effort Model predicts that loafing is reduced when contributions are identifiable and evaluable, the task is meaningful, the group is valued (friends), and contributions are indispensable. — [DOI 10.1037/0022-3514.65.4.681](https://doi.org/10.1037/0022-3514.65.4.681)
  - *Design implication:* Collective counters should show each member's contribution (identifiability) within the private group, credit consistency rather than volume, and set group goals that need breadth of participation (e.g., "everyone moves 3 days").
  - *Risk if misapplied:* Pure sum-of-minutes or sum-of-km counters let one very active member carry the group. Others free-ride, and the high-volume member is implicitly rewarded for excess.
- **Weber & Hertel (2007), *J Pers Soc Psychol* 93(6):973-993. Meta-analysis of motivation gains of inferior group members** (17 studies, N = 2,240). The overall Köhler gain was g = .60. It was moderated by task structure (conjunctive tasks are strongest), performance information, physical presence, gender and task type. — [DOI 10.1037/0022-3514.93.6.973](https://doi.org/10.1037/0022-3514.93.6.973)
- **Feltz, Kerr & Irwin (2011), *J Sport Exerc Psychol* 33(4):506-526. Lab experiment** (isometric planks with a virtual same-sex partner who was always superior; 4 conditions × gender). Persistence was greater in all partner conditions (coaction, additive, conjunctive) than in individual control. Conjunctive was not more motivating than additive or coaction. Sample size was not in the abstract (**not verified**). — [DOI 10.1123/jsep.33.4.506](https://doi.org/10.1123/jsep.33.4.506)
- **Irwin, Scorniaenchi, Kerr, Eisenmann & Feltz (2012), *Ann Behav Med* 44(2):151-159. RCT** (58 women, stationary bike at 65% of heart rate reserve, 6 sessions). Mean exercise time was 21.89 min in the conjunctive condition (partner indispensable), 19.77 min in coaction and **10.6 min alone** (p < .05). — [DOI 10.1007/s12160-012-9367-4](https://doi.org/10.1007/s12160-012-9367-4)
- **Feltz, Irwin & Kerr (2012), *J Diabetes Sci Technol* 6(4):820-827. Lab RCT** (n = 135; conjunctive partner exergame; varying partner discrepancy). Persistence change was +33.59 s with a partner vs −49.04 s alone (p < .001). — [DOI 10.1177/193229681200600413](https://doi.org/10.1177/193229681200600413)
- **Feltz, Forlenza, Winn & Kerr (2014), *Games Health J* 3(2):98-105** (n = 120). A Köhler gain appeared with all partner types, including software-generated ones, but was **largest with a (believed) live human partner**. — [DOI 10.1089/g4h.2013.0088](https://doi.org/10.1089/g4h.2013.0088)
- **Conflicting / boundary evidence:**
  - **Max et al. (2016), *Games Health J* 5(4):252-257** (n = 82, 12 sessions). There was a persistence gain only for **men** with a superior partner who showed fatigue (+12:32 min vs alone). **Women showed no effect.** — [DOI 10.1089/g4h.2016.0018](https://doi.org/10.1089/g4h.2016.0018)
  - **Samendinger et al. (2019), *J Sport Health Sci* 8(3):289-297** (n = 85 middle-aged adults, 6-day cycling). There was **no Köhler effect on exercise intensity**; enjoyment and self-efficacy related to effort. — [DOI 10.1016/j.jshs.2018.08.003](https://doi.org/10.1016/j.jshs.2018.08.003)
  - *Design implication:* Small, slightly-superior, indispensable partnerships (pairs or triads, "the team only scores if both of us show up") are the best-supported way to apply the Köhler effect. Real friends are better than bots.
  - *Risk if misapplied:* Conjunctive "weakest link" scoring can create pressure on, or blame of, the weakest member if visible to the whole group. Because Köhler gains concern persistence (duration), they can encourage pushing beyond safe limits. Lab sessions of minutes do not show long-term adherence.
- **Group vs individual incentives (field):**
  - **Kullgren et al. (2013), *Ann Intern Med* 158(7):505-514. RCT** (n = 105 obese employees, 24 weeks). A group incentive ($500/month split among group members meeting goals) beat both an individual incentive ($100/month) and control for weight loss (4.4 kg vs control, 3.2 kg vs individual). At 36 weeks the group arm still beat control (2.9 kg) but was not significantly better than the individual arm. — [DOI 10.7326/0003-4819-158-7-201304020-00002](https://doi.org/10.7326/0003-4819-158-7-201304020-00002)
  - **Halpern et al. (2015), *NEJM*** found group-oriented and individual-oriented smoking incentives were similar (13.7% vs 12.1% 6-month abstinence; see §12).

### Inferences
- For a collective counter, the evidence favours:
  - identifiable individual contributions, visible within the private group only;
  - group goals that require breadth of participation (counts of active members or days) rather than volume;
  - small sub-teams or buddy pairs where each person is indispensable;
  - framing weaker members' contribution as essential, not as a liability.
- Using conjunctive or weakest-link mechanics means accepting a trade-off between motivation gain and pressure on the weakest member. Softening options include "best 4 of 5 members count" or contributions measured against each member's own baseline.

### Gaps
- I did not verify the Karau & Williams effect sizes.
- I found no long-term (more than 12 weeks) field RCT of the Köhler effect in real friend groups using a consumer app.
- The Penn collaboration arms are suggestive but did not test identifiability directly.

---

## 6. Social comparison, leaderboards, and risks (discouragement, anxiety, compulsive exercise, disordered eating)

### Takeaway
Social comparison is a powerful motivator for some people (Zhang 2016, STEP UP competition) but works heterogeneously. PA apps rarely tailor comparison features. Cross-sectional studies consistently link fitness and diet tracking with disordered eating and compulsive exercise, especially when tracking is motivated by weight or shape. The two RCTs found **no** causal harm in low-risk or treatment-seeking samples, and a 2025 systematic review concludes that direction of causality is unknown. Qualitative and social-media evidence shows guilt, pressure and frustration with algorithm-set goals.

### Cited Findings
- **Festinger (1954), "A theory of social comparison processes", *Human Relations* 7(2):117-140. Theory.** People evaluate their abilities by comparing with similar others, with a unidirectional drive upward for abilities. — [DOI 10.1177/001872675400700202](https://doi.org/10.1177/001872675400700202)
  - *Design implication:* Comparison targets should be similar others (same group, similar baseline) or one's past self.
  - *Risk if misapplied:* Comparison with dissimilar, much fitter others produces discouragement rather than motivation.
- **Arigo, Brown, Pasko & Suls (2020), *J Med Internet Res* 22(3):e15642. Scoping meta-review** (26 reviews of PA apps). 31% (8/26) of reviews categorised app features as prompting social comparison. The authors note that comparison "may motivate PA for some people under some circumstances" and that improvements in PA are inconsistent. The paper asked whether apps tailor comparison features, but the abstract I retrieved was cut off before the result (the finding that tailoring is rare is **not fully verified**). — [DOI 10.2196/15642](https://doi.org/10.2196/15642)
  - *Design implication:* Make comparison opt-in and adjustable (e.g., compare with group average, past self, or "people like me"; hide ranks).
  - *Risk if misapplied:* One-size leaderboards motivate the top quartile and demotivate the rest.
- **Simpson & Mazzeo (2017), *Eating Behaviors* 26:89-92. Cross-sectional** (N = 493 college students). Calorie-tracker users had higher eating concern and dietary restraint. **Fitness tracking was uniquely associated with eating-disorder symptomatology** after adjustment. Limitations: cross-sectional, self-report, student sample. — [DOI 10.1016/j.eatbeh.2017.02.002](https://doi.org/10.1016/j.eatbeh.2017.02.002)
- **Plateau, Bone, Lanning & Meyer (2018), *Int J Eat Disord* 51(11):1270-1276. Cross-sectional** (N = 352 young adults). Users of monitoring tools had higher Compulsive Exercise Test and EDE-Q scores. **Frequency of activity-monitoring use correlated positively with compulsive exercise and eating psychopathology.** Those tracking for weight or shape reasons scored highest. — [DOI 10.1002/eat.22966](https://doi.org/10.1002/eat.22966)
- **Levinson, Fewell & Brosof (2017), *Eating Behaviors* 27:14-16. Cross-sectional, clinical** (N = 105 with eating disorders). About 75% used MyFitnessPal, and 73% of users perceived it as contributing to their eating disorder. — [DOI 10.1016/j.eatbeh.2017.08.003](https://doi.org/10.1016/j.eatbeh.2017.08.003)
- **Hahn, Hazzard, Loth et al. (2022), *Prev Med* 155:106967. Population-based cohort, cross-sectional analysis** (EAT 2010-2018, n = 1,446). Use of PA-focused (e.g., Fitbit) and diet-focused apps was associated with higher prevalence of disordered weight-control and muscle-building behaviours, not explained by adolescent behaviours. — [DOI 10.1016/j.ypmed.2022.106967](https://doi.org/10.1016/j.ypmed.2022.106967)
- **Hahn, Bornstein, Burnette, Loth & Neumark-Sztainer (2024), *J Eat Disord* 12:112. Mixed-methods longitudinal** (n = 138, 2018 to 2022). Using weight-related self-monitoring apps *for weight management* predicted increases in disordered weight-control behaviours (β = 0.894, p = .012). Interviewees described apps normalising restriction/binge cycles. — [DOI 10.1186/s40337-024-01069-x](https://doi.org/10.1186/s40337-024-01069-x)
- **Conflicting experimental evidence (no causal harm detected):**
  - **Hahn, Kaciroti, Eisenberg et al. (2021), *J Acad Nutr Diet* 121(12):2377-2388. RCT** (n = 200 low-risk undergraduate women, about 1 month of MyFitnessPal). No effect on eating-disorder risk, anxiety, depression, body satisfaction or PA. Limitations: low-risk sample, short duration, dietary (not fitness) tracking. — [DOI 10.1016/j.jand.2021.06.311](https://doi.org/10.1016/j.jand.2021.06.311)
  - **Jospe, Brown, Williams et al. (2018), *Obes Sci Pract* 4(3):283-288. RCT** (n = 250 adults with BMI ≥ 27 in weight-loss treatment, 12 months, 4 monitoring strategies vs control). No differences in EDE-Q, binge eating or excessive exercise. — [DOI 10.1002/osp4.168](https://doi.org/10.1002/osp4.168)
  - **Moody, Ross, Opitz et al. (2025), *Eur Eat Disord Rev* 33(6):1288-1313. Systematic review** (27 studies, narrative synthesis). Cross-sectional studies show "reasonably consistent" associations with global disordered eating, restraint, **excessive exercise** and disordered muscle-oriented behaviour, but "this association was not replicated in experimental research". Causality and direction cannot be concluded. — [DOI 10.1002/erv.70006](https://doi.org/10.1002/erv.70006)
  - **Wallace, Koebbel & Heath (2026), *J Health Psychol* 31(3):885-898. Systematic search and review** (15 studies, non-clinical adults). Themes included "disordered eating and compulsive exercise" alongside positive goal achievement. — [DOI 10.1177/13591053251351222](https://doi.org/10.1177/13591053251351222)
- **Ryan, Edney & Maher (2019), *BMC Psychology* 7:42. Cross-sectional** (N = 237 wearable users). Positive affect (empowerment, motivation, accountability) exceeded negative affect while wearing the device. **When users were unable to wear it, negative affect (guilt, anxiety, frustration) exceeded positive.** Low conscientiousness and low openness predicted more negative affect. — [DOI 10.1186/s40359-019-0315-y](https://doi.org/10.1186/s40359-019-0315-y)
- **Sheen, Porter, Papakonstantinou, Ceka & Bondaronek (2025), *Br J Health Psychol* 30(4):e70026. Machine-assisted topic analysis of social-media posts** (58,881 posts about the 5 most profitable fitness apps; 13,799 negative). Themes included inaccuracy in quantifying real activities, difficulty achieving algorithm-set goals, and negative impacts on emotions, motivation and engagement. The authors call for prioritising "well-being and intrinsic motivation over rigid, quantitative goals". — [DOI 10.1111/bjhp.70026](https://doi.org/10.1111/bjhp.70026)
- **Goodyear, Kerner & Quennerstedt (2019), *Sport, Education and Society* 24(3):212-225. Qualitative study of young people's wearable use** (surveillance, self-surveillance and resistance). Metadata verified; detailed findings **not verified** this session. — [DOI 10.1080/13573322.2017.1375907](https://doi.org/10.1080/13573322.2017.1375907). See also Kerner & Goodyear 2017 in §1 (amotivation, guilt and competition pressure).
- **Badau & Badau (2018), *Int J Environ Res Public Health* 15(12):2614. Cross-sectional** (241 PE and sports students). 8.3% met exercise-dependence criteria (EDS-21) and 13.4% on the CET. The link to technology use was weakly characterised (low-quality evidence). — [DOI 10.3390/ijerph15122614](https://doi.org/10.3390/ijerph15122614)

**Design implication (overall):**
- Never reward weight loss, calorie burn or maximum volume.
- Ask *why* users track and avoid weight/shape framing (motive predicts harm in Plateau 2018 and Hahn 2024).
- Provide rest-day credit, weekly caps on countable volume, and "hide numbers" modes.
- Include signposting to support (e.g., eating-disorder resources) and an easy way to pause tracking without penalty.
- Keep comparison opt-in and baseline-relative.

**Risk if misapplied (overall):** Two errors are possible. Over-reading the cross-sectional literature could lead to removing all tracking, although RCTs show no average harm and tracking aids PA (§11). Ignoring it could amplify harm in a vulnerable minority, for whom leaderboards that reward volume are the most plausible mechanism.

### Inferences
- Harm appears concentrated in subgroups: people tracking for weight or shape, those with existing eating-disorder risk, and possibly adolescents and people low in conscientiousness. Average-effect RCTs in low-risk samples cannot rule this out.
- Leaderboards ranked by volume (minutes, km, calories) are the feature most directly aligned with compulsive-exercise risk. Consistency-based or baseline-relative scoring with caps reduces the incentive for excess.

### Gaps
- **I found no peer-reviewed quantitative study specifically on Strava leaderboards/segments and harm** with verifiable details in this session (search quota exhausted). The Aral & Nicolaides data come from a running network, but harms were not studied.
- I found no RCT of leaderboards that measures anxiety, compulsive exercise or injury as outcomes.
- I found no evidence on upward vs downward comparison *within friend groups* specifically.

---

## 7. Gamification effectiveness for PA, the novelty effect and decay, reward schedules and ethics

### Takeaway
Meta-analyses agree that gamified PA interventions produce a small-to-moderate effect during the intervention (g ≈ 0.4 vs any control; about +490 steps/day vs non-gamified apps, rated "trivial" with high certainty). Effects at follow-up are small (g ≈ 0.15–0.20). Natural experiments (Pokémon GO) show novelty-driven gains vanishing within about 6 weeks. The broader gamification literature leans positive, but "the amount of mixed results is remarkable". Variable-ratio rewards (lotteries) did not outperform control in one PA RCT, and loss framing did.

### Cited Findings
- **Mazeas, Duclos, Pereira & Chalabaev (2022), *J Med Internet Res* 24(1):e26779. Meta-analysis of RCTs, 2010-2020** (16 studies, 2,407 participants). Overall g = 0.42 (95% CI 0.14-0.69). The effect was g = 0.58 (0.08-1.07) vs inactive controls and **g = 0.23 (0.05-0.41) vs active non-gamified PA interventions**. At follow-up (mean 14 weeks after the end), g = 0.15 (0.07-0.23). There were no moderation effects by age, gender or BMI. The authors argue this is "not just a novelty effect". A published comment (Hung & Kao 2022, JMIR 24(5):e36396) critiques the review; its **content was not verified**. — [DOI 10.2196/26779](https://doi.org/10.2196/26779)
- **Nishi, Kavanagh, Ramboanga et al. (2024), *eClinicalMedicine* 76:102798. Meta-analysis** (36 trials, 49 comparisons, n = 10,079; adults; at least 8 weeks; gamified vs non-gamified apps). **+489 steps/day (95% CI 64-914; GRADE high certainty), described as "trivial"**. Small reductions in BMI (−0.28), weight (−0.70 kg), body fat (−1.92%) and waist (−1.16 cm). — [DOI 10.1016/j.eclinm.2024.102798](https://doi.org/10.1016/j.eclinm.2024.102798)
- **Yu, Parry, Yu et al. (2025), *JMIR Serious Games* 13:e64410. Meta-analysis in cardiovascular disease** (6 RCTs). Short-term g = 0.32 (0.19-0.45) and follow-up (about 2.5 months) g = 0.20 (0.12-0.29). Steps +697/day (328-1066), but the prediction interval crosses zero (−121 to 1515). **"Feedback" was the most important game element.** — [DOI 10.2196/64410](https://doi.org/10.2196/64410)
- **Wang, Xu, Zhou, Li & Zheng (2025), *JMIR Serious Games* 13:e68151. Meta-analysis in children and adolescents** (16 RCTs, n = 7,472). MVPA SMD 0.15 (0.01-0.29). There was **no significant effect** on daily steps (SMD 0.22, −0.51 to 0.94) or on sedentary behaviour. — [DOI 10.2196/68151](https://doi.org/10.2196/68151)
- **Hamari, Koivisto & Sarsa (2014), "Does gamification work?", *Proc. 47th HICSS*, pp. 3025-3034. Literature review.** Metadata verified. It is commonly reported as reviewing 24 empirical studies and finding mostly positive but context- and user-dependent effects, with methodological weaknesses including short durations and novelty. **Counts and conclusions not verified** from text this session. — [DOI 10.1109/HICSS.2014.377](https://doi.org/10.1109/HICSS.2014.377)
- **Koivisto & Hamari (2019), *Int J Inf Manage* 45:191-210. Review** (N = 819 studies). Results "lean towards positive", but "the amount of mixed results is remarkable". Points, badges and leaderboards are the most common implementations, and health is a top context. — [DOI 10.1016/j.ijinfomgt.2018.10.013](https://doi.org/10.1016/j.ijinfomgt.2018.10.013)
- **Koivisto & Hamari (2014), *Computers in Human Behavior* 35:179-188, "Demographic differences in perceived benefits from gamification"** (survey of users of a gamified exercise service). Metadata verified. The finding usually cited, that perceived benefits decline with length of use (novelty), is **not verified** from text this session. — [DOI 10.1016/j.chb.2014.03.007](https://doi.org/10.1016/j.chb.2014.03.007)
- **Hamari (2017), *Computers in Human Behavior* 71:469-478. Field experiment on badges** (peer-to-peer trading service, not fitness). Metadata verified; findings **not verified** this session. — [DOI 10.1016/j.chb.2015.03.036](https://doi.org/10.1016/j.chb.2015.03.036)
- **Novelty and decay:**
  - **Howe, Suharlim, Ueda et al. (2016), *BMJ* 355:i6270. Difference-in-differences cohort** (n = 1,182 US adults aged 18-35 with iPhone step data). Pokémon GO players gained **+955 steps/day in week 1**, attenuating gradually, and were **back to baseline by week 6**. — [DOI 10.1136/bmj.i6270](https://doi.org/10.1136/bmj.i6270)
  - **Althoff, White & Horvitz (2016), *J Med Internet Res* 18(12):e315. Observational** (32,000 wearable users plus search logs). Over 30 days, highly engaged players gained +1,473 steps/day (more than 25%). The follow-up was too short to assess decay. — [DOI 10.2196/jmir.6759](https://doi.org/10.2196/jmir.6759)
  - **Wang et al. (2023)** (§4): the team-competition effect fell by about 14.5 steps per week-in-study (not significant).
- **Reward schedules:**
  - **Patel, Asch, Rosin et al. (2016), *Ann Intern Med* 164(6):385-394. 4-arm RCT** (n = 281 overweight/obese employees; 13 weeks plus 13-week follow-up; 7,000-step goal). Proportion of goal-days: control 0.30, gain $1.40/day 0.35, **lottery (variable reward, expected value about $1.40) 0.36**, **loss-framed 0.45**. Only the loss arm differed significantly from control (+0.16). Steps were not significant (+861, P = .056). **No arm differed from control during follow-up.** — [DOI 10.7326/M15-1635](https://doi.org/10.7326/M15-1635)
  - **Adams et al. (2022)** (§2): immediate reinforcement beat delayed (+16.5 vs +9.9 MVPA min/day).
- **Ethics:** **Kim & Werbach (2016), "More than just a game: ethical issues in gamification", *Ethics Inf Technol* 18:157-173. Conceptual analysis.** Metadata verified; it is understood to discuss exploitation, manipulation, harm and effects on character (**content not verified** this session). — [DOI 10.1007/s10676-016-9401-5](https://doi.org/10.1007/s10676-016-9401-5)

**Design implication (overall):**
- Use gamification mainly for clear feedback, progress and social meaning; feedback was the top element in Yu 2025.
- Run gamified challenges in seasons with natural endings, and plan for maintenance rather than permanent escalation.
- Avoid variable-ratio "loot" or lottery mechanics: they are ethically risky and added nothing over fixed rewards in Patel 2016.

**Risk if misapplied (overall):** Escalating gamification (new badges, more streaks, intermittent rewards) to fight decay is precisely the compulsive-engagement path. The meta-analytic evidence says long-term behavioural gains are small regardless.

### Inferences
- Realistic expectation: gamified social features can plausibly add a few hundred to about 1,000 steps/day while active, with roughly a third to a half retained after they stop. Retention is best documented in support/family designs (BE FIT), less-active/less-social phenotypes (Chen 2020) and older or clinical groups (GAMEPAD, STEP 4Life).
- The conflict between Mazeas ("not just novelty") and Howe/Wang (clear decay) is partly definitional. Structured RCT interventions with goal-setting retain small effects, while entertainment-led novelty fades fast.

### Gaps
- No peer-reviewed study tested variable-ratio reward mechanics for PA against fixed schedules on *long-term* PA or compulsivity.
- I could not verify the Hamari 2014 and Koivisto & Hamari 2014 details.
- I found no peer-reviewed data on gamification-driven *overexercise*.

---

## 8. Streaks, broken streaks, the "what-the-hell" effect, and flexible streaks / streak freezes

### Takeaway
Displaying an intact streak increases continued engagement, but highlighting a *broken* streak causes drop-off, and more so when people blame themselves. Allowing a broken streak to be "repaired" weakens the drop-off. Goals with built-in, limited "emergency reserves" (a skip budget) are preferred, produce more goal attainment, and raise rebound rates after a missed day. Habit research shows a single missed day does not derail habit formation, and flexible incentives beat rigid ones.

### Cited Findings
- **Silverman & Barasch (2023), "On or off track: How (broken) streaks affect consumer decisions", *J Consumer Research* 49(6):1095-1117. Seven experiments** (samples and effect sizes per study **not verified**).
  - Intact streaks highlighted in behavioural logs increase subsequent engagement relative to highlighted broken streaks, **independent of actual past behaviour**; only the representation in the log matters.
  - The mechanism is that a logged streak becomes a goal in itself.
  - The effect is *amplified* when the break is attributed to oneself and *attenuated* when a broken streak can be "repaired".
  - In university press coverage, the authors say that highlighting a recent failure "typically doesn't work".
  
  Limitations: mostly experimental and online samples, plus app data from consumer domains. Long-term PA was not measured. — [DOI 10.1093/jcr/ucac029](https://doi.org/10.1093/jcr/ucac029); press summary: [CU Boulder](https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions)
  - *Design implication:* If any streak-like display is used, make it forgiving: weekly rather than daily, with repair or "pause" options and external-attribution language ("life happens"). Never foreground the broken streak.
  - *Risk if misapplied:* Daily streaks create a goal (the streak) that displaces the real goal (health). They push exercise when ill, injured or exhausted, and make a single miss trigger abandonment.
- **Sharif & Shu (2017), *J Marketing Research* 54(3):495-509. Six studies.** Consumers prefer goals with an explicit "emergency reserve" (slack that has a psychological cost to use) over both easy and hard goals. Reserves increased persistence because people want to avoid using them. In a secondary summary of Study 1 (n = 100 diet-plan choice), 46% chose the reserve plan vs 29% easy and 25% hard. — [DOI 10.1509/jmr.15.0231](https://doi.org/10.1509/jmr.15.0231); secondary summary: [UCLA Anderson Review](https://anderson-review.ucla.edu/emergency-reserves/)
- **Sharif & Shu (2021), "Nudging persistence after failure through emergency reserves", *Organizational Behavior and Human Decision Processes* 163:17-29. Field step challenge plus experiments.** Metadata verified via Crossref. The following figures come from the **secondary** UCLA Anderson Review summary (**not verified against the paper**). In a month-long step challenge (more than 270 students and staff; goal = 120% of baseline steps), arms were Easy (5 days/week), Hard (7 days/week), Reserve-Weekly (7 days plus 2 skips/week) and Reserve-Monthly (7 days plus 8 skips/month). Reserve groups reached goals "up to 40 percent more" than Easy or Hard. **Rebound rates (meeting the goal on the day after a miss) were 55% (weekly reserve), 47% (monthly reserve), 44% (easy) and 37% (hard).** — [DOI 10.1016/j.obhdp.2019.01.004](https://doi.org/10.1016/j.obhdp.2019.01.004)
  - *Design implication:* Build weekly "rest tokens" or skip budgets into individual commitments (e.g., "5 of 7 days, with 2 flex days"). Reserves framed as emergency-only, without heavy cost, are the evidence-based version of "streak freezes".
  - *Risk if misapplied:* Selling skips (paid streak freezes) turns a self-regulation aid into a monetised anxiety loop. Treating unused reserves as "failure" recreates streak pressure.
- **Polivy & Herman (1985), "Dieting and binging: A causal analysis", *Am Psychol* 40(2):193-201.** This is the origin of the "what-the-hell"/counter-regulation pattern in restrained eaters: a perceived violation leads to abandoning restraint. — [DOI 10.1037/0003-066X.40.2.193](https://doi.org/10.1037/0003-066X.40.2.193). The specific "what-the-hell effect" label in goal pursuit is usually credited to Cochran & Tesser (1996, book chapter); **not verified**.
  - *Design implication:* Avoid all-or-nothing goal framing (e.g., "perfect week"). Show partial credit and "you're still on track for the month".
  - *Risk if misapplied:* Binary success/failure displays invite abandonment after the first miss.
- **Lally et al. (2010)** (§9): "missing one opportunity to perform the behaviour did not materially affect the habit formation process."
- **Beshears, Lee, Milkman, Mislavsky & Wisdom (2021), *Management Science* 67(7). Field experiment** (sample size **not verified** from abstract). Paying for gym visits within a fixed, planned daily 2-hour window ("routine" incentives) produced **fewer** visits than flexible incentives (any time), both during the intervention and after incentives ended. Routine-incentive recipients showed larger post-intervention decreases. — [DOI 10.1287/mnsc.2020.3706](https://doi.org/10.1287/mnsc.2020.3706)
  - *Design implication:* Reward consistency over the week, not rigid same-time daily behaviour.
  - *Risk if misapplied:* Strict "same time every day" rules for streaks or check-ins reduce exercise in this evidence.
- **Milkman et al. (2021)** (§10): the top intervention of 54 gave microrewards for **returning after a missed workout**. This is a direct counter-design to streak-loss.

### Inferences
- The evidence supports replacing daily streaks with *forgiving consistency metrics*: weekly targets with built-in flex days, rolling "X of last 4 weeks" consistency, comeback rewards, and repairable or pausable records. Framing should attribute misses to circumstances.
- Streak freezes are not directly tested in peer-reviewed PA studies. The closest evidence is emergency reserves (Sharif & Shu) and repairable streaks (Silverman & Barasch).

### Gaps
- **I found no peer-reviewed study of Duolingo-style streak freezes or of commercial app streak data.** Industry blog claims (e.g., about retention lifts from streak freezes) are not peer-reviewed and were not used.
- I did not verify the effect sizes or samples of the individual Silverman & Barasch studies, or the Sharif & Shu 2021 numbers against the paper itself.
- I found no study of streaks and harms (exercising while injured or ill) in fitness apps.

---

## 9. Habit formation (Lally, Kaushal & Rhodes, Buyalskaya et al., Gardner)

### Takeaway
Habits form gradually along an asymptotic curve and vary hugely between people: from about 18 to 254 days in Lally (median about 66 days per the full text), months for gym-going in Buyalskaya, and 4 to 335 days across a 2024 meta-analysis. The best predictors are consistent context cues (especially time and routine), simple behaviours and positive affect. A single miss does not matter. People who already have the habit respond less to interventions.

### Cited Findings
- **Lally, van Jaarsveld, Potts & Wardle (2010), *Eur J Soc Psychol* 40(6):998-1009. Intensive longitudinal study** (96 volunteers performing a self-chosen eating, drinking or activity behaviour daily in a consistent context for 12 weeks; 82 provided sufficient data; the model fitted for 62, with a good fit for 39). Time to 95% of the automaticity asymptote ranged from **18 to 254 days**. The **median of 66 days** is widely reported from the full text; it is **not stated in the abstract**. **Missing one opportunity did not materially affect habit formation.** Limitations: small, self-selected sample, self-report automaticity, many simple behaviours (water, fruit), and only some exercise behaviours, which appeared slower. — [DOI 10.1002/ejsp.674](https://doi.org/10.1002/ejsp.674)
  - *Design implication:* Communicate a realistic 2-6+ month horizon. Design for "most days in a consistent context", not perfection.
  - *Risk if misapplied:* Promising "21 days to a habit" or "66 days and you're done" sets up disappointment. Treating misses as failures contradicts the evidence.
- **Kaushal & Rhodes (2015), *J Behav Med* 38(4):652-663. Longitudinal cohort** (n = 111 new gym members over 12 weeks). **At least four exercise bouts per week for six weeks** was the minimum to establish an exercise habit. Habit and intention were parallel predictors of behaviour. Predictors of habit growth were consistency (β = .21), low behavioural complexity (β = .19), environment (β = .17) and affective judgements (β = .13). Limitations: single gym setting, short follow-up, self-report habit. — [DOI 10.1007/s10865-015-9640-7](https://doi.org/10.1007/s10865-015-9640-7)
  - *Design implication:* Early-phase challenges (first 6-8 weeks) should emphasise frequency, simplicity and enjoyment.
  - *Risk if misapplied:* Turning "4×/week" into a hard rule for everyone. It is an average threshold from one cohort.
- **Buyalskaya, Ho, Milkman, Li, Duckworth & Camerer (2023), *PNAS* 120(17):e2216115120. Machine-learning analysis of panel data** (more than 12 million gym check-in observations; more than 40 million hospital hand-washing observations). Habit was defined as the point where behaviour becomes highly predictable from context. **Gym habits typically take months; hand-washing takes weeks.** There is no "magic number". **More predictable (habitual) gym-goers were less responsive to an intervention promoting attendance.** Individual-level medians and the gym sample size are **not verified** from the abstract. — [DOI 10.1073/pnas.2216115120](https://doi.org/10.1073/pnas.2216115120)
  - *Design implication:* Target nudges and challenges at the formation phase and at lapsing users. Do not over-nudge established habitual members, and let them opt out of prompts.
  - *Risk if misapplied:* Uniform notification schedules annoy habitual users (who gain little) and may undermine their autonomy.
- **Singh, Murphy, Maher & Smith (2024), *Healthcare (Basel)* 12(23):2488. Systematic review and meta-analysis** (20 studies, n = 2,601; 8 on PA; most at high risk of bias). Median time to habit was 59-66 days and means were 106-154 days, with a **range of 4-335 days**. Habit strength improved pre-to-post intervention (SMD 0.69, 0.49-0.88). Frequency, timing, habit type, **individual choice**, affective judgements and preparatory habits influenced habit strength. Morning practices and self-selected habits were stronger. — [DOI 10.3390/healthcare12232488](https://doi.org/10.3390/healthcare12232488)
- **Zhu, Tao, Zhou et al. (2026), *Appl Psychol Health Well-Being* 18(4):e70204. Three-level meta-analysis** (14 studies, n = 6,069). Context consistency correlated with PA behaviour (r = 0.11) and PA habit strength (r = 0.20). **Temporal and routine consistency** mattered most for behaviour. Social, location and mood cue consistency also related to habit strength. — [DOI 10.1111/aphw.70204](https://doi.org/10.1111/aphw.70204)
  - *Design implication:* Help users attach activity to existing routines ("after school drop-off") and recurring group times (a weekly group walk), and make social cues consistent.
  - *Risk if misapplied:* Small correlations, so cue-planning is helpful but not sufficient.
- **Gardner (2015), *Health Psychol Rev* 9(3):277-295. Narrative/scoping review** (136 empirical studies, 8 reviews). Habit is defined as a learned stimulus-response association that generates an impulse to act. Most research is correlational and self-report. — [DOI 10.1080/17437199.2013.876238](https://doi.org/10.1080/17437199.2013.876238). See also **Gardner, Lally & Wardle (2012), *Br J Gen Pract* 62(605):664-666** (practice guidance on habit formation). — [DOI 10.3399/bjgp12X659466](https://doi.org/10.3399/bjgp12X659466)
- **Feil, Allion, Weyland & Jekauc (2021), *Front Psychol* 12:626750. Systematic review** (15 longitudinal studies). The relationship between habit and PA is bidirectional, and *instigation* habit (deciding to start) predicts PA more strongly than *execution* habit. — [DOI 10.3389/fpsyg.2021.626750](https://doi.org/10.3389/fpsyg.2021.626750)
- **Incentive-to-habit evidence (mixed):** Charness & Gneezy 2009 and Acland & Levy 2015 found post-incentive persistence (§1). Royer et al. 2015 found only small lasting effects without commitment contracts (§2). Beshears et al. 2021 found flexible incentives better than routine ones (§8). In the Milkman et al. 2021 megastudy, only 8% of interventions had significant post-intervention effects (§10).

### Inferences
- Instigation cues (prompts at the planned time, group meet-ups) and consistency are the main levers. Weekly-frequency targets with flex days align with both the habit data and the streak data.
- The product's "success" metric should be sustained weekly frequency at 3-6+ months, not daily engagement.

### Gaps
- The exact Buyalskaya gym-habit median and distribution were not verified.
- I found no habit-formation study specifically on *socially-anchored* app check-ins in friend groups.

---

## 10. Re-engagement and comeback: Milkman megastudy, fresh-start effect, gym overconfidence

### Takeaway
In the largest test of exercise nudges (61,293 gym members, 54 interventions), the single best intervention rewarded *returning after a missed workout*. Most interventions worked only while active. Temporal landmarks (new week, month, birthday) increase aspirational behaviour such as gym visits. Gym members systematically overestimate their future attendance.

### Cited Findings
- **Milkman, Gromet, Ho et al. (2021), "Megastudies improve the impact of applied behavioural science", *Nature* 600:478-483. Megastudy field experiment** (61,293 members of a US fitness chain; 54 four-week digital programmes designed by 30 scientists).
  - **45% of interventions significantly increased weekly gym visits, by 9-27%.**
  - **The top performer offered microrewards for returning to the gym after a missed workout.**
  - **Only 8% produced significant, measurable effects after the 4-week intervention.**
  - **Impartial forecasters failed to predict which interventions would work.**
  
  Limitations: 4-week horizon, gym members (already motivated), loyalty-point microrewards, attendance (not intensity), and many comparisons. — [DOI 10.1038/s41586-021-04128-4](https://doi.org/10.1038/s41586-021-04128-4)
  - *Design implication:* Make "welcome back" the strongest positive moment in the product, with a small bonus or celebratory message from the group after a lapse instead of a broken-streak display. A/B test nudges instead of trusting intuition.
  - *Risk if misapplied:* If comeback rewards are large or exploitable, users may game lapse-and-return cycles. Keep them small and symbolic.
- **Dai, Milkman & Riis (2014), "The fresh start effect: Temporal landmarks motivate aspirational behavior", *Management Science* 60(10):2563-2582. Three archival field studies.** Google searches for "diet" (Study 1), **gym visits** (Study 2) and commitments to pursue goals (Study 3) all rose after temporal landmarks: new week, month, year or semester, birthdays and holidays. The proposed mechanism is new "mental accounting periods" that relegate past imperfections to a previous period. **Not verified** from the abstract: that the Study 3 commitments came from a goal-commitment website (stickK), that the gym data came from a university gym, and the exact percentage increases. Limitations: correlational archival data. — [DOI 10.1287/mnsc.2014.1901](https://doi.org/10.1287/mnsc.2014.1901)
  - *Design implication:* Offer "fresh start" re-entry points: weekly/monthly challenge resets, birthday or new-month prompts, and seasonal group challenges that wipe the slate.
  - *Risk if misapplied:* Fresh starts can also license procrastination ("I'll start Monday"). Pair them with an implementation intention.
- **DellaVigna & Malmendier (2006), "Paying not to go to the gym", *American Economic Review* 96(3):694-719. Observational contract-choice data** (7,752 members of 3 US health clubs over 3 years). Members on a monthly contract above $70 attended an average of **4.3 times/month**, paying more than **$17 per visit** when a 10-visit pass offered $10 per visit, and forgoing about **$600** over a membership. They also delayed cancellation. The leading explanation is overconfidence about future self-control. — [DOI 10.1257/aer.96.3.694](https://doi.org/10.1257/aer.96.3.694)
  - *Design implication:* Assume users over-predict their future activity. Default to conservative commitments, prompt reality-checks, and avoid auto-renewing paid stakes.
  - *Risk if misapplied:* A subscription or stake model that profits from members' overconfidence is the exact pattern documented here, with legal and trust risk.
- **Acland & Levy (2015)** (§1) also found that subjects "greatly overpredict future attendance".

### Inferences
- Comeback design (lapse detection, a warm welcome back, a small reward, a fresh-start framing, an if-then plan) has stronger direct support than streak-protection mechanics.
- Effects during an intervention rarely persist after it. This supports recurring, opt-in challenge seasons over one-off pushes.

### Gaps
- I did not verify replication of the fresh-start effect in randomized PA interventions. Fresh-start-framed messages appear among the megastudy's 54 arms, but their individual results were not checked.
- I found no evidence on group-level (friend) comeback messages vs app-level messages.

---

## 11. Self-monitoring and behaviour change techniques (BCTs); verification / photo-proof

### Takeaway
Self-monitoring is the single most influential BCT for PA and healthy eating, especially combined with other control-theory techniques (goal setting, feedback, review of goals). Monitoring works better when progress is recorded physically and reported or made public. Self-reported PA correlates only low-to-moderately with objective measures, with no consistent direction of bias. **I found no peer-reviewed evidence on photo-proof check-ins and either honesty or burden.** A widely used "honesty nudge" (signing first) failed to replicate.

### Cited Findings
- **Michie, Abraham, Whittington, McAteer & Gupta (2009), *Health Psychol* 28(6):690-701. Meta-regression** (122 evaluations, N = 44,747; PA and healthy-eating interventions; 26 BCTs coded). The overall pooled effect was 0.31 (95% CI 0.26-0.36; I² = 69%). **Self-monitoring explained the most heterogeneity (13%).** Interventions combining self-monitoring with at least one other control-theory technique were more effective (0.42 vs 0.26). — [DOI 10.1037/a0016136](https://doi.org/10.1037/a0016136)
- **Michie, Richardson, Johnston et al. (2013), *Ann Behav Med* 46(1):81-95. Delphi and consensus taxonomy:** BCT Taxonomy v1, with 93 BCTs in 16 clusters. Relevant BCTs include 1.1 goal setting (behaviour), 1.4 action planning, 2.2 feedback on behaviour, 2.3 self-monitoring of behaviour, 3.1 social support (unspecified), 6.2 social comparison, 10.x rewards and 1.9 commitment. These BCT numbers are from my knowledge of the taxonomy and were **not re-verified** this session. — [DOI 10.1007/s12160-013-9486-6](https://doi.org/10.1007/s12160-013-9486-6)
  - *Design implication:* Specify each feature by its BCT code so it can be evaluated and reported (e.g., in research partnerships or app-store claims).
  - *Risk if misapplied:* Feature-count thinking ("more BCTs = better") is not supported. Combinations matter.
- **Harkin, Webb, Chang et al. (2016), *Psychol Bull* 142(2):198-229. Meta-analysis of experiments** (138 studies, N = 19,951). Prompting progress monitoring increased monitoring (d = 1.98) and goal attainment (**d = 0.40**, 95% CI 0.32-0.48), with mediation by monitoring frequency. **Effects were larger when outcomes were reported or made public, and when physically recorded.** — [DOI 10.1037/bul0000025](https://doi.org/10.1037/bul0000025)
  - *Design implication:* Check-ins shared with the private group are a justified mechanism (public reporting). Lightweight logging (a tap, plus optional detail) keeps monitoring frequent.
  - *Risk if misapplied:* "Public" pressure without autonomy support (see §1) and with volume-based display (see §6) can turn monitoring into surveillance.
- **Prince, Adamo, Hamel et al. (2008), *Int J Behav Nutr Phys Act* 5:56. Systematic review** (187 articles abstracted). Correlations between self-reported and directly measured PA ranged from −0.71 to 0.96 and were generally low-to-moderate. Self-report was **both higher and lower** than direct measures, with no consistent pattern. — [DOI 10.1186/1479-5868-5-56](https://doi.org/10.1186/1479-5868-5-56)
  - *Design implication:* Self-report check-ins are noisy but unbiased in no consistent direction. For friend groups, "trust plus optional device sync" may be adequate. Where stakes exist (money, prizes), verification matters more.
  - *Risk if misapplied:* Mandatory photo or GPS proof adds burden and a surveillance signal that could undermine autonomy and relatedness, without evidence that it improves PA.
- **Kristal, Whillans, Bazerman, Gino, Shu, Mazar & Ariely (2020), *PNAS* 117(13):7103-7107. Replication** (5 conceptual replications, n = 4,559, plus 1 preregistered direct replication, n = 1,235). There was **no effect of signing a veracity statement at the beginning** on honest reporting, contrary to Shu et al. (2012, PNAS). The original 2012 paper was subsequently retracted (2021) amid data-integrity concerns; this is from my knowledge and was **not re-verified** this session. — [DOI 10.1073/pnas.1911695117](https://doi.org/10.1073/pnas.1911695117)
  - *Design implication:* Do not rely on honesty pledges as a "verification" feature.
  - *Risk if misapplied:* Citing retracted or failed honesty-nudge research to justify trust mechanics.
- **Etkin (2016)** (§1): measurement can reduce enjoyment. This is relevant to verification burden.

### Inferences
- Verification intensity should scale with stakes. Low-stakes friend challenges can rely on self-report plus optional sync. Money-stake features (§12) need objective data or must be avoided.
- Photo-proof has social-display value (relatedness, sharing moments) but may also raise body-image or appearance-comparison risk. This is untested and should be treated as a hypothesis.

### Gaps
- **No peer-reviewed evidence found on photo-proof or verification check-ins** (honesty, burden, PA outcomes, body-image effects) in this session. This is a genuine research gap and a candidate for the product's own experiments.
- I did not re-verify the exact BCTTv1 codes listed.

---

## 12. Financial incentives, deposit contracts and "stake money" features

### Takeaway
Financial incentives reliably increase PA while they are paid (about +600 steps/day pooled). Post-incentive persistence is debated: a pooled +514 steps vs vote-counting showing only 4/18 studies with benefits. Loss-framed incentives outperform gain and lottery framings. Deposit contracts (own money at risk) are highly effective *among those who accept them*, but acceptance is very low (13.7% vs 90% for rewards in Halpern 2015). Their population-level impact is therefore lower, their welfare effects can be negative, and gains often disappear afterwards.

### Cited Findings
- **Halpern, French, Small et al. (2015), *NEJM* 372(22):2108-2117. 5-arm RCT for smoking cessation** (N = 2,538 CVS Caremark employees, relatives and friends). The arms were individual reward (about $800), group reward, individual deposit ($150 refundable plus $650 reward), group deposit, and usual care.
  - **Acceptance: 90.0% (reward) vs 13.7% (deposit).**
  - 6-month sustained abstinence (intention-to-treat): every incentive arm beat usual care (9.4-16.0% vs 6.0%). **Reward beat deposit (15.7% vs 10.2%).** Group vs individual programmes were similar (13.7% vs 12.1%).
  - In instrumental-variable analysis, **among those who would accept either, deposit was 13.2 percentage points better** (95% CI 3.1-22.8).
  
  Limitations: smoking rather than PA, large incentives, employer population. — [DOI 10.1056/NEJMoa1414293](https://doi.org/10.1056/NEJMoa1414293)
  - *Design implication:* Any "stake money" feature will be used by a small, self-selected minority. Reward-style or non-monetary designs reach far more people.
  - *Risk if misapplied:* Making stakes the core mechanic shrinks reach and selects for users at higher risk of overcommitment or compulsive patterns.
- **Mitchell, Orstad, Biswas et al. (2020), *Br J Sports Med* 54(21):1259-1268. Systematic review and meta-analysis of RCTs** (23 studies, n = 6,074; 2012-2018).
  - 20/22 studies found effects during the intervention. Pooled +607 steps/day (95% CI 422-792; 12 studies).
  - Post-intervention: pooled +514 steps/day (313-715; 9 studies), but **only 4/18 studies reported post-withdrawal benefits by vote-count**. The authors acknowledge the misalignment.
  - Typical incentive was about $1.40/day.
  
  — [DOI 10.1136/bjsports-2019-100633](https://doi.org/10.1136/bjsports-2019-100633)
- **Patel et al. (2016), *Ann Intern Med*** (§7): a loss-framed $1.40/day incentive improved goal achievement (+0.16 proportion of days), while gain and lottery framings did not. There was no persistence at follow-up.
- **Chokshi, Adusumalli, Small et al. (2018), *J Am Heart Assoc* 7(12):e009173. ACTIVE REWARD RCT** (patients with ischemic heart disease; 16-week intervention with $14/week allocated and $2 lost per missed day, plus 8-week follow-up). Steps rose +1,061 (ramp-up), +1,368 (maintenance) and **+1,154 during follow-up** (282-2,027), so the effect was sustained over 8 weeks. Sample size was not in the abstract (**not verified**). — [DOI 10.1161/JAHA.118.009173](https://doi.org/10.1161/JAHA.118.009173)
- **Agarwal et al. (2021)** (§4): a loss-framed $120 account plus gamification gave +1,224 steps, **not sustained** at follow-up.
- **Fanaroff et al. (2024), BE ACTIVE** (§4): loss-framed incentive alone +492 over 12 months, with no significant follow-up effect. **Incentive plus gamification gave +868, with +576 sustained at 6-month follow-up.**
- **Volpp, John, Troxel et al. (2008), *JAMA* 300(22):2631-2637. RCT, weight loss** (n = 57; 16 weeks). Both the deposit contract (−14.0 lb) and the lottery (−13.1 lb) beat control (−3.9 lb). By 7 months, net differences vs control were **not significant**, so the effect was not sustained. — [DOI 10.1001/jama.2008.804](https://doi.org/10.1001/jama.2008.804)
- **John, Loewenstein, Troxel et al. (2011), *J Gen Intern Med* 26(6):621-626. RCT of deposit contracts for weight loss** (veterans, 32 weeks). Deposit arms lost more (8.70 vs 1.17 lb), but **36 weeks after the end, weight was regained** and there was no significant difference. Sample size was not in the abstract (**not verified**). — [DOI 10.1007/s11606-010-1628-y](https://doi.org/10.1007/s11606-010-1628-y)
- **Royer et al. (2015)** and **Carrera et al. (2022)** (§2): self-funded gym commitment contracts produced long-run gains for those who chose them. However, take-up was poorly targeted: about half also committed to *less* gym attendance, and commitment offers lowered estimated consumer surplus relative to subsidies.
- **Kullgren et al. (2013)** (§5): group-pooled incentives beat individual incentives for weight loss at 24 weeks.
- **Charness & Gneezy (2009)** and **Acland & Levy (2015)** (§1): short gym incentives produced some post-incentive persistence, with no detectable crowding-out.

**Design implication (overall):**
- If a stake feature is offered, make it opt-in, capped at small amounts, and paired with skip budgets (§8). Use device-verified data, and do not apply it to weight outcomes or volume above guideline ranges.
- Forfeited money should go to charity or the group pot, not to the platform, to avoid a conflict of interest.
- Prefer loss-framed *points* or symbolic stakes inside the group over real money for most users.

**Risk if misapplied (overall):**
- Money stakes in friend groups can damage relationships, feel like gambling, push people to exercise while injured or ill to avoid losses, and attract over-confident users who lose money.
- Platform revenue from forfeits creates an incentive misaligned with users' welfare. The legal classification (gambling or consumer-protection issues) is outside this evidence scope.

### Inferences
- Combining social or gamified design with a modest loss-framed incentive gave the largest and most durable effect in the biggest recent trial (BE ACTIVE). However, that used researcher-funded accounts (no user money at risk), which is different from user deposit contracts.
- The deposit-contract literature mostly concerns smoking and weight. Direct PA deposit-contract RCTs with long follow-up are scarce; Royer 2015 and Carrera 2022 are gym-attendance field experiments.

### Gaps
- No RCT I found tested peer-to-peer money stakes among friends (e.g., a group pot) on PA, relationships or harm.
- Several sample sizes were not verified from abstracts (Chokshi 2018, John 2011, Royer 2015 take-up).
- I found no evidence on stake features and compulsive exercise or injury.

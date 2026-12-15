"use strict";

const FX_RATE = 7.20;

// Drop local MP4 paths (e.g. "assets/pitch.mp4") or embed URLs (e.g. YouTube/Bilibili) here when exported:
const VIDEO_SOURCES = {
  pitch: "",
  hydrogel: "",
  ble: "",
  ledger: ""
};

const HW_MODES = {
  foundry: {
    en: { b1: "ANTI-SPOOF: PASS", b2: "FLASH: 30D OFFLINE", cap: "8H ALLOWANCE LOG", stat: "5.417h · SYNC <10s" },
    zh: { b1: "防作弊门控: 通过", b2: "离线闪存: 30天", cap: "8H 高温津贴核算", stat: "5.417h · 同步 <10秒" }
  },
  fire: {
    en: { b1: "BR2032: +85°C RATED", b2: "BUZZER: 4HZ ROTATE", cap: "LINER PEAK 56.4°C", stat: "REHAB: −97.9% HEAT" },
    zh: { b1: "工业电池: +85°C耐热", b2: "蜂鸣提示: 4HZ 轮换", cap: "内衬峰值 56.4°C", stat: "脱装减热: −97.9%" }
  },
  rider: {
    en: { b1: "STATION POOL: 1.15×", b2: "k-ANON (k ≥ 15)", cap: "CURB STOP SPIKE", stat: "HSE 0.77 → 2.07" },
    zh: { b1: "站点周转池: 1.15×", b2: "k-匿名隔离 (k≥15)", cap: "路口等餐热突增", stat: "HSE 0.77 → 2.07" }
  }
};

const I18N = {
  en: {
    page_title: "HydroPatch | Black-Box Workplace Heat Compliance",
    nav_how: "How It Works",
    nav_demo: "Live Demo",
    nav_solutions: "Solutions",
    nav_science: "Math & Science",
    nav_pricing: "Pricing",
    nav_team: "Team",
    nav_watch: "Watch Pitch ▶",
    hero_eyebrow: "CONRAD CHALLENGE · WORKPLACE HEAT COMPLIANCE",
    hero_h1_top: "Black-Box Heat Compliance.",
    hero_h1_sub: "10x Cheaper, Zero Batteries on Skin.",
    hero_desc: "HydroPatch separates the skin sensor from electronics: workers snap a paper-thin (<3 g) pure hydrogel patch onto one shared $6 (CNY 43) IPX7 Bluetooth reader. In four steps—Snap, Sense, Sync, Prove—we turn workplace thermal exposure into tamper-proof legal protection. Not a medical device.",
    hero_cta_video: "Watch 4-Min Pitch Video",
    hero_cta_math: "Explore 5-Layer Math Model",
    hw_m_foundry: "Foundry",
    hw_m_fire: "Fire",
    hw_m_rider: "Rider",
    hw_footer_left: "DUAL NTC + 3-AXIS IMU + BUZZER",
    proof_1_label: "Cheaper vs. Kenzen ($66k vs $660k)",
    proof_2_label: "Heat-Hour Error (10k Monte Carlo)",
    proof_3_label: "43°C Hot-Pipe Spoofing Blocked",
    proof_4_label: "Post-Exit Fire Heat Drop via Rehab",
    vid_kicker: "01 / INNOVATION VIDEO & LAB REELS",
    vid_title: "See the Patch, Hardware & Ledger in Action",
    vid_desc: "A four-minute Conrad investor pitch backed by laboratory wet-adhesion footage, BLE 5.3 prototype testing, and compliance dashboard walkthroughs.",
    vid_main_tag: "FEATURED PITCH · 04:10",
    vid_main_h3: "HydroPatch Conrad Innovation Pitch",
    vid_main_p: "55% Real Lab & Field Footage · 30% Math Modeling Motion · 15% Industrial AI B-Roll",
    vid_clip1_h3: "PVA/PAM-TA Wet-Adhesion Lab Test",
    vid_clip1_p: ">1,000% elongation & ~24 kPa saline-sweat adhesion with zero disposable batteries.",
    vid_clip2_h3: "BLE 5.3 Reader & Buzzer Prototype",
    vid_clip2_p: "Local 4 Hz duty-rotation prompt & <10-second offline shift upload to mobile.",
    vid_clip3_h3: "Audit Ledger & Heatmap Walkthrough",
    vid_clip3_p: "Generating SHA-256 OSHA 300 / China allowance proof & EU 2024/2831 zone maps.",
    tech_kicker: "02 / 4-STEP SYSTEM ARCHITECTURE",
    tech_title: "Snap → Sense → Sync → Prove",
    tech_desc: "Separating the pure skin-contact hydrogel from the shared $6 Bluetooth reader eliminates e-waste while keeping raw patch chemicals under $0.002.",
    tech_flow_label: "HARDWARE + CONSUMABLE LOOP",
    tech_flow_status: "4-STEP STRATEGY",
    step1_h3: "Pure Hydrogel Patch",
    step1_p: "<3 g PVA/PAM-TA patch, zero batteries (EU 2023/1542 exempt), snaps to $6 reader.",
    step2_h3: "Dual-NTC & Anti-Spoof",
    step2_p: "Heat flux + ISO 8996 motion + 3-factor Randles gate logging 30+ days offline.",
    step3_h3: "<10s BLE Upload",
    step3_p: "Shift-end Bluetooth 5.3 transfer via phone or station gateway; buzzer cues in gear.",
    step4_h3: "SHA-256 Ledger",
    step4_p: "Exports allowance & cooling-break proof; k-anonymous maps protect worker privacy.",
    tech_note: "One unified IPX7 reader (BLE 5.3 SoC, 4–8 MB SPI Flash, CR2032/BR2032 + 100 µF cap per TI SWRA349, dual NTCs, 3-axis IMU, piezo buzzer) serves all three lines with $0 duplicate hardware R&D.",
    p6_aside_kicker: "REGULATORY ADVANTAGE (P6)",
    p6_aside_h3: "Built for Compliance Proof, Not Clinical Diagnosis.",
    p6_aside_p: "Under China Medical Device Regulation §103, HydroPatch explicitly records workplace thermal exposure and protective compliance—skipping 12–24 months of clinical trials while shielding employers in labor & OSHA audits.",
    p6_aside_foot: "INDIVIDUAL DATA PRIVATE · ORG SEES GROUP METRICS",
    demo_kicker: "03 / INTERACTIVE LEDGER PREVIEW",
    demo_title: "Inspect Real Simulation Outputs (SEED 20261206)",
    demo_desc: "Switch between our three deployment regimes below to inspect verified shift outputs, anti-spoof verification, and EU 2024/2831 privacy protection.",
    tab_foundry: "Foundry 8h Shift",
    tab_fire: "Firefighter 45m Rehab",
    tab_rider: "Delivery 20-Station Heatmap",
    f_kpi1_l: "VERIFIED HIGH-HEAT HOURS",
    f_kpi2_l: "COOLING BREAK PROOF (η_cool)",
    f_kpi2_s: "All AC breaks < 0.55 HSE",
    f_kpi3_l: "CUMULATIVE THERMAL DOSE",
    f_kpi4_l: "CHEMICAL TA–Fe³⁺ BACKUP",
    btn_audit_sample: "Preview Sample Audit Log",
    audit_title: "Sample Tamper-Proof Shift Certificate (Read-Only Demo):",
    ff_kpi1_l: "PRE-FLASHOVER LINER PEAK",
    ff_kpi1_s: "NIST/FSRI radiant entry window",
    ff_kpi2_l: "BUZZER ROTATION STATE",
    ff_kpi3_l: "GEAR KEPT ON (POST-EXIT)",
    ff_kpi3_s: "Stored turnout-suit heat inward",
    ff_kpi4_l: "IMMEDIATE REHAB DOFFING",
    ff_kpi4_s: "NFPA 1584 Rehab compliance",
    bar_gear_on: "Post-Exit Dose (Turnout Gear Kept On)",
    bar_gear_doff: "Post-Exit Dose (Immediate Rehab Doffing)",
    r_kpi1_l: "RIDING CONVECTION (7.5 m/s)",
    r_kpi2_l: "CURB WAITING SPIKE (0.3 m/s)",
    r_kpi3_l: "PRIVACY ISOLATION",
    r_kpi3_s: "Zero individual rider IDs uploaded",
    r_kpi4_l: "REGULATORY SHIELD",
    r_kpi4_s: "Prevents reclassification lawsuits",
    hm_title: "20-Station Summer Dispatch Thermal Map (Aggregated Pool Only)",
    hm_badge: "ZERO INDIVIDUAL TRACKING",
    sol_kicker: "04 / THREE BUYERS, 4-STEP GTM & COMPETITION",
    sol_title: "Wearers Never Pay. Responsible Organizations Do.",
    sol_desc: "One shared $6 (CNY 43) reader powers three distinct organizational budgets—matched to global manufacturing, gig-platform, and emergency-rescue economics.",
    sol1_role: "PROFIT ENGINE · FOUNDRIES",
    sol1_h3: "Metalcasting & High-Heat Plants",
    sol1_p: "Solves thin 3–5% industry margins (China Foundry Assoc.) and opens 25+ SME tiers covering 70–80% of US (AFS) and EU (CAEF) plants. Proves statutory heat allowances & OSHA 300 Logs at 10x lower cost than Kenzen.",
    sol1_li1: "6,400+ China above-scale · 1,750 US · 4,180+ EU foundries",
    sol1_li2: "1 monthly patch included free per worker/month",
    sol1_li3: "Annual prepay → positive working capital",
    sol2_role: "SCALE ENGINE · SCHEME R3",
    sol2_h3: "Delivery & Gig Platforms",
    sol2_p: "Addresses 13.01% rider heat diagnosis (Ningbo CDC) and 70–80% turnover (Meituan). Riders sync BLE free; stations manage 1.15x pooled readers + weekly patches + anonymous zone SaaS inside MHRSS CNY 300/yr insurance pools.",
    sol2_li1: "7.45M Meituan active · 8M DoorDash · 28M+ EU workers",
    sol2_li2: "EU Directive 2024/2831 k-anonymous compliance",
    sol2_li3: "1.3M/yr patch volume cuts monthly cost CNY 6 → 5",
    sol3_role: "TRUST ENGINE · ROUTE F-B",
    sol3_h3: "Fire & Emergency Brigades",
    sol3_p: "Reuses the exact same IPX7 reader ($0 extra hardware R&D, optional +85°C BR2032 cell) with battery-free daily hydrogel patches and optional Rehab SaaS—6.5x cheaper than disposable electronic alarm patches.",
    sol3_li1: "556k+ China MEM · 1.04M US NFPA · 372k+ EU Eurostat",
    sol3_li2: "Aligns with US FEMA AFG ($50k–$75k) & China Decree 110",
    sol3_li3: "Zero disposable battery e-waste (EU 2023/1542)",
    gtm1_h: "Fire Petty-Cash Pilots",
    gtm1_p: "FEMA AFG micro-grants & Decree 110 e-markets build rapid public trust.",
    gtm2_h: "Direct & 25+ SME Foundries",
    gtm2_p: "Self-serve annual web onboarding unlocks 70–80% Western SME plants.",
    gtm3_h: "Station Reader Pools",
    gtm3_p: "1.15x pooled hubs & MHRSS injury-insurance budgets bypass rider turnover.",
    gtm4_h: "Insurers & Testing Agencies",
    gtm4_p: "Premium-discount partnerships multiply reach with zero field ops staff.",
    cmp_dim: "Dimension",
    cmp_paper: "Paper Logs / Excel",
    cmp_kenzen: "Kenzen / SlateSafety",
    cmp_sweat: "Gatorade Gx / Epicore",
    cmp_r1_k: "Year-1 Cost (1,000 workers)",
    cmp_r1_p: "$0 (fails audits)",
    cmp_r1_k2: "$660,000 – $1,000,000",
    cmp_r1_s: "Athlete/closed enterprise pricing",
    cmp_r2_k: "Regulatory Path",
    cmp_r2_hp: "Non-Medical (0 mo delay)",
    cmp_r2_p: "Unverifiable",
    cmp_r2_k2: "Medical / 12–24 mo approvals",
    cmp_r2_s: "Sports hydration focus",
    cmp_r3_k: "Disposable E-Waste",
    cmp_r3_hp: "Zero batteries on skin (EU exempt)",
    cmp_r3_p: "Paper waste",
    cmp_r3_k2: "Heavy Li-ion armbands",
    cmp_r3_s: "Multi-layer disposables",
    cmp_r4_k: "Anti-Spoof & Ledger",
    cmp_r4_hp: "100% Randles block + SHA-256",
    cmp_r4_p: "0% (easily forged)",
    cmp_r4_k2: "Individual physiological alerts",
    cmp_r4_s: "No B2B OSHA 300 ledger",
    math_kicker: "05 / FIVE-LAYER MATHEMATICAL MODELING",
    math_title: "Step-by-Step Math Breakdown (No Black Box)",
    math_desc: "Instead of burying formulas inside a 4 MB PDF, explore all five physical-compliance layers plus our microfluidic patent model interactively below (SEED = 20261206).",
    mt_l1: "L1 · Anti-Spoof Gate",
    mt_l2: "L2 · Heat & Chemistry",
    mt_l3: "L3 · 3 Work Regimes",
    mt_l4: "L4 · P7 & Privacy",
    mt_l5: "L5 · 10k Monte Carlo",
    mt_pat: "Patent · 2-Pt Evap",
    m_l1_tag: "LAYER 1 · INTERFACE ELECTROCHEMISTRY",
    m_l1_h3: "Stopping 43°C Hot-Pipe Spoofing & Mid-Shift Peel-Off",
    m_l1_p: "To earn heat allowances fraudulently, a patch could be wrapped around a warm pipe with wet cloth. Human stratum corneum forms a distinct capacitive Randles interface; wet cloth on metal looks purely ohmic with zero micro-motion. Every minute must pass all three physical gates simultaneously.",
    m_l2_tag: "LAYER 2 · THERMAL NETWORK & TA–Fe³⁺ KINETICS",
    m_l2_h3: "Dual-NTC Heat Flux + ISO 8996 Motion + Chemical Backup",
    m_l2_p: "Two NTCs across the hydrogel-PCB stack compute transient heat flow into the skin after first-order EMA noise smoothing (α = 0.33), while accelerometer ENMO maps work intensity via an ISO 8996 Hill curve. Meanwhile, tannic acid–iron coordination acts as a passive, battery-free chemical dosimeter backup.",
    m_l3_tag: "LAYER 3 · THREE PHYSICAL SCENARIOS",
    m_l3_h3: "Foundry Breaks, Firefighter Turnout Gear & Rider Wind Cooling",
    m_l3_p: "One physics engine cannot treat all workers equally: foundries cool down during AC breaks; sealed fire gear blocks sweat evaporation (invalidating ISO 7933) and keeps conducting stored heat after exit until doffed; riders cool while moving (7.5 m/s) but overheat during red-light curb stops (0.3 m/s).",
    m_l4_tag: "LAYER 4 · STATUTORY PROOF & PRIVACY LEDGER (P7 + EU 2024/2831)",
    m_l4_h3: "Converting Sensor Streams into Tamper-Proof, Non-Invasive Evidence",
    m_l4_p: "Only minutes passing the Layer 1 anti-spoof gate accumulate into statutory high-heat work hours (τ_HT) and cooling-break verification (η_cool). Shift records lock into a SHA-256 hash chain so employers cannot backdate logs, while delivery platforms receive strictly k-anonymous (k ≥ 15) station heatmaps.",
    m_l5_tag: "LAYER 5 · ERROR PROPAGATION & 10,000 MONTE CARLO TRIALS",
    m_l5_h3: "Proving Low-Cost Hardware Delivers Audit-Grade Accuracy",
    m_l5_p: "Can inexpensive ±8% batch-tolerance hydrogels and ±0.10°C NTCs survive government labor audits? Across 10,000 randomized Monte Carlo shifts injecting thickness, temperature, and ENMO calibration noise, time integration smooths random error to 0.5%—ten times tighter than a 5% commercial audit threshold.",
    m_pat_tag: "PATENT APPENDIX · NEXT-GEN MICROFLUIDIC SUB-MODEL",
    m_pat_h3: "Two-Point Differential Evaporation Cancels 73% Sweat-Rate Variance",
    m_pat_p: "For next-generation sweat analytics (kept strictly outside v1.0 non-medical claims), sweat evaporation concentrates electrolytes inside microfluidic channels. Placing two sensors separated by transit time Δt = 8 min cancels unknown secretion rate and recovers true concentration in real time.",
    zoom_hint: "Click chart to enlarge ↗",
    fig1_cap: "100% blocks 43°C pipe spoofing (0/180 min) & catches peel-off in 2 min.",
    fig2_cap: "5.417 h verified work, 3/3 AC breaks <0.55 HSE, 68.36% TA–Fe³⁺ backup.",
    fig3_cap: "56.44°C liner peak; immediate Rehab doffing slashes post-exit heat 97.9%.",
    fig4_cap: "0.5% audit-grade shift error; patent 2-point sensing cuts evap RMSE 97.2%.",
    pdf_kicker: "FULL MATHEMATICAL MANUSCRIPT",
    pdf_h3: "Prefer the Complete Equations & Proofs in PDF?",
    pdf_p: "Download the archived mathematical modeling manuscript (SEED = 20261206 reproducible physics & sensitivity appendix).",
    pdf_btn: "Download Math PDF (4.0 MB)",
    prog_kicker: "HONEST TRACTION & EVIDENCE LADDER",
    prog_title: "0 Contracted Accounts Yet",
    prog_desc: "We transparently separate verified chemistry/simulations from ongoing prototype lab testing and Q1 2027 pilot targets.",
    tl_done: "VERIFIED",
    tl1_h3: "14-Component Chemistry & BOM Audits",
    tl1_p: "Evaluated 12 polymer systems; locked PVA/PAM-TA formula (<$0.002 chemicals) and 10k BLE reader BOM ($4.50 / CNY 25.50).",
    tl2_h3: "5-Layer Math Model & Global Cert Quotes",
    tl2_p: "Completed 10,000-trial Monte Carlo verification (0.5% error) and quoted SIG, SRRC, FCC, CE, ISO 10993, MLPS2 & SOC 2.",
    tl_curr: "IN PROGRESS",
    tl3_h3: "Lab Hydrogel & CH582/nRF52810 Prototypes",
    tl3_p: "Running tensile, saline wet-peel, water-bath impedance tests, BLE prototype sync & Shenzhen OEM RFQs.",
    tl_plan: "PLANNED · Q1 2027",
    tl4_h3: "30-Day Wear Gate & Target Pilot LOIs",
    tl4_p: "Target ≥70% peel retention, ≤10% drift, ≥80% pilot wear rate (weekly patch fallback ready), and first pilot LOIs.",
    price_kicker: "06 / UNIFIED GLOBAL PRICING (1 USD = 7.20 CNY)",
    price_title: "Transparent Pricing Hypothesis Across All Lines",
    price_desc: "One unified USD/CNY pricing structure prevents cross-border arbitrage while keeping positive margins against both Asian factory and Western landed costs.",
    p_card1_tag: "SHARED HARDWARE",
    p_card1_h3: "Reusable IPX7 BLE Reader",
    p_card1_sub: "Outright purchase · Zero warranty · 100% shared",
    p_c1_l1: "BLE 5.3 + 30-day Flash + Buzzer + Dual NTC + IMU",
    p_c1_l2: "BOM: $4.50 landed / ¥25.50 @10k (¥20.50 @50k+)",
    p_c1_l3: "25.0% West GM / 40.7%–52.3% Asia GM",
    p_card2_tag: "FOUNDRY PROFIT ENGINE",
    p_card2_h3: "Annual Compliance Subscription",
    p_card2_sub: "Per worker/mo (25–99 / 100–299 / 300–999 / ≥1,000)",
    p_c2_l1: "Includes 1 monthly hydrogel patch/worker/mo",
    p_c2_l2: "1,000-worker Year-1: $66,000 (¥475,200) — 10× cheaper",
    p_c2_l3: "40.0% West GM (@2.5k seats) / 78.4% Asia GM (@3k)",
    p_card3_tag: "CONSUMABLES & ORG SAAS",
    p_card3_h3: "Patches, Rider & Fire SaaS",
    p_card3_sub: "Daily (Fire fw $0.35/¥2.50) · Weekly · Extra Monthly $2.50/¥18",
    p_c3_l1: "Rider R3 SaaS: $300 / ¥2,160 per station/summer",
    p_c3_l2: "Fire F-B SaaS: $900 / ¥6,480 per dept/year (optional)",
    p_c3_l3: "Individual rider BLE sync is always $0 / free",
    tco_kicker: "INTERACTIVE FOUNDRY TCO CALCULATOR",
    tco_h3: "Estimate Year-1 Cost vs. Kenzen ($660/worker baseline)",
    tco_label: "Plant Headcount (25 – 2,000 workers):",
    tco_tier_l: "TIER RATE / MO",
    tco_hp_l: "HYDROPATCH YR-1 TOTAL",
    tco_kz_l: "KENZEN YR-1 BASELINE",
    tco_save_l: "COST REDUCTION",
    price_disclaimer: "*Pricing Hypothesis Notice: Zero contracted accounts yet; pricing reflects cost-verified launch hypotheses pending Q1 2027 pilot LOIs. Fundraising need: $55,000 (CNY 396,000) across Phase 1 prototyping/ISO 10993 ($15k) and Phase 2 SIG/RF/cloud rollout ($40k).",
    team_kicker: "07 / FOUNDING TEAM & ADVISORS",
    team_title: "Three Disciplines, One Compliance Loop",
    team_desc: "Uniting hardware integration, polymer chemistry & mathematical modeling, and dual-market regulatory compliance—guided by our coach and external PPE & EHS advisors.",
    team_1_desc: "Rigid-island BLE/FPC reader, Shenzhen PCBA sourcing & pilot outreach.",
    team_2_desc: "14-component PVA/PAM-TA hydrogel & 5-layer Monte Carlo modeling.",
    team_3_desc: "Unified global pricing, China/JP/OSHA/EU laws & cloud ledger design.",
    adv_badge: "ADVISORY SUPPORT",
    adv_text: "Adult Coach + External Verbal Advisors: PPE Testing Engineer (general labor PPE type-testing) & Foundry EHS Manager (field pilot validation).",
    cnt_kicker: "PILOTS & CONRAD JUDGES",
    cnt_h2: "Request the Judge Pack or a Q1 2027 Pilot",
    cnt_p: "Select your role to launch a pre-filled inquiry email directly to our founding team.",
    opt_judge: "Conrad Judge / Investor",
    opt_foundry: "Foundry EHS / Plant Director",
    opt_rider: "Delivery Platform Operations",
    opt_fire: "Fire & Rescue Brigade",
    cnt_btn: "Email qiyelingxuanjian@163.com",
    back_top: "Back to Top ↑",
    p6_foot_title: "Mandatory Non-Medical Compliance Disclaimer (P6):",
    p6_foot_body: "HydroPatch records occupational workplace heat exposure and protective compliance logs; it is not a medical device and does not diagnose, treat, prevent, or monitor any disease, physiological parameter, or individual health condition.",
    foot_note: "Paper-thin, zero-battery workplace heat compliance · SDG 3, 8 & 13"
  },
  zh: {
    page_title: "HydroPatch｜职场高温合规暴露黑匣子",
    nav_how: "工作原理",
    nav_demo: "交互账本",
    nav_solutions: "行业方案",
    nav_science: "数学建模",
    nav_pricing: "统一定价",
    nav_team: "核心团队",
    nav_watch: "观看路演 ▶",
    hero_eyebrow: "康莱德创新挑战赛 · 职场高温合规举证",
    hero_h1_top: "职场高温合规黑匣子：",
    hero_h1_sub: "成本直降 10 倍，贴肤零电池。",
    hero_desc: "HydroPatch 将贴肤传感与电子模块彻底分离：劳动者仅需贴附不到 3 克的纯水凝胶贴片，扣合全系通用的 ¥43（$6）IPX7 蓝牙读出板，按「一贴→测热→同步→举证」四步闭环，把热暴露变为不可篡改的合规证据。非医疗器械。",
    hero_cta_video: "观看 4 分钟路演视频",
    hero_cta_math: "探索五层数学模型",
    hw_m_foundry: "铸造",
    hw_m_fire: "消防",
    hw_m_rider: "骑手",
    hw_footer_left: "双NTC + 三轴IMU + 蜂鸣器",
    proof_1_label: "千人厂成本较 Kenzen 低 10 倍",
    proof_2_label: "万次蒙特卡洛高温工时误差",
    proof_3_label: "43°C 热管湿布作弊拦截率",
    proof_4_label: "消防退出立即 Rehab 脱装减热",
    vid_kicker: "01 / 路演视频与实验室实拍",
    vid_title: "直观查看水凝胶、硬件原型与账本",
    vid_desc: "包含 4 分钟康莱德英文参赛路演主视频、实验室湿态自粘实测、BLE 5.3 原型同步与合规台账演示。",
    vid_main_tag: "参赛主路演 · 04:10",
    vid_main_h3: "HydroPatch 康莱德英文路演全片",
    vid_main_p: "55% 实验室与外景实拍 · 30% 数学建模动效 · 15% 工业级高危 AI 空镜",
    vid_clip1_h3: "PVA/PAM-TA 水凝胶湿态粘附实测",
    vid_clip1_p: "超过 1,000% 拉伸韧性与约 24 kPa 汗湿粘附力，零锂电池电子垃圾。",
    vid_clip2_h3: "BLE 5.3 读出板与蜂鸣原型演示",
    vid_clip2_p: "高温超限本地 4 Hz 提示轮换，下班后 10 秒内蓝牙同步手机。",
    vid_clip3_h3: "合规审计账本与骑手热力图演示",
    vid_clip3_p: "一键导出带 SHA-256 哈希链的高温津贴/OSHA 300 凭证与匿名站级图。",
    tech_kicker: "02 / 四步系统架构",
    tech_title: "一贴 → 测热 → 同步 → 举证",
    tech_desc: "将贴肤水凝胶与 ¥43（$6）可复用蓝牙读出板拆分，既彻底消灭一次性电池废品，又把水凝胶原材料压低至不到 1 分钱。",
    tech_flow_label: "硬件复用 + 纯凝胶耗材闭环",
    tech_flow_status: "四步闭环战略",
    step1_h3: "纯水凝胶贴片",
    step1_p: "<3 克 PVA/PAM-TA 双网络贴片，零电池（豁免欧盟 2023/1542），扣合通用主板。",
    step2_h3: "双 NTC 测热与防作弊",
    step2_p: "实时计算热通量与 ISO 8996 活动量，三重 Randles 阻抗防作弊，离线存 30+ 天。",
    step3_h3: "<10 秒蓝牙秒传",
    step3_p: "下班或火场休整区通过手机/网关秒速上传；密闭防护服内触发本地蜂鸣提示。",
    step4_h3: "SHA-256 防篡改账本",
    step4_p: "自动核算高温津贴工时与降温达标率；骑手仅输出 k-匿名聚合热力图。",
    tech_note: "全系共用同一款 IPX7 环氧灌封读出板（BLE 5.3 + 4–8 MB 闪存 + CR2032/BR2032 + TI SWRA349 脉冲电容 + 双 NTC + 三轴加速度计 + 蜂鸣器），消防线硬件增量研发费为 0。",
    p6_aside_kicker: "合规战略壁垒 (P6)",
    p6_aside_h3: "专注法定合规举证，不做医疗诊断。",
    p6_aside_p: "依据《医疗器械监督管理条例》第 103 条，HydroPatch 明确仅记录职业热暴露与防护合规过程，跳过 12–24 个月临床审批，直击雇主与平台防追责刚需。",
    p6_aside_foot: "个体数据仅本人可见 · 雇主侧仅见群体聚合",
    demo_kicker: "03 / 交互式合规账本预览",
    demo_title: "在线检验五层仿真输出 (SEED 20261206)",
    demo_desc: "点击切换铸造车间、消防休整与外卖站点三大真实工况，查看防作弊门控、蓄热削减与隐私隔离效果。",
    tab_foundry: "铸造 8 小时班次",
    tab_fire: "消防 45 分钟休整",
    tab_rider: "骑手 20 站热力图",
    f_kpi1_l: "法定有效高温工时",
    f_kpi2_l: "强制降温休息达标率 (η_cool)",
    f_kpi2_s: "3 次空调休息均回落至 <0.55 HSE",
    f_kpi3_l: "累计非补偿性热剂量",
    f_kpi4_l: "本征 TA–Fe³⁺ 化学显色冗余",
    btn_audit_sample: "展开查看防篡改审计单样例",
    audit_title: "防篡改班次合规存证样例（只读演示）：",
    ff_kpi1_l: "轰燃前内衬峰值温度",
    ff_kpi1_s: "对照 NIST/FSRI 热冲击曲线",
    ff_kpi2_l: "板载蜂鸣器提示状态",
    ff_kpi3_l: "撤离后未脱装额外蓄热",
    ff_kpi3_s: "闭门防护服内部余热继续传入",
    ff_kpi4_l: "撤离后立即 Rehab 脱装",
    ff_kpi4_s: "符合 NFPA 1584 休整条令",
    bar_gear_on: "撤离后余热（仍穿着密闭战斗服）",
    bar_gear_doff: "撤离后余热（立即进入 Rehab 脱装）",
    r_kpi1_l: "正常骑行对流状态 (7.5 m/s)",
    r_kpi2_l: "路边等餐暴晒突增 (0.3 m/s)",
    r_kpi3_l: "隐私与匿名隔离粒度",
    r_kpi3_s: "绝不上传任何骑手个人身份ID",
    r_kpi4_l: "劳动用工合规盾牌",
    r_kpi4_s: "规避欧盟 2024/2831 重分类诉讼",
    hm_title: "20 座外卖配送站点夏季热风险聚合分布图（仅站点级）",
    hm_badge: "零个人实名监控",
    sol_kicker: "04 / 三大付费方、四步落地与竞品对比",
    sol_title: "穿戴者永远不付钱，责任组织才买单。",
    sol_desc: "一块通用的 ¥43（$6）蓝牙读出板打通三大既有刚性预算池，精准匹配工业制造、零工平台与应急消防体系。",
    sol1_role: "利润引擎 · 铸造与高热制造",
    sol1_h3: "铸造厂与冶炼车间",
    sol1_p: "针对中国铸造行业 3–5% 薄净利与欧美 AFS/CAEF 占比 70–80% 的中小厂，开放 25 人起订年框。千人厂首年花费较 Kenzen 便宜整 10 倍。",
    sol1_li1: "中国规上 6,400+ · 美国 1,750 · 欧洲 4,180+ 家",
    sol1_li2: "订阅每月已免费包含 1 片月抛水凝胶",
    sol1_li3: "年付预收机制保证首年正现金流",
    sol2_role: "规模引擎 · 方案 R3",
    sol2_h3: "外卖与即时配送平台",
    sol2_p: "直面宁波疾控 13.01% 中暑率与美团 70–80% 年流失率。骑手端蓝牙同步免费，站长管 1.15 倍周转蓝牙板池，平台按站点/网格付费合乎欧盟 2024/2831。",
    sol2_li1: "美团年活 745 万 · DoorDash 800 万 · 欧盟 2,800 万+",
    sol2_li2: "完全落在人社部〔2025〕24 号全职 ¥300 保费池内",
    sol2_li3: "130 万片/年片量压低铸造月抛成本 ¥6 → ¥5",
    sol3_role: "信任引擎 · 路线 F-B",
    sol3_h3: "市政消防与应急救援支队",
    sol3_p: "100% 复用同款 IPX7 读出板（可选耐 +85°C 工业级 BR2032，零增量硬件研发）配日抛纯水凝胶与可选 Rehab 台账软件，比一次性电子报警贴低 4.7–6.5 倍。",
    sol3_li1: "中国 55.6 万+ · 美国 NFPA 104 万 · 欧盟 37.2 万+",
    sol3_li2: "适配中国政采 110 号令与美国 FEMA AFG ($50k–$75k)",
    sol3_li3: "零一次性电池垃圾（豁免欧盟电池法 2023/1542）",
    gtm1_h: "消防小额试点立信",
    gtm1_p: "通过美国 FEMA AFG 微拨款与中国政采电子卖场快速赢得政府背书。",
    gtm2_h: "直签 + 25人 SME 铸造",
    gtm2_p: "官网年付自助开户，直接拿下欧美占比 70–80% 的百人以下中小厂。",
    gtm3_h: "骑手站点周转池进场",
    gtm3_p: "站点 1.15x 蓝牙池 + 人社部职伤险预算再分配，彻底化解高流失率。",
    gtm4_h: "保险与检测机构倍增",
    gtm4_p: "联动安责险保费折扣与职业健康检测机构规模复制，零线下驻场人力。",
    cmp_dim: "对比维度",
    cmp_paper: "纸质台账 / Excel",
    cmp_kenzen: "Kenzen / SlateSafety",
    cmp_sweat: "Gatorade Gx / Epicore",
    cmp_r1_k: "千人厂首年总花费",
    cmp_r1_p: "¥0（监管抽查无效）",
    cmp_r1_k2: "$660,000 – $1,000,000",
    cmp_r1_s: "运动 C 端 / 封闭高价大厂方案",
    cmp_r2_k: "监管注册周期",
    cmp_r2_hp: "非医疗器械（0 个月延迟）",
    cmp_r2_p: "无可信度",
    cmp_r2_k2: "医疗器械 / 12–24 个月审批",
    cmp_r2_s: "偏重运动补水",
    cmp_r3_k: "贴肤电子垃圾",
    cmp_r3_hp: "贴肤零电池（豁免欧盟电池法）",
    cmp_r3_p: "纸张消耗",
    cmp_r3_k2: "重型锂电臂带",
    cmp_r3_s: "多层一次性电子复合贴",
    cmp_r4_k: "防作弊与审计账本",
    cmp_r4_hp: "100% 阻抗防作弊 + SHA-256",
    cmp_r4_p: "0%（极易代签造假）",
    cmp_r4_k2: "侧重个体生理提醒",
    cmp_r4_s: "无 B2B OSHA / 津贴举证账本",
    math_kicker: "05 / 五层数学建模拆解演示",
    math_title: "逐层拆解物理方程与防作弊逻辑（拒绝黑盒）",
    math_desc: "我们把原先冗长的 4 MB PDF 报告拆解为下方 6 个直观可交互模块，无需下载即可看懂每一层的物理原理、核心公式与仿真结果（SEED = 20261206）。",
    mt_l1: "L1 · 阻抗防作弊门控",
    mt_l2: "L2 · 双NTC与化学积分",
    mt_l3: "L3 · 三线热动力学",
    mt_l4: "L4 · P7举证与隐私账本",
    mt_l5: "L5 · 万次蒙特卡洛审计",
    mt_pat: "专利 · 两点微流控蒸发",
    m_l1_tag: "第一层 · 界面电化学与防作弊",
    m_l1_h3: "100% 拦截 43°C 热水管挂机与中途撕脱",
    m_l1_p: "为防个别工人用湿盐布裹在 43°C 热水管上骗取高温工时，L1 层利用低频（10 Hz）Randles 等效电路监测人体角质层独有的容性相角与双电层电容，配合三轴加速度微动判据，必须三重同时满足才算有效佩戴。",
    m_l2_tag: "第二层 · 双 NTC 热通量与 TA–Fe³⁺ 动力学",
    m_l2_h3: "热通量反演 + ISO 8996 代谢率 + 化学显色双重冗余",
    m_l2_p: "贴片厚度方向上的两颗 NTC 经一阶 EMA 平滑滤波（α = 0.33）后反演环境侵入热通量；三轴加速度 ENMO 通过 Hill 方程对齐 ISO 8996 作业强度；凝胶内部单宁酸–三价铁络合则作为断电不依赖芯片的化学时间-温度积分冗余。",
    m_l3_tag: "第三层 · 铸造 / 消防 / 骑手三工况动力学",
    m_l3_h3: "铸造降温、消防全密封蓄热与骑手风冷差异",
    m_l3_p: "不同工种物理边界截然不同：铸造工进入空调间迅速回落降温；消防密封战斗服阻断汗液蒸发（ISO 7933 失效），退出火场后若不脱装余热会持续内传；外卖骑手高速骑行有强迫风冷（7.5 m/s），红灯等餐静止瞬间暴增 2.69 倍。",
    m_l4_tag: "第四层 · P7 法定举证算子与 EU 2024/2831 隐私投影",
    m_l4_h3: "把传感器流变为不可抵赖、不监控个人的合规账本",
    m_l4_p: "只有通过 L1 防作弊门控的时间才计入法定高温有效工时（τ_HT）与强制降温休息达标率（η_cool），并以 SHA-256 哈希链锁死防篡改；针对外卖平台，通过 k-匿名投影（k ≥ 15）只输出站点热力图，彻底隔离个人跟踪。",
    m_l5_tag: "第五层 · 误差传播解析与 10,000 次蒙特卡洛",
    m_l5_h3: "证明低成本胶片与消费级 NTC 也能达到审计级精度",
    m_l5_p: "水凝胶工业涂布存在 ±8% 厚度波动、低成本 NTC 存在 ±0.10°C 噪声、运动标定存在 ±5% 误差。通过 10,000 次随机蒙特卡洛班次仿真，积分平滑使 8 小时高温工时 95% 置信误差收敛至 0.5%，比 5% 审计门槛严苛十倍。",
    m_pat_tag: "专利附录 · 下一代两点微流控差分蒸发模型",
    m_pat_h3: "在线消除 73% 出汗率自然方差导致的蒸发浓缩假象",
    m_pat_p: "在储备的第二代微流控汗液分析方案中（严格隔离于 v1.0 非医疗边界之外），沿着流道相距 Δt = 8 分钟布置上下游两电极，消去未知瞬时出汗流速，实时反演真实蒸发率并使离子浓度 RMSE 骤降 97.2%。",
    zoom_hint: "点击图表放大核查 ↗",
    fig1_cap: "100% 拦截 43°C 热管湿布作弊（0/180 min），2 分钟内识别中途撕脱。",
    fig2_cap: "核定 5.417 小时高温工时、3/3 休息均 <0.55 HSE、TA–Fe³⁺ 显色 68.36%。",
    fig3_cap: "内衬峰值 56.44°C；立即 Rehab 脱装使撤离后蓄热转移骤降 97.9%。",
    fig4_cap: "万次审计工时误差仅 0.5%；专利两点蒸发模型降噪 RMSE 达 97.2%。",
    pdf_kicker: "完整数学推导原稿",
    pdf_h3: "需要存档或离线打印完整数学推导书？",
    pdf_p: "点击直接下载完整数学建模 PDF 文档（含全套微分方程推导与 SEED = 20261206 参数敏感度验证附录）。",
    pdf_btn: "下载完整 PDF 报告 (4.0 MB)",
    prog_kicker: "诚实进展与四步证据阶梯",
    prog_title: "当前诚实披露：0 家已签约客户",
    prog_desc: "严格区分已完成配方与仿真验证、正在开展的实验室原型测试及 2027 Q1 目标试点排期。",
    tl_done: "已验证",
    tl1_h3: "14 组分水凝胶配方与 BOM 实证核算",
    tl1_p: "对比 12 类体系定型 PVA/PAM-TA 配方（原料 <¥0.01/片），锁定 10k 蓝牙板 BOM ¥25.50 / $4.50。",
    tl2_h3: "五层数学模型与全球强制认证报价",
    tl2_p: "完成万次蒙特卡洛验证（0.5% 误差）并核实 SIG、SRRC、FCC、CE、ISO 10993、等保二级与 SOC 2 真实费用。",
    tl_curr: "进行中",
    tl3_h3: "水凝胶样品实测与 CH582/nRF52810 原型",
    tl3_p: "推进拉伸、人工汗液湿粘、水浴阻抗实测、蓝牙原型机联调及深圳三家代工厂询价。",
    tl_plan: "规划中 · 2027 Q1",
    tl4_h3: "30 天佩戴门控验证与首批试点 LOI",
    tl4_p: "完成剥离强度 ≥70%、漂移 ≤10%、佩戴率 ≥80% 验证（周抛回退方案已备）并签署首批意向书。",
    price_kicker: "06 / 全球统一定价 (1 USD = 7.20 CNY)",
    price_title: "三线全透明商业定价体系",
    price_desc: "全球统一 USD 与 CNY 价格结构，彻底消除跨区串货套利，同时在亚洲工厂与欧美落地成本下全线保持健康正毛利。",
    p_card1_tag: "全系共用硬件",
    p_card1_h3: "可复用 IPX7 蓝牙读出板",
    p_card1_sub: "客户买断 · 零质保责任 · 三线 100% 共用",
    p_c1_l1: "BLE 5.3 + 30 天闪存 + 蜂鸣器 + 双 NTC + 加速度计",
    p_c1_l2: "10k 实证成本：欧美落地 $4.50 / 亚洲 ¥25.50（50k+ ¥20.50）",
    p_c1_l3: "欧美毛利率 25.0% / 亚洲 40.7%–52.3%",
    p_card2_tag: "铸造利润引擎",
    p_card2_h3: "企业年度合规订阅",
    p_card2_sub: "每人每月（25–99 / 100–299 / 300–999 / ≥1,000 人）",
    p_c2_l1: "订阅每月已免费包含 1 片月抛纯水凝胶贴片",
    p_c2_l2: "千人厂首年仅 $66,000（¥475,200）—— 较 Kenzen 低 10 倍",
    p_c2_l3: "欧美 2.5k 席毛利 40.0% / 亚洲 3k 席毛利 78.4%",
    p_card3_tag: "耗材与平台/消防软件",
    p_card3_h3: "独立贴片、骑手与消防 SaaS",
    p_card3_sub: "日抛(消防框架 $0.35/¥2.50) · 周抛 · 超额月抛 $2.50/¥18",
    p_c3_l1: "骑手方案 R3 SaaS：$300 / ¥2,160 每站/夏季",
    p_c3_l2: "消防路线 F-B 软件：$900 / ¥6,480 每支队/年（可选）",
    p_c3_l3: "骑手个人端蓝牙同步永久 ¥0 免费",
    tco_kicker: "铸造企业 TCO 在线测算器",
    tco_h3: "实时对比首年总支出 vs. Kenzen ($660/人基准)",
    tco_label: "企业用工规模（25 – 2,000 人）：",
    tco_tier_l: "对应阶梯月费",
    tco_hp_l: "HydroPatch 首年总计",
    tco_kz_l: "Kenzen 首年基准",
    tco_save_l: "综合降本倍数",
    price_disclaimer: "*定价性质声明：截至目前签约客户为 0；以上价格系基于真实供应链与云审计核算的商业假设（Pricing Hypothesis），待 2027 Q1 试点 LOI 验证。种子轮融资需求 $55,000（¥396,000），分两阶段用于打样/ISO 10993 ($15k) 与全球无线/云部署 ($40k)。",
    team_kicker: "07 / 创始团队与外部顾问",
    team_title: "三线分工，完整闭环",
    team_desc: "融合硬件集成、高分子材料与数学建模、双边法规与财务合规的三人学生团队，并获教练与外部劳防/安环顾问指导。",
    team_1_desc: "负责刚性岛 BLE/FPC 读出板、深圳 PCBA 对接与试点拓展。",
    team_2_desc: "负责 14 组分 PVA/PAM-TA 水凝胶研发与五层蒙特卡洛数学建模。",
    team_3_desc: "负责全球统一定价、中美日欧法规比对与合规云账本架构设计。",
    adv_badge: "顾问支持",
    adv_text: "成年教练 + 两位外部口头顾问：第三方劳防检测工程师（指导一般劳保型检）与铸造企业安环主管（指导现场试点）。",
    cnt_kicker: "试点对接与评委资料索取",
    cnt_h2: "联系索取评委资料包或预约 2027 Q1 试点",
    cnt_p: "选择您的所属机构角色，一键生成标准联系邮件直达创始团队邮箱。",
    opt_judge: "康莱德评委 / 投资人",
    opt_foundry: "铸造企业安环 / 厂长",
    opt_rider: "即时配送平台运营/法务",
    opt_fire: "消防救援支队装备/休整",
    cnt_btn: "发送邮件至 qiyelingxuanjian@163.com",
    back_top: "回到顶部 ↑",
    p6_foot_title: "P6 非医疗器械强制合规声明：",
    p6_foot_body: "HydroPatch 为工业热工环境与职业防护合规举证工具，并非医疗器械，不用于任何疾病诊断、治疗、预防、临床监护或个体生理健康评估。",
    foot_note: "超薄零电池职场高温合规举证 · UN SDG 3, 8 & 13"
  }
};

let currentLang = "en";
let currentCurrency = "USD";
let currentTheme = "dark";
let currentHwMode = "foundry";

function applyTheme(theme) {
  currentTheme = theme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = currentTheme;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.content = currentTheme === "light" ? "#f6f7f9" : "#0b1120";
  const btn = document.getElementById("theme-toggle");
  if (btn) btn.textContent = currentTheme === "dark" ? "☀️ Light" : "🌙 Dark";
}

function updateHeroHardwareCard() {
  const cfg = HW_MODES[currentHwMode][currentLang];
  const b1 = document.getElementById("hw-badge-1");
  const b2 = document.getElementById("hw-badge-2");
  const cap = document.getElementById("hw-caption");
  const stat = document.getElementById("hw-status");
  if (b1) b1.textContent = cfg.b1;
  if (b2) b2.textContent = cfg.b2;
  if (cap) cap.textContent = cfg.cap;
  if (stat) stat.textContent = cfg.stat;
}

function applyLanguage(lang) {
  currentLang = lang === "zh" ? "zh" : "en";
  document.documentElement.lang = currentLang === "zh" ? "zh-CN" : "en";
  const dict = I18N[currentLang];
  document.title = dict.page_title;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) el.textContent = dict[key];
  });

  const langBtn = document.getElementById("lang-toggle");
  if (langBtn) langBtn.textContent = currentLang === "en" ? "EN / 中文" : "中文 / EN";

  updateHeroHardwareCard();
  updateTCO();
  updateMailto();
}

function applyCurrency(curr) {
  currentCurrency = curr === "CNY" ? "CNY" : "USD";
  document.querySelectorAll("[data-usd][data-cny]").forEach((el) => {
    el.textContent = currentCurrency === "USD" ? el.getAttribute("data-usd") : el.getAttribute("data-cny");
  });

  const curBtn = document.getElementById("currency-toggle");
  if (curBtn) curBtn.textContent = currentCurrency === "USD" ? "USD $" : "CNY ¥";

  updateTCO();
}

function getTierUSD(workers) {
  if (workers >= 1000) return 5;
  if (workers >= 300) return 6;
  if (workers >= 100) return 7;
  return 8;
}

function updateTCO() {
  const slider = document.getElementById("worker-slider");
  if (!slider) return;
  const workers = Number(slider.value) || 1000;
  const tierUsd = getTierUSD(workers);
  const hpUsd = workers * 6 + workers * 12 * tierUsd;
  const kzUsd = workers * 660;
  const mult = (kzUsd / hpUsd).toFixed(1);

  const countDisp = document.getElementById("worker-count-display");
  const tierEl = document.getElementById("tco-tier");
  const hpEl = document.getElementById("tco-hp");
  const kzEl = document.getElementById("tco-kz");
  const saveEl = document.getElementById("tco-save");

  if (countDisp) {
    countDisp.textContent = currentLang === "zh"
      ? `${workers.toLocaleString()} 人`
      : `${workers.toLocaleString()} workers`;
  }

  if (currentCurrency === "USD") {
    if (tierEl) tierEl.textContent = `$${tierUsd} / mo`;
    if (hpEl) hpEl.textContent = `$${hpUsd.toLocaleString()}`;
    if (kzEl) kzEl.textContent = `$${kzUsd.toLocaleString()}`;
  } else {
    const tierCny = Math.round(tierUsd * FX_RATE);
    const hpCny = Math.round(hpUsd * FX_RATE);
    const kzCny = Math.round(kzUsd * FX_RATE);
    if (tierEl) tierEl.textContent = `¥${tierCny} / 月`;
    if (hpEl) hpEl.textContent = `¥${hpCny.toLocaleString()}`;
    if (kzEl) kzEl.textContent = `¥${kzCny.toLocaleString()}`;
  }

  if (saveEl) {
    saveEl.textContent = currentLang === "zh" ? `便宜 ${mult} 倍` : `${mult}× cheaper`;
  }
}

function renderStationHeatmap() {
  const grid = document.getElementById("heatmap-grid");
  if (!grid) return;
  const values = [
    0.77, 0.92, 1.18, 1.45, 0.84, 1.62, 2.01, 0.89, 1.33, 1.10,
    0.79, 1.74, 1.28, 0.95, 2.07, 1.41, 0.88, 1.56, 1.05, 0.82
  ];
  grid.innerHTML = "";
  values.forEach((hse, idx) => {
    const tile = document.createElement("div");
    let cls = "tile-cool";
    if (hse >= 1.5) cls = "tile-high";
    else if (hse >= 1.0) cls = "tile-mod";
    tile.className = `station-tile ${cls}`;
    tile.textContent = `S${String(idx + 1).padStart(2, "0")} ${hse.toFixed(2)}`;
    grid.appendChild(tile);
  });
}

function updateMailto() {
  const select = document.getElementById("inquiry-role");
  const btn = document.getElementById("mailto-btn");
  if (!select || !btn) return;
  const role = select.value;
  const subject = encodeURIComponent(`[HydroPatch] Inquiry — ${role}`);
  const body = encodeURIComponent(
    `Hello HydroPatch Team,\n\nRole: ${role}\nInquiry regarding: Conrad Judge Pack / Q1 2027 Pilot / Technical & Compliance Review.\n\nBest regards,`
  );
  btn.href = `mailto:qiyelingxuanjian@163.com?subject=${subject}&body=${body}`;
}

function openVideoModal(clipKey) {
  const modal = document.getElementById("video-modal");
  const titleEl = document.getElementById("video-modal-title");
  const kickerEl = document.getElementById("video-modal-kicker");
  const stage = document.getElementById("video-stage");
  if (!modal || !stage) return;

  const key = clipKey || "pitch";
  const meta = {
    pitch: {
      kicker: "INNOVATION VIDEO · 04:10",
      title: "HydroPatch 4-Minute Conrad Innovation Pitch",
      fb: "6-Act Conrad Pitch Storyboard (55% Lab/Field · 30% Math Motion · 15% AI)"
    },
    hydrogel: {
      kicker: "LAB PROOF CLIP · 00:15",
      title: "PVA/PAM-TA Hydrogel Wet-Adhesion & Stretch Test",
      fb: "14-Component Pure Hydrogel Lab Demonstration (>1,000% stretch, ~24 kPa wet)"
    },
    ble: {
      kicker: "PROTOTYPE CLIP · 00:20",
      title: "BLE 5.3 Reader & Piezo Buzzer Sync Demo",
      fb: "Shared $6 / ¥43 IPX7 Reader Prototype (Dual NTC + IMU + Buzzer + <10s Sync)"
    },
    ledger: {
      kicker: "SOFTWARE WALKTHROUGH · 00:45",
      title: "SHA-256 Compliance Ledger & EU 2024/2831 Heatmap",
      fb: "Audit-Grade Foundry Log Export & Anonymous Delivery Station Heatmap"
    }
  }[key];

  if (kickerEl && meta) kickerEl.textContent = meta.kicker;
  if (titleEl && meta) titleEl.textContent = meta.title;

  const src = VIDEO_SOURCES[key] || "";
  if (src && (src.endsWith(".mp4") || src.endsWith(".webm"))) {
    stage.innerHTML = `<video class="video-player-frame" src="${src}" controls autoplay playsinline></video>`;
  } else if (src && src.startsWith("http")) {
    stage.innerHTML = `<iframe class="video-player-frame" src="${src}" title="${meta.title}" allowfullscreen></iframe>`;
  } else {
    stage.innerHTML = `
      <div class="storyboard-fallback">
        <div class="storyboard-badge">READY FOR VIDEO FILE / EMBED LINK</div>
        <h4>${meta.fb}</h4>
        <p>Drop your exported <code>assets/pitch.mp4</code> or paste a YouTube/Bilibili URL into <code>VIDEO_SOURCES</code> inside <code>script.js</code> to play directly here.</p>
        <div class="storyboard-steps">
          <div><strong>0:00–0:30</strong><span>Real rider heat + AI foundry/fire + global fines</span></div>
          <div><strong>0:30–1:00</strong><span>CEO intro + 4-Step Loop + P6 non-medical shield</span></div>
          <div><strong>1:00–1:50</strong><span>CTO wet-adhesion hydrogel &amp; BLE 5.3 prototype demo</span></div>
          <div><strong>1:50–2:35</strong><span>5-Layer math charts (0.5% error, 100% block, 97.9% drop)</span></div>
          <div><strong>2:35–4:10</strong><span>CFO unified $6/$5 pricing (10× cheaper) + team roadmap</span></div>
        </div>
      </div>`;
  }

  modal.hidden = false;
  document.body.style.overflow = "hidden";
}

function openImageModal(src, title) {
  const modal = document.getElementById("image-modal");
  const img = document.getElementById("modal-zoom-img");
  const titleEl = document.getElementById("image-modal-title");
  if (!modal || !img) return;
  img.src = src;
  img.alt = title || "Simulation chart zoom";
  if (titleEl) titleEl.textContent = title || "Simulation Chart";
  modal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModals() {
  const stage = document.getElementById("video-stage");
  if (stage) stage.innerHTML = "";
  document.querySelectorAll(".modal-backdrop").forEach((m) => {
    m.hidden = true;
  });
  document.body.style.overflow = "";
}

document.addEventListener("DOMContentLoaded", () => {
  // Mobile Navigation
  const menuButton = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".site-nav");
  const navLinks = document.querySelectorAll('.site-nav a[href^="#"]');

  function closeNav() {
    if (!menuButton || !navigation) return;
    menuButton.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
  }

  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!open));
      navigation.classList.toggle("is-open", !open);
    });
    navLinks.forEach((link) => {
      link.addEventListener("click", () => closeNav());
    });
  }

  // Theme, Language & Currency Toggles
  const themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      applyTheme(currentTheme === "dark" ? "light" : "dark");
    });
  }

  const langToggle = document.getElementById("lang-toggle");
  if (langToggle) {
    langToggle.addEventListener("click", () => {
      applyLanguage(currentLang === "en" ? "zh" : "en");
    });
  }

  const curToggle = document.getElementById("currency-toggle");
  if (curToggle) {
    curToggle.addEventListener("click", () => {
      applyCurrency(currentCurrency === "USD" ? "CNY" : "USD");
    });
  }

  // Hero Hardware Mode Switcher
  const hwBtns = document.querySelectorAll("[data-hw-mode]");
  hwBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentHwMode = btn.getAttribute("data-hw-mode") || "foundry";
      hwBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      updateHeroHardwareCard();
    });
  });

  // 6-Tab Math Walkthrough Switcher
  const mathTabs = document.querySelectorAll("[data-math-tab]");
  const mathPanels = document.querySelectorAll("[data-math-panel]");
  mathTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-math-tab");
      mathTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      mathPanels.forEach((p) => {
        p.classList.toggle("is-active", p.getAttribute("data-math-panel") === target);
      });
    });
  });

  // Interactive Ledger Tabs
  const demoTabs = document.querySelectorAll("[data-demo-tab]");
  const demoPanels = document.querySelectorAll("[data-demo-panel]");
  demoTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-demo-tab");
      demoTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      demoPanels.forEach((p) => {
        p.classList.toggle("is-active", p.getAttribute("data-demo-panel") === target);
      });
    });
  });

  // Sample Audit Drawer
  const auditBtn = document.getElementById("toggle-audit-sample");
  const auditDrawer = document.getElementById("audit-drawer");
  if (auditBtn && auditDrawer) {
    auditBtn.addEventListener("click", () => {
      auditDrawer.hidden = !auditDrawer.hidden;
    });
  }

  // TCO Slider
  const slider = document.getElementById("worker-slider");
  if (slider) slider.addEventListener("input", updateTCO);

  // Inquiry Role
  const roleSel = document.getElementById("inquiry-role");
  if (roleSel) roleSel.addEventListener("change", updateMailto);

  // Modals (Video & Chart Zoom)
  document.querySelectorAll("[data-open-video]").forEach((trigger) => {
    trigger.addEventListener("click", () => openVideoModal(trigger.getAttribute("data-open-video")));
    trigger.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openVideoModal(trigger.getAttribute("data-open-video"));
      }
    });
  });

  document.querySelectorAll("[data-zoom-img]").forEach((fig) => {
    fig.addEventListener("click", () => openImageModal(fig.getAttribute("data-zoom-img"), fig.getAttribute("data-zoom-title")));
    fig.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openImageModal(fig.getAttribute("data-zoom-img"), fig.getAttribute("data-zoom-title"));
      }
    });
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", closeModals);
  });

  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModals();
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeNav();
      closeModals();
    }
  });

  // Top Scroll Progress
  const progressBar = document.getElementById("scroll-progress");
  window.addEventListener("scroll", () => {
    if (!progressBar) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0;
    progressBar.style.width = `${pct}%`;
  }, { passive: true });

  // Year & Init
  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  renderStationHeatmap();
  applyTheme("dark");
  applyLanguage("en");
  applyCurrency("USD");

  // Scroll Reveal & Active Nav Spy
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });
    revealEls.forEach((el) => revObs.observe(el));

    const secObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((l) => {
          l.classList.toggle("is-active", l.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    document.querySelectorAll("main section[id]").forEach((s) => secObs.observe(s));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }
});
